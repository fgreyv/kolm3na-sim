/* kolm3na-sim · página Incendio en la red */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const t = k => K3i18n.t(k);
  let fg = null, running = false, raf = null, sweep = null, critical = null;

  function syncOutputs() {
    $("o-grid").textContent = $("f-grid").value;
    $("o-density").textContent = $("f-density").value + "%";
    $("o-reps").textContent = $("f-reps").value;
    $("o-seed").textContent = $("f-seed").value;
  }
  function reset() {
    stop();
    const cols = +$("f-grid").value, rows = cols;
    const density = +$("f-density").value / 100;
    const rnd = K3.rng(+$("f-seed").value);
    const total = cols * rows;
    const state = new Uint8Array(total); // 0 vacío, 1 árbol, 2 quemando, 3 quemado
    let trees = 0;
    for (let i = 0; i < total; i++) if (rnd() < density) { state[i] = 1; trees++; }
    const frontier = [];
    for (let r = 0; r < rows; r++) {
      const i = r * cols;
      if (state[i] === 1) { state[i] = 2; frontier.push(i); }
    }
    const burnt = frontier.length;
    fg = { cols, rows, state, frontier, trees, burnt, tick: 0 };
    setStatus("");
    draw(); updateMetrics(); drawChart();
  }
  function stepOnce() {
    if (!fg || !fg.frontier.length) return false;
    const { cols, rows, state } = fg;
    const next = [];
    for (const i of fg.frontier) {
      state[i] = 3;
      const c = i % cols, r = (i - c) / cols;
      const nb = [];
      if (c > 0) nb.push(i - 1);
      if (c < cols - 1) nb.push(i + 1);
      if (r > 0) nb.push(i - cols);
      if (r < rows - 1) nb.push(i + cols);
      for (const j of nb) {
        if (state[j] === 1) { state[j] = 2; fg.burnt++; next.push(j); }
      }
    }
    fg.frontier = next;
    fg.tick++;
    return true;
  }
  function draw() {
    const cv = $("grid"), c = K3Charts.prep(cv), ctx = c.ctx;
    ctx.clearRect(0, 0, c.w, c.h);
    if (!fg) return;
    const B = 2; // margen interno en celdas
    const cell = Math.min(c.w / (fg.cols + B * 2), c.h / (fg.rows + B * 2));
    const ox = (c.w - cell * fg.cols) / 2, oy = (c.h - cell * fg.rows) / 2;
    const cs = getComputedStyle(document.documentElement);
    const colTree = cs.getPropertyValue("--r").trim();
    const colBurn = cs.getPropertyValue("--i").trim();
    const colBurn2 = cs.getPropertyValue("--accent").trim();
    const colEmpty = cs.getPropertyValue("--panel").trim();
    for (let r = 0; r < fg.rows; r++) for (let c2 = 0; c2 < fg.cols; c2++) {
      const s = fg.state[r * fg.cols + c2];
      ctx.fillStyle = s === 1 ? colTree : s === 2 ? colBurn2 : s === 3 ? colBurn : colEmpty;
      ctx.fillRect(ox + c2 * cell, oy + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
  function updateMetrics() {
    $("m-trees").textContent = fg.trees;
    $("m-burned").textContent = (fg.trees ? Math.round((100 * fg.burnt) / fg.trees) : 0) + "%";
    $("m-tick").textContent = fg.tick;
    $("m-crit").textContent = critical == null ? "–" : (critical * 100).toFixed(1) + "%";
  }
  function drawChart() {
    if (!sweep) {
      K3Charts.lineChart($("chart"), {
        xValues: [0.3, 0.8], xLabel: t("fire.density"),
        xFormat: v => (v * 100).toFixed(0) + "%",
        series: [{ name: t("fire.m.burned"), color: getComputedStyle(document.documentElement).getPropertyValue("--i").trim(), values: [0, 0], width: 0 }]
      });
      return;
    }
    const xs = sweep.map(x => x.density);
    const ys = sweep.map(x => x.mean);
    K3Charts.lineChart($("chart"), {
      xValues: xs, xLabel: t("fire.density"), xFormat: v => (v * 100).toFixed(0) + "%",
      yMax: 1, series: [{ name: t("fire.m.burned"), color: getComputedStyle(document.documentElement).getPropertyValue("--i").trim(), values: ys, dots: true }],
      marker: critical == null ? null : { x: critical, label: (critical * 100).toFixed(1) + "%" }
    });
  }
  function setStatus(msg) { $("status").textContent = msg; }
  function loop() {
    if (!running) return;
    if (!stepOnce()) { stop(); return; }
    draw(); updateMetrics();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (!fg || !fg.frontier.length) reset();
    running = true; $("b-start").textContent = t("btn.pause");
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false; if (raf) cancelAnimationFrame(raf); raf = null;
    $("b-start").textContent = t("btn.start");
  }
  function runSweep() {
    setStatus(t("fire.status.sweeping"));
    const cols = +$("f-grid").value, reps = +$("f-reps").value, seed = +$("f-seed").value;
    const ds = [];
    for (let d = 0.30; d <= 0.8001; d += 0.02) ds.push(Math.round(d * 100) / 100);
    sweep = K3.fireSweep(cols, cols, ds, reps, seed);
    critical = null;
    for (let i = 1; i < sweep.length; i++) {
      const a = sweep[i - 1], b = sweep[i];
      if (a.mean < 0.5 && b.mean >= 0.5) {
        critical = a.density + ((0.5 - a.mean) * (b.density - a.density)) / (b.mean - a.mean);
        break;
      }
    }
    if (critical == null) {
      const first = sweep.find(x => x.mean >= 0.5);
      if (first) critical = first.density;
    }
    drawChart(); updateMetrics();
    setStatus(t("fire.status.done"));
  }
  function csv() {
    if (!sweep) { runSweep(); }
    const rows = [["density", "mean_burned_fraction"]];
    sweep.forEach(x => rows.push([x.density.toFixed(2), x.mean.toFixed(4)]));
    K3Charts.downloadCSV("kolm3na-sim-fire-sweep-seed" + $("f-seed").value + ".csv", rows);
  }


  const PRESETS = { "fire-low": "55", "fire-crit": "59", "fire-high": "70" };
  function applyPreset(name) {
    if (!(name in PRESETS)) return;
    $("f-density").value = PRESETS[name];
    syncOutputs(); reset();
  }

  document.querySelectorAll("input").forEach(el => el.addEventListener("input", () => { syncOutputs(); reset(); }));
  $("b-start").addEventListener("click", () => { if (running) stop(); else start(); });
  $("b-step").addEventListener("click", () => { stop(); if (stepOnce()) { draw(); updateMetrics(); } });
  $("b-reset").addEventListener("click", reset);
  document.querySelectorAll(".preset").forEach(b => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  $("b-sweep").addEventListener("click", runSweep);
  $("b-csv").addEventListener("click", csv);
  $("b-png").addEventListener("click", () => K3Charts.downloadPNG($("grid"), "kolm3na-sim-fire.png"));
  document.querySelectorAll(".langsw button").forEach(b => b.addEventListener("click", () => K3i18n.setLang(b.dataset.lang)));
  document.addEventListener("k3:lang", () => { drawChart(); $("b-start").textContent = running ? t("btn.pause") : t("btn.start"); });

  syncOutputs();
  reset();
  K3i18n.apply();
})();
