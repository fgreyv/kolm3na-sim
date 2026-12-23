// Pruebas unitarias del núcleo de kolm3na-sim. Ejecutar: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const code = fs.readFileSync(path.join(root, "assets/js/core.js"), "utf8");
new Function(code)();
const K = globalThis.K3;

test("generadores: tamaños y determinismo", () => {
  const a1 = K.generateER(100, 6, K.rng(11));
  const a2 = K.generateER(100, 6, K.rng(11));
  assert.equal(a1.n, 100);
  assert.deepEqual(a1.adj, a2.adj);
  const edges = a1.adj.reduce((s, x) => s + x.length, 0) / 2;
  assert.ok(edges > 200 && edges < 400, "ER con grado ~6 y 100 nodos: " + edges);
  const ws = K.generateWS(100, 6, 0.1, K.rng(5));
  assert.equal(ws.adj.reduce((s, x) => s + x.length, 0) / 2, 300);
  const ba = K.generateBA(100, 3, K.rng(9));
  assert.equal(ba.n, 100);
  assert.ok(Math.max(...ba.adj.map(x => x.length)) > 15, "BA debe tener hubs");
  const grid = K.generateGrid(20, 20, 1, K.rng(1));
  assert.equal(grid.n, 400);
  assert.equal(grid.adj.reduce((s, x) => s + x.length, 0) / 2, 2 * 19 * 20);
});

test("métricas sobre un grafo conocido (camino de 3 nodos)", () => {
  const adj = [[1], [0, 2], [1]];
  const bet = K.betweenness(adj);
  assert.ok(Math.abs(bet[1] - 1) < 1e-9);
  assert.ok(Math.abs(bet[0]) < 1e-9);
  const clu = K.clustering(adj);
  assert.equal(clu[1], 0);
  const core = K.kcore(adj);
  assert.deepEqual([...core], [1, 1, 1]);
  assert.equal(K.components(adj).length, 1);
  assert.ok(Math.abs(K.avgPathLength(adj) - 4 / 3) < 1e-9);
});

test("métricas de un triángulo y componentes", () => {
  const tri = [[1, 2], [0, 2], [0, 1]];
  const clu = K.clustering(tri);
  assert.ok(Math.abs(clu[0] - 1) < 1e-9);
  assert.equal(K.kcore(tri)[0], 2);
  const two = [[1], [0], [3], [2]];
  assert.equal(K.components(two).length, 2);
});

test("removeNode quita el nodo y sus enlaces", () => {
  const g = K.generateER(30, 4, K.rng(3));
  const before = g.adj.reduce((s, x) => s + x.length, 0) / 2;
  const h = K.removeNode(g.adj, 0);
  assert.equal(h.n, 29);
  const after = h.adj.reduce((s, x) => s + x.length, 0) / 2;
  assert.equal(before - after, g.adj[0].length);
});

test("virus: sin contagio y con recuperación total el brote se extingue", () => {
  const g = K.generateER(120, 6, K.rng(4));
  const st = K.newVirusState(g, 5, K.rng(1));
  const rnd = K.rng(2);
  for (let i = 0; i < 60; i++) K.virusStep(st, { pSpread: 0, pCheck: 1, pRecover: 1, pResist: 0 }, rnd);
  const c = K.virusCounts(st);
  assert.equal(c.I, 0);
  assert.equal(c.R, 0);
  assert.equal(st.everInfected, 5);
});

test("virus: contagio total sin detección", () => {
  const g = K.generateER(80, 8, K.rng(4));
  const st = K.newVirusState(g, 2, K.rng(1));
  const rnd = K.rng(2);
  for (let i = 0; i < 200; i++) {
    K.virusStep(st, { pSpread: 1, pCheck: 0, pRecover: 0, pResist: 0 }, rnd);
    if (st.history[st.history.length - 1].I === g.n) break;
  }
  assert.equal(K.virusCounts(st).I, g.n);
  assert.equal(st.everInfected, g.n);
});

test("virus: reproducibilidad con la misma semilla", () => {
  const g = K.generateBA(100, 3, K.rng(8));
  const r1 = K.rng(5), r2 = K.rng(5);
  const s1 = K.newVirusState(g, 3, K.rng(6)), s2 = K.newVirusState(g, 3, K.rng(6));
  for (let i = 0; i < 30; i++) {
    K.virusStep(s1, { pSpread: 0.3, pCheck: 0.5, pRecover: 0.5, pResist: 0.7 }, r1);
    K.virusStep(s2, { pSpread: 0.3, pCheck: 0.5, pRecover: 0.5, pResist: 0.7 }, r2);
  }
  assert.deepEqual(s1.history, s2.history);
});

