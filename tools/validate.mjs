// Structural + consistency validation of all content. Usage: node tools/validate.mjs
import { loadContent } from "./load.mjs";

const C = loadContent();
const errs = [], warns = [];
const E = (id, m) => errs.push(`${id}: ${m}`), W = (id, m) => warns.push(`${id}: ${m}`);

const objSet = new Set(); const domSet = new Set();
for (const [bp, b] of Object.entries(C.blueprints)) { b.objectives.forEach((o) => objSet.add(bp + ":" + o[0])); b.domains.forEach((d) => domSet.add(d.id)); }
const types = ["single", "multi", "match", "order", "fill"], formats = ["concept", "scenario", "config", "troubleshooting", "output", "topology"];
const ids = new Set(), words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3));
const glossIds = new Set(C.glossary.map((g) => g.acr)), noteIds = new Set(C.notes.map((n) => n.id)), labIds = new Set(C.labs.map((l) => l.id));

for (const q of C.questions) {
  const id = q.id || "(no id)";
  if (!/^[A-Z]{2,4}-\d{3,4}$/.test(id)) E(id, "bad id format");
  if (ids.has(id)) E(id, "duplicate id"); ids.add(id);
  if (!domSet.has(q.domain)) E(id, "unknown domain " + q.domain);
  if (!Array.isArray(q.obj) || !q.obj.length) E(id, "no objectives"); else {
    q.obj.forEach((o) => { if (!objSet.has(o)) E(id, "unknown objective " + o); });
    const [dbp, dn] = String(q.domain).split(":");
    if (!q.obj.some((o) => o.startsWith(dbp + ":" + dn + "."))) E(id, "domain " + q.domain + " matches none of its objectives");
    if (dbp === "20" && q.obj.some((o) => o.startsWith("11:"))) E(id, "questions in both blueprints must use a v1.1 domain id");
  }
  if (![1, 2, 3].includes(q.difficulty)) E(id, "difficulty must be 1-3");
  if (!types.includes(q.type)) E(id, "bad type"); if (!formats.includes(q.format)) E(id, "bad format");
  if (!q.q || q.q.length < 15) E(id, "question text missing");
  if (!q.explanation || q.explanation.length < 80) E(id, "explanation too short (<80 chars)");
  const needOpts = q.type === "single" || q.type === "multi";
  if (needOpts) {
    if (!Array.isArray(q.options) || q.options.length < 4 || q.options.length > 6) E(id, "options must be 4-6");
    else {
      if (new Set(q.options.map((o) => o.toLowerCase())).size !== q.options.length) E(id, "duplicate options");
      if (!Array.isArray(q.answer) || q.answer.some((a) => !Number.isInteger(a) || a < 0 || a >= q.options.length)) E(id, "answer index out of range");
      else {
        if (q.type === "single" && q.answer.length !== 1) E(id, "single needs exactly 1 answer");
        if (q.type === "multi" && (q.answer.length < 2 || q.answer.length >= q.options.length)) E(id, "multi needs 2..n-1 answers");
        if (new Set(q.answer).size !== q.answer.length) E(id, "repeated answer index");
      }
      if (!Array.isArray(q.why) || q.why.length !== q.options.length) E(id, "why[] must align with options[]");
      else q.why.forEach((w, i) => { if (!w || w.length < 12) E(id, `why[${i}] missing/short`); });
      if (q.options.some((o) => /all of the above|none of the above|both a and b/i.test(o))) E(id, "avoid 'all/none of the above'");
    }
  }
  if (q.type === "match") {
    if (!q.left || !q.right || q.left.length < 3 || q.right.length < q.left.length) E(id, "match needs left(>=3) and right(>=left)");
    else if (!q.answer || q.answer.length !== q.left.length || q.answer.some((a) => a < 0 || a >= q.right.length)) E(id, "match answer invalid");
    else if (new Set(q.answer).size !== q.answer.length) E(id, "match answers must be unique");
  }
  if (q.type === "order" && (!q.items || q.items.length < 3)) E(id, "order needs >=3 items");
  if (q.type === "fill" && (!Array.isArray(q.answer) || !q.answer.length || typeof q.answer[0] !== "string")) E(id, "fill needs string answers");
  if (q.id.startsWith("CALC-")) E(id, "calculation drills are generated live, see content/gen");
  (q.related || []).forEach((r) => { const [k, v] = [r.slice(0, 2), r.slice(2)]; if (k === "g:" && !glossIds.has(v)) E(id, "unknown glossary ref " + v); else if (k === "n:" && !noteIds.has(v)) E(id, "unknown note ref " + v); else if (k === "l:" && !labIds.has(v)) E(id, "unknown lab ref " + v); else if (!["g:", "n:", "l:"].includes(k)) E(id, "bad related ref " + r); });
}

