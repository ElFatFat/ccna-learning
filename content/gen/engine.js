/* Live question engine. A "family" is one skill with a make(r) function that builds a question from random parameters.
 * Every generated question has the id  G-<family>-<seed36>  and is rebuilt identically from that id, so sessions, links
 * and the review list only need to store ids. Works in the browser and in node (tools/validate.mjs, tools/fuzz.mjs).
 *
 * C.gen.def({ id, name, group, domain, obj, d, fmt, tags, related, make(r) })
 * make(r) returns null to reject the draw, or:
 *   { q, exhibit?, explanation, d?, fmt?, prompt?, kb? ("num" | "ip" | "text"),
 *     answer: [accepted strings]                                  -> typed answer
 *     correct: [text, why], wrong: [[text, why], ...], pad?: [...] -> single answer (3 wrong are drawn; pad fills gaps)
 *     correct: [[text, why], [text, why]], wrong, pad?             -> multiple answer }
 */
(function () {
  const C = window.CCNA, G = (C.gen = { families: {}, list: [] });

  // ---------- IPv4 / hex helpers ----------
  const H = (G.h = {});
  H.ip2n = (s) => s.split(".").reduce((a, x) => a * 256 + +x, 0) >>> 0;
  H.n2ip = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  H.mask = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
  H.m = (p) => H.n2ip(H.mask(p));
  H.wc = (p) => H.n2ip(~H.mask(p) >>> 0);
  H.net = (ip, p) => ((typeof ip === "string" ? H.ip2n(ip) : ip) & H.mask(p)) >>> 0;
  H.size = (p) => 2 ** (32 - p);
  H.fmt = (n) => n.toLocaleString("en-US");
  H.hex = (n, w) => n.toString(16).padStart(w || 1, "0");
  H.ord = ["first", "second", "third", "fourth"];
  H.fit = (hosts) => { let p = 30; while (2 ** (32 - p) - 2 < hosts) p--; return p; };
  H.pad = (s, n) => String(s).padEnd(n);

  // ---------- seeded random source ----------
  G.rng = (seed) => {
    let s = seed | 0;
    const r = {};
    r.rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.ri = (a, b) => a + Math.floor(r.rnd() * (b - a + 1));
    r.pick = (a) => a[r.ri(0, a.length - 1)];
    r.chance = (p) => r.rnd() < p;
    r.shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r.ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    r.some = (a, n) => r.shuf(a).slice(0, n);
    // private host address (never .0 or .255 in the last octet)
    r.ip = () => r.pick([() => `10.${r.ri(0, 250)}.${r.ri(0, 255)}.${r.ri(1, 254)}`, () => `172.${r.ri(16, 31)}.${r.ri(0, 255)}.${r.ri(1, 254)}`, () => `192.168.${r.ri(0, 255)}.${r.ri(1, 254)}`])();
    r.lan = () => r.pick([() => `10.${r.ri(0, 250)}.${r.ri(0, 254)}`, () => `172.${r.ri(16, 31)}.${r.ri(0, 254)}`, () => `192.168.${r.ri(0, 254)}`])(); // first three octets
    r.mac = () => { const b = [0x00, r.pick([0x1b, 0x50, 0x0c, 0x24, 0x3a, 0x5c]), ...Array.from({ length: 4 }, () => r.ri(0, 255))].map((x) => H.hex(x, 2)).join(""); return `${b.slice(0, 4)}.${b.slice(4, 8)}.${b.slice(8)}`; };
    r.hostIn = (p) => { let ip, n; do { ip = r.ip(); n = H.net(ip, p); } while (H.ip2n(ip) === n || H.ip2n(ip) === n + H.size(p) - 1); return ip; }; // usable host address for a /p
    r.host = (net, p) => H.n2ip(net + r.ri(1, H.size(p) - 2));
    return r;
  };

  G.def = (f) => {
    if (G.families[f.id]) throw new Error("duplicate family " + f.id);
    if (!/^[a-z0-9]+$/.test(f.id)) throw new Error("bad family id " + f.id);
    G.families[f.id] = f; G.list.push(f);
  };

  // ---------- build ----------
  const assemble = (f, o, r) => {
    const q = { id: "", gen: f.id, domain: f.domain, obj: o.obj || f.obj, difficulty: o.d || f.d, format: o.fmt || f.fmt, q: o.q, explanation: o.explanation, tags: ["gen", ...(f.tags || [])], related: f.related || [] };
    if (o.exhibit) q.exhibit = o.exhibit;
    if (o.answer) { q.type = "fill"; q.answer = o.answer.map(String); q.prompt = o.prompt || "Answer:"; q.kb = o.kb || "text"; return q; }
    const multi = Array.isArray(o.correct[0]), good = multi ? o.correct : [o.correct];
    const seen = new Set(good.map((x) => String(x[0]).toLowerCase())); if (seen.size !== good.length) return null;
    const bad = [];
    const need = multi ? 5 - good.length : 3;
    for (const x of [...r.shuf(o.wrong), ...(o.pad || [])]) { const k = String(x[0]).toLowerCase(); if (bad.length < need && !seen.has(k)) { seen.add(k); bad.push(x); } }
    if (bad.length < 3) return null;
    const all = r.shuf([...good.map((x) => [x, 1]), ...bad.map((x) => [x, 0])]);
    q.type = multi ? "multi" : "single";
    q.options = all.map((a) => String(a[0][0])); q.why = all.map((a) => a[0][1]);
    q.answer = all.map((a, i) => (a[1] ? i : -1)).filter((i) => i >= 0);
    return q;
  };
  G.make = (fid, seed) => {
    const f = G.families[fid]; if (!f) return null;
    for (let k = 0; k < 80; k++) {
      const r = G.rng(Math.imul(seed + k * 7919, 2654435761) ^ 0x5bd1e995);
      const o = f.make(r); if (!o) continue;
      const q = assemble(f, o, r); if (!q) continue;
      q.id = `G-${fid}-${seed.toString(36)}`; return q;
    }
    return null;
  };
  G.fromId = (id) => { const m = /^G-([a-z0-9]+)-([a-z0-9]+)$/.exec(id); return m ? G.make(m[1], parseInt(m[2], 36)) : null; };
  G.seed = () => Math.floor(Math.random() * 2 ** 31);
  G.one = (fid) => G.make(fid, G.seed());
  // families usable for a blueprint
  G.inBp = (bp) => G.list.filter((f) => f.obj.some((o) => o.startsWith(bp + ":")));
})();