test("incendio: percolación en malla con umbral entre 0.55 y 0.65", () => {
  const reps = 60;
  const low = K.fireSweep(60, 60, [0.5], reps, 100)[0].mean;
  const high = K.fireSweep(60, 60, [0.68], reps, 100)[0].mean;
  assert.ok(low < 0.35, "densidad 0.50 debería quemar poco: " + low);
  assert.ok(high > 0.85, "densidad 0.68 debería quemar casi todo: " + high);
  const mid = K.fireSweep(60, 60, [0.58, 0.60], reps, 100);
  assert.ok(mid[0].mean < 0.75 && mid[1].mean > 0.3, "transición cerca de 0.59: " + JSON.stringify(mid));
});

test("incendio: determinismo y fracción en [0,1]", () => {
  const a = K.fireRun(30, 30, 0.6, K.rng(3));
  const b = K.fireRun(30, 30, 0.6, K.rng(3));
  assert.equal(a.fraction, b.fraction);
  assert.ok(a.fraction >= 0 && a.fraction <= 1);
  assert.ok(a.burnt <= a.trees);
});

test("awareness: sin centros ni influencia los niveles caen a cero", () => {
  const st = K.newAwarenessState({ cols: 10, rows: 10, initialCenters: 0 }, K.rng(2));
  const rnd = K.rng(3);
  for (let i = 0; i < 10; i++) K.awarenessStep(st, { pUseCenter: 0, centerRadius: 1, pInfluence: 0, pDecay: 1, nonUsageLimit: 10, maxCenters: 5, maxLevel: 20 }, rnd);
  const m = K.awarenessMetrics(st);
  assert.equal(m.avg, 0);
  assert.equal(m.inc, 100);
});

test("awareness: con un centro las personas suben de nivel", () => {
  const st = K.newAwarenessState({ cols: 10, rows: 10, initialCenters: 1 }, K.rng(2));
  const rnd = K.rng(3);
  const before = K.awarenessMetrics(st).avg;
  for (let i = 0; i < 12; i++) K.awarenessStep(st, { pUseCenter: 0.5, centerRadius: 1, pInfluence: 0.5, nonUsageLimit: 10, maxCenters: 5, maxLevel: 20 }, rnd);
  assert.ok(K.awarenessMetrics(st).avg > before);
});

test("awareness: los centros sin uso caducan y los niveles no pasan del tope", () => {
  const st = K.newAwarenessState({ cols: 8, rows: 8, initialCenters: 2 }, K.rng(2));
  const rnd = K.rng(3);
  const p = { pUseCenter: 0, centerRadius: 0, pInfluence: 0, nonUsageLimit: 3, maxCenters: 5, maxLevel: 20 };
  for (let i = 0; i < 5; i++) K.awarenessStep(st, p, rnd);
  assert.equal(st.centers.length, 0);
  const p2 = { pUseCenter: 1, centerRadius: 2, pInfluence: 1, nonUsageLimit: 30, maxCenters: 50, maxLevel: 20 };
  const st2 = K.newAwarenessState({ cols: 6, rows: 6, initialCenters: 3 }, K.rng(4));
  const rnd2 = K.rng(5);
  for (let i = 0; i < 40; i++) K.awarenessStep(st2, p2, rnd2);
  let mx = 0;
  for (let i = 0; i < st2.n; i++) if (st2.level[i] > mx) mx = st2.level[i];
  assert.ok(mx <= 20);
});

test("gemelo digital: determinismo, agregación y sentido de las palancas", () => {
  const profile = { nodes: 80, topo: "ba", avgDeg: 6, segmentation: 0, maturity: 1, seed: 5, reps: 6 };
  const a = K.twin.runAll(profile);
  const c = K.twin.runAll(profile);
  assert.deepEqual(a, c);
  assert.equal(a.length, 5);
  const byId = Object.fromEntries(a.map(r => [r.id, r]));
  assert.deepEqual(Object.keys(byId).sort(), ["baseline", "campaign", "knockout", "patch", "segment"]);
  assert.deepEqual(K.twin.run(profile, K.twin.scenarios[0], 6), byId.baseline);
  assert.ok(byId.campaign.avg > byId.baseline.avg + 1, "campaña debe subir la conciencia media");
  assert.ok(byId.segment.burned <= byId.baseline.burned, "segmentar no debe empeorar el incendio");
  assert.ok(byId.patch.ever <= byId.baseline.ever, "parche no debe empeorar la tasa de ataque");
  assert.ok(byId.knockout.largestPct <= byId.baseline.largestPct + 1e-9, "caída no debe agrandar la mayor componente");
  for (const r of a) {
    assert.ok(r.ever >= 0 && r.ever <= 100);
    assert.ok(r.burned >= 0 && r.burned <= 100);
    assert.ok(r.largestPct > 0 && r.largestPct <= 100);
  }
});
