// Lists single/multi questions where a correct option is much longer than every distractor (answer-length tell).
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const m of fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="(content\/[^"]+)"/g)) vm.runInContext(fs.readFileSync(path.join(root, m[1]), "utf8"), ctx);
const thr = Number(process.argv[2] || 1.25); let n = 0;
for (const q of ctx.window.CCNA.questions) {
  if (q.type !== "single" && q.type !== "multi") continue;
  const L = q.options.map((o) => o.length), maxWrong = Math.max(...L.filter((_, i) => !q.answer.includes(i))), maxRight = Math.max(...q.answer.map((i) => L[i]));
  const ratio = maxRight / maxWrong;
  if (maxRight >= 40 && ratio > thr) { n++; console.log(q.id, "ratio", ratio.toFixed(2), JSON.stringify(L), "ans", q.answer.join(",")); }
}
console.log(n, "flagged at threshold", thr);
