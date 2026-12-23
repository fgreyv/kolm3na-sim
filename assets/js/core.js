/* kolm3na-sim · núcleo: generadores de red, métricas y modelos (sin dependencias)
 * Se expone en window.K3 (navegador) o globalThis.K3 (Node, para pruebas). */
(function (root) {
  "use strict";

  /* ---------- PRNG determinista (mulberry32) ---------- */
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- grafos ---------- */
  function addEdge(adj, u, v) {
    if (u === v) return false;
    if (adj[u].indexOf(v) !== -1) return false;
    adj[u].push(v); adj[v].push(u);
    return true;
  }
  function edgeCount(adj) { let s = 0; for (const a of adj) s += a.length; return s / 2; }

  function generateER(n, avgDeg, rnd) {
    const adj = Array.from({ length: n }, () => []);
    const target = Math.min(Math.round(n * avgDeg / 2), Math.round(n * (n - 1) / 2));
    let guard = 0;
    while (edgeCount(adj) < target && guard < target * 25 + 100) {
      addEdge(adj, Math.floor(rnd() * n), Math.floor(rnd() * n));
      guard++;
    }
    return { n, adj, type: "er" };
  }

  function generateWS(n, k, p, rnd) {
    k = Math.max(2, Math.min(n - 1, k - (k % 2)));
    const adj = Array.from({ length: n }, () => []);
    const half = k / 2;
    for (let i = 0; i < n; i++) for (let j = 1; j <= half; j++) addEdge(adj, i, (i + j) % n);
    for (let i = 0; i < n; i++) for (let j = 1; j <= half; j++) {
      if (rnd() < p) {
        const old = (i + j) % n;
        const idx = adj[i].indexOf(old);
        if (idx === -1 || adj[i].length <= 1) continue;
        adj[i].splice(idx, 1);
        const idx2 = adj[old].indexOf(i); if (idx2 !== -1) adj[old].splice(idx2, 1);
        let t = Math.floor(rnd() * n), guard = 0;
        while ((t === i || adj[i].indexOf(t) !== -1) && guard < n) { t = Math.floor(rnd() * n); guard++; }
        if (t !== i && adj[i].indexOf(t) === -1) { adj[i].push(t); adj[t].push(i); }
        else { adj[i].push(old); adj[old].push(i); }
      }
    }
    return { n, adj, type: "ws" };
  }

  function generateBA(n, m, rnd) {
    m = Math.max(1, Math.min(m, n - 1));
    const adj = Array.from({ length: n }, () => []);
    for (let i = 0; i < m + 1 && i < n; i++)
      for (let j = i + 1; j < m + 1 && j < n; j++) addEdge(adj, i, j);
    for (let v = m + 1; v < n; v++) {
      const deg = adj.map(a => a.length);
      const total = deg.reduce((s, d) => s + d, 0);
      const chosen = new Set();
      let guard = 0;
      while (chosen.size < m && guard < m * 50) {
        let r = rnd() * total, acc = 0, pick = 0;
        for (let i = 0; i < v; i++) { acc += deg[i]; if (r <= acc) { pick = i; break; } }
        chosen.add(pick); guard++;
      }
      chosen.forEach(t => addEdge(adj, v, t));
    }
    return { n, adj, type: "ba" };
  }

  function generateGrid(cols, rows, density, rnd) {
    const total = cols * rows;
    const present = new Uint8Array(total);
    for (let i = 0; i < total; i++) present[i] = rnd() < density ? 1 : 0;
    const idx = new Int32Array(total).fill(-1);
    const pos = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (present[r * cols + c]) { idx[r * cols + c] = pos.length; pos.push({ x: c, y: r }); }
    }
    const adj = pos.map(() => []);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = idx[r * cols + c];
      if (a < 0) continue;
      if (c + 1 < cols && idx[r * cols + c + 1] >= 0) addEdge(adj, a, idx[r * cols + c + 1]);
      if (r + 1 < rows && idx[(r + 1) * cols + c] >= 0) addEdge(adj, a, idx[(r + 1) * cols + c]);
    }
    return { n: pos.length, adj, pos, cols, rows, type: "grid" };
  }

  /* ---------- métricas de red ---------- */
  function components(adj) {
    const n = adj.length, seen = new Uint8Array(n), out = [];
    for (let s = 0; s < n; s++) {
      if (seen[s]) continue;
      const comp = [], queue = [s]; seen[s] = 1;
      while (queue.length) {
        const u = queue.pop(); comp.push(u);
        for (const v of adj[u]) if (!seen[v]) { seen[v] = 1; queue.push(v); }
      }
      out.push(comp);
    }
    out.sort((a, b) => b.length - a.length);
    return out;
  }

  function bfsDistances(adj, src) {
    const n = adj.length, dist = new Int32Array(n).fill(-1);
    dist[src] = 0;
    const q = [src];
    for (let i = 0; i < q.length; i++) {
      const u = q[i];
      for (const v of adj[u]) if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    return dist;
  }

  function betweenness(adj) {
    const n = adj.length, cb = new Float64Array(n);
    for (let s = 0; s < n; s++) {
      const stack = [], pred = Array.from({ length: n }, () => []);
      const sigma = new Float64Array(n), dist = new Int32Array(n).fill(-1);
      sigma[s] = 1; dist[s] = 0;
      const q = [s];
      for (let qi = 0; qi < q.length; qi++) {
        const v = q[qi]; stack.push(v);
        for (const w of adj[v]) {
          if (dist[w] < 0) { dist[w] = dist[v] + 1; q.push(w); }
          if (dist[w] === dist[v] + 1) { sigma[w] += sigma[v]; pred[w].push(v); }
        }
      }
      const delta = new Float64Array(n);
      while (stack.length) {
        const w = stack.pop();
        for (const v of pred[w]) delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
        if (w !== s) cb[w] += delta[w];
      }
    }
    for (let i = 0; i < n; i++) cb[i] /= 2;
    return cb;
  }

  function closeness(adj) {
    const n = adj.length, out = new Float64Array(n);
    for (let s = 0; s < n; s++) {
      const d = bfsDistances(adj, s);
      let sum = 0, cnt = 0;
      for (let i = 0; i < n; i++) if (d[i] > 0) { sum += d[i]; cnt++; }
      out[s] = (cnt && sum) ? (cnt / sum) * (cnt / Math.max(1, n - 1)) : 0;
    }
    return out;
  }

  function clustering(adj) {
    const n = adj.length, out = new Float64Array(n);
    for (let u = 0; u < n; u++) {
      const nb = adj[u];
      if (nb.length < 2) continue;
      let links = 0;
      for (let i = 0; i < nb.length; i++)
        for (let j = i + 1; j < nb.length; j++)
          if (adj[nb[i]].indexOf(nb[j]) !== -1) links++;
      out[u] = (2 * links) / (nb.length * (nb.length - 1));
    }
    return out;
  }

  function kcore(adj) {
    const n = adj.length, deg = adj.map(a => a.length), core = new Int32Array(n);
    const removed = new Uint8Array(n);
    let maxDeg = deg.reduce((m, d) => Math.max(m, d), 0);
    for (let k = 0; k <= maxDeg; k++) {
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = 0; i < n; i++) {
          if (removed[i]) continue;
          if (deg[i] <= k) {
            removed[i] = 1; core[i] = k; changed = true;
            for (const v of adj[i]) if (!removed[v]) deg[v]--;
          }
        }
      }
    }
    for (let i = 0; i < n; i++) if (!removed[i]) core[i] = maxDeg;
    return core;
  }

  function avgPathLength(adj) {
    const comp = components(adj)[0];
    if (!comp || comp.length < 2) return NaN;
    const inComp = new Uint8Array(adj.length);
    comp.forEach(v => inComp[v] = 1);
    let sum = 0, pairs = 0;
    for (const s of comp) {
      const d = bfsDistances(adj, s);
      for (const t of comp) if (t > s && d[t] > 0) { sum += d[t]; pairs++; }
    }
    return pairs ? sum / pairs : NaN;
  }

  function removeNode(adj, idx) {
    const n = adj.length, map = new Int32Array(n).fill(-1);
    let m = 0;
    for (let i = 0; i < n; i++) if (i !== idx) map[i] = m++;
    const out = Array.from({ length: m }, () => []);
    for (let u = 0; u < n; u++) {
      if (u === idx) continue;
      for (const v of adj[u]) if (v !== idx && u < v) addEdge(out, map[u], map[v]);
    }
    return { n: m, adj: out, removed: idx };
  }

  /* ---------- modelo 1: virus en la red (SIR) ---------- */
  function newVirusState(graph, initialI, rnd) {
    const status = new Uint8Array(graph.n); // 0=S 1=I 2=R
    const idx = [];
    for (let i = 0; i < graph.n; i++) idx.push(i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const initial = Math.min(initialI, graph.n);
    const st = { graph, status, t: 0, ever: new Uint8Array(graph.n), everInfected: initial, peak: initial, history: [] };
    for (let i = 0; i < initial; i++) { status[idx[i]] = 1; st.ever[idx[i]] = 1; }
    st.history.push(virusCounts(st));
    return st;
  }

  function virusCounts(st) {
    const c = { S: 0, I: 0, R: 0, t: st.t };
    for (let i = 0; i < st.graph.n; i++) {
      const s = st.status[i];
      if (s === 0) c.S++; else if (s === 1) c.I++; else c.R++;
    }
    return c;
  }

  function virusStep(st, p, rnd) {
    const adj = st.graph.adj, n = st.graph.n, s = st.status;
    const infectedAtStart = [];
    for (let u = 0; u < n; u++) if (s[u] === 1) infectedAtStart.push(u);
    const toInfect = new Uint8Array(n);
    for (const u of infectedAtStart) {
      const nb = adj[u];
      for (let k = 0; k < nb.length; k++) {
        const v = nb[k];
        if (s[v] === 0 && rnd() < p.pSpread) toInfect[v] = 1;
      }
    }
    for (let v = 0; v < n; v++) if (toInfect[v]) {
      s[v] = 1;
      if (!st.ever[v]) { st.ever[v] = 1; st.everInfected++; }
    }
    for (const u of infectedAtStart) {
      if (rnd() < p.pCheck && rnd() < p.pRecover) {
        s[u] = (rnd() < p.pResist) ? 2 : 0;
      }
    }
    st.t++;
    const c = virusCounts(st);
    if (c.I > st.peak) st.peak = c.I;
    st.history.push(c);
    return c;
  }

  /* ---------- modelo 2: incendio en la red (percolación) ---------- */
  function fireRun(cols, rows, density, rnd) {
    const total = cols * rows;
    const tree = new Uint8Array(total);
    let trees = 0;
    for (let i = 0; i < total; i++) if (rnd() < density) { tree[i] = 1; trees++; }
    const burned = new Uint8Array(total);
    let frontier = [];
    for (let r = 0; r < rows; r++) { // borde izquierdo encendido
      const i = r * cols;
      if (tree[i]) { burned[i] = 1; frontier.push(i); }
    }
    let burnt = frontier.length;
    while (frontier.length) {
      const next = [];
      for (const i of frontier) {
        const c = i % cols, r = (i - c) / cols;
        const nb = [];
        if (c > 0) nb.push(i - 1);
        if (c < cols - 1) nb.push(i + 1);
        if (r > 0) nb.push(i - cols);
        if (r < rows - 1) nb.push(i + cols);
        for (const j of nb) if (tree[j] && !burned[j]) { burned[j] = 1; burnt++; next.push(j); }
      }
      frontier = next;
    }
    return { burnt, trees, fraction: trees ? burnt / trees : 0, tree, burned };
  }

  function fireSweep(cols, rows, densities, reps, seed) {
    const out = [];
    for (const d of densities) {
      const rnd = rng(seed + Math.round(d * 10000));
      let sum = 0;
      for (let r = 0; r < reps; r++) sum += fireRun(cols, rows, d, rnd).fraction;
      out.push({ density: d, mean: sum / reps });
    }
    return out;
  }

  /* ---------- modelo 3: conciencia (awareness) ---------- */
  function newAwarenessState(opts, rnd) {
    const cols = opts.cols, rows = opts.rows, n = cols * rows;
    const level = new Float64Array(n);
    for (let i = 0; i < n; i++) level[i] = rnd() * (opts.initialMax == null ? 3 : opts.initialMax); // 0..initialMax puntos al inicio
    const cells = new Map(); // cell index -> {nonUse}
    const centers = [];
    const initialCenters = Math.min(opts.initialCenters, n);
    for (let k = 0; k < initialCenters; k++) {
      const cell = Math.floor(rnd() * n);
      if (!cells.has(cell)) { cells.set(cell, { nonUse: 0, used: false }); centers.push(cell); }
    }
    const activist = new Uint8Array(n);
    const st = { cols, rows, n, level, cells, centers, activist, t: 0, history: [] };
    st.history.push(awarenessMetrics(st));
    return st;
  }

  function awarenessMetrics(st) {
    let sum = 0, inc = 0, con = 0, bi = 0, act = 0;
    for (let i = 0; i < st.n; i++) {
      const v = st.level[i];
      sum += v;
      if (v <= 5) inc++; else if (v <= 10) con++; else if (v <= 15) bi++; else act++;
    }
    return { t: st.t, avg: sum / st.n, inc, con, bi, act, centers: st.centers.length };
  }

  function awarenessStep(st, p, rnd) {
    const { cols, rows, n, level } = st;
    const R = Math.max(0, p.centerRadius == null ? 1 : p.centerRadius);
    // cobertura de cada centro (cuadrado de radio R)
    const coveredBy = new Map(); // cell -> [agentes]
    const coverOf = Array.from({ length: n }, () => []);
    for (const cell of st.centers) {
      const cr = Math.floor(cell / cols), cc = cell % cols, list = [];
      for (let dr = -R; dr <= R; dr++) for (let dc = -R; dc <= R; dc++) {
        const r = cr + dr, c = cc + dc;
        if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
        const i = r * cols + c;
        list.push(i); coverOf[i].push(cell);
      }
      coveredBy.set(cell, list);
    }
    const usedNow = new Set();
    const newLevel = Float64Array.from(level);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      const pDecay = p.pDecay == null ? 0.2 : p.pDecay;
      let delta = rnd() < pDecay ? -1 : 0; // sin interacción: puede perder 1 punto
      if (coverOf[i].length && rnd() < p.pUseCenter) {
        delta = 5; // centro de información
        for (const cell of coverOf[i]) usedNow.add(cell);
      } else {
        let informed = false;
        for (let dr = -1; dr <= 1 && !informed; dr++) for (let dc = -1; dc <= 1 && !informed; dc++) {
          if (!dr && !dc) continue;
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
          if (level[rr * cols + cc] > 10) informed = true; // bien informado o activista
        }
        if (informed && rnd() < p.pInfluence) delta = 1;
      }
      newLevel[i] = Math.min(p.maxLevel == null ? 20 : p.maxLevel, Math.max(0, level[i] + delta));
    }
    for (let i = 0; i < n; i++) {
      level[i] = newLevel[i];
      if (level[i] > 15 && !st.activist[i]) {
        st.activist[i] = 1;
        if (!st.cells.has(i) && st.centers.length < p.maxCenters) {
          st.cells.set(i, { nonUse: 0, used: false });
          st.centers.push(i);
        }
      }
    }
    // centros: se usan o caducan tras NON-USAGE-LIMIT ticks sin uso
    for (const cell of Array.from(st.centers)) {
      const info = st.cells.get(cell);
      if (!info) continue;
      if (usedNow.has(cell)) info.nonUse = 0;
      else info.nonUse++;
      if (info.nonUse > p.nonUsageLimit) {
        st.cells.delete(cell); st.centers.splice(st.centers.indexOf(cell), 1);
      }
    }
    st.t++;
    const m = awarenessMetrics(st);
    st.history.push(m);
    return m;
  }

  /* ---------- modelo 5: gemelo digital (escenarios sobre los 4 modelos) ---------- */
  const TWIN_SCENARIOS = [
    { id: "baseline" },
    { id: "segment", segmentationBoost: 40 },
    { id: "campaign", awareness: true, maturityBoost: 2 },
    { id: "patch", patch: true },
    { id: "knockout", knockout: true }
  ];
  const TWIN_AWARENESS_BASE = { pUseCenter: 0.25, centerRadius: 1, pInfluence: 0.6, pDecay: 0.2, nonUsageLimit: 10, maxCenters: 12, maxLevel: 20 };
  const TWIN_AWARENESS_CAMPAIGN = { pUseCenter: 0.4, centerRadius: 2, pInfluence: 0.7, pDecay: 0.1, nonUsageLimit: 20, maxCenters: 20, maxLevel: 20 };

  function twinGraph(profile, seg, rnd) {
    const n = profile.nodes;
    if (profile.topo === "grid") {
      const side = Math.max(6, Math.round(Math.sqrt(n)));
      return generateGrid(side, side, Math.max(0.2, 0.9 * (1 - seg / 200)), rnd);
    }
    let g;
    if (profile.topo === "er") g = generateER(n, profile.avgDeg, rnd);
    else if (profile.topo === "ws") g = generateWS(n, 6, 0.1, rnd);
    else g = generateBA(n, 3, rnd);
    if (seg > 0) {
      const keep = 1 - seg / 200;
      const adj = Array.from({ length: g.n }, () => []);
      for (let u = 0; u < g.n; u++) for (const v of g.adj[u]) if (v > u && rnd() < keep) addEdge(adj, u, v);
      g = { n: g.n, adj, type: g.type };
    }
    return g;
  }

  function twinScenario(profile, scenario, reps) {
    const seg = Math.max(0, Math.min(100, profile.segmentation + (scenario.segmentationBoost || 0)));
    const maturity = Math.max(0, Math.min(5, profile.maturity + (scenario.maturityBoost || 0)));
    const side = Math.max(6, Math.round(Math.sqrt(profile.nodes)));
    const gridDensity = Math.max(0.2, 0.8 * (1 - seg / 200));
    const acc = { ever: 0, peak: 0, burned: 0, avg: 0, activists: 0, largestPct: 0, pathSum: 0, pathN: 0 };
    for (let r = 0; r < reps; r++) {
      const seed = profile.seed * 1000 + r * 7 + 1;
      const g = twinGraph(profile, seg, rng(seed));
      let target = g.adj;
      if (scenario.knockout && g.n > 2) {
        const bet = betweenness(g.adj);
        let best = 0;
        for (let i = 1; i < g.n; i++) if (bet[i] > bet[best]) best = i;
        target = removeNode(g.adj, best).adj;
      }
      const c2 = components(target);
      acc.largestPct += target.length ? (100 * c2[0].length) / target.length : 0;
      const ap = avgPathLength(target);
      if (isFinite(ap)) { acc.pathSum += ap; acc.pathN++; }
      // virus
      const pV = { pSpread: 0.2, pCheck: 0.5, pRecover: scenario.patch ? 0.7 : 0.5, pResist: scenario.patch ? 0.95 : 0.7 };
      const v = newVirusState(g, Math.max(1, Math.round(g.n * 0.03)), rng(seed + 1));
      const rv = rng(seed + 2);
      for (let t = 0; t < 50; t++) {
        if (v.history[v.history.length - 1].I === 0) break;
        virusStep(v, pV, rv);
      }
      acc.ever += (100 * v.everInfected) / g.n;
      acc.peak += (100 * v.peak) / g.n;
      // incendio (malla propia del tamaño del perfil)
      acc.burned += 100 * fireRun(side, side, gridDensity, rng(seed + 3)).fraction;
      // conciencia
      const aOpts = {
        cols: side, rows: side,
        initialCenters: scenario.awareness ? 3 : Math.max(1, Math.floor(maturity / 2)),
        initialMax: scenario.awareness ? maturity + 1 : Math.max(1, maturity)
      };
      const st = newAwarenessState(aOpts, rng(seed + 4));
      const pa = Object.assign({}, scenario.awareness ? TWIN_AWARENESS_CAMPAIGN : TWIN_AWARENESS_BASE);
      const ra = rng(seed + 5);
      for (let t = 0; t < 40; t++) awarenessStep(st, pa, ra);
      const m = awarenessMetrics(st);
      acc.avg += m.avg;
      acc.activists += (100 * m.act) / st.n;
    }
    return {
      id: scenario.id,
      ever: acc.ever / reps, peak: acc.peak / reps, burned: acc.burned / reps,
      avg: acc.avg / reps, activists: acc.activists / reps,
      largestPct: acc.largestPct / reps, path: acc.pathN ? acc.pathSum / acc.pathN : NaN
    };
  }

  function twinRunAll(profile) {
    const reps = Math.max(1, Math.min(60, profile.reps || 20));
    return TWIN_SCENARIOS.map(s => twinScenario(profile, s, reps));
  }

  root.K3 = {
    rng, generateER, generateWS, generateBA, generateGrid,
    components, bfsDistances, betweenness, closeness, clustering, kcore, avgPathLength, removeNode,
    newVirusState, virusStep, virusCounts,
    fireRun, fireSweep,
    newAwarenessState, awarenessStep, awarenessMetrics,
    twin: { scenarios: TWIN_SCENARIOS, run: twinScenario, runAll: twinRunAll }
  };
})(typeof window !== "undefined" ? window : globalThis);
