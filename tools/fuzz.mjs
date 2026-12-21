// Property test of the live question families. Usage: node tools/fuzz.mjs [draws per family] [--show family] [--part 1/4]
// --part tests only a share of the families, so several parts can run side by side.
import { loadContent } from "./load.mjs";
import * as V from "./verify.mjs";
const C = loadContent(), G = C.gen, N = +process.argv[2] || 400, show = process.argv.includes("--show") ? process.argv[process.argv.indexOf("--show") + 1] : null;
if (show) { for (let i = 0; i < Math.min(N, 5); i++) { const q = G.one(show); console.log("\n" + "=".repeat(70) + "\n" + (q.exhibit ? q.exhibit + "\n\n" : "") + q.q); (q.options || q.answer).forEach((o, k) => console.log(q.options ? `${q.answer.includes(k) ? " *" : "  "} ${o}   -- ${q.why[k]}` : ` = ${o}`)); console.log("> " + q.explanation); } process.exit(0); }
const part = process.argv.includes("--part") ? process.argv[process.argv.indexOf("--part") + 1].split("/").map(Number) : [1, 1];
const todo = G.list.filter((_, i) => i % part[1] === part[0] - 1);
let bad = 0; const kinds = new Map(), err = (f, m, q) => { bad++; const k = f + ": " + m.split(/ "|expected/)[0], e = kinds.get(k) || { n: 0, m, q }; e.n++; kinds.set(k, e); };
const rows = [];
for (const f of todo) {
  const uniq = new Set(); let checked = 0;
  for (let i = 0; i < N; i++) {
    const seed = G.seed(), q = G.make(f.id, seed);
    if (!q) { err(f.id, "no question for seed " + seed); continue; }
    const txt = JSON.stringify(q);
    if (JSON.stringify(G.fromId(q.id)) !== txt) err(f.id, "not reproducible from id", q);
    if (/undefined|NaN|\[object|Infinity|null (to|is|usable)/.test(txt.replace(/"contact\\": null/g, ""))) err(f.id, "broken text: " + txt.match(/.{30}(undefined|NaN|\[object|Infinity|null (to|is|usable)).{20}/)?.[0], q);
    for (const ip of txt.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) || []) if (ip.split(".").some((x) => +x > 255)) err(f.id, "bad IP " + ip, q);
    if (q.type !== "fill") {
      if (q.options.length < 4 || new Set(q.options.map((x) => x.toLowerCase())).size !== q.options.length) err(f.id, "options", q);
      if (q.why.length !== q.options.length || q.why.some((w) => !w || w.length < 4)) err(f.id, "why", q);
    } else if (!q.answer.length || q.answer.some((a) => !a)) err(f.id, "answer", q);
    if (q.explanation.length < 60) err(f.id, "short explanation", q);
    if (V.check[f.id]) { const m = V.check[f.id](q); checked++; if (m) err(f.id, "INDEPENDENT CHECK: " + m, q); }
    uniq.add(q.q + (q.exhibit || "") + (q.options ? q.options.slice().sort().join() : ""));
  }
  rows.push([f.group, f.id, Math.round((100 * uniq.size) / N) + "%", checked ? "solver" : "-"]);
}
rows.forEach((r) => console.log(r[0].padEnd(14), r[1].padEnd(14), r[2].padStart(5), "unique ", r[3]));
kinds.forEach((e, k) => console.log(`ERROR ${k} (${e.n}x)  e.g. ${e.m} ${e.q ? e.q.id + " " + e.q.q.slice(0, 150) : ""}`));
console.log(`\n${todo.length} of ${G.list.length} families, ${N} draws each, ${bad} error(s)`);
process.exit(bad ? 1 : 0);
