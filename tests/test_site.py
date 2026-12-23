#!/usr/bin/env python3
"""Pruebas de navegador (Chromium headless) del sitio kolm3na-sim.

Uso:
  PLAYWRIGHT_BROWSERS_PATH=/home/hermes/.cache/ms-playwright \
    /home/hermes/pipelines/shared/venv/bin/python tests/test_site.py
"""
import functools
import http.server
import pathlib
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FAILS = []
PASSES = []


def check(cond, msg):
    if cond:
        PASSES.append(msg)
        print("  ok  " + msg)
    else:
        FAILS.append(msg)
        print("FAIL  " + msg)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class Server(socketserver.TCPServer):
    allow_reuse_address = True


def serve():
    httpd = Server(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def new_page(browser, errors, width=1280, height=900):
    ctx = browser.new_context(viewport={"width": width, "height": height}, accept_downloads=True)
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    return ctx, page


def check_i18n_keys(page, name):
    """Ningún elemento data-i18n debe quedar vacío ni mostrar una clave cruda."""
    bad = page.evaluate("""() => {
      const out = [];
      document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach(el => {
        const s = (el.textContent || '').trim();
        const key = el.getAttribute('data-i18n') || el.getAttribute('data-i18n-html');
        if (!s || s === key || /^[a-z]+\\.[a-zA-Z0-9.]+$/.test(s)) out.push(key + ' => ' + JSON.stringify(s));
      });
      return out;
    }""")
    check(not bad, f"{name}: todas las claves i18n resueltas" + (f" ({bad[:3]})" if bad else ""))


def no_hscroll(page, name, width=375):
    page.set_viewport_size({"width": width, "height": 800})
    page.wait_for_timeout(120)
    over = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check(over <= 1, f"{name}: sin scroll horizontal en móvil ({width}px), exceso={over}")


def run(port):
    base = f"http://127.0.0.1:{port}"
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ---------- index ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/index.html")
        check("Kolm3na" in page.title(), "index: título")
        check(page.locator(".card").count() == 5, "index: 5 tarjetas de módulos")
        check(page.locator("a[href='virus.html']").count() >= 1, "index: enlace a virus.html")
        check(page.locator('link[rel="icon"]').count() == 1, "index: favicon declarado")
        check_i18n_keys(page, "index EN")
        page.click(".langsw button[data-lang='es']")
        check(page.evaluate("document.documentElement.lang") == "es", "index: selector cambia a ES")
        check("Simulaciones" in page.locator("h1").inner_text(), "index: h1 en español")
        check_i18n_keys(page, "index ES")
        no_hscroll(page, "index")
        page.wait_for_timeout(100)
        check(not errors, "index: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        # ---------- metodologia ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/metodologia.html?lang=es")
        check("Metodología" in page.locator("h1").inner_text(), "metodologia: h1 en español con ?lang=es")
        check("NON-USAGE-LIMIT" in page.content(), "metodologia: menciona NON-USAGE-LIMIT")
        check_i18n_keys(page, "metodologia ES")
        no_hscroll(page, "metodologia")
        check(not errors, "metodologia: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        # ---------- virus ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/virus.html")
        check(int(page.locator("#m-I").inner_text()) > 0, "virus: brote inicial > 0")
        check(page.locator("#m-tick").inner_text() == "0", "virus: tick inicial 0")
        for _ in range(3):
            page.click("#b-step")
        check(page.locator("#m-tick").inner_text() == "3", "virus: tres pasos manuales")
        page.click("button.preset[data-preset='virus-fast']")
        page.wait_for_timeout(50)
        check(page.locator("#v-spread").input_value() == "60" and page.locator("#v-topo").input_value() == "ba",
              "virus: preset «contagio rápido» fija los controles")
        page.select_option("#v-topo", "ba")
        page.wait_for_timeout(50)
        check(page.locator("#wrap-m").is_visible() and not page.locator("#wrap-deg").is_visible(),
              "virus: controles de topología BA visibles")
        page.click("#b-start")
        page.wait_for_timeout(400)
        page.click("#b-start")
        tick = int(page.locator("#m-tick").inner_text())
        check(tick > 3, f"virus: animación avanza (tick={tick})")
        with page.expect_download() as dl:
            page.click("#b-csv")
        d = dl.value
        txt = pathlib.Path(d.path()).read_text(encoding="utf-8-sig")
        check(txt.splitlines()[0] == "t;S;I;R", "virus: CSV con encabezado t;S;I;R")
        check(len(txt.splitlines()) == tick + 2, "virus: CSV con una fila por paso (incluye t=0)")
        with page.expect_download() as dl2:
            page.click("#b-png")
        check(dl2.value.suggested_filename.endswith(".png"), "virus: PNG descargado")
        page.click(".langsw button[data-lang='es']")
        check("Infectado" in page.locator("[data-i18n='legend.infected']").inner_text(), "virus: leyenda en español")
        check_i18n_keys(page, "virus ES")
        no_hscroll(page, "virus")
        page.wait_for_timeout(100)
        check(not errors, "virus: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        # ---------- fuego ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/fuego.html")
        check(int(page.locator("#m-trees").inner_text()) > 1000, "fuego: dispositivos presentes > 1000")
        page.click("#b-step")
        page.click("#b-step")
        check(page.locator("#m-tick").inner_text() == "2", "fuego: dos pasos manuales")
        page.click("#b-sweep")
        page.wait_for_function("() => document.getElementById('m-crit').textContent.includes('%')", timeout=60000)
        crit = float(page.locator("#m-crit").inner_text().replace("%", ""))
        check(55 <= crit <= 65, f"fuego: densidad crítica en el rango esperado ({crit}%)")
        page.click("#b-start")
        page.wait_for_timeout(300)
        page.click("#b-start")
        check(page.locator("#m-burned").inner_text().endswith("%"), "fuego: métrica de quemados")
        page.click("button.preset[data-preset='fire-high']")
        page.wait_for_timeout(80)
        check(page.locator("#f-density").input_value() == "70" and page.locator("#o-density").inner_text() == "70%",
              "fuego: preset de densidad alta (70%)")
        with page.expect_download() as dl:
            page.click("#b-csv")
        txt = pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig")
        check(txt.splitlines()[0] == "density;mean_burned_fraction", "fuego: CSV del barrido")
        check(len(txt.splitlines()) > 20, "fuego: CSV con densidades del barrido")
        page.click(".langsw button[data-lang='es']")
        check("Incendio" in page.locator("h1").inner_text(), "fuego: h1 en español")
        check_i18n_keys(page, "fuego ES")
        no_hscroll(page, "fuego")
        page.wait_for_timeout(100)
        check(not errors, "fuego: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        # ---------- awareness ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/awareness.html")
        check(page.locator("#m-tick").inner_text() == "0", "awareness: tick inicial 0")
        for _ in range(5):
            page.click("#b-step")
        check(page.locator("#m-tick").inner_text() == "5", "awareness: cinco pasos manuales")
        avg = float(page.locator("#m-avg").inner_text())
        check(0 <= avg <= 20, f"awareness: nivel promedio en rango ({avg})")
        inc = int(page.locator("#m-inc").inner_text()); con = int(page.locator("#m-con").inner_text())
        bi = int(page.locator("#m-bi").inner_text()); act = int(page.locator("#m-act").inner_text())
        check(inc + con + bi + act == 24 * 24, "awareness: la distribución reparte 576 empleados")
        page.click("button.preset[data-preset='aware-sustained']")
        page.wait_for_timeout(80)
        check(page.locator("#a-maxcenters").input_value() == "20" and page.locator("#m-tick").inner_text() == "0",
              "awareness: preset «cultura sostenida» fija controles y reinicia")
        page.click("#b-start")
        page.wait_for_timeout(300)
        page.click("#b-start")
        check(int(page.locator("#m-tick").inner_text()) > 0, "awareness: animación avanza")
        with page.expect_download() as dl:
            page.click("#b-csv")
        txt = pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig")
        check(txt.splitlines()[0] == "t;avg_level;unaware;aware;well_informed;activists;centers", "awareness: CSV con encabezado")
        page.click(".langsw button[data-lang='es']")
        check("Conciencia" in page.locator("h1").inner_text(), "awareness: h1 en español")
        check_i18n_keys(page, "awareness ES")
        no_hscroll(page, "awareness")
        page.wait_for_timeout(100)
        check(not errors, "awareness: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        # ---------- redes ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/redes.html")
        check(page.locator("#m-n").inner_text() == "150", "redes: 150 nodos")
        check(page.locator("#tbl tbody tr").count() == 8, "redes: tabla con 8 nodos")
        check(page.locator("#m-bet").inner_text().startswith("#"), "redes: nodo con mayor intermediación")
        path_txt = page.locator("#m-path").inner_text()
        check(path_txt != "–" and float(path_txt) > 0, f"redes: distancia media = {path_txt}")
        # clic sobre el primer nodo del círculo (ángulo 0)
        box = page.locator("#net").bounding_box()
        x = box["x"] + 22 + 0.96 * (box["width"] - 44)
        y = box["y"] + 22 + 0.5 * (box["height"] - 44)
        page.mouse.click(x, y)
        check("Removed node" in page.locator("#status").inner_text(), "redes: clic quita un nodo")
        check(page.locator("#m-n").inner_text() == "149", "redes: quedan 149 nodos")
        page.click("#b-restore")
        check(page.locator("#m-n").inner_text() == "150", "redes: restaurar vuelve a 150 nodos")
        page.click("button.preset[data-preset='net-er']")
        page.wait_for_timeout(120)
        check(page.locator("#r-topo").input_value() == "er", "redes: preset aleatorio (ER)")
        page.select_option("#r-topo", "grid")
        page.wait_for_timeout(80)
        check(page.locator("#wrap-deg").is_hidden() and page.locator("#wrap-m").is_hidden(), "redes: controles por topología")
        with page.expect_download() as dl:
            page.click("#b-csv")
        txt = pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig")
        check(txt.splitlines()[0] == "node;degree;betweenness;closeness;clustering;kcore", "redes: CSV con encabezado")
        page.click(".langsw button[data-lang='es']")
        check("Ciencia de redes" in page.locator("h1").inner_text(), "redes: h1 en español")
        check_i18n_keys(page, "redes ES")
        no_hscroll(page, "redes")
        page.wait_for_timeout(100)
        check(not errors, "redes: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        # ---------- gemelo digital ----------
        errors = []
        ctx, page = new_page(browser, errors)
        page.goto(base + "/gemelo.html")
        check(page.locator("#b-csv").is_disabled() and page.locator("#b-json").is_disabled(),
              "gemelo: exportaciones deshabilitadas antes de correr")
        check("Run scenarios" in page.locator("#status").inner_text(), "gemelo: estado inicial pide correr")
        page.click("#b-run")
        page.wait_for_function("() => document.querySelectorAll('#twin-table tbody tr').length === 5", timeout=60000)
        check(page.locator("#twin-table tbody tr").count() == 5, "gemelo: tabla con 5 escenarios")
        check(not page.locator("#b-csv").is_disabled(), "gemelo: exportaciones habilitadas tras correr")
        st = page.locator("#status").inner_text()
        check("done" in st, f"gemelo: estado de término ({st})")
        first = page.locator("#twin-table tbody tr").first.inner_text()
        check("Baseline" in first, "gemelo: primera fila es la línea base")
        page.set_viewport_size({"width": 1280, "height": 900})
        colors_n = page.evaluate("""() => {
          const cv = document.getElementById('chart'); const d = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
          const s = new Set(); for (let i=0;i<d.length;i+=4*53) s.add(d[i]+','+d[i+1]+','+d[i+2]);
          return s.size;
        }""")
        check(colors_n > 5, f"gemelo: gráfico de barras dibujado ({colors_n} colores)")
        with page.expect_download() as dl:
            page.click("#b-csv")
        txt = pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig")
        check(txt.splitlines()[0].startswith("scenario;ever_infected_pct"), "gemelo: CSV con encabezado")
        check(len(txt.splitlines()) == 6, "gemelo: CSV con 5 escenarios")
        with page.expect_download() as dl2:
            page.click("#b-json")
        js = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check('"profile"' in js and '"results"' in js and '"seeds"' in js, "gemelo: JSON con perfil, resultados y semillas")
        page.click(".langsw button[data-lang='es']")
        check("Gemelo digital" in page.locator("h1").inner_text(), "gemelo: h1 en español")
        check("Línea base" in page.locator("#twin-table tbody tr").first.inner_text(),
              "gemelo: tabla se retraduce al cambiar idioma")
        check_i18n_keys(page, "gemelo ES")
        no_hscroll(page, "gemelo")
        page.wait_for_timeout(100)
        check(not errors, "gemelo: 0 errores de consola " + str(errors[:2]))
        ctx.close()

        browser.close()


def main():
    httpd, port = serve()
    try:
        run(port)
    finally:
        httpd.shutdown()
    print(f"\n{len(PASSES)} ok, {len(FAILS)} fallos")
    if FAILS:
        print("FALLOS:")
        for f in FAILS:
            print(" - " + f)
        sys.exit(1)


if __name__ == "__main__":
    main()