// duplicates (word-set Jaccard on question + exhibit)
const sigs = C.questions.map((q) => [q.id, words(q.q + " " + (q.exhibit || "")), (q.tags || []).includes("gen")]);
for (let i = 0; i < sigs.length; i++) for (let j = i + 1; j < sigs.length; j++) {
  const [a, b] = [sigs[i][1], sigs[j][1]]; let inter = 0; a.forEach((w) => b.has(w) && inter++);
  const jac = inter / (a.size + b.size - inter || 1); if (jac > 0.75 && !(sigs[i][2] || sigs[j][2])) W(sigs[i][0], `near-duplicate of ${sigs[j][0]} (${jac.toFixed(2)})`);
}

// answer-position & length bias (single/multi)
const pos = {}, opt = C.questions.filter((q) => q.type === "single" || q.type === "multi");
opt.forEach((q) => q.answer.forEach((a) => (pos[a] = (pos[a] || 0) + 1)));
const longest = opt.filter((q) => { const L = q.options.map((o) => o.length), m = Math.max(...L); return q.answer.includes(L.indexOf(m)); }).length;
const exp = opt.length ? 1 / 4 : 0;
// Other checks
for (const g of C.glossary) { ["acr", "full", "def"].forEach((k) => { if (!g[k]) E("glossary:" + g.acr, "missing " + k); }); (g.related || []).forEach((r) => { if (!glossIds.has(r)) W("glossary:" + g.acr, "related entry not in glossary: " + r); }); }
if (new Set(C.glossary.map((g) => g.acr)).size !== C.glossary.length) E("glossary", "duplicate acronym");
// quick term tools
for (const g of C.glossary) { const d = C.shortDefs[g.acr]; if (!d) { E("term:" + g.acr, "no short definition in content/terms.js"); continue; } if (d.text.length > 90) E("term:" + g.acr, "short definition over 90 characters"); if (g.acr.split(" ").some((w) => d.text.toLowerCase().split(/[^a-z0-9+/-]+/).includes(w.toLowerCase()))) E("term:" + g.acr, "short definition contains the term"); }
const groups = {}; for (const [k, d] of Object.entries(C.shortDefs)) { if (!glossIds.has(k)) E("term:" + k, "not in the glossary"); groups[d.group] = (groups[d.group] || 0) + 1; }
for (const [k, n] of Object.entries(groups)) if (n < 4) E("term group:" + k, "needs at least 4 terms");
if (new Set(Object.values(C.shortDefs).map((d) => d.text)).size !== Object.keys(C.shortDefs).length) E("terms", "duplicate short definition");
if (new Set(C.layerTerms.map((t) => t.term)).size !== C.layerTerms.length) E("levels", "duplicate term");
if (new Set(C.unitTerms.map((t) => t.term)).size !== C.unitTerms.length) E("units", "duplicate term");
for (const t of [...C.layerTerms, ...C.unitTerms]) if (!C.levels.some((l) => l.id === t.level) || !t.why) E("level:" + t.term, "bad level or no explanation");
console.log(`Term tools: ${Object.keys(C.shortDefs).length} short definitions, ${C.layerTerms.length} terms with a level, ${C.unitTerms.length} data unit prompts`);
for (const n of C.notes) { ["id", "title", "html"].forEach((k) => { if (!n[k]) E("note:" + n.id, "missing " + k); }); (n.obj || []).forEach((o) => !objSet.has(o) && E("note:" + n.id, "unknown objective " + o)); }
for (const l of C.labs) { ["id", "title", "objective", "topology", "devices", "tasks", "expected", "verify", "solution", "explanation", "mistakes", "pt"].forEach((k) => { if (!l[k] || (Array.isArray(l[k]) && !l[k].length)) E("lab:" + l.id, "missing " + k); }); (l.obj || []).forEach((o) => !objSet.has(o) && E("lab:" + l.id, "unknown objective " + o)); }

