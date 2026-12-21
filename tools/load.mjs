// Loads all content scripts listed in index.html into a sandbox and returns window.CCNA.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export function loadContent() {
  const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const [, f] of html.matchAll(/<script src="(content\/[^"]+)"/g)) {
    if (!fs.existsSync(path.join(root, f))) throw new Error("Missing content file listed in index.html: " + f);
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  }
  return ctx.window.CCNA;
}
