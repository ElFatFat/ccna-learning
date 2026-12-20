// Shared helpers for the deterministic question generator (seeded PRNG, IPv4 maths, question builder).
let seed = 20261220;
export const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
export const pick = (a) => a[ri(0, a.length - 1)];
export const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ip2n = (s) => s.split(".").reduce((a, x) => a * 256 + +x, 0) >>> 0;
export const n2ip = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
export const mask = (p) => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
export const netOf = (ip, p) => (ip2n(ip) & mask(p)) >>> 0;
export const bcOf = (ip, p) => (netOf(ip, p) | (~mask(p) >>> 0)) >>> 0;
export const size = (p) => 2 ** (32 - p);
export const ord = ["first", "second", "third", "fourth"];
export function randIP() {
  const t = ri(0, 2);
  if (t === 0) return `10.${ri(0, 250)}.${ri(0, 255)}.${ri(1, 254)}`;
  if (t === 1) return `172.${ri(16, 31)}.${ri(0, 255)}.${ri(1, 254)}`;
  return `192.168.${ri(0, 255)}.${ri(1, 254)}`;
}
export const fmt = (n) => n.toLocaleString("en-US");

export const out = [];
const seen = new Set();
let counter = 0;
// Build a question. o: {type, domain, obj, d, fmt, q, exhibit, tags, related, explanation,
//   correct: [text, why], wrong: [[text, why], ...] (>=3), answerFill: [..]}
export function add(o) {
  const key = o.q + "|" + (o.exhibit || "");
  if (seen.has(key)) return false;
  const id = `CALC-${String(++counter).padStart(4, "0")}`;
  const base = { id, domain: o.domain, obj: o.obj, difficulty: o.d, format: o.fmt, q: o.q };
  if (o.exhibit) base.exhibit = o.exhibit;
  if (o.type === "fill") {
    Object.assign(base, { type: "fill", answer: o.answer });
    if (o.prompt) base.prompt = o.prompt;
  } else if (o.type === "multi") {
    const all = shuf([...o.correct.map((x) => ({ x, ok: true })), ...o.wrong.slice(0, 3).map((x) => ({ x, ok: false }))]);
    const texts = new Set(all.map((a) => a.x[0]));
    if (texts.size !== all.length || o.wrong.length < 3) { counter--; return false; }
    Object.assign(base, { type: "multi", options: all.map((a) => a.x[0]), answer: all.map((a, i) => (a.ok ? i : -1)).filter((i) => i >= 0), why: all.map((a) => a.x[1]) });
  } else {
    const seenT = new Set([o.correct[0]]); const w = [];
    for (const x of o.wrong) { if (!seenT.has(x[0])) { seenT.add(x[0]); w.push(x); } }
    if (w.length < 3) { counter--; return false; }
    const wrong = w.slice(0, 3);
    const pos = ri(0, 3);
    const opts = wrong.slice(); opts.splice(pos, 0, o.correct);
    Object.assign(base, { type: "single", options: opts.map((x) => x[0]), answer: [pos], why: opts.map((x) => x[1]) });
  }
  base.explanation = o.explanation;
  if (o.related) base.related = o.related;
  base.tags = ["gen", ...(o.tags || [])];
  seen.add(key); out.push(base);
  return true;
}