// live skills
for (const f of C.gen.list) { const id = "skill:" + f.id; if (!f.name || !f.group || !f.fmt && !formats.includes(f.fmt)) E(id, "missing name, group or format"); if (!domSet.has(f.domain) || !f.obj.length || f.obj.some((o) => !objSet.has(o))) E(id, "bad domain or objective"); if (!f.obj.some((o) => o.startsWith(f.domain + "."))) E(id, "domain matches none of its objectives"); (f.related || []).forEach((r) => { if (!noteIds.has(r.slice(2))) E(id, "unknown note " + r); }); }
console.log(`Live skills: ${C.gen.list.length} (unlimited variants; test them with: node tools/fuzz.mjs)`);

// coverage
console.log(`Questions: ${C.questions.length}  Glossary: ${C.glossary.length}  Notes: ${C.notes.length}  Labs: ${C.labs.length}`);
const count = (f) => C.questions.reduce((m, q) => ((m[f(q)] = (m[f(q)] || 0) + 1), m), {});
console.log("By domain (v1.1):", JSON.stringify(count((q) => q.domain)));
console.log("By difficulty:", JSON.stringify(count((q) => q.difficulty)), " By type:", JSON.stringify(count((q) => q.type)), " By format:", JSON.stringify(count((q) => q.format)));
console.log("Answer positions (stored order, single/multi):", JSON.stringify(pos), `| correct option is longest in ${longest}/${opt.length} (${Math.round((100 * longest) / (opt.length || 1))}%)`);
for (const [bp, b] of Object.entries(C.blueprints)) {
  const cov = b.objectives.map((o) => [o[0], C.questions.filter((q) => q.obj.includes(bp + ":" + o[0])).length]);
  const miss = cov.filter((c) => !c[1]).map((c) => c[0]);
  console.log(`Coverage ${b.name}: ${cov.length - miss.length}/${cov.length} objectives. Missing: ${miss.join(", ") || "none"}. Thin(1 q): ${cov.filter((c) => c[1] === 1).map((c) => c[0]).join(", ") || "none"}`);
}
const tell = opt.filter((q) => { const L = q.options.map((o) => o.length), mw = Math.max(...L.filter((_, i) => !q.answer.includes(i))); const mr = Math.max(...q.answer.map((i) => L[i])); return mr >= 40 && mr / mw > 1.3; }).length;
console.log(`Answer-length tell (correct option >=40 chars and >1.3x longest distractor): ${tell}/${opt.length} (${Math.round((100 * tell) / (opt.length || 1))}%)  [run: node tools/lengths.mjs]`);
if (opt.length && tell / opt.length > 0.15) W("bias", "too many questions where the correct option is much longer than all distractors");
warns.forEach((w) => console.log("WARN ", w)); errs.forEach((e) => console.log("ERROR", e));
console.log(`\n${errs.length} error(s), ${warns.length} warning(s)`);
process.exit(errs.length ? 1 : 0);
