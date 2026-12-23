/* kolm3na-sim · página Gemelo digital (escenarios sobre los 4 modelos) */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const t = k => K3i18n.t(k);
  let last = null;

  function readProfile() {
    return {
      nodes: +$("g-nodes").value, topo: $("g-topo").value, avgDeg: +$("g-deg").value,
      segmentation: +$("g-seg").value, maturity: +$("g-maturity").value,
      reps: +$("g-reps").value, seed: +$("g-seed").value
    };
  }
  function syncOutputs() {
    $("o-nodes").textContent = $("g-nodes").value;
    $("o-deg").textContent = $("g-deg").value;
    $("o-seg").textContent = $("g-seg").value + "%";
    $("o-maturity").textContent = $("g-maturity").value;
    $("o-reps").textContent = $("g-reps").value;
    $("o-seed").textContent = $("g-seed").value;
    $("wrap-deg").hidden = $("g-topo").value !== "er";
  }
  function render() {
    if (!last) return;
    const tb = $("twin-table").querySelector("tbody");
    tb.textContent = "";
    last.results.forEach(r => {
      const tr = document.createElement("tr");
      [t("twin.scen." + r.id), r.ever.toFixed(1), r.peak.toFixed(1), r.burned.toFixed(1),
       r.avg.toFixed(2), r.activists.toFixed(1), r.largestPct.toFixed(1),
       isFinite(r.path) ? r.path.toFixed(2) : "–"]
        .forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    const cs = getComputedStyle(document.documentElement);
    K3Charts.barChart($("chart"), {
      labels: last.results.map(r => t("twin.scen.short." + r.id)),
      values: last.results.map(r => r.ever),
      color: cs.getPropertyValue("--i").trim(), yMax: 100
    });
  }
  function run() {
    const p = readProfile();
    $("status").textContent = t("twin.status.running");
    $("b-csv").disabled = true; $("b-json").disabled = true;
    const t0 = performance.now();
    setTimeout(() => {  // deja pintar el estado antes del cálculo
      const results = K3.twin.runAll(p);
      const ms = Math.round(performance.now() - t0);
      last = { profile: p, results, ms };
      render();
      $("b-csv").disabled = false; $("b-json").disabled = false;
      $("status").textContent = t("twin.status.done").replace("{ms}", ms);
    }, 30);
  }
  function csv() {
    if (!last) return;
    const rows = [["scenario", "ever_infected_pct", "peak_infected_pct", "burned_pct",
      "awareness_avg", "activists_pct", "largest_component_pct", "avg_path_length"]];
    last.results.forEach(r => rows.push([r.id, r.ever.toFixed(2), r.peak.toFixed(2), r.burned.toFixed(2),
      r.avg.toFixed(2), r.activists.toFixed(2), r.largestPct.toFixed(2), isFinite(r.path) ? r.path.toFixed(2) : ""]));
    K3Charts.downloadCSV("kolm3na-sim-twin-seed" + last.profile.seed + ".csv", rows);
  }
  function json() {
    if (!last) return;
    const payload = {
      profile: last.profile,
      seeds: "rep r: seed = base_seed*1000 + r*7 + 1; models use +1 (virus state), +2 (virus rng), +3 (fire), +4 (awareness state), +5 (awareness rng)",
      scenarios: K3.twin.scenarios,
      results: last.results
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "kolm3na-sim-twin-profile-seed" + last.profile.seed + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  document.querySelectorAll("input, select").forEach(el => el.addEventListener("input", syncOutputs));
  $("b-run").addEventListener("click", run);
  $("b-csv").addEventListener("click", csv);
  $("b-json").addEventListener("click", json);
  document.querySelectorAll(".langsw button").forEach(b => b.addEventListener("click", () => K3i18n.setLang(b.dataset.lang)));
  document.addEventListener("k3:lang", () => {
    render();
    if (last) $("status").textContent = t("twin.status.done").replace("{ms}", String(last.ms));
    else $("status").textContent = t("twin.status.waiting");
  });

  syncOutputs();
  $("status").textContent = t("twin.status.waiting");
  K3i18n.apply();
})();
