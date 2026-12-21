/* Core helpers: DOM utils, persistence, blueprint filtering, grading, search index. No dependencies. */
(function () {
  const C = window.CCNA;

  // ---------- utils ----------
  const U = (C.util = {});
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  U.shuffle = (a, rnd) => { rnd = rnd || Math.random; a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.pick = (a) => a[Math.floor(Math.random() * a.length)];
  U.pct = (c, n) => (n ? Math.round((100 * c) / n) : 0);
  U.fmtTime = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  U.plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  U.norm = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
  U.day = (t) => { const d = new Date(t == null ? Date.now() : t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  U.coarse = () => !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  U.diffName = ["", "Foundation", "Intermediate", "Advanced"];
  U.typeName = { single: "Single answer", multi: "Multiple answer", match: "Matching", order: "Ordering", fill: "Typed answer" };
  U.formatName = { concept: "Concept", scenario: "Scenario", config: "Configuration", troubleshooting: "Troubleshooting", output: "Output analysis", topology: "Topology" };

  U.toast = (msg) => { let t = U.$("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); } t.textContent = msg; t.classList.add("on"); clearTimeout(U.toast.t); U.toast.t = setTimeout(() => t.classList.remove("on"), 3200); };
  // In-page confirmation. Resolves to true only when the action button is pressed.
  U.confirm = (title, text, action) => new Promise((res) => {
    const d = document.createElement("dialog"); d.className = "dlg"; d.setAttribute("aria-labelledby", "dlg-t");
    d.innerHTML = `<h2 id="dlg-t">${U.esc(title)}</h2><p>${U.esc(text)}</p><div class="row end"><button class="btn sec" value="" autofocus>Cancel</button><button class="btn" value="ok">${U.esc(action)}</button></div>`;
    document.body.appendChild(d); U.$$("button", d).forEach((b) => (b.onclick = () => d.close(b.value)));
    d.addEventListener("close", () => { d.remove(); res(d.returnValue === "ok"); }); d.showModal();
  });

  // ---------- persistence ----------
  const KEY = "ccna.platform.v1";
  let mem = null, warned = false;
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const num = (x) => (Number.isFinite(+x) && +x > 0 ? +x : 0);
  const shape = (d) => {
    // Everything is typed here, because an imported file is not trusted and these values are shown on pages.
    d = obj(d); const st = obj(d.settings), L = obj(d.legacy), a = obj(d.active), all = (o, f) => Object.fromEntries(Object.entries(obj(o)).map(([k, v]) => [k, f(v)]));
    const s = { settings: { bp: C.blueprints[st.bp] ? String(st.bp) : "11", goal: Math.min(500, num(st.goal)) || 20, instant: st.instant !== false }, q: {}, sessions: (Array.isArray(d.sessions) ? d.sessions : []).filter((x) => x && typeof x === "object").map((x) => ({ t: num(x.t), mode: String(x.mode), bp: String(x.bp), n: num(x.n), c: num(x.c), by: all(x.by, (v) => (Array.isArray(v) ? [num(v[0]), num(v[1])] : [0, 0])), secs: num(x.secs) })),
      done: all(d.done, Boolean), days: all(d.days, num), daily: all(d.daily, (x) => ({ c: num(obj(x).c), n: num(obj(x).n), g: String(obj(x).g).replace(/[^01]/g, "") })), best: all(d.best, num), terms: all(d.terms, (h) => String(h).replace(/[^01]/g, "").slice(-4)), legacy: { n: num(L.n), c: num(L.c) }, active: Array.isArray(a.ids) && a.ids.length && a.ids.every((x) => typeof x === "string") ? a : null };
    if (typeof st.tapOnly === "boolean") s.settings.tapOnly = st.tapOnly;
    for (const [k, r] of Object.entries(obj(d.q))) if (r && typeof r === "object" && num(r.n)) s.q[k] = { n: num(r.n), c: num(r.c), last: num(r.last), t: num(r.t), h: String(r.h || "").replace(/[^01]/g, "").slice(-10), box: Math.min(6, num(r.box)), due: num(r.due) };
    for (const [k, r] of Object.entries(s.q)) {
      if (k.startsWith("CALC-")) { s.legacy.n += r.n; s.legacy.c += r.c; delete s.q[k]; continue; } // pre-generated drills were replaced by live skills
      if (!r.box || !r.h) { r.h = r.last ? "1" : "0"; r.box = r.last ? 4 : 1; r.due = r.last ? (r.t || 0) + 10 * 864e5 : 0; }
    }
    return s;
  };
  U.load = () => {
    if (mem) return mem;
    let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
    try { mem = shape(raw ? JSON.parse(raw) : null); } catch (e) { mem = shape(null); try { localStorage.setItem(KEY + ".damaged", raw); } catch (e2) { /* nothing more to do */ } }
    return mem;
  };
  U.save = () => { try { localStorage.setItem(KEY, JSON.stringify(U.load())); } catch (e) { if (!warned) { warned = true; U.toast("Progress cannot be saved in this browser. Export it from the Progress page before closing."); } } };
  U.resetProgress = () => { const st = U.load().settings; mem = shape({ settings: st }); U.save(); };
  U.exportProgress = () => JSON.stringify(U.load());
  U.importProgress = (txt) => { const d = JSON.parse(txt); if (!d || typeof d !== "object" || !d.q || !d.settings) throw new Error("not a progress file"); mem = shape(d); mem.active = null; U.save(); };
  window.addEventListener && window.addEventListener("storage", (e) => { if (e.key === KEY) mem = null; }); // another tab saved: re-read

  // ---------- questions ----------
  let byId = null;
  C.find = (id) => { if (id.startsWith("G-")) return C.gen.fromId(id); if (!byId) byId = new Map(C.questions.map((q) => [q.id, q])); return byId.get(id) || null; };
  U.key = (q) => (q.gen ? "gen:" + q.gen : q.id); // generated questions are tracked per skill, not per variant

  // ---------- blueprint ----------
  const B = (C.bp = {});
  B.cur = () => U.load().settings.bp;
  B.set = (id) => { U.load().settings.bp = id; U.save(); };
  B.data = (id) => C.blueprints[id || B.cur()];
  B.objText = (oid) => { const [bp, n] = oid.split(":"); const o = C.blueprints[bp].objectives.find((x) => x[0] === n); return o ? o[1] : oid; };
  B.objInBp = (o, bp) => o.startsWith((bp || B.cur()) + ":");
  B.inBp = (q, bp) => q.obj.some((o) => B.objInBp(o, bp));
  B.domainOf = (q, bp) => {
    bp = bp || B.cur(); if (bp === "11") return q.domain;
    const o = q.obj.find((x) => x.startsWith(bp + ":")); return o ? bp + ":" + o.split(":")[1].split(".")[0] : null;
  };
  B.domainName = (did) => { if (!did) return "Other topics"; const bp = did.split(":")[0]; const d = C.blueprints[bp].domains.find((x) => x.id === did); return d ? d.name : did; };
  B.questions = (bp) => C.questions.filter((q) => B.inBp(q, bp));

  // ---------- grading ----------
  // resp formats: single/multi -> array of ORIGINAL option indexes; match -> array (per left) of original right index (-1 unanswered);
  // order -> array of original item indexes in the learner's order (null until moved or confirmed); fill -> string.
  const v6 = (a) => { if (a.split("::").length > 2) return a; const [l, r] = a.split("::"), L = l ? l.split(":") : [], R = r ? r.split(":") : []; return [...L, ...(a.includes("::") ? Array(Math.max(0, 8 - L.length - R.length)).fill("0") : []), ...R].map((x) => x.replace(/^0+(?=.)/, "")).join(":"); };
  const tok = (s) => s.trim().replace(/\s+/g, " ").replace(/\b([a-z-]{1,24}) (\d+(?:\/\d+)+(?:\.\d+)?)(?= |$)/gi, "$1$2").replace(/\b(int[a-z]*) ([a-z-]+) (\d+(?:\.\d+)?)(?= |$)/gi, "$1 $2$3").split(" ").map((t) => (/^[0-9a-f:]*::?[0-9a-f:]*(\/\d+)?$/i.test(t) && t.includes(":") ? t.toLowerCase().replace(/^[^/]+/, v6) : t));
  // IOS accepts unambiguous abbreviations: each typed keyword may be a prefix (2+ letters) of the full keyword. Names and values must match.
  U.cliMatch = (typed, full) => {
    const a = tok(typed.replace(/^\s*[\w.-]+(\([\w-]+\))?[#>]\s*/, "")), b = tok(full); if (a.length !== b.length) return false;
    return b.every((k, i) => {
      const t = a[i].toLowerCase(), f = k.toLowerCase(); if (t === f) return true;
      const m = /^([a-z]+)(\d[\d/.]*)$/.exec(f), n = /^([a-z]+)(\d[\d/.]*)$/.exec(t); if (m && n) return m[2] === n[2] && m[1].startsWith(n[1]);
      return /^[a-z][a-z-]*$/.test(k) && t.length >= (f === "login" ? 4 : 2) && f.startsWith(t);
    });
  };
  const isCli = (q) => /^(R|SW|Router|Switch)[\w]*(\([\w-]+\))?[#>]$/.test(q.prompt || "");
  U.isCli = isCli;
  U.grade = (q, r) => {
    if (r == null) return false;
    switch (q.type) {
      case "single": return r.length === 1 && r[0] === q.answer[0];
      case "multi": return r.length === q.answer.length && q.answer.every((a) => r.includes(a));
      case "match": return r.length === q.answer.length && q.answer.every((a, i) => r[i] === a);
      case "order": return r.length === q.items.length && r.every((v, i) => v === i);
      case "fill": {
        if (isCli(q)) return q.answer.some((a) => U.cliMatch(r, a));
        const n = (s) => U.norm(s).replace(/ ?\/ ?/g, "/"), num = (s) => s.replace(/[ ,]/g, "");
        return q.answer.some((a) => n(a) === n(r) || (/^\d+$/.test(a) && num(r) === a));
      }
    }
    return false;
  };
  U.answered = (q, r) => {
    if (r == null) return false;
    if (q.type === "match") return r.every((x) => x >= 0);
    if (q.type === "fill") return String(r).trim().length > 0;
    return r.length > 0;
  };

  // ---------- search ----------
  const S = (C.search = {});
  S.docs = null;
  const fold = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // "defaut" finds "défaut"
  S.build = () => {
    const d = [];
    C.questions.forEach((q) => d.push({ kind: "Question", id: q.id, title: q.id + " · " + q.q.slice(0, 90), href: "#/q/" + q.id,
      text: [q.q, q.exhibit, (q.options || []).join(" "), (q.items || []).join(" "), (q.left || []).join(" "), (q.right || []).join(" "), q.explanation, (q.tags || []).join(" ")].join(" ") }));
    C.gen.list.forEach((f) => d.push({ kind: "Skill drill", id: f.id, title: f.name, href: "#/drill/" + f.id, text: [f.name, f.group, (f.tags || []).join(" ")].join(" "), boost: 4 }));
    C.glossary.forEach((g) => d.push({ kind: "Glossary", id: g.acr, title: g.acr + " · " + g.full, href: "#/glossary/" + encodeURIComponent(g.acr),
      text: [g.acr, g.full, g.fr, g.def, g.ex, (g.related || []).join(" ")].join(" "), boost: 3 }));
    C.notes.forEach((n) => {
      d.push({ kind: n.kind === "datacenter" ? "Datacenter" : "Concept", id: n.id, title: n.title, href: "#/note/" + n.id, text: [n.title, n.html.replace(/<[^>]+>/g, " "), (n.cmds || []).map((c) => c[0] + " " + c[1]).join(" ")].join(" "), boost: 2 });
      (n.cmds || []).forEach((c) => d.push({ kind: "Command", id: n.id + c[0], title: c[0], href: "#/note/" + n.id, text: c[0] + " " + c[1] + " " + n.title, boost: 2 }));
    });
    C.labs.forEach((l) => d.push({ kind: "Lab", id: l.id, title: l.title, href: "#/lab/" + l.id,
      text: [l.title, l.objective, l.tasks.join(" "), l.solution, l.verify.join(" "), (l.mistakes || []).join(" ")].join(" "), boost: 2 }));
    d.forEach((x) => { x.tl = fold(x.title); x.xl = fold(x.text); });
    S.docs = d;
  };
  S.query = (qs) => {
    if (!S.docs) S.build();
    const toks = fold(qs).split(/[^a-z0-9+\-_./:]+/).filter(Boolean);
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
