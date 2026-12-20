/* Core helpers: DOM utils, persistence, blueprint filtering, grading, search index. No dependencies. */
(function () {
  const C = window.CCNA;

  // ---------- utils ----------
  const U = (C.util = {});
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  U.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.pct = (c, n) => (n ? Math.round((100 * c) / n) : 0);
  U.fmtTime = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  U.norm = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
  U.diffName = ["", "Foundation", "Intermediate", "Advanced"];
  U.typeName = { single: "Single answer", multi: "Multiple answer", match: "Matching", order: "Ordering", fill: "CLI entry" };
  U.formatName = { concept: "Concept", scenario: "Scenario", config: "Configuration", troubleshooting: "Troubleshooting", output: "Output analysis", topology: "Topology" };

  // ---------- persistence ----------
  const KEY = "ccna.platform.v1";
  let mem = null;
  const blank = () => ({ settings: { bp: "11" }, q: {}, sessions: [], done: {} });
  U.load = () => {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { mem = blank(); }
    mem.settings = Object.assign({ bp: "11" }, mem.settings);
    return mem;
  };
  U.save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* storage unavailable: progress is session-only */ } };
  U.resetProgress = () => { const bp = U.load().settings.bp; mem = blank(); mem.settings.bp = bp; U.save(); };
  U.exportProgress = () => JSON.stringify(U.load(), null, 1);
  U.recordAnswer = (qid, ok) => {
    const s = U.load(); const r = s.q[qid] || (s.q[qid] = { n: 0, c: 0, last: 0, t: 0 });
    r.n++; if (ok) r.c++; r.last = ok ? 1 : 0; r.t = Date.now(); U.save();
  };

  // ---------- blueprint ----------
  const B = (C.bp = {});
  B.cur = () => U.load().settings.bp;
  B.set = (id) => { U.load().settings.bp = id; U.save(); };
  B.data = (id) => C.blueprints[id || B.cur()];
  B.objText = (oid) => { const [bp, n] = oid.split(":"); const o = C.blueprints[bp].objectives.find((x) => x[0] === n); return o ? o[1] : oid; };
  B.inBp = (q, bp) => q.obj.some((o) => o.startsWith((bp || B.cur()) + ":"));
  B.domainOf = (q, bp) => {
    bp = bp || B.cur(); if (bp === "11") return q.domain;
    const o = q.obj.find((x) => x.startsWith(bp + ":")); return o ? bp + ":" + o.split(":")[1].split(".")[0] : null;
  };
  B.domainName = (did) => { const bp = did.split(":")[0]; const d = C.blueprints[bp].domains.find((x) => x.id === did); return d ? d.name : did; };
  B.questions = (bp) => C.questions.filter((q) => B.inBp(q, bp));
  B.objInBp = (o, bp) => o.startsWith((bp || B.cur()) + ":");

  // ---------- grading ----------
  // resp formats: single/multi -> array of ORIGINAL option indexes; match -> array (per left) of original right index (-1 unanswered);
  // order -> array of original item indexes in the learner's order; fill -> string.
  U.grade = (q, r) => {
    if (r == null) return false;
    switch (q.type) {
      case "single": return r.length === 1 && r[0] === q.answer[0];
      case "multi": return r.length === q.answer.length && q.answer.every((a) => r.includes(a));
      case "match": return r.length === q.answer.length && q.answer.every((a, i) => r[i] === a);
      case "order": return r.length === q.items.length && r.every((v, i) => v === i);
      case "fill": return q.answer.some((a) => U.norm(a) === U.norm(r));
    }
    return false;
  };
  U.answered = (q, r) => {
    if (r == null) return false;
    if (q.type === "match") return r.every((x) => x >= 0);
    if (q.type === "fill") return String(r).trim().length > 0;
    if (q.type === "order") return true;
    return r.length > 0;
  };

  // ---------- search ----------
  const S = (C.search = {});
  S.docs = [];
  S.build = () => {
    const d = [];
    C.questions.forEach((q) => d.push({ kind: "Question", id: q.id, title: q.id + " — " + q.q.slice(0, 90), href: "#/q/" + q.id,
      text: [q.q, q.exhibit, (q.options || []).join(" "), (q.items || []).join(" "), (q.left || []).join(" "), (q.right || []).join(" "), q.explanation, (q.tags || []).join(" ")].join(" ") }));
    C.glossary.forEach((g) => d.push({ kind: "Glossary", id: g.acr, title: g.acr + " — " + g.full, href: "#/glossary/" + encodeURIComponent(g.acr),
      text: [g.acr, g.full, g.fr, g.def, g.ex, (g.related || []).join(" ")].join(" "), boost: 3 }));
    C.notes.forEach((n) => {
      d.push({ kind: n.kind === "datacenter" ? "Datacenter" : "Concept", id: n.id, title: n.title, href: "#/note/" + n.id, text: [n.title, n.html.replace(/<[^>]+>/g, " "), (n.cmds || []).map((c) => c[0] + " " + c[1]).join(" ")].join(" "), boost: 2 });
      (n.cmds || []).forEach((c) => d.push({ kind: "Command", id: n.id + c[0], title: c[0], href: "#/note/" + n.id, text: c[0] + " " + c[1] + " " + n.title, boost: 2 }));
    });
    C.labs.forEach((l) => d.push({ kind: "Lab", id: l.id, title: l.title, href: "#/lab/" + l.id,
      text: [l.title, l.objective, l.tasks.join(" "), l.solution, l.verify.join(" "), (l.mistakes || []).join(" ")].join(" "), boost: 2 }));
    d.forEach((x) => { x.tl = x.title.toLowerCase(); x.xl = x.text.toLowerCase(); });
    S.docs = d;
  };
  S.query = (qs) => {
    const toks = qs.toLowerCase().split(/[^a-z0-9+\-_./:]+/).filter(Boolean);
    if (!toks.length) return [];
    const out = [];
    for (const d of S.docs) {
      let sc = 0, ok = true;
      for (const t of toks) {
        const inT = d.tl.includes(t), inX = d.xl.includes(t);
        if (!inT && !inX) { ok = false; break; }
        sc += (inT ? 5 : 0) + (inX ? 1 : 0) + (d.tl === t ? 10 : 0);
      }
      if (ok) out.push({ d, sc: sc * (d.boost || 1) });
    }
    return out.sort((a, b) => b.sc - a.sc).map((x) => x.d);
  };
})();
