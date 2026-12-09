#!/usr/bin/env python3
"""Busca precios actuales de los productos del súper en las webs de los supermercados.

Uso:
  python3 precios_super.py productos.json > precios.sql

productos.json: lista de objetos {"id":.., "busqueda":"atun claro aceite oliva", "excluir":"natural,girasol", "unidad":"kg"|"ud"}
Salida: SQL (insert ... on conflict do update) para la tabla precios_online.

Tiendas automáticas: Mercadona, Dia, Alcampo (catálogo online completo) y Lidl (solo lo que vende online).
Carrefour, Aldi y Amazon bloquean o no tienen API: se completan aparte con búsqueda web.
"""
import json, re, subprocess, sys, time, unicodedata, urllib.parse
from concurrent.futures import ThreadPoolExecutor

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36"
STOP = {"de", "del", "en", "al", "la", "el", "con", "y", "a", "para", "sin_"}


def ua(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower()


def get(url, data=None, headers=None, timeout=20):
    """Descarga JSON con curl (algunas webs bloquean el cliente HTTP de Python)."""
    cmd = ["curl", "-s", "-m", str(timeout), "-A", UA]
    for k, v in (headers or {}).items():
        cmd += ["-H", f"{k}: {v}"]
    if data is not None:
        cmd += ["--data-binary", "@-"]
    for i in range(2):
        try:
            r = subprocess.run(cmd + [url], input=data, capture_output=True, timeout=timeout + 5)
            return json.loads(r.stdout.decode("utf-8"))
        except Exception:
            time.sleep(1.5)
    return None


def unit_norm(u):
    u = ua(u)
    if u in ("kg", "kilo", "per_1kg", "kilogramo"):
        return "kg"
    if u in ("l", "litro", "per_1l", "litros", "lt"):
        return "l"
    return "ud"


def promo_factor(txt):
    """Factor de precio efectivo por unidad para promociones habituales."""
    t = ua(txt)
    m = re.search(r"(\d)\s*x\s*(\d)", t)
    if m and int(m.group(1)) > int(m.group(2)) > 0:
        return int(m.group(2)) / int(m.group(1))
    m = re.search(r"2\s*[ªa]?\s*(?:unidad|ud)[^\d]*-?\s*(\d+)\s*%", t)
    if m:
        return 1 - int(m.group(1)) / 200
    m = re.search(r"3\s*[ªa]?\s*(?:unidad|ud)[^\d]*-?\s*(\d+)\s*%", t)
    if m:
        return 1 - int(m.group(1)) / 300
    return 1.0


MARCAS = ("coca", "mahou", "fairy", "finish", "somat", "dodot", "chelino", "gallina", "aguila", "ron", "ginebra", "whisky",
          "jagermeister", "oral-b", "lenor", "fanta", "seven", "7up", "san", "konga", "colgate", "estrella", "royal", "scottex")


def _tok_ok(tok, words, n):
    if len(tok) <= 2:
        return tok in words
    raiz = tok[:-1] if len(tok) > 4 else tok
    return tok in n or any(w.startswith(raiz) or (len(w) >= 5 and tok.startswith(w)) for w in words)


def matches(name, busqueda, excluir, inicio=True):
    """¿El producto de la web encaja con lo que buscamos? Todas las palabras de la búsqueda deben aparecer,
    ninguna de las excluidas, y (salvo marcas) el nombre debe empezar por la primera palabra buscada."""
    n = ua(name)
    words = re.findall(r"[a-z0-9&\-]+", n)
    toks = [t for t in re.findall(r"[a-z0-9&\-,]+", ua(busqueda)) if t not in STOP]
    if not all(_tok_ok(t, words, n) for t in toks):
        return False
    for ex in [e.strip() for e in ua(excluir or "").split(",") if e.strip()]:
        if ex in n:
            return False
    if inicio and toks and not any(t.startswith(MARCAS) for t in toks):
        orig = re.findall(r"[^\s]+", name or "")
        while len(orig) > 1 and orig[0].isupper():
            orig.pop(0)  # Alcampo pone la marca delante en mayúsculas
        primera = re.findall(r"[a-z0-9]+", ua(orig[0]) if orig else "")
        if not primera or not _tok_ok(toks[0], primera, primera[0]):
            return False
    return True


CNT = r"(?:uds?|unidades|unid|piezas|pañales|panales|rollos|bolsas|lavados|dosis|ds|pastillas|capsulas|caps|huevos|toallitas|pañuelos|panuelos|sobres|platos|cabezales|recambios|latas|botellas|bricks|tarrinas|cajas)"


def cantidades(texto):
    """Devuelve {'kg': cantidad en kg o l, 'ud': número de unidades} leídos del nombre/formato."""
    t = ua(texto).replace(",", ".")
    out = {}
    m = re.search(r"(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(kg|g|gr|l|ml|cl)\b", t)
    if m:
        v = int(m.group(1)) * float(m.group(2)); u = m.group(3)
    else:
        m = re.search(r"(\d+(?:\.\d+)?)\s*(kg|g|gr|l|ml|cl|litros?)\b", t)
        v, u = (float(m.group(1)), m.group(2)) if m else (None, None)
    if v:
        out["kg"] = v / 1000 if u in ("g", "gr", "ml") else (v / 100 if u == "cl" else v)
    m = re.search(r"(\d+)\s*" + CNT + r"\b", t)
    if m and int(m.group(1)) > 0:
        out["ud"] = int(m.group(1))
    else:
        m = re.search(r"(?:pack|paquete|caja)\s*(?:de\s*)?-?\s*(\d+)", t)
        if m and int(m.group(1)) > 0:
            out["ud"] = int(m.group(1))
    return out


def clase(u):
    return "kg" if u in ("kg", "l") else "ud"


def precios_por_clase(precio, pu_nativo, unidad_nativa, texto):
    """{'kg': €/kg-o-l, 'ud': €/unidad}. Para unidades manda la cantidad leída del envase (las webs dan
    a veces €/docena o €/lavado); para kg/l manda el precio por kilo/litro que da la web."""
    r = {}
    q = cantidades(texto)
    if pu_nativo and clase(unidad_nativa) == "kg" and not ("ud" in q and "kg" not in q):
        r["kg"] = pu_nativo
    elif "kg" in q:
        r["kg"] = round(precio / q["kg"], 4)
    if "ud" in q:
        r["ud"] = round(precio / q["ud"], 4)
    elif pu_nativo and clase(unidad_nativa) == "ud":
        r["ud"] = pu_nativo
    return r


# ---------------- tiendas ----------------
# Cada candidato: nombre, texto (para leer cantidades), precio (envase, hoy), base_pu + unidad (precio unidad
# que da la web para ese precio), promo_f (factor por 2ª unidad / 3x2…), normal_f (precio normal / precio hoy),
# oferta, oferta_txt, url.

def mercadona(q):
    url = ("https://7uzjkl1dj0-dsn.algolia.net/1/indexes/products_prod_mad1_es/query"
           "?x-algolia-application-id=7UZJKL1DJ0&x-algolia-api-key=9d8f2e39e90df472b4f2e559a116fe17")
    d = get(url, data=json.dumps({"params": "query=" + urllib.parse.quote(q) + "&hitsPerPage=24"}).encode(),
            headers={"Content-Type": "application/json"})
    out = []
    for h in (d or {}).get("hits", []):
        pi = h.get("price_instructions") or {}
        try:
            precio = float(pi.get("unit_price")); pu = float(pi.get("reference_price"))
        except (TypeError, ValueError):
            continue
        prev = pi.get("previous_unit_price")
        nf = 1.0
        if prev and pi.get("price_decreased"):
            try:
                nf = max(1.0, float(prev) / precio)
            except Exception:
                pass
        fmt = f"{pi.get('unit_size') or ''} {pi.get('size_format') or ''}".strip()
        nombre = h.get("display_name", "") + (" " + h["packaging"] if h.get("packaging") else "")
        out.append(dict(tienda="Mercadona", nombre=nombre, formato=fmt, texto=nombre + " " + fmt, precio=precio, base_pu=pu,
                        unidad=unit_norm(pi.get("reference_format", "")), promo_f=1.0, normal_f=nf, oferta=nf > 1.001,
                        oferta_txt="Bajada de precio" if nf > 1.001 else None, url=h.get("share_url")))
    return out


def dia(q):
    d = get("https://www.dia.es/api/v1/search-back/search/reduced?q=" + urllib.parse.quote(q) + "&page=1")
    out = []
    for it in (d or {}).get("search_items", []):
        p = it.get("prices") or {}
        try:
            precio = float(p["price"]); pu = float(p["price_per_unit"])
        except (KeyError, TypeError, ValueError):
            continue
        tach = float(p.get("strikethrough_price") or precio)
        nf = max(1.0, tach / precio) if precio else 1.0
        oferta = bool(p.get("is_promo_price")) or nf > 1.001
        txt = None
        if oferta:
            txt = f"-{p.get('discount_percentage')}%" if p.get("discount_percentage") else ("Precio Club" if p.get("is_club_price") else "Oferta")
        nombre = it.get("display_name", "")
        out.append(dict(tienda="Dia", nombre=nombre, formato="", texto=nombre, precio=precio, base_pu=pu,
                        unidad=unit_norm(p.get("measure_unit", "")), promo_f=1.0, normal_f=nf, oferta=oferta, oferta_txt=txt,
                        url="https://www.dia.es" + it.get("url", "")))
    return out


def alcampo(q):
    d = get("https://www.compraonline.alcampo.es/api/webproductpagews/v6/product-pages/search?q=" + urllib.parse.quote(q)
            + "&maxPageSize=24&includeAdditionalPageInfo=false&maxProductsToDecorate=24")
    out = []
    for g in (d or {}).get("productGroups", []):
        for p in g.get("decoratedProducts", []):
            try:
                precio = float(p["price"]["amount"])
            except (KeyError, TypeError, ValueError):
                continue
            pu, un = None, "ud"
            try:
                pu = float(p["unitPrice"]["price"]["amount"])
                un = {"PER_1KG": "kg", "PER_KG": "kg", "PER_1L": "l", "PER_LITRE": "l", "PER_1LITRE": "l"}.get(p["unitPrice"].get("unitName"), "ud")
            except (KeyError, TypeError, ValueError):
                pass
            nf = 1.0
            if p.get("originalPrice"):
                try:
                    nf = max(1.0, float(p["originalPrice"]["amount"]) / precio)
                except Exception:
                    pass
            promos = [x.get("description", "") for x in p.get("promotions") or []]
            pf = min([promo_factor(t) for t in promos] or [1.0])
            nombre = p.get("name", ""); fmt = p.get("packSizeDescription") or ""
            out.append(dict(tienda="Alcampo", nombre=nombre, formato=fmt, texto=nombre + " " + fmt, precio=precio, base_pu=pu,
                            unidad=un, promo_f=pf, normal_f=nf, oferta=bool(promos) or nf > 1.001,
                            oferta_txt="; ".join(promos) or ("Rebajado" if nf > 1.001 else None),
                            url="https://www.compraonline.alcampo.es/products/" + str(p.get("retailerProductId", ""))))
    return out


def lidl(q):
    d = get("https://www.lidl.es/q/api/search?q=" + urllib.parse.quote(q) + "&assortment=ES&locale=es_ES&version=v2.0.0&fetchsize=24")
    out = []
    for it in (d or {}).get("items", []):
        g = (it.get("gridbox") or {}).get("data") or {}
        pr = g.get("price") or {}
        if not pr.get("price"):
            continue  # Lidl solo pone precio online a lo que vende por internet
        precio = float(pr["price"])
        pack = ((pr.get("packaging") or {}).get("text") or "")
        old = (pr.get("discount") or {}).get("deletedPrice") or pr.get("oldPrice")
        nf = max(1.0, float(old) / precio) if old else 1.0
        nombre = g.get("fullTitle", "")
        out.append(dict(tienda="Lidl", nombre=nombre, formato=pack, texto=nombre + " " + pack, precio=precio, base_pu=None,
                        unidad="ud", promo_f=1.0, normal_f=nf, oferta=nf > 1.001, oferta_txt=None,
                        url="https://www.lidl.es" + (g.get("canonicalPath") or g.get("canonicalUrl") or "")))
    return out


TIENDAS = [mercadona, dia, alcampo, lidl]


def mejor(cands, busqueda, excluir, unidad="kg", inicio=True):
    """El candidato que encaja con la búsqueda y sale más barato por kg/l (o por unidad)."""
    best = None
    for c in cands:
        if not matches(c["nombre"], busqueda, excluir, inicio):
            continue
        pc = precios_por_clase(c["precio"], c["base_pu"], c["unidad"], c["texto"])
        if unidad not in pc:
            continue
        base = pc[unidad]
        r = dict(c, pu=round(base * c["promo_f"], 4), normal=round(base * c["normal_f"], 4), unidad=unidad)
        if best is None or r["pu"] < best["pu"]:
            best = r
    return best


def lit(v):
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return repr(round(v, 4))
    return "'" + str(v).replace("'", "''") + "'"


def main():
    prods = json.load(open(sys.argv[1]))
    rows = []

    def job(p):
        res = []
        for t in TIENDAS:
            try:
                b = mejor(t(p["busqueda"]), p["busqueda"], p.get("excluir"), p.get("unidad") or "kg")
            except Exception as e:
                print(f"-- error {t.__name__} {p['id']}: {e}", file=sys.stderr)
                b = None
            if b:
                res.append((p["id"], b))
        return p["id"], res

    with ThreadPoolExecutor(max_workers=6) as ex:
        for pid, res in ex.map(job, prods):
            rows.extend(res)
    ids = ",".join(str(p["id"]) for p in prods)
    vals = ",\n".join(
        "(" + ",".join(lit(x) for x in (pid, b["tienda"], b["nombre"][:200], b["formato"][:60], b["precio"], b["pu"], b["unidad"],
                                         b["normal"], b["oferta"], b["oferta_txt"], b["url"])) + ")"
        for pid, b in rows)
    print("-- %d precios para %d productos" % (len(rows), len(prods)))
    if vals:
        print("insert into precios_online(producto_id,tienda,nombre_web,formato,precio,precio_unidad,unidad,precio_normal,oferta,oferta_txt,url) values\n"
              + vals + "\non conflict (producto_id,tienda,fecha) do update set nombre_web=excluded.nombre_web,formato=excluded.formato,"
              "precio=excluded.precio,precio_unidad=excluded.precio_unidad,unidad=excluded.unidad,precio_normal=excluded.precio_normal,"
              "oferta=excluded.oferta,oferta_txt=excluded.oferta_txt,url=excluded.url,creado=now();")
    print(f"update super_productos set ultima_busqueda=now() where id in ({ids});")


if __name__ == "__main__":
    main()
