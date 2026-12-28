// Comparador de tarifas de luz con la API pública del comparador de la CNMC
import { createClient } from "npm:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-token", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const r2 = (v: number) => Math.round(v * 100) / 100;

async function compara(admin: any, casa: string, origen: string) {
  const { data: aj } = await admin.from("comparador_ajustes").select("*").eq("casa", casa).maybeSingle();
  const cp = aj?.cp || (casa === "Rivas" ? "28521" : "45800");
  const desde = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  const { data: F } = await admin.from("facturas_luz").select("compania,fecha_inicio,fecha_fin,dias,potencia_kw,kwh_p1,kwh_p2,kwh_p3,total,sin_datos,es_simulacion")
    .eq("casa", casa).gt("fecha_fin", desde).order("fecha_fin");
  const L = (F || []).filter((f: any) => !f.sin_datos && !f.es_simulacion && (+f.kwh_p1 || +f.kwh_p2 || +f.kwh_p3));
  if (!L.length) throw new Error("No hay facturas con consumo del último año");
  const dias = L.reduce((a: number, f: any) => a + (+f.dias || 0), 0) || 365;
  const k = 365 / dias;
  const p1 = r2(L.reduce((a: number, f: any) => a + (+f.kwh_p1 || 0), 0) * k), p2 = r2(L.reduce((a: number, f: any) => a + (+f.kwh_p2 || 0), 0) * k), p3 = r2(L.reduce((a: number, f: any) => a + (+f.kwh_p3 || 0), 0) * k);
  const pot = Math.max(...L.map((f: any) => +f.potencia_kw || 0)) || 3.45;
  const coste = r2(L.reduce((a: number, f: any) => a + (+f.total || 0), 0) * k);
  const actual = L[L.length - 1].compania;
  const q = new URLSearchParams({ tipoSuministro: "E", codigoPostal: cp, potencia: String(pot), potenciaPrimeraFranja: String(pot), potenciaSegundaFranja: String(pot),
    potenciaTerceraFranja: String(pot), potenciaCuartaFranja: String(pot), potenciaQuintaFranja: String(pot), potenciaSextaFranja: String(pot),
    consumoAnualE: String(Math.round(p1 + p2 + p3)), consumoPrimeraFranja: String(Math.round(p1)), consumoSegundaFranja: String(Math.round(p2)), consumoTerceraFranja: String(Math.round(p3)),
    consumoCuartaFranja: "0", consumoQuintaFranja: "0", consumoSextaFranja: "0", tarifa: "4", serviciosAdicionales: "1", permanencia: "1", vivienda: "true", factura: "false",
    revisionPrecios: "2", perfilConsumo: "13", autoconsumo: "false", energiaAutoconsumo: "0", potenciaAutoconsumo: String(pot), verde: "0" });
  const res = await fetch("https://comparador.cnmc.gob.es/api/publico/ofertas/electricidad?" + q, { headers: { accept: "application/json" } });
  const j = await res.json();
  if (!res.ok) throw new Error("CNMC: " + (j?.detail || res.status));
  const all = (j.resultadoComparador || []) as any[];
  const pv = all.find(x => x.tipoElectricidad === "PVPC");
  const libres = all.filter(x => x.tipoElectricidad !== "PVPC" && x.importePrimerAnio > 0).map(x => ({
    id: x.id, comercializadora: x.comercializadora, oferta: x.oferta, primer: r2(x.importePrimerAnio), segundo: r2(x.importeSegundoAnio || x.importePrimerAnio),
    validez: x.validez, verde: x.verde, penalizacion: x.penalizacion, unica: x.unicaFranja === "S", tipo: x.tipoElectricidad, revision: x.tipoRevision }))
    .sort((a, b) => a.primer - b.primer);
  const top = libres.slice(0, 15), mejor = top[0] || null;
  const fila = { casa, origen, cp, potencia: pot, kwh_p1: p1, kwh_p2: p2, kwh_p3: p3, dias, compania_actual: actual, coste_actual: coste, mejor, top, pvpc: pv ? r2(pv.importePrimerAnio) : null,
    ahorro: mejor ? r2(coste - mejor.primer) : null };
  const { data: ins, error } = await admin.from("comparador_luz").insert(fila).select().single();
  if (error) throw error;
  return ins;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const admin = createClient(URL_, SRK);
    const body = await req.json().catch(() => ({}));
    let origen = "manual";
    const tk = req.headers.get("x-cron-token");
    const { data: cfg } = tk ? await admin.rpc("cron_token_ok", { t: tk }) : { data: false };
    if (cfg === true) origen = "automatico";
    else {
      const auth = req.headers.get("Authorization") || "";
      const user = createClient(URL_, ANON, { global: { headers: { Authorization: auth } } });
      const { data: ok } = await user.from("comparador_ajustes").select("casa").limit(1);
      if (!ok || !ok.length) return new Response(JSON.stringify({ error: "No autorizado" }), { status: 401, headers: { ...cors, "content-type": "application/json" } });
    }
    const casas = body.casa ? [body.casa] : ["Rivas", "Quintanar"];
    const out: any[] = [];
    for (const c of casas) {
      try { out.push(await compara(admin, c, origen)); }
      catch (e) { await admin.from("comparador_luz").insert({ casa: c, origen, error: String((e as Error).message || e) }); out.push({ casa: c, error: String((e as Error).message || e) }); }
    }
    return new Response(JSON.stringify(out), { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message || e) }), { status: 500, headers: { ...cors, "content-type": "application/json" } });
  }
});
