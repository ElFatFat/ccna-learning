/* Quick term tools: pick the closest definition, the name of the data at a layer, or the level a term belongs to. Short rounds, no clock.
 * Results are kept apart from mastery and the review plan: load().terms["def:ACL"] = last results, newest at the end. */
(function () {
  const C = window.CCNA, U = C.util, S = C.study, esc = U.esc, $ = U.$;
  const P = (C.terms = {}), ROUND = 10;
  const gloss = Object.fromEntries(C.glossary.map((g) => [g.acr, g]));

  // Wrong definitions come from the same subject, and up to two of them from directly related terms.
  const defOptions = (acr) => {
    const same = U.shuffle(Object.keys(C.shortDefs).filter((k) => k !== acr && C.shortDefs[k].group === C.shortDefs[acr].group)), near = same.filter((k) => gloss[acr].related.includes(k) || gloss[k].related.includes(acr)).slice(0, 2);
    return U.shuffle([acr, ...[...near, ...same.filter((k) => !near.includes(k))].slice(0, 3)]).map((k) => ({ id: k, html: esc(C.shortDefs[k].text), miss: "This is " + esc(k) }));
  };
  const unitName = (l) => `<b>${l.unit}</b>${l.fr !== l.unit.toLowerCase() ? ` <span class="hint">(${l.fr})</span>` : ""}`;
  const levelOptions = C.levels.map((l) => ({ id: l.id, html: `${unitName(l)}<span class="why">${l.layer}</span>` })), unitOptions = C.levels.map((l) => ({ id: l.id, html: unitName(l) })), layerOptions = C.levels.map((l) => ({ id: l.id, html: l.layer }));
  const levelNote = (x) => { const l = C.levels.find((v) => v.id === x.answer); return `<b>${l.unit}: ${l.layer}</b><br>${esc(x.why)}`; };
  const TOOLS = {
    def: { name: "Definitions", text: "See a term, pick the closest definition.", ask: () => "Which definition is the closest?", items: Object.keys(C.shortDefs).map((k) => ({ id: k, answer: k })), options: (x) => defOptions(x.id),
      note: (x) => { const g = gloss[x.id]; return `<b>${esc(g.full)}</b>${g.fr ? ` <span class="hint">FR : ${esc(g.fr)}</span>` : ""}<br>${esc(g.def)} <a href="#/glossary/${encodeURIComponent(x.id)}">Glossary</a>`; } },
    unit: { name: "Data units", text: "Name the data that travels at each layer: segment, packet, frame...", ask: (x) => (x.ask === "unit" ? "What is the data called here?" : "At which layer does this unit travel?"), items: C.unitTerms.map((t) => ({ id: t.term, answer: t.level, why: t.why, ask: t.ask })), options: (x) => (x.ask === "unit" ? unitOptions : layerOptions), note: levelNote },
    level: { name: "Levels", text: "Sort terms into data, segment, packet, frame or bits.", ask: () => "At which level does it belong?", items: C.layerTerms.map((t) => ({ id: t.term, answer: t.level, why: t.why })), options: () => levelOptions, note: levelNote },
  };
  const hist = (tool, id) => U.load().terms[tool + ":" + id] || "";
  P.known = (tool) => TOOLS[tool].items.filter((x) => /11$/.test(hist(tool, x.id))).length; // right in the last two rounds it appeared in
  P.total = (tool) => TOOLS[tool].items.length;
  // Missed terms first, then new ones; known ones still return now and then.
  const weight = (h) => (!h ? 3 : /0$/.test(h) ? 5 : /11$/.test(h) ? 0.4 : 1.5);
  const draw = (tool) => TOOLS[tool].items.map((x) => [Math.random() ** (1 / weight(hist(tool, x.id))), x]).sort((a, b) => b[0] - a[0]).slice(0, ROUND).map(([, x]) => ({ x, retry: false }));

  let run = null;
  P.current = () => run && run.q[run.i].x;
  P.stop = () => { if (run) { clearTimeout(run.w); run = null; } };
  P.menu = () => {
    C.app().innerHTML = `<h1>Terms</h1><p class="lead">Rounds of ${ROUND}, one tap per answer, no clock. Terms you miss come back first.</p>
      <div class="grid2">${Object.entries(TOOLS).map(([k, t]) => `<a class="card act" href="#/terms/${k}"><h2>${t.name}</h2><p>${t.text}</p><div class="hint">${P.known(k)} of ${P.total(k)} known</div></a>`).join("")}</div>
      <p class="hint">A term counts as known after two correct rounds in a row. Correct answers count towards your daily goal, but not towards mastery.</p>`;
  };
  P.play = (tool) => { P.stop(); if (!Object.hasOwn(TOOLS, tool)) return C.go("#/terms"); run = { tool, q: draw(tool), i: 0, ok: 0, miss: [], lock: false }; show(); };

  const show = () => {
    const t = TOOLS[run.tool], { x, retry } = run.q[run.i]; run.lock = false; run.opts = t.options(x);
    C.app().innerHTML = `<div class="terms"><div class="shead"><button class="btn ghost" id="t-end">Stop</button><div class="sprog"><div class="stitle">${t.name}${retry ? " · second try" : ""}</div><div class="bar"><i style="width:${U.pct(run.i, run.q.length)}%"></i></div></div><div class="scount">${run.i + 1}/${run.q.length}</div></div>
      <h1 class="term" tabindex="-1">${esc(x.id)}</h1><p class="hint">${t.ask(x)}</p>
      <div>${run.opts.map((o, i) => `<button class="opt" data-t="${esc(o.id)}"><span class="mark" aria-hidden="true">${i + 1}</span><span class="otxt">${o.html}</span></button>`).join("")}</div><div id="t-fb" role="status"></div></div>`;
    $("#t-end").onclick = end; U.$$("[data-t]").forEach((b, i) => (b.onclick = () => answer(b, run.opts[i]))); $(".term").focus({ preventScroll: true }); window.scrollTo(0, 0);
  };
  const next = () => { if (!run) return; clearTimeout(run.w); if (++run.i >= run.q.length) end(); else show(); };
  const answer = (b, o) => {
    if (!run || run.lock) return; run.lock = true;
    const { x, retry } = run.q[run.i], ok = o.id === x.answer, k = run.tool + ":" + x.id, s = U.load();
    U.$$("[data-t]").find((e) => e.dataset.t === x.answer).classList.add("good");
    if (!ok) { b.classList.add("bad"); if (o.miss) $(".otxt", b).insertAdjacentHTML("beforeend", `<span class="why">${o.miss}</span>`); }
    if (!retry) {
      s.terms[k] = (hist(run.tool, x.id) + (ok ? 1 : 0)).slice(-4); if (ok) run.ok++;
      else { run.miss.push(x); run.q.splice(Math.min(run.q.length, run.i + 4), 0, { x, retry: true }); } // once more in this round
    }
    if (ok) S.tick(); U.save(); run.done = run.i + 1;
    $("#t-fb").innerHTML = `<div class="fb"><b class="${ok ? "yes" : "nope"}">${ok ? "Correct" : "Not quite"}</b> · ${esc(x.id)}<p>${TOOLS[run.tool].note(x)}</p></div><button class="btn main" id="t-next">Next</button>`;
    $("#t-next").onclick = next;
    if (ok) run.w = setTimeout(next, 1200); else { $("#t-next").focus({ preventScroll: true }); $("#t-next").scrollIntoView({ block: "nearest" }); }
  };
  P.key = (e) => { if (!run || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-5]$/.test(e.key) || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const b = U.$$("[data-t]")[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } };
  const end = () => {
    const r = run; if (!r) return; P.stop(); const t = TOOLS[r.tool], n = r.q.slice(0, r.done || 0).filter((x) => !x.retry).length, others = Object.keys(TOOLS).filter((k) => k !== r.tool);
    C.app().innerHTML = `<h1>${t.name}</h1><div class="card result"><div class="big">${r.ok}/${n}</div><div><b>${n ? (r.miss.length ? "right on the first try" : "No mistakes") : "No term was answered"}</b><br><span class="hint">${P.known(r.tool)} of ${P.total(r.tool)} terms known</span></div></div>
      <div class="row"><button class="btn" id="t-again">New round</button>${others.map((k) => `<a class="btn sec" href="#/terms/${k}">${TOOLS[k].name}</a>`).join("")}<a class="btn sec" href="#/">Home</a></div>
      ${r.miss.length ? `<h2>To remember</h2>${r.miss.map((x) => `<div class="card"><h3>${esc(x.id)}</h3><p>${t.note(x)}</p></div>`).join("")}` : ""}`;
    $("#t-again").onclick = () => P.play(r.tool); $("#t-again").focus({ preventScroll: true }); window.scrollTo(0, 0);
  };
})();
