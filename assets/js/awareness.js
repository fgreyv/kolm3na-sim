/* kolm3na-sim · página Conciencia (awareness) */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const t = k => K3i18n.t(k);
  let st = null, rnd = null, running = false, raf = null;

  function readParams() {
    const side = +$("a-grid").value;
    return {
      cols: side, rows: side, initialCenters: +$("a-centers").value,
      pUseCenter: +$("a-use").value / 100, centerRadius: +$("a-radius").value,
      pInfluence: +$("a-influence").value / 100, pDecay: +$("a-decay").value / 100,
      nonUsageLimit: +$("a-limit").value,
      maxCenters: +$("a-maxcenters").value, speed: +$("a-speed").value, seed: +$("a-seed").value,
      maxLevel: 20
    };
  }
  function syncOutputs() {
    $("o-grid").textContent = $("a-grid").value;
    $("o-centers").textContent = $("a-centers").value;
    $("o-use").textContent = $("a-use").value + "%";
    $("o-radius").textContent = $("a-radius").value;
    $("o-influence").textContent = $("a-influence").value + "%";
    $("o-decay").textContent = $("a-decay").value + "%";
    $("o-limit").textContent = $("a-limit").value;
    $("o-maxcenters").textContent = $("a-maxcenters").value;
    $("o-speed").textContent = $("a-speed").value;
    $("o-seed").textContent = $("a-seed").value;
  }
  function reset() {
    stop();
    const p = readParams();
    rnd = K3.rng(p.seed);
    st = K3.newAwarenessState({ cols: p.cols, rows: p.rows, initialCenters: p.initialCenters }, rnd);
    setStatus("");
    draw(); drawChart(); updateMetrics();
  }
  function draw() {
    const c = K3Charts.prep($("grid")), ctx = c.ctx;
    ctx.clearRect(0, 0, c.w, c.h);
    const cell = Math.min(c.w / st.cols, c.h / st.rows);
    const ox = (c.w - cell * st.cols) / 2, oy = (c.h - cell * st.rows) / 2;
    const cs = getComputedStyle(document.documentElement);
    const colInc = cs.getPropertyValue("--muted").trim();
    const colCon = cs.getPropertyValue("--s").trim();
    const colBi = cs.getPropertyValue("--r").trim();
    const colAct = cs.getPropertyValue("--accent").trim();
    for (let i = 0; i < st.n; i++) {
      const r = Math.floor(i / st.cols), c2 = i % st.cols;
      const v = st.level[i];
      ctx.fillStyle = v <= 5 ? colInc : v <= 10 ? colCon : v <= 15 ? colBi : colAct;
      ctx.fillRect(ox + c2 * cell, oy + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
    // centros de información: anillo
    ctx.strokeStyle = cs.getPropertyValue("--text").trim();
    ctx.lineWidth = Math.max(1.2, cell * 0.22);
    for (const cellIdx of st.centers) {
      const r = Math.floor(cellIdx / st.cols), c2 = cellIdx % st.cols;
      ctx.strokeRect(ox + c2 * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
    }
  }
  function drawChart() {
    const h = st.history;
    K3Charts.lineChart($("chart"), {
      xLabel: t("chart.tick"), yMax: 20,
      series: [{
        name: t("awareness.legend.avg"),
        color: getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(),
        values: h.map(x => x.avg), width: 2
      }]
    });
  }
  function updateMetrics() {
    const m = st.history[st.history.length - 1];
    $("m-avg").textContent = m.avg.toFixed(1);
    $("m-inc").textContent = m.inc; $("m-con").textContent = m.con;
    $("m-bi").textContent = m.bi; $("m-act").textContent = m.act;
    $("m-centers").textContent = m.centers; $("m-tick").textContent = m.t;
  }
  function setStatus(msg) { $("status").textContent = msg; }
  function loop() {
    if (!running) return;
    const p = readParams();
    for (let i = 0; i < p.speed; i++) K3.awarenessStep(st, p, rnd);
    draw(); updateMetrics(); drawChart();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    running = true; $("b-start").textContent = t("btn.pause");
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false; if (raf) cancelAnimationFrame(raf); raf = null;
    $("b-start").textContent = t("btn.start");
  }
  function step() {
    stop(); const p = readParams();
    K3.awarenessStep(st, p, rnd);
    draw(); updateMetrics(); drawChart();
  }
  function csv() {
    const rows = [["t", "avg_level", "unaware", "aware", "well_informed", "activists", "centers"]];
    st.history.forEach(x => rows.push([x.t, x.avg.toFixed(3), x.inc, x.con, x.bi, x.act, x.centers]));
    K3Charts.downloadCSV("kolm3na-sim-awareness-seed" + $("a-seed").value + ".csv", rows);
  }


  const PRESETS = {
    "aware-one": { "a-centers": "1", "a-use": "25", "a-radius": "1", "a-influence": "50", "a-decay": "30", "a-limit": "10", "a-maxcenters": "8" },
    "aware-sustained": { "a-centers": "3", "a-use": "40", "a-radius": "2", "a-influence": "70", "a-decay": "10", "a-limit": "20", "a-maxcenters": "20" }
  };
  function applyPreset(name) {
    const set = PRESETS[name]; if (!set) return;
    Object.entries(set).forEach(([id, v]) => { $(id).value = v; });
    syncOutputs(); reset();
  }

  const structural = ["a-grid", "a-centers", "a-seed"];
  document.querySelectorAll("input").forEach(el => el.addEventListener("input", () => {
    syncOutputs();
    if (structural.includes(el.id)) reset();
  }));
  $("b-start").addEventListener("click", () => { if (running) stop(); else start(); });
  $("b-step").addEventListener("click", step);
  $("b-reset").addEventListener("click", reset);
  document.querySelectorAll(".preset").forEach(b => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  $("b-csv").addEventListener("click", csv);
  $("b-png").addEventListener("click", () => K3Charts.downloadPNG($("grid"), "kolm3na-sim-awareness.png"));
  document.querySelectorAll(".langsw button").forEach(b => b.addEventListener("click", () => K3i18n.setLang(b.dataset.lang)));
  document.addEventListener("k3:lang", () => { drawChart(); $("b-start").textContent = running ? t("btn.pause") : t("btn.start"); });

  syncOutputs();
  reset();
  K3i18n.apply();
})();
