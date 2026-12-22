/* kolm3na-sim · i18n EN/ES (EN por defecto; guarda preferencia en localStorage 'k3-lang') */
(function (root) {
  "use strict";
  const S = {
    en: {
      "site.title": "Kolm3na Sim · Simulations of the Kolm3na Model",
      "nav.home": "Home", "nav.virus": "Virus", "nav.fire": "Fire", "nav.awareness": "Awareness",
      "nav.networks": "Networks", "nav.method": "Methodology",
      "footer.license": "Text and code: CC BY-NC-SA 4.0 · Freddy V. Grey",
      "footer.book": "Book", "footer.atlas": "Atlas K",
      "preset.title": "Scenarios from the book",
      "preset.virus.late": "Late detection", "preset.virus.noimm": "Without immunity", "preset.virus.fast": "Fast spread",
      "preset.fire.low": "Low density (55%)", "preset.fire.crit": "Critical (59%)", "preset.fire.high": "High density (70%)",
      "preset.aware.one": "Single campaign", "preset.aware.sustained": "Sustained culture",
      "preset.net.ba": "Scale-free", "preset.net.er": "Random", "preset.net.ws": "Small-world", "preset.net.grid": "Grid",
      "ctrl.seed": "Seed", "ctrl.speed": "Speed (steps/frame)",
      "btn.start": "Start", "btn.pause": "Pause", "btn.step": "Step", "btn.reset": "Reset",
      "btn.csv": "Download CSV", "btn.png": "Download PNG", "btn.generate": "Generate",
      "btn.sweep": "Run sweep", "btn.restore": "Restore network",
      "legend.susceptible": "Susceptible", "legend.infected": "Infected", "legend.resistant": "Resistant",
      "chart.tick": "Tick",
      "topo.er": "Erdős–Rényi (random)", "topo.ws": "Watts–Strogatz (small-world)",
      "topo.ba": "Barabási–Albert (scale-free)", "topo.grid": "Grid (local)",
      "home.h1": "Simulations of the Kolm3na Model",
      "home.lead": "Interactive models from chapter 3 of <em>Más Carbono, Menos Silicio</em>: multi-agent based simulation (MABS), digital twins and network science applied to cybersecurity.",
      "home.modules": "Modules",
      "card.virus.tag": "Model 1 · MABS", "card.virus.t": "Virus on the network",
      "card.virus.d": "SIR propagation of ransomware on a corporate network: topology, late detection, recovery and resistance. Adapted from Stonedahl &amp; Wilensky (2008).",
      "card.fire.tag": "Model 2 · Percolation", "card.fire.t": "Fire on the network",
      "card.fire.d": "How connection density drives propagation: the critical threshold near 59% and why segmentation matters. Adapted from Wilensky (1997).",
      "card.aware.tag": "Model 3 · Culture", "card.aware.t": "Awareness",
      "card.aware.d": "Awareness diffusion in an organization: unaware → aware → well informed → activist, information centers that multiply and expire. Adapted from Felsen &amp; Wilensky (2007).",
      "card.net.tag": "Model 4 · Networks", "card.net.t": "Network science",
      "card.net.d": "Structure of the corporate network: degree, betweenness, closeness, clustering, k-core and what happens when a node falls.",
      "card.open": "Open simulation →",
      "home.about": "Where do these models come from?",
      "home.about.p": "All four modules are adaptations of classic NetLogo models reinterpreted in chapter 3 (<em>Complexity sciences</em>) of <em>Más Carbono, Menos Silicio. Cuaderno uno: Modelo Kolm3na</em>. They are for education and reflection; they do not produce predictions.",
      "home.also": "Companion sites:",

      "virus.h1": "Virus on the network",
      "virus.lead": "Each node is a device (computer, server). States: susceptible (S), infected (I), resistant (R). Each tick, infected nodes try to infect susceptible neighbours; detection is periodic and late; recovery may leave immunity.",
      "virus.nodes": "Nodes", "virus.topo": "Topology", "virus.avgdeg": "Average degree",
      "virus.k": "Neighbours k (Watts–Strogatz)", "virus.m": "New edges per node m (Barabási–Albert)",
      "virus.initial": "Initial outbreak", "virus.spread": "Spread chance",
      "virus.check": "Detection frequency", "virus.recover": "Recovery chance",
      "virus.resist": "Gain resistance after recovery",
      "virus.m.S": "Susceptible", "virus.m.I": "Infected", "virus.m.R": "Resistant",
      "virus.m.peak": "Peak infected", "virus.m.ever": "Ever infected", "virus.m.tick": "Tick",
      "virus.chart": "Susceptible / Infected / Resistant over time",
      "virus.status.extinct": "Outbreak over at tick {t}: {pct}% of devices were infected at least once.",
      "virus.note": "Parameters follow the book's reading of the NetLogo model <em>Virus on a Network</em>: VIRUS-SPREAD-CHANCE, VIRUS-CHECK-FREQUENCY, RECOVERY-CHANCE and GAIN-RESISTANCE-CHANCE. Seed fixes the random sequence so a run can be reproduced.",

      "fire.h1": "Fire on the network",
      "fire.lead": "A grid of cells is a flat network where each cell is a device. Devices exist with a given density; ransomware enters from the left edge and spreads to occupied neighbours. Below the critical density (~59%) the outbreak stays local; above it, it burns almost everything.",
      "fire.grid": "Grid size (cells per side)", "fire.density": "Device density",
      "fire.m.trees": "Devices present", "fire.m.burned": "Burned",
      "fire.m.crit": "Critical density (this sweep)", "fire.chart": "Burned fraction vs. density",
      "fire.sweep.reps": "Repetitions per density", "fire.status.sweeping": "Sweeping densities…",
      "fire.status.done": "Sweep finished",
      "fire.note": "The sweep runs the model many times at evenly spaced densities and marks where the burned fraction crosses 50%. On a square grid the theoretical site percolation threshold is 0.5927.",
      "fire.m.burnedPct": "% of devices burned",

      "awareness.h1": "Awareness in the organization",
      "awareness.lead": "An office of employees on a grid. Each person has a cybersecurity awareness level (0–20): unaware (≤5), aware (≤10), well informed (≤15), activist (&gt;15). Information centers give +5 points; a peer who is well informed or activist gives +1; with no interaction, 1 point may be lost. Activists create new information centers; centers expire if unused.",
      "awareness.size": "Grid size (side)", "awareness.centers": "Initial information centers",
      "awareness.use": "Probability of using a center", "awareness.radius": "Center reach (radius)",
      "awareness.influence": "Peer influence probability", "awareness.decay": "Decay without interaction (% per tick)",
      "awareness.limit": "NON-USAGE-LIMIT (ticks)",
      "awareness.maxcenters": "Maximum centers",
      "awareness.m.avg": "Average level", "awareness.m.inc": "Unaware (≤5)", "awareness.m.con": "Aware (≤10)",
      "awareness.m.bi": "Well informed (≤15)", "awareness.m.act": "Activists (&gt;15)",
      "awareness.m.centers": "Active centers", "awareness.m.tick": "Tick",
      "awareness.chart": "Average awareness over time",
      "awareness.legend.avg": "Average level", "awareness.legend.act": "Activists",
      "awareness.status.centers": "Active centers: {c}",
      "awareness.note": "Adaptation of the NetLogo <em>Urban Suite – Awareness</em> model (Felsen &amp; Wilensky, 2007) as described in chapter 3. Levels are capped at 20 to keep the average readable.",

      "net.h1": "Network science applied",
      "net.lead": "Generate a corporate network and inspect its structure: centrality, clustering, k-core and path lengths. Click a node to knock it out (simulate a server or team falling) and see how the network fragments.",
      "net.n": "Nodes", "net.topo": "Topology", "net.avgdeg": "Average degree",
      "net.generate": "New network",
      "net.m.n": "Nodes", "net.m.edges": "Edges", "net.m.avgdeg": "Average degree",
      "net.m.comps": "Components", "net.m.largest": "Largest component", "net.m.path": "Average path length",
      "net.m.cluster": "Mean clustering", "net.m.kcore": "Max k-core", "net.m.between": "Top betweenness",
      "net.table": "Top nodes by betweenness centrality",
      "net.th.node": "Node", "net.th.deg": "Degree", "net.th.bet": "Betweenness",
      "net.th.close": "Closeness", "net.th.clus": "Clustering", "net.th.core": "k-core",
      "net.status.click": "Click a node to remove it. Removed: —",
      "net.status.removed": "Removed node {id}: largest component {pct}% of nodes, components: {comps}",
      "net.status.restored": "Network restored",
      "net.note": "Betweenness uses Brandes' algorithm. Closeness is the mean inverse distance to reachable nodes. Clustering is the local clustering coefficient per node; k-core is the core number from peeling.",

      "method.h1": "Methodology and sources",
      "method.lead": "What each module implements, its parameters and where it comes from in the book.",
      "method.m1.t": "1 · Virus on the network (SIR)",
      "method.m1.p": "States S/I/R. Per tick: each infected node attempts to infect each susceptible neighbour with probability <code>spread</code>; each infected node (present at the start of the tick) is detected with probability <code>detection</code> and, if detected, recovers with <code>recovery</code>; a recovered device becomes resistant with <code>resistance</code>, otherwise susceptible again. Topologies: Erdős–Rényi random graph, Watts–Strogatz small-world, Barabási–Albert scale-free, and grid.",
      "method.m2.t": "2 · Fire on the network (percolation)",
      "method.m2.p": "Square grid of cells; each cell is a device present with probability <code>density</code>. Ignition: all present cells on the left edge. Spread to 4-neighbours. Sweep: for each density, many repetitions; the reported value is the mean fraction of present devices burned. The critical density is where that mean crosses 0.5 (linear interpolation).",
      "method.m3.t": "3 · Awareness",
      "method.m3.p": "One employee per grid cell. Awareness level 0–20. Per tick, an employee within reach of an information center uses it with probability <code>use</code> (+5 points); otherwise, if a neighbouring employee is well informed or activist, gains +1 with probability <code>influence</code>; with no interaction, loses 1 point with probability <code>decay</code>. When someone passes 15, they become an activist and create a center (bounded by the maximum). A center that goes more than <code>NON-USAGE-LIMIT</code> ticks without use disappears. Bands: ≤5 unaware, ≤10 aware, ≤15 well informed, &gt;15 activist.",
      "method.m4.t": "4 · Network science",
      "method.m4.p": "Degree; betweenness (Brandes, undirected, unweighted); closeness (mean inverse distance over reachable nodes); local clustering coefficient; k-core numbers by peeling; connected components; average path length of the largest component (BFS from every node).",
      "method.presets.t": "Scenarios from the book (presets)",
      "method.presets.p": "Each simulation page has preset buttons that reproduce the scenarios listed in chapter 3: late detection, without immunity and fast spread (virus); densities 55%, 59% and 70% (fire); single campaign vs. sustained culture (awareness); scale-free, random, small-world and grid topologies (networks). A preset only sets the controls; the model, the seed handling and the tests are the same.",
      "method.src": "Primary source",
      "method.src.p": "Grey, F. V. (2025). <em>Más Carbono, Menos Silicio. Cuaderno uno: Modelo Kolm3na</em>. Chapter 3, «Ciencias de la complejidad en el Modelo Kolm3na», section «En función del presente aparece el futuro»: NetLogo models <em>Virus on a Network</em> (Stonedahl &amp; Wilensky, 2008), <em>Fire</em> (Wilensky, 1997) and <em>Urban Suite – Awareness</em> (Felsen &amp; Wilensky, 2007), and the MABS / digital twins / network science framework.",
      "method.limits": "Limits and honest use",
      "method.limits.p": "These are teaching models: magnitudes are not calibrated with real corporate data and must not be read as forecasts. Every result is reproducible from the seed shown in each page. All randomness is a seeded PRNG (mulberry32); no data leaves the browser."
    },
    es: {
      "site.title": "Kolm3na Sim · Simulaciones del Modelo Kolm3na",
      "nav.home": "Inicio", "nav.virus": "Virus", "nav.fire": "Fuego", "nav.awareness": "Conciencia",
      "nav.networks": "Redes", "nav.method": "Metodología",
      "footer.license": "Texto y código: CC BY-NC-SA 4.0 · Freddy V. Grey",
      "footer.book": "Libro", "footer.atlas": "Atlas K",
      "preset.title": "Escenarios del libro",
      "preset.virus.late": "Detección tardía", "preset.virus.noimm": "Sin inmunidad", "preset.virus.fast": "Contagio rápido",
      "preset.fire.low": "Densidad baja (55%)", "preset.fire.crit": "Crítica (59%)", "preset.fire.high": "Densidad alta (70%)",
      "preset.aware.one": "Campaña única", "preset.aware.sustained": "Cultura sostenida",
      "preset.net.ba": "Libre de escala", "preset.net.er": "Aleatoria", "preset.net.ws": "Mundo pequeño", "preset.net.grid": "Malla",
      "ctrl.seed": "Semilla", "ctrl.speed": "Velocidad (pasos/cuadro)",
      "btn.start": "Iniciar", "btn.pause": "Pausar", "btn.step": "Paso", "btn.reset": "Reiniciar",
      "btn.csv": "Descargar CSV", "btn.png": "Descargar PNG", "btn.generate": "Generar",
      "btn.sweep": "Hacer barrido", "btn.restore": "Restaurar red",
      "legend.susceptible": "Susceptible", "legend.infected": "Infectado", "legend.resistant": "Resistente",
      "chart.tick": "Paso",
      "topo.er": "Erdős–Rényi (aleatoria)", "topo.ws": "Watts–Strogatz (mundo pequeño)",
      "topo.ba": "Barabási–Albert (libre de escala)", "topo.grid": "Malla (local)",
      "home.h1": "Simulaciones del Modelo Kolm3na",
      "home.lead": "Modelos interactivos del capítulo 3 de <em>Más Carbono, Menos Silicio</em>: simulación basada en multiagentes (MABS), gemelos digitales y ciencia de redes aplicadas a la ciberseguridad.",
      "home.modules": "Módulos",
      "card.virus.tag": "Modelo 1 · MABS", "card.virus.t": "Virus en la red",
      "card.virus.d": "Propagación SIR de un ransomware en una red corporativa: topología, detección tardía, recuperación y resistencia. Adaptado de Stonedahl y Wilensky (2008).",
      "card.fire.tag": "Modelo 2 · Percolación", "card.fire.t": "Incendio en la red",
      "card.fire.d": "Cómo la densidad de conexiones define la propagación: el umbral crítico cerca del 59% y por qué importa la segmentación. Adaptado de Wilensky (1997).",
      "card.aware.tag": "Modelo 3 · Cultura", "card.aware.t": "Conciencia",
      "card.aware.d": "Difusión de la conciencia en la organización: inconsciente → consciente → bien informado → activista, centros de información que se multiplican y caducan. Adaptado de Felsen y Wilensky (2007).",
      "card.net.tag": "Modelo 4 · Redes", "card.net.t": "Ciencia de redes",
      "card.net.d": "Estructura de la red corporativa: grado, intermediación, cercanía, clustering, k-core y qué pasa cuando cae un nodo.",
      "card.open": "Abrir simulación →",
      "home.about": "¿De dónde vienen estos modelos?",
      "home.about.p": "Los cuatro módulos son adaptaciones de modelos clásicos de NetLogo reinterpretados en el capítulo 3 (<em>Ciencias de la complejidad</em>) de <em>Más Carbono, Menos Silicio. Cuaderno uno: Modelo Kolm3na</em>. Son para educación y reflexión; no producen predicciones.",
      "home.also": "Sitios hermanos:",

      "virus.h1": "Virus en la red",
      "virus.lead": "Cada nodo es un dispositivo (equipo, servidor). Estados: susceptible (S), infectado (I), resistente (R). En cada paso, los infectados intentan contagiar a sus vecinos susceptibles; la detección es periódica y tardía; la recuperación puede dejar inmunidad.",
      "virus.nodes": "Nodos", "virus.topo": "Topología", "virus.avgdeg": "Grado promedio",
      "virus.k": "Vecinos k (Watts–Strogatz)", "virus.m": "Enlaces nuevos por nodo m (Barabási–Albert)",
      "virus.initial": "Brote inicial", "virus.spread": "Probabilidad de contagio",
      "virus.check": "Frecuencia de detección", "virus.recover": "Probabilidad de recuperación",
      "virus.resist": "Ganar resistencia tras recuperarse",
      "virus.m.S": "Susceptibles", "virus.m.I": "Infectados", "virus.m.R": "Resistentes",
      "virus.m.peak": "Pico de infectados", "virus.m.ever": "Infectados alguna vez", "virus.m.tick": "Paso",
      "virus.chart": "Susceptibles / Infectados / Resistentes en el tiempo",
      "virus.status.extinct": "Brote terminado en el paso {t}: el {pct}% de los dispositivos se infectó al menos una vez.",
      "virus.note": "Los parámetros siguen la lectura del libro del modelo de NetLogo <em>Virus on a Network</em>: VIRUS-SPREAD-CHANCE, VIRUS-CHECK-FREQUENCY, RECOVERY-CHANCE y GAIN-RESISTANCE-CHANCE. La semilla fija la secuencia aleatoria para poder reproducir una corrida.",

      "fire.h1": "Incendio en la red",
      "fire.lead": "Una malla de celdas es una red plana donde cada celda es un dispositivo. Los dispositivos existen con cierta densidad; el ransomware entra por el borde izquierdo y avanza a los vecinos ocupados. Bajo la densidad crítica (~59%) el brote queda local; sobre ella, se quema casi todo.",
      "fire.grid": "Tamaño de la malla (celdas por lado)", "fire.density": "Densidad de dispositivos",
      "fire.m.trees": "Dispositivos presentes", "fire.m.burned": "Quemados",
      "fire.m.crit": "Densidad crítica (este barrido)", "fire.chart": "Fracción quemada vs. densidad",
      "fire.sweep.reps": "Repeticiones por densidad", "fire.status.sweeping": "Barriendo densidades…",
      "fire.status.done": "Barrido terminado",
      "fire.note": "El barrido corre el modelo muchas veces en densidades equiespaciadas y marca dónde la fracción quemada cruza 0,5. En una malla cuadrada el umbral teórico de percolación de sitio es 0,5927.",
      "fire.m.burnedPct": "% de dispositivos quemados",

      "awareness.h1": "Conciencia en la organización",
      "awareness.lead": "Una oficina de empleados en una malla. Cada persona tiene un nivel de conciencia en ciberseguridad (0–20): inconsciente (≤5), consciente (≤10), bien informado (≤15), activista (&gt;15). Los centros de información dan +5 puntos; un compañero bien informado o activista da +1; sin interacción puede perder 1 punto. Los activistas crean nuevos centros de información; los centros caducan si no se usan.",
      "awareness.size": "Tamaño de la malla (lado)", "awareness.centers": "Centros de información iniciales",
      "awareness.use": "Probabilidad de usar un centro", "awareness.radius": "Alcance del centro (radio)",
      "awareness.influence": "Probabilidad de influencia de pares",
      "awareness.decay": "Pérdida sin interacción (% por paso)", "awareness.limit": "NON-USAGE-LIMIT (pasos)",
      "awareness.maxcenters": "Máximo de centros",
      "awareness.m.avg": "Nivel promedio", "awareness.m.inc": "Inconscientes (≤5)", "awareness.m.con": "Conscientes (≤10)",
      "awareness.m.bi": "Bien informados (≤15)", "awareness.m.act": "Activistas (&gt;15)",
      "awareness.m.centers": "Centros activos", "awareness.m.tick": "Paso",
      "awareness.chart": "Conciencia promedio en el tiempo",
      "awareness.legend.avg": "Nivel promedio", "awareness.legend.act": "Activistas",
      "awareness.status.centers": "Centros activos: {c}",
      "awareness.note": "Adaptación del modelo de NetLogo <em>Urban Suite – Awareness</em> (Felsen y Wilensky, 2007) según se describe en el capítulo 3. Los niveles se topan en 20 para que el promedio sea legible.",

      "net.h1": "Ciencia de redes aplicada",
      "net.lead": "Genere una red corporativa e inspeccione su estructura: centralidad, clustering, k-core y distancias. Haga clic en un nodo para sacarlo de la red (simular la caída de un servidor o equipo) y ver cómo se fragmenta.",
      "net.n": "Nodos", "net.topo": "Topología", "net.avgdeg": "Grado promedio",
      "net.generate": "Nueva red",
      "net.m.n": "Nodos", "net.m.edges": "Enlaces", "net.m.avgdeg": "Grado promedio",
      "net.m.comps": "Componentes", "net.m.largest": "Mayor componente", "net.m.path": "Distancia media",
      "net.m.cluster": "Clustering medio", "net.m.kcore": "k-core máximo", "net.m.between": "Mayor intermediación",
      "net.table": "Nodos con mayor intermediación (betweenness)",
      "net.th.node": "Nodo", "net.th.deg": "Grado", "net.th.bet": "Intermediación",
      "net.th.close": "Cercanía", "net.th.clus": "Clustering", "net.th.core": "k-core",
      "net.status.click": "Haga clic en un nodo para quitarlo. Quitado: —",
      "net.status.removed": "Nodo quitado {id}: mayor componente {pct}% de los nodos, componentes: {comps}",
      "net.status.restored": "Red restaurada",
      "net.note": "La intermediación usa el algoritmo de Brandes. La cercanía es la media del inverso de la distancia a los nodos alcanzables. El clustering es el coeficiente local por nodo; el k-core es el número de núcleo por pelado.",

      "method.h1": "Metodología y fuentes",
      "method.lead": "Qué implementa cada módulo, sus parámetros y de dónde viene en el libro.",
      "method.m1.t": "1 · Virus en la red (SIR)",
      "method.m1.p": "Estados S/I/R. Por paso: cada nodo infectado intenta contagiar a cada vecino susceptible con probabilidad <code>spread</code>; cada nodo infectado (presente al inicio del paso) se detecta con probabilidad <code>detection</code> y, si se detecta, se recupera con <code>recovery</code>; un dispositivo recuperado queda resistente con <code>resistance</code>, si no, vuelve a susceptible. Topologías: Erdős–Rényi, Watts–Strogatz, Barabási–Albert y malla.",
      "method.m2.t": "2 · Incendio en la red (percolación)",
      "method.m2.p": "Malla cuadrada de celdas; cada celda es un dispositivo presente con probabilidad <code>density</code>. Encendido: todas las celdas presentes del borde izquierdo. Contagio a 4 vecinos. Barrido: para cada densidad, muchas repeticiones; el valor informado es la fracción media de dispositivos presentes quemados. La densidad crítica es donde esa media cruza 0,5 (interpolación lineal).",
      "method.m3.t": "3 · Conciencia",
      "method.m3.p": "Un empleado por celda. Nivel 0–20. Por paso, un empleado en el alcance de un centro de información lo usa con probabilidad <code>use</code> (+5); si no, si tiene un vecino bien informado o activista, gana +1 con probabilidad <code>influence</code>; sin interacción, pierde 1 punto con probabilidad <code>decay</code>. Al pasar 15 se vuelve activista y crea un centro (acotado por el máximo). Un centro que pasa más de <code>NON-USAGE-LIMIT</code> pasos sin uso desaparece. Tramas: ≤5 inconsciente, ≤10 consciente, ≤15 bien informado, &gt;15 activista.",
      "method.m4.t": "4 · Ciencia de redes",
      "method.m4.p": "Grado; intermediación (Brandes, no dirigida, sin pesos); cercanía (media del inverso de la distancia a nodos alcanzables); coeficiente de clustering local; números de k-core por pelado; componentes conexas; distancia media de la mayor componente (BFS desde cada nodo).",
      "method.presets.t": "Escenarios del libro (presets)",
      "method.presets.p": "Cada página de simulación trae botones de escenario que reproducen los casos listados en el capítulo 3: detección tardía, sin inmunidad y contagio rápido (virus); densidades 55%, 59% y 70% (incendio); campaña única vs. cultura sostenida (conciencia); topologías libre de escala, aleatoria, mundo pequeño y malla (redes). Un preset solo fija los controles; el modelo, el manejo de la semilla y las pruebas son los mismos.",
      "method.src": "Fuente principal",
      "method.src.p": "Grey, F. V. (2025). <em>Más Carbono, Menos Silicio. Cuaderno uno: Modelo Kolm3na</em>. Capítulo 3, «Ciencias de la complejidad en el Modelo Kolm3na», sección «En función del presente aparece el futuro»: modelos de NetLogo <em>Virus on a Network</em> (Stonedahl y Wilensky, 2008), <em>Fire</em> (Wilensky, 1997) y <em>Urban Suite – Awareness</em> (Felsen y Wilensky, 2007), y el marco MABS / gemelos digitales / ciencia de redes.",
      "method.limits": "Límites y uso honesto",
      "method.limits.p": "Son modelos didácticos: las magnitudes no están calibradas con datos reales de empresas y no deben leerse como pronósticos. Cada resultado es reproducible con la semilla que muestra cada página. Toda la aleatoriedad es un PRNG con semilla (mulberry32); ningún dato sale del navegador."
    }
  };
  let lang = "en";
  try {
    const q = new URLSearchParams(root.location.search).get("lang");
    if (q === "es" || q === "en") lang = q;
    else {
      const saved = root.localStorage.getItem("k3-lang");
      if (saved === "es" || saved === "en") lang = saved;
    }
  } catch (e) { /* almacenamiento no disponible */ }

  function t(key) {
    return (S[lang] && S[lang][key]) || S.en[key] || "";
  }
  function apply() {
    document.documentElement.lang = lang;
    document.title = t("site.title");
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    document.querySelectorAll("[data-i18n-attr]").forEach(el => {
      const [attr, key] = el.getAttribute("data-i18n-attr").split(":");
      el.setAttribute(attr, t(key));
    });
    document.querySelectorAll(".langsw button").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    document.dispatchEvent(new CustomEvent("k3:lang", { detail: lang }));
  }
  function setLang(l) {
    lang = l;
    try { root.localStorage.setItem("k3-lang", l); } catch (e) {}
    const u = new URL(root.location.href);
    if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(null, "", u.toString()); }
    apply();
  }
  root.K3i18n = { t, apply, setLang, get lang() { return lang; } };
})(window);
