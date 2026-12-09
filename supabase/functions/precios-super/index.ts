// Busca cada día los precios de los productos del súper (Mercadona, Dia, Alcampo, Lidl y Consum)
// y los guarda en precios_online. La llama pg_cron por tandas (los productos buscados hace más tiempo primero).
import { createClient } from "npm:@supabase/supabase-js@2";

const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
const STOP = new Set(["de", "del", "en", "al", "la", "el", "con", "y", "a", "para"]);
const MARCAS = ["coca", "mahou", "fairy", "finish", "somat", "dodot", "chelino", "gallina", "aguila", "ron", "ginebra", "whisky",
  "jagermeister", "oral-b", "lenor", "fanta", "seven", "7up", "san", "konga", "colgate", "estrella", "royal", "scottex"];

type Cand = {
  tienda: string; nombre: string; formato: string; texto: string; precio: number; base_pu: number | null;
  unidad: string; promo_f: number; normal_f: number; oferta: boolean; oferta_txt: string | null; url: string;
};

const ua = (s: string) => (s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

async function getJSON(url: string, body?: unknown): Promise<any> {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, {
        method: body ? "POST" : "GET",
        headers: body ? { "User-Agent": UA, "Content-Type": "application/json" } : { "User-Agent": UA },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(15000),
      });
      if (r.ok) return await r.json();
    } catch (_) { /* reintento */ }
    await new Promise((res) => setTimeout(res, 1200));
  }
  return null;
}

const unitNorm = (u: string) => {
  const x = ua(u);
  if (["kg", "kilo", "per_1kg", "kilogramo"].includes(x)) return "kg";
  if (["l", "litro", "per_1l", "litros", "lt"].includes(x)) return "l";
  return "ud";
};
const clase = (u: string) => (u === "kg" || u === "l" ? "kg" : "ud");

function promoFactor(txt: string): number {
  const t = ua(txt);
  let m = t.match(/(\d)\s*x\s*(\d)/);
  if (m && +m[1] > +m[2] && +m[2] > 0) return +m[2] / +m[1];
  m = t.match(/2\s*[ªa]?\s*(?:unidad|ud)[^\d]*-?\s*(\d+)\s*%/);
  if (m) return 1 - +m[1] / 200;
  m = t.match(/3\s*[ªa]?\s*(?:unidad|ud)[^\d]*-?\s*(\d+)\s*%/);
  if (m) return 1 - +m[1] / 300;
  return 1;
}

function tokOk(tok: string, words: string[], n: string) {
  if (tok.length <= 2) return words.includes(tok);
  const raiz = tok.length > 4 ? tok.slice(0, -1) : tok;
  return n.includes(tok) || words.some((w) => w.startsWith(raiz) || (w.length >= 5 && tok.startsWith(w)));
}

function matches(name: string, busqueda: string, excluir: string | null, marca?: string | null) {
  const n = ua(name);
  const words = n.match(/[a-z0-9&\-]+/g) || [];
  // marca concreta: todas sus palabras tienen que aparecer en el nombre
  for (const t of (ua(marca || "").match(/[a-z0-9&\-]+/g) || [])) if (!tokOk(t, words, n)) return false;
  const toks = (ua(busqueda).match(/[a-z0-9&\-,%]+/g) || []).filter((t) => !STOP.has(t));
  if (!toks.every((t) => tokOk(t, words, n))) return false;
  for (const ex of ua(excluir || "").split(",").map((e) => e.trim()).filter(Boolean)) if (n.includes(ex)) return false;
  if (toks.length && !toks.some((t) => MARCAS.some((m) => t.startsWith(m)))) {
    const orig = (name || "").split(/\s+/).filter(Boolean);
    let quitada = false;
    while (orig.length > 1 && orig[0] === orig[0].toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(orig[0])) { orig.shift(); quitada = true; }
    // tras la marca de Alcampo puede ir una submarca ("Baby Pañales…"): entonces vale la 1ª o la 2ª palabra
    const primeras = orig.slice(0, quitada ? 2 : 1).map((w) => ua(w).match(/[a-z0-9]+/g)?.[0] || "").filter(Boolean);
    if (!primeras.length || !tokOk(toks[0], primeras, primeras.join(" "))) return false;
  }
  return true;
}

