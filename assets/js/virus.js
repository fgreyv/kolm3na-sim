/* kolm3na-sim · página Virus en la red */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const t = k => K3i18n.t(k);
  let graph, pos, st, rnd, running = false, raf = null;

  function readParams() {
    return {
      n: +$("v-nodes").value, topo: $("v-topo").value, deg: +$("v-deg").value,
      k: +$("v-k").value, m: +$("v-m").value, initial: +$("v-initial").value,
      pSpread: +$("v-spread").value / 100, pCheck: +$("v-check").value / 100,
      pRecover: +$("v-recover").value / 100, pResist: +$("v-resist").value / 100,
      speed: +$("v-speed").value, seed: +$("v-seed").value
    };
  }
  function syncOutputs() {
    $("o-nodes").textContent = $("v-nodes").value;
    $("o-deg").textContent = $("v-deg").value;
    $("o-k").textContent = $("v-k").value;
    $("o-m").textContent = $("v-m").value;
    $("o-initial").textContent = $("v-initial").value;
    $("o-spread").textContent = $("v-spread").value + "%";
    $("o-check").textContent = $("v-check").value + "%";
    $("o-recover").textContent = $("v-recover").value + "%";
    $("o-resist").textContent = $("v-resist").value + "%";
    $("o-speed").textContent = $("v-speed").value;
    $("o-seed").textContent = $("v-seed").value;
    const topo = $("v-topo").value;
    $("wrap-deg").hidden = topo !== "er";
    $("wrap-k").hidden = topo !== "ws";
    $("wrap-m").hidden = topo !== "ba";
  }
  function makeLayout(g) {
    const w = 800, h = 600, pad = 34;
    if (g.type === "grid") {
      return g.pos.map(p => ({
        x: pad + (p.x / Math.max(1, g.cols - 1)) * (w - 2 * pad),
        y: pad + (p.y / Math.max(1, g.rows - 1)) * (h - 2 * pad)
      }));
    }
    const out = [];
    for (let i = 0; i < g.n; i++) {
      const a = (2 * Math.PI * i) / g.n;
      out.push({ x: w / 2 + Math.cos(a) * (w / 2 - pad), y: h / 2 + Math.sin(a) * (h / 2 - pad) });
    }
    return out;
  }
  function reset() {
    stop();
    const p = readParams();
    const r = K3.rng(p.seed);
    if (p.topo === "er") graph = K3.generateER(p.n, p.deg, r);
    else if (p.topo === "ws") graph = K3.generateWS(p.n, p.k, 0.1, r);
    else if (p.topo === "ba") graph = K3.generateBA(p.n, p.m, r);
    else {
      const side = Math.round(Math.sqrt(p.n));
      graph = K3.generateGrid(side, side, 0.65, r);
    }
    pos = makeLayout(graph);
    rnd = K3.rng(p.seed + 1);
    st = K3.newVirusState(graph, p.initial, K3.rng(p.seed + 2));
    setStatus("");
    draw(); drawChart(); updateMetrics();
  }
  function countI() { let c = 0; for (let i = 0; i < graph.n; i++) if (st.status[i] === 1) c++; return c; }
  function draw() {
    const cv = $("net"), c = K3Charts.prep(cv), ctx = c.ctx;
    const sx = c.w / 800, sy = c.h / 600;
    ctx.clearRect(0, 0, c.w, c.h);
    ctx.strokeStyle = c.c.line; ctx.lineWidth = 0.6; ctx.globalAlpha = 0.55;
    for (let u = 0; u < graph.n; u++) {
      const nb = graph.adj[u];
      for (let k = 0; k < nb.length; k++) {
        const v = nb[k];
        if (v <= u) continue;
        ctx.beginPath(); ctx.moveTo(pos[u].x * sx, pos[u].y * sy); ctx.lineTo(pos[v].x * sx, pos[v].y * sy); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    const cs = getComputedStyle(document.documentElement);
    const cols = [cs.getPropertyValue("--s").trim(), cs.getPropertyValue("--i").trim(), cs.getPropertyValue("--r").trim()];
    const rad = graph.n > 300 ? 3 : 4;
    for (let i = 0; i < graph.n; i++) {
      ctx.fillStyle = cols[st.status[i]];
      ctx.beginPath(); ctx.arc(pos[i].x * sx, pos[i].y * sy, rad, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawChart() {
    const cs = getComputedStyle(document.documentElement);
    const h = st.history;
    K3Charts.lineChart($("chart"), {
      xLabel: t("chart.tick"), yMax: Math.max(1, graph.n),
      series: [
        { name: t("legend.susceptible"), color: cs.getPropertyValue("--s").trim(), values: h.map(x => x.S) },
        { name: t("legend.infected"), color: cs.getPropertyValue("--i").trim(), values: h.map(x => x.I) },
        { name: t("legend.resistant"), color: cs.getPropertyValue("--r").trim(), values: h.map(x => x.R) }
      ]
    });
  }
  function updateMetrics() {
    const c = K3.virusCounts(st);
    $("m-S").textContent = c.S; $("m-I").textContent = c.I; $("m-R").textContent = c.R;
    $("m-peak").textContent = st.peak;
    $("m-ever").textContent = st.everInfected;
    $("m-tick").textContent = st.t;
  }
  function setStatus(msg) { $("status").textContent = msg; }
  function notifyExtinct() {
    if (countI() === 0 && st.t > 0) {
      setStatus(t("virus.status.extinct").replace("{t}", st.t).replace("{pct}", Math.round((100 * st.everInfected) / graph.n)));
    }
  }
  function loop() {
    if (!running) return;
    const p = readParams();
    for (let i = 0; i < p.speed; i++) {
      if (countI() === 0) break;
      K3.virusStep(st, p, rnd);
    }
    draw(); drawChart(); updateMetrics();
    if (countI() === 0) { stop(); notifyExtinct(); return; }
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (countI() === 0) { reset(); }
    running = true; $("b-start").textContent = t("btn.pause"); $("b-start").dataset.state = "running";
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false; if (raf) cancelAnimationFrame(raf); raf = null;
    $("b-start").textContent = t("btn.start"); $("b-start").dataset.state = "idle";
  }
  function step() {
    stop();
    if (countI() === 0) return;
    const p = readParams();
    K3.virusStep(st, p, rnd);
    draw(); drawChart(); updateMetrics();
    if (countI() === 0) notifyExtinct();
  }
  function csv() {
    const rows = [["t", "S", "I", "R"]];
    st.history.forEach(x => rows.push([x.t, x.S, x.I, x.R]));
    K3Charts.downloadCSV("kolm3na-sim-virus-seed" + $("v-seed").value + ".csv", rows);
  }


  const PRESETS = {
    "virus-late": { "v-topo": "ba", "v-nodes": "200", "v-m": "3", "v-initial": "5", "v-spread": "35", "v-check": "15", "v-recover": "50", "v-resist": "70" },
    "virus-noimm": { "v-topo": "er", "v-nodes": "200", "v-deg": "6", "v-initial": "5", "v-spread": "30", "v-check": "50", "v-recover": "70", "v-resist": "0" },
    "virus-fast": { "v-topo": "ba", "v-nodes": "200", "v-m": "3", "v-initial": "5", "v-spread": "60", "v-check": "25", "v-recover": "40", "v-resist": "70" }
  };
  function applyPreset(name) {
    const set = PRESETS[name]; if (!set) return;
    Object.entries(set).forEach(([id, v]) => { $(id).value = v; });
    syncOutputs(); reset();
  }

  // wiring
  const structural = ["v-nodes", "v-topo", "v-deg", "v-k", "v-m", "v-initial", "v-seed"];
  document.querySelectorAll("input, select").forEach(el => {
    el.addEventListener("input", () => {
      syncOutputs();
      if (structural.includes(el.id)) reset();
    });
  });
  $("b-start").addEventListener("click", () => { if (running) stop(); else start(); });
  $("b-step").addEventListener("click", step);
  $("b-reset").addEventListener("click", reset);
  document.querySelectorAll(".preset").forEach(b => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  $("b-csv").addEventListener("click", csv);
  $("b-png").addEventListener("click", () => K3Charts.downloadPNG($("net"), "kolm3na-sim-virus.png"));
  document.querySelectorAll(".langsw button").forEach(b => b.addEventListener("click", () => K3i18n.setLang(b.dataset.lang)));
  document.addEventListener("k3:lang", () => { if (graph) { drawChart(); $("b-start").textContent = running ? t("btn.pause") : t("btn.start"); } });

  syncOutputs();
  reset();
  K3i18n.apply();
})();
