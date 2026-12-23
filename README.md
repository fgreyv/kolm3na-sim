# kolm3na-sim

Simulaciones interactivas del **Modelo Kolm3na**: MABS (simulación basada en multiagentes), gemelos digitales y ciencia de redes aplicadas a la ciberseguridad — capítulo 3 de *Más Carbono, Menos Silicio. Cuaderno uno: Modelo Kolm3na* (Freddy V. Grey).

Sitio publicado: <https://fgreyv.github.io/kolm3na-sim/>

## Módulos

- **Virus en la red** (`virus.html`) — Propagación SIR de ransomware en una red corporativa: topología (Erdős–Rényi, Watts–Strogatz, Barabási–Albert, malla), contagio por vecino, detección tardía, recuperación y resistencia. Origen: *Virus on a Network* (Stonedahl y Wilensky, 2008).
- **Incendio en la red** (`fuego.html`) — Percolación de sitio en una malla de dispositivos: umbral crítico de densidad (~59%) con barrido y curva de fracción quemada. Origen: *Fire* (Wilensky, 1997).
- **Conciencia** (`awareness.html`) — Difusión de la conciencia en una organización: inconsciente → consciente → bien informado → activista; centros de información (+5), influencia de pares (+1), pérdida sin interacción, centros que se multiplican y caducan (`NON-USAGE-LIMIT`). Origen: *Urban Suite – Awareness* (Felsen y Wilensky, 2007).
- **Ciencia de redes** (`redes.html`) — Estructura de la red: grado, intermediación (Brandes), cercanía, clustering, k-core, componentes, distancia media. Clic en un nodo para simular su caída y medir la fragmentación.
- **Gemelo digital** (`gemelo.html`) — Perfil de organización (nodos, topología, segmentación, madurez de conciencia, semilla base) y 5 escenarios comparados contra la línea base: segmentar +40, campaña sostenida, parche/resistencia y caída del nodo crítico; tabla con tasas de virus, incendio, conciencia y red, gráfico de barras, exportación CSV y JSON reproducible. Cierra el issue #3.

Cada módulo tiene controles, visualización en canvas, gráfico temporal, métricas, exportación **CSV** y **PNG**, semilla reproducible, selector **EN | ES** y botones de **escenario** (presets del capítulo 3: detección tardía / sin inmunidad / contagio rápido; densidades 55% / 59% / 70%; campaña única / cultura sostenida; topologías libre de escala / aleatoria / mundo pequeño / malla).

## Estructura

```
index.html             portada con los cuatro módulos
virus.html             modelo 1
fuego.html             modelo 2
awareness.html         modelo 3
redes.html             modelo 4
gemelo.html            modelo 5: gemelo digital (perfil + escenarios)
metodologia.html       qué implementa cada módulo, parámetros y fuentes
404.html               página de error de Pages
assets/css/style.css   estilos (tema claro/oscuro automático)
assets/js/core.js      PRNG con semilla, generadores de red, métricas y modelos (sin DOM)
assets/js/charts.js    gráficos en canvas y exportación CSV/PNG
assets/js/i18n.js      textos EN/ES (EN por defecto, ?lang=es, localStorage k3-lang)
assets/js/*.js         lógica de cada página
tests/                 pruebas unitarias (Node) y de navegador (Playwright)
.github/               plantillas de issue (mejora, error) y de PR
```

Sin dependencias externas, sin llamadas de red y sin datos que salgan del navegador. Scripts solo `'self'`.

## Ejecutar en local

```
python3 -m http.server 8000
# http://localhost:8000/index.html
```

## Pruebas

```
# unitarias del núcleo (generadores, métricas y modelos)
node --test tests/test_models.mjs

# navegador (Chromium headless, Playwright)
PLAYWRIGHT_BROWSERS_PATH=/home/hermes/.cache/ms-playwright \
  python3 tests/test_site.py
```

Las pruebas de navegador levantan un servidor local, abren cada página en EN y ES, verifican las claves de idioma, 0 errores de consola, ausencia de scroll horizontal en móvil (375 px), pasos manuales, animación, barrido de percolación (umbral informado entre 55% y 65%), descargas CSV/PNG, la caída de un nodo en la red y los 5 escenarios del gemelo digital (tabla, gráfico, CSV, JSON).

## Metodología, límites y licencia

- Metodología y fuentes: `metodologia.html`.
- Son modelos **didácticos**: las magnitudes no están calibradas con datos reales y no deben leerse como pronósticos.
- Toda la aleatoriedad es un PRNG con semilla (mulberry32); cada corrida se reproduce con la semilla indicada.
- Texto y código: **CC BY-NC-SA 4.0** (ver `LICENSE`). © 2025–2026 Freddy V. Grey.
- Seguridad: ver `SECURITY.md`.

Sitios relacionados: [Más Carbono, Menos Silicio](https://fgreyv.github.io/mas-carbono-menos-silicio/) · [Atlas K](https://fgreyv.github.io/kolm3na-atlas/).

---

## English (short)

Interactive simulations of the **Kolm3na Model** (chapter 3 of *Más Carbono, Menos Silicio*): SIR ransomware propagation on networks, fire percolation threshold, awareness diffusion in an organization, and network science metrics. Static site, no dependencies, bilingual EN/ES, CSV/PNG export, seeded reproducibility. Run locally with `python3 -m http.server`; tests with `node --test tests/test_models.mjs` and `python3 tests/test_site.py` (Playwright). License CC BY-NC-SA 4.0.