const CNT = "(?:lv|uds?|unidades|unid|piezas|panales|rollos|bolsas|lavados|dosis|ds|pastillas|capsulas|caps|huevos|toallitas|panuelos|sobres|platos|cabezales|recambios|latas|botellas|bricks|tarrinas|cajas)";

function cantidades(texto: string): { kg?: number; ud?: number } {
  const t = ua(texto).replace(/,/g, ".");
  const out: { kg?: number; ud?: number } = {};
  let v: number | null = null, u = "";
  let m = t.match(/(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(kg|g|gr|l|ml|cl)\b/);
  if (m) { v = +m[1] * +m[2]; u = m[3]; } else {
    m = t.match(/(\d+(?:\.\d+)?)\s*(kg|g|gr|l|ml|cl|litros?)\b/);
    if (m) { v = +m[1]; u = m[2]; }
  }
  if (v) out.kg = ["g", "gr", "ml"].includes(u) ? v / 1000 : u === "cl" ? v / 100 : v;
  m = t.match(new RegExp("(\\d+)\\s*" + CNT + "\\b"));
  if (m && +m[1] > 0) out.ud = +m[1];
  else if (/(media|1\/2)\s*docena/.test(t)) out.ud = 6;
  else if (/\bdocena\b/.test(t)) out.ud = 12;
  else if (/\bdecena\b/.test(t)) out.ud = 10;
  else {
    m = t.match(/(?:pack|paquete|caja)\s*(?:de\s*)?-?\s*(\d+)/);
    if (m && +m[1] > 0) out.ud = +m[1];
  }
  return out;
}

function preciosPorClase(precio: number, pu: number | null, un: string, texto: string) {
  const r: { kg?: number; ud?: number } = {};
  const q = cantidades(texto);
  if (pu && clase(un) === "kg" && !(q.ud && !q.kg)) r.kg = pu; // Dia a veces da €/lavado diciendo €/litro
  else if (q.kg) r.kg = +(precio / q.kg).toFixed(4);
  if (q.ud) r.ud = +(precio / q.ud).toFixed(4);
  else if (pu && clase(un) === "ud") r.ud = pu;
  return r;
}

// ---------- tiendas ----------
async function mercadona(q: string): Promise<Cand[]> {
  const d = await getJSON("https://7uzjkl1dj0-dsn.algolia.net/1/indexes/products_prod_mad1_es/query?x-algolia-application-id=7UZJKL1DJ0&x-algolia-api-key=9d8f2e39e90df472b4f2e559a116fe17",
    { params: "query=" + encodeURIComponent(q) + "&hitsPerPage=24" });
  const out: Cand[] = [];
  for (const h of d?.hits || []) {
    const pi = h.price_instructions || {};
    const precio = parseFloat(pi.unit_price), pu = parseFloat(pi.reference_price);
    if (!(precio > 0) || !(pu > 0)) continue;
    let nf = 1;
    if (pi.previous_unit_price && pi.price_decreased) nf = Math.max(1, parseFloat(pi.previous_unit_price) / precio) || 1;
    const fmt = `${pi.unit_size ?? ""} ${pi.size_format ?? ""}`.trim();
    const nombre = (h.display_name || "") + (h.packaging ? " " + h.packaging : "");
    out.push({ tienda: "Mercadona", nombre, formato: fmt, texto: nombre + " " + fmt, precio, base_pu: pu, unidad: unitNorm(pi.reference_format || ""),
      promo_f: 1, normal_f: nf, oferta: nf > 1.001, oferta_txt: nf > 1.001 ? "Bajada de precio" : null, url: h.share_url || "" });
  }
  return out;
}

async function dia(q: string): Promise<Cand[]> {
  const d = await getJSON("https://www.dia.es/api/v1/search-back/search/reduced?q=" + encodeURIComponent(q) + "&page=1");
  const out: Cand[] = [];
  for (const it of d?.search_items || []) {
    const p = it.prices || {};
    const precio = +p.price, pu = +p.price_per_unit;
    if (!(precio > 0)) continue;
    const tach = +(p.strikethrough_price || precio);
    const nf = Math.max(1, tach / precio);
    const oferta = !!p.is_promo_price || nf > 1.001;
    const txt = oferta ? (p.discount_percentage ? `-${p.discount_percentage}%` : p.is_club_price ? "Precio Club" : "Oferta") : null;
    const nombre = it.display_name || "";
    out.push({ tienda: "Dia", nombre, formato: "", texto: nombre, precio, base_pu: pu || null, unidad: unitNorm(p.measure_unit || ""),
      promo_f: 1, normal_f: nf, oferta, oferta_txt: txt, url: "https://www.dia.es" + (it.url || "") });
  }
  return out;
}

async function alcampo(q: string): Promise<Cand[]> {
  const d = await getJSON("https://www.compraonline.alcampo.es/api/webproductpagews/v6/product-pages/search?q=" + encodeURIComponent(q) +
    "&maxPageSize=24&includeAdditionalPageInfo=false&maxProductsToDecorate=24");
  const out: Cand[] = [];
  for (const g of d?.productGroups || []) for (const p of g.decoratedProducts || []) {
    const precio = parseFloat(p?.price?.amount);
    if (!(precio > 0)) continue;
    let pu: number | null = parseFloat(p?.unitPrice?.price?.amount);
    if (!(pu! > 0)) pu = null;
    const un = ({ PER_1KG: "kg", PER_KG: "kg", PER_1L: "l", PER_LITRE: "l", PER_1LITRE: "l" } as Record<string, string>)[p?.unitPrice?.unitName] || "ud";
    let nf = 1;
    if (p.originalPrice?.amount) nf = Math.max(1, parseFloat(p.originalPrice.amount) / precio) || 1;
    const promos: string[] = (p.promotions || []).map((x: any) => x.description || "");
    const pf = Math.min(1, ...promos.map(promoFactor));
    const nombre = p.name || "", fmt = p.packSizeDescription || "";
    out.push({ tienda: "Alcampo", nombre, formato: fmt, texto: nombre + " " + fmt, precio, base_pu: pu, unidad: un, promo_f: pf, normal_f: nf,
      oferta: promos.length > 0 || nf > 1.001, oferta_txt: promos.join("; ") || (nf > 1.001 ? "Rebajado" : null),
      url: "https://www.compraonline.alcampo.es/products/" + (p.retailerProductId || "") });
  }
  return out;
}

async function lidl(q: string): Promise<Cand[]> {
  const d = await getJSON("https://www.lidl.es/q/api/search?q=" + encodeURIComponent(q) + "&assortment=ES&locale=es_ES&version=v2.0.0&fetchsize=24");
  const out: Cand[] = [];
  for (const it of d?.items || []) {
    const g = it?.gridbox?.data || {};
    const pr = g.price || {};
    if (!pr.price) continue; // Lidl solo pone precio a lo que vende por internet
    const precio = +pr.price;
    const pack = pr.packaging?.text || "";
    const old = pr.discount?.deletedPrice || pr.oldPrice;
    const nf = old ? Math.max(1, +old / precio) : 1;
    const nombre = g.fullTitle || "";
    out.push({ tienda: "Lidl", nombre, formato: pack, texto: nombre + " " + pack, precio, base_pu: null, unidad: "ud", promo_f: 1, normal_f: nf,
      oferta: nf > 1.001, oferta_txt: null, url: "https://www.lidl.es" + (g.canonicalPath || g.canonicalUrl || "") });
  }
  return out;
}

async function consum(q: string): Promise<Cand[]> {
  const d = await getJSON("https://tienda.consum.es/api/rest/V1.0/catalog/product?limit=30&q=" + encodeURIComponent(q));
  const out: Cand[] = [];
  for (const p of d?.products || []) {
    const pd = p.productData || {}, pr = p.priceData || {};
    const reg = (pr.prices || []).find((x: any) => x.id === "PRICE")?.value;
    const of = (pr.prices || []).find((x: any) => x.id === "OFFER_PRICE")?.value;
    const v = of || reg;
    if (!v || !(+v.centAmount > 0)) continue;
    const precio = +v.centAmount, pu = +v.centUnitAmount || null;
    const ut = ua(pr.unitPriceUnitType || "").replace(/^1\s*/, "");
    const un = ut === "kg" ? "kg" : ut === "l" ? "l" : "ud";
    const nf = of && reg ? Math.max(1, +reg.centAmount / precio) : 1;
    const marca = pd.brand?.name ? " " + pd.brand.name.charAt(0) + pd.brand.name.slice(1).toLowerCase() : "";
    const nombre = (pd.name || "") + marca;
    const txt = (p.offers || []).map((o: any) => o.shortDescription || "").filter(Boolean).join("; ") || null;
    out.push({ tienda: "Consum", nombre, formato: "", texto: (pd.description || nombre), precio, base_pu: pu, unidad: un, promo_f: 1, normal_f: nf,
      oferta: nf > 1.001 || !!txt, oferta_txt: txt, url: pd.url || "" });
  }
  return out;
}

const TIENDAS = [mercadona, dia, alcampo, lidl, consum];

function mejor(cands: Cand[], p: any) {
  const unidad = p.unidad || "kg";
  let best: any = null;
  for (const c of cands) {
    if (!matches(c.nombre, p.busqueda, p.excluir, p.marca)) continue;
    const pc = preciosPorClase(c.precio, c.base_pu, c.unidad, c.texto) as Record<string, number>;
    const base = pc[unidad];
    if (!base) continue;
    const r = { ...c, pu: +(base * c.promo_f).toFixed(4), normal: +(base * c.normal_f).toFixed(4), unidad };
    if (!best || r.pu < best.pu) best = r;
  }
  return best;
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ok } = await sb.rpc("precios_token_ok", { t: req.headers.get("x-token") || "" });
  if (!ok) return new Response("no autorizado", { status: 401 });
  const body = await req.json().catch(() => ({}));
  const limite = Math.min(+(body.limite || 60), 120);
  let qry = sb.from("super_productos").select("id,busqueda,excluir,unidad,marca").eq("seguir", true);
  if (body.ids) qry = qry.in("id", body.ids);
  else qry = qry.or(`ultima_busqueda.is.null,ultima_busqueda.lt.${new Date(Date.now() - 20 * 3600e3).toISOString()}`);
  const { data: prods, error } = await qry.order("ultima_busqueda", { ascending: true, nullsFirst: true }).limit(limite);
  if (error) return new Response(error.message, { status: 500 });

  const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
  const filas: any[] = [];
  const cola = [...(prods || [])];
  const fallos: Record<string, number> = {};
  async function worker() {
    while (cola.length) {
      const p = cola.shift()!;
      const res = await Promise.all(TIENDAS.map((t) => t(p.marca ? p.busqueda + " " + p.marca : p.busqueda).catch(() => { fallos[t.name] = (fallos[t.name] || 0) + 1; return [] as Cand[]; })));
      for (const cands of res) {
        const b = mejor(cands, p);
        if (b) filas.push({ producto_id: p.id, tienda: b.tienda, fecha: hoy, nombre_web: b.nombre.slice(0, 200), formato: (b.formato || "").slice(0, 60),
          precio: b.precio, precio_unidad: b.pu, unidad: b.unidad, precio_normal: b.normal, oferta: b.oferta, oferta_txt: b.oferta_txt, url: b.url, creado: new Date().toISOString() });
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  if (filas.length) {
    const { error: e2 } = await sb.from("precios_online").upsert(filas, { onConflict: "producto_id,tienda,fecha" });
    if (e2) return new Response(e2.message, { status: 500 });
  }
  const ids = (prods || []).map((p) => p.id);
  if (ids.length) await sb.from("super_productos").update({ ultima_busqueda: new Date().toISOString() }).in("id", ids);
  const porTienda: Record<string, number> = {};
  for (const f of filas) porTienda[f.tienda] = (porTienda[f.tienda] || 0) + 1;
  return Response.json({ productos: ids.length, precios: filas.length, porTienda, fallos });
});
