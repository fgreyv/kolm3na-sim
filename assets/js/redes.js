/* kolm3na-sim · página Ciencia de redes aplicada */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const t = k => K3i18n.t(k);
  let cur = null, layout = [], hitPos = [], removedNote = null;
  let cache = null;

  function readParams() {
    return {
      topo: $("r-topo").value, n: +$("r-n").value, deg: +$("r-deg").value,
      k: +$("r-k").value, m: +$("r-m").value, seed: +$("r-seed").value
    };
  }
  function syncOutputs() {
    $("o-n").textContent = $("r-n").value;
    $("o-deg").textContent = $("r-deg").value;
    $("o-k").textContent = $("r-k").value;
    $("o-m").textContent = $("r-m").value;
    $("o-seed").textContent = $("r-seed").value;
    const topo = $("r-topo").value;
    $("wrap-deg").hidden = topo !== "er";
    $("wrap-k").hidden = topo !== "ws";
    $("wrap-m").hidden = topo !== "ba";
  }
  function makeLayout(c) {
    if (c.type === "grid") {
      return c.gridPos.map(q => ({
        x: q.x / Math.max(1, c.cols - 1), y: q.y / Math.max(1, c.rows - 1)
      }));
    }
    const out = [];
    for (let i = 0; i < c.adj.length; i++) {
      const a = (2 * Math.PI * i) / c.adj.length;
      out.push({ x: 0.5 + 0.46 * Math.cos(a), y: 0.5 + 0.46 * Math.sin(a) });
    }
    return out;
  }
  function build() {
    const p = readParams();
    const r = K3.rng(p.seed);
    let g;
    if (p.topo === "er") g = K3.generateER(p.n, p.deg, r);
    else if (p.topo === "ws") g = K3.generateWS(p.n, p.k, 0.1, r);
    else if (p.topo === "ba") g = K3.generateBA(p.n, p.m, r);
    else {
      const side = Math.round(Math.sqrt(p.n));
      g = K3.generateGrid(side, side, 0.7, r);
    }
    cur = {
      adj: g.adj, ids: Array.from({ length: g.n }, (_, i) => i),
      type: g.type, cols: g.cols, rows: g.rows, gridPos: g.pos
    };
    layout = makeLayout(cur);
    removedNote = null;
    compute(); draw(); setStatus(t("net.status.click"));
  }
  function compute() {
    const adj = cur.adj, n = adj.length;
    let edges = 0;
    for (const a of adj) edges += a.length;
    edges /= 2;
    const comps = K3.components(adj);
    const largest = comps.length ? comps[0].length : 0;
    const bet = K3.betweenness(adj);
    const clo = K3.closeness(adj);
    const clu = K3.clustering(adj);
    const core = K3.kcore(adj);
    const path = K3.avgPathLength(adj);
    let maxBet = 0, maxBetI = 0;
    for (let i = 0; i < n; i++) if (bet[i] > maxBet) { maxBet = bet[i]; maxBetI = i; }
    let meanClu = 0, maxCore = 0, maxDeg = 0;
    for (let i = 0; i < n; i++) {
      meanClu += clu[i]; if (core[i] > maxCore) maxCore = core[i];
      if (adj[i].length > maxDeg) maxDeg = adj[i].length;
    }
    meanClu = n ? meanClu / n : 0;
    cache = { n, edges, comps: comps.length, largest, path, meanClu, maxCore, bet, clo, clu, core, maxBetI };
    $("m-n").textContent = n;
    $("m-edges").textContent = edges;
    $("m-avgdeg").textContent = n ? (2 * edges / n).toFixed(2) : "0";
    $("m-comps").textContent = comps.length;
    $("m-largest").textContent = n ? Math.round((100 * largest) / n) + "%" : "0%";
    $("m-path").textContent = isFinite(path) ? path.toFixed(2) : "–";
    $("m-cluster").textContent = meanClu.toFixed(3);
    $("m-kcore").textContent = maxCore;
    $("m-bet").textContent = n ? "#" + cur.ids[maxBetI] + " (" + maxBet.toFixed(1) + ")" : "–";
    // tabla: top 8 por intermediación
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => bet[b] - bet[a]).slice(0, 8);
    const tb = $("tbl").querySelector("tbody");
    tb.textContent = "";
    order.forEach(i => {
      const tr = document.createElement("tr");
      [String(cur.ids[i]), String(adj[i].length), bet[i].toFixed(1), clo[i].toFixed(3), clu[i].toFixed(3), String(core[i])]
        .forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    });
  }
  function draw() {
    const c = K3Charts.prep($("net")), ctx = c.ctx;
    ctx.clearRect(0, 0, c.w, c.h);
    const pad = 22;
    hitPos = layout.map(p => ({ x: pad + p.x * (c.w - 2 * pad), y: pad + p.y * (c.h - 2 * pad) }));
    const adj = cur.adj;
    ctx.strokeStyle = c.c.line; ctx.lineWidth = 0.7; ctx.globalAlpha = 0.6;
    for (let u = 0; u < adj.length; u++) for (const v of adj[u]) if (v > u) {
      ctx.beginPath(); ctx.moveTo(hitPos[u].x, hitPos[u].y); ctx.lineTo(hitPos[v].x, hitPos[v].y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const cs = getComputedStyle(document.documentElement);
    const colNode = cs.getPropertyValue("--accent2").trim();
    const colTop = cs.getPropertyValue("--accent").trim();
    const rad = adj.length > 250 ? 3.2 : 4.2;
    for (let i = 0; i < adj.length; i++) {
      ctx.fillStyle = cache && i === cache.maxBetI ? colTop : colNode;
      ctx.beginPath(); ctx.arc(hitPos[i].x, hitPos[i].y, rad, 0, Math.PI * 2); ctx.fill();
    }
  }
  function setStatus(msg) { $("status").textContent = msg; }
  function onClick(ev) {
    const cv = $("net"), rect = cv.getBoundingClientRect();
    const x = ev.clientX - rect.left, y = ev.clientY - rect.top;
    let best = -1, bestD = 12 * 12;
    for (let i = 0; i < hitPos.length; i++) {
      const dx = hitPos[i].x - x, dy = hitPos[i].y - y, d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best === -1) return;
    const oldId = cur.ids[best];
    const g2 = K3.removeNode(cur.adj, best);
    cur.adj = g2.adj;
    cur.ids = cur.ids.filter((_, i) => i !== best);
    layout = layout.filter((_, i) => i !== best);
    compute(); draw();
    const comps = K3.components(cur.adj);
    const pct = cur.adj.length ? Math.round((100 * comps[0].length) / cur.adj.length) : 0;
    setStatus(t("net.status.removed").replace("{id}", oldId).replace("{pct}", pct).replace("{comps}", comps.length));
  }
  function csv() {
    const rows = [["node", "degree", "betweenness", "closeness", "clustering", "kcore"]];
    const n = cur.adj.length;
    for (let i = 0; i < n; i++) {
      rows.push([cur.ids[i], cur.adj[i].length, cache.bet[i].toFixed(3), cache.clo[i].toFixed(4),
        cache.clu[i].toFixed(4), cache.core[i]]);
    }
    K3Charts.downloadCSV("kolm3na-sim-networks-seed" + $("r-seed").value + ".csv", rows);
  }


  const PRESETS = { "net-ba": "ba", "net-er": "er", "net-ws": "ws", "net-grid": "grid" };
  function applyPreset(name) {
    if (!(name in PRESETS)) return;
    $("r-topo").value = PRESETS[name];
    syncOutputs(); build();
  }

  const structural = ["r-topo", "r-n", "r-deg", "r-k", "r-m", "r-seed"];
  document.querySelectorAll("input, select").forEach(el => el.addEventListener("input", () => {
    syncOutputs();
    if (structural.includes(el.id)) build();
  }));
  $("b-generate").addEventListener("click", build);
  document.querySelectorAll(".preset").forEach(b => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  $("b-restore").addEventListener("click", () => { build(); setStatus(t("net.status.restored")); });
  $("b-csv").addEventListener("click", csv);
  $("b-png").addEventListener("click", () => K3Charts.downloadPNG($("net"), "kolm3na-sim-networks.png"));
  $("net").addEventListener("click", onClick);
  document.querySelectorAll(".langsw button").forEach(b => b.addEventListener("click", () => K3i18n.setLang(b.dataset.lang)));

  syncOutputs();
  K3i18n.apply();
  build();
})();
