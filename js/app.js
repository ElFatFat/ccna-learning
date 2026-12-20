/* Router, views and study sessions (learn / practice / exam). */
(function () {
  const C = window.CCNA, U = C.util, B = C.bp, Qz = C.quiz, esc = U.esc, $ = U.$;
  const app = () => $("#app");
  let sess = null; // active study session

  // ---------- helpers ----------
  const stat = (qid) => U.load().q[qid] || { n: 0, c: 0, last: null };
  const bar = (p, cls) => `<div class="bar"><i class="${cls || ""}" style="width:${p}%"></i></div>`;
  const domStats = (bp) => {
    const out = {}; B.data(bp).domains.forEach((d) => (out[d.id] = { n: 0, c: 0, qs: 0 }));
    B.questions(bp).forEach((q) => { const d = B.domainOf(q, bp); const o = out[d]; if (!o) return; o.qs++; const s = stat(q.id); o.n += s.n; o.c += s.c; });
    return out;
  };
  const optionsDomain = (bp) => `<option value="">All domains</option>` + B.data(bp).domains.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join("");

  // ---------- router ----------
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  function nav() {
    const hash = location.hash.replace(/^#\/?/, "");
    if (sess && sess.timer && !hash.startsWith("session")) { /* leaving: keep session alive */ }
    for (const [re, fn] of routes) { const m = hash.match(re); if (m) { fn(...m.slice(1).map((x) => (x == null ? "" : decodeURIComponent(x)))); window.scrollTo(0, 0); break; } }
    U.$$("nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href").split("/")[1] === hash.split("/")[0] || (!hash && a.getAttribute("href") === "#/")));
  }
  const go = (h) => { if (location.hash === h) nav(); else location.hash = h; };

  // ---------- home ----------
  route(/^$/, () => {
    const bp = B.cur(), d = B.data(bp), qs = B.questions(bp), s = U.load();
    const attempted = qs.filter((q) => stat(q.id).n).length;
    const correct = qs.reduce((a, q) => a + stat(q.id).c, 0), tot = qs.reduce((a, q) => a + stat(q.id).n, 0);
    const wrong = qs.filter((q) => stat(q.id).last === 0).length;
    app().innerHTML = `
      <h1>CCNA 200-301 Training Platform</h1>
      <div class="card"><div class="row between"><div><b>Exam blueprint:</b> ${esc(d.name)} <span class="tag ${bp === "11" ? "d1" : "d3"}">${d.status}</span><div class="hint">${esc(d.statusNote)}</div></div>
        <div class="seg">${Object.values(C.blueprints).map((b) => `<button data-bp="${b.id}" class="${b.id === bp ? "on" : ""}">${esc(b.name.replace("CCNA 200-301 ", ""))}</button>`).join("")}</div></div></div>
      <div class="grid3">
        <div class="stat"><div class="big">${qs.length}</div>questions in this blueprint</div>
        <div class="stat"><div class="big">${attempted}</div>attempted (${U.pct(attempted, qs.length)}%)</div>
        <div class="stat"><div class="big">${U.pct(correct, tot)}%</div>overall accuracy (${tot} answers)</div>
      </div>
      <h2>Start studying</h2>
      <div class="grid3 actions">
        <a class="card act" href="#/learn"><h3>Learning mode</h3><p>Progressive difficulty by domain, immediate feedback with full explanations and links to related concepts.</p></a>
        <a class="card act" href="#/practice"><h3>Practice mode</h3><p>Filter by domain, difficulty, type or format. ${wrong ? `<b>${wrong}</b> question(s) currently answered wrong.` : ""}</p></a>
        <a class="card act" href="#/exam"><h3>Exam mode</h3><p>Timed, weighted by the official domain percentages, no feedback until the end.</p></a>
        <a class="card act" href="#/labs"><h3>Labs &amp; troubleshooting</h3><p>${C.labs.length} Packet Tracer-compatible exercises with full solutions.</p></a>
        <a class="card act" href="#/notes"><h3>Concepts &amp; datacenter notes</h3><p>${C.notes.length} study notes, command references and CCNA-vs-datacenter comparisons.</p></a>
        <a class="card act" href="#/progress"><h3>Progress &amp; weaknesses</h3><p>Domain performance, history and revision recommendations.</p></a>
      </div>
      <p class="hint">Original questions only — no exam dumps. Datacenter notes are clearly marked as beyond-exam context.</p>`;
    U.$$("[data-bp]").forEach((b) => b.addEventListener("click", () => { B.set(b.dataset.bp); nav(); }));
  });

  // ---------- setup screens ----------
  const setupForm = (mode) => {
    const bp = B.cur();
    const isExam = mode === "exam";
    app().innerHTML = `<h1>${{ learn: "Learning mode", practice: "Practice mode", exam: "Exam mode" }[mode]}</h1>
    <div class="card form">
      <div class="hint">Blueprint: <b>${esc(B.data(bp).name)}</b> (change on the home page)</div>
      ${isExam ? "" : `<label>Domain <select id="f-dom">${optionsDomain(bp)}</select></label>`}
      ${mode === "practice" ? `<label>Difficulty <select id="f-diff"><option value="">All</option><option value="1">Foundation</option><option value="2">Intermediate</option><option value="3">Advanced</option></select></label>
      <label>Question type <select id="f-type"><option value="">All</option>${Object.entries(U.typeName).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
      <label>Format <select id="f-fmt"><option value="">All</option>${Object.entries(U.formatName).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
      <label>Focus <select id="f-focus"><option value="">Everything</option><option value="wrong">Previously incorrect only</option><option value="new">Unseen only</option></select></label>` : ""}
      ${isExam ? "" : `<label>Question source <select id="f-src"><option value="">All questions</option><option value="hand">Concepts and scenarios only</option><option value="gen">Calculation drills only (subnetting, wildcards, IPv6, routing maths)</option></select></label>`}
      ${mode === "learn" ? `<label>Objective <select id="f-obj"><option value="">All objectives</option>${B.data(bp).objectives.map((o) => `<option value="${bp}:${o[0]}">${o[0]} ${esc(o[1].slice(0, 70))}</option>`).join("")}</select></label>` : ""}
      <label>${isExam ? "Number of questions" : "Questions per session"} <select id="f-n">${(isExam ? [25, 50, 100] : [10, 20, 40, 999]).map((n) => `<option value="${n}" ${n === (isExam ? 50 : 20) ? "selected" : ""}>${n === 999 ? "All" : n}</option>`).join("")}</select></label>
      ${isExam ? `<div class="hint">Time limit: 72 seconds per question (the real exam allows 120 minutes). Domain mix follows the official weightings.</div>` : ""}
      <div class="hint" id="f-avail"></div>
      <button class="btn" id="f-go">Start</button>
    </div>`;
    const pool = () => {
      let p = B.questions(bp);
      const v = (id) => ($(id) ? $(id).value : "");
      if (v("#f-dom")) p = p.filter((q) => B.domainOf(q, bp) === v("#f-dom"));
      if (v("#f-obj")) p = p.filter((q) => q.obj.includes(v("#f-obj")));
      if (v("#f-diff")) p = p.filter((q) => q.difficulty === +v("#f-diff"));
      if (v("#f-type")) p = p.filter((q) => q.type === v("#f-type"));
      if (v("#f-fmt")) p = p.filter((q) => q.format === v("#f-fmt"));
      if (v("#f-src")) p = p.filter((q) => ((q.tags || []).includes("gen") ? "gen" : "hand") === v("#f-src"));
      if (v("#f-focus") === "wrong") p = p.filter((q) => stat(q.id).last === 0);
      if (v("#f-focus") === "new") p = p.filter((q) => !stat(q.id).n);
      return p;
    };
    const upd = () => { $("#f-avail").textContent = pool().length + " questions match."; };
    U.$$(".form select").forEach((s) => s.addEventListener("change", upd)); upd();
    $("#f-go").addEventListener("click", () => {
      const n = +$("#f-n").value; let items;
      if (isExam) items = examSample(bp, n);
      else { items = pool(); items = mode === "learn" ? learnOrder(items) : U.shuffle(items); items = items.slice(0, n); }
      if (!items.length) { $("#f-avail").textContent = "No questions match these filters."; return; }
      startSession(mode, items, bp);
    });
  };
  route(/^learn$/, () => setupForm("learn"));
  route(/^practice(?:\/(.*))?$/, (pre) => { setupForm("practice"); if (pre) { const [k, v] = pre.split("="); if (k === "focus") { $("#f-focus").value = v; $("#f-focus").dispatchEvent(new Event("change")); } } });
  route(/^exam$/, () => setupForm("exam"));

  const learnOrder = (qs) => U.shuffle(qs).sort((a, b) => a.difficulty - b.difficulty);
  function examSample(bp, n) {
    const all = B.questions(bp), out = [];
    const doms = B.data(bp).domains;
    doms.forEach((d) => {
      const want = Math.round((n * d.weight) / 100);
      // generated calculation drills are capped at 25% of a domain's exam share so they cannot swamp conceptual items
      const dq = all.filter((q) => B.domainOf(q, bp) === d.id), isGen = (q) => (q.tags || []).includes("gen");
      const g = U.shuffle(dq.filter(isGen)), h = U.shuffle(dq.filter((q) => !isGen(q))), gMax = Math.min(g.length, Math.floor(want * 0.25));
      const pickd = [...g.slice(0, gMax), ...h.slice(0, want - gMax)];
      if (pickd.length < want) pickd.push(...g.slice(gMax, gMax + want - pickd.length));
      out.push(...pickd);
    });
    if (out.length < n) { const have = new Set(out.map((q) => q.id)); out.push(...U.shuffle(all.filter((q) => !have.has(q.id))).slice(0, n - out.length)); }
    return U.shuffle(out).slice(0, n);
  }

  // ---------- study session ----------
  function startSession(mode, items, bp) {
    if (sess && sess.timer) clearInterval(sess.timer);
    sess = { mode, bp, items, i: 0, resp: {}, pres: {}, checked: {}, flags: {}, start: Date.now(), limit: mode === "exam" ? items.length * 72 : 0, timer: null, finished: false };
    items.forEach((q) => (sess.pres[q.id] = Qz.pres(q)));
    if (mode === "exam") sess.timer = setInterval(tick, 1000);
    go("#/session");
  }
  const remaining = () => Math.max(0, sess.limit - (Date.now() - sess.start) / 1000);
  function tick() { if (!sess || sess.finished) return; const t = $("#timer"); if (t) { const r = remaining(); t.textContent = U.fmtTime(r); t.classList.toggle("warn", r < 300); } if (remaining() <= 0) finishSession(); }

  route(/^session$/, () => {
    if (!sess) return go("#/");
    if (sess.finished) return showResults();
    const q = sess.items[sess.i], exam = sess.mode === "exam", checked = !!sess.checked[q.id];
    const pal = exam ? `<div class="palette">${sess.items.map((x, k) => `<button class="${k === sess.i ? "cur" : ""} ${U.answered(x, sess.resp[x.id]) ? "ans" : ""} ${sess.flags[x.id] ? "flag" : ""}" data-k="${k}">${k + 1}</button>`).join("")}</div>` : "";
    app().innerHTML = `<div class="row between sesshead"><div><b>${{ learn: "Learning", practice: "Practice", exam: "Exam" }[sess.mode]}</b> · Question ${sess.i + 1} of ${sess.items.length}</div>
      <div class="row">${exam ? `<span class="timer">⏱ <span id="timer">${U.fmtTime(remaining())}</span></span>` : ""}<button class="btn sec" id="s-end">${exam ? "Submit exam" : "End session"}</button></div></div>
      ${bar(U.pct(sess.i + (checked ? 1 : 0), sess.items.length))}${pal}<div id="qwrap"></div><div id="fbwrap"></div>
      <div class="row between navrow"><button class="btn sec" id="s-prev" ${sess.i === 0 ? "disabled" : ""}>← Previous</button>
        <div class="row">${exam ? `<button class="btn sec" id="s-flag">${sess.flags[q.id] ? "Unflag" : "Flag for review"}</button>` : `<button class="btn" id="s-check" ${checked ? "disabled" : ""}>Check answer</button>`}</div>
        <button class="btn sec" id="s-next">${sess.i === sess.items.length - 1 ? (exam ? "Review →" : "Finish →") : "Next →"}</button></div>`;
    const reveal = !exam && checked;
    $("#qwrap").appendChild(Qz.render(q, { pres: sess.pres[q.id], resp: sess.resp[q.id], reveal, locked: reveal, onChange: (r) => { sess.resp[q.id] = r; if (exam) { const b = U.$(`.palette button[data-k="${sess.i}"]`); if (b) b.classList.toggle("ans", U.answered(q, r)); } } }));
    if (reveal) $("#fbwrap").innerHTML = Qz.feedback(q, U.grade(q, sess.resp[q.id]));
    $("#s-prev").onclick = () => { sess.i--; nav(); };
    $("#s-next").onclick = () => { if (sess.i < sess.items.length - 1) { sess.i++; nav(); } else if (exam) { confirmSubmit(); } else finishSession(); };
    $("#s-end").onclick = () => (exam ? confirmSubmit() : finishSession());
    if (exam) { $("#s-flag").onclick = () => { sess.flags[q.id] = !sess.flags[q.id]; nav(); }; U.$$(".palette button").forEach((b) => (b.onclick = () => { sess.i = +b.dataset.k; nav(); })); }
    else $("#s-check").onclick = () => {
      if (!U.answered(q, sess.resp[q.id])) { $("#fbwrap").innerHTML = `<div class="fb fb-no">Select or enter an answer first.</div>`; return; }
      sess.checked[q.id] = true; U.recordAnswer(q.id, U.grade(q, sess.resp[q.id])); nav();
    };
  });
  function confirmSubmit() {
    const un = sess.items.filter((q) => !U.answered(q, sess.resp[q.id])).length, fl = Object.values(sess.flags).filter(Boolean).length;
    if (confirm(`Submit the exam now?\n${un} unanswered, ${fl} flagged.`)) finishSession();
  }
  function finishSession() {
    if (!sess || sess.finished) return;
    clearInterval(sess.timer); sess.finished = true; sess.end = Date.now();
    const bp = sess.bp, by = {}; let correct = 0, answered = 0;
    sess.items.forEach((q) => {
      const r = sess.resp[q.id], ok = U.grade(q, r), a = sess.mode === "exam" ? true : !!sess.checked[q.id];
      if (!a) return;
      answered++; if (ok) correct++;
      if (sess.mode === "exam") U.recordAnswer(q.id, ok);
      const d = B.domainOf(q, bp); (by[d] = by[d] || [0, 0])[1]++; if (ok) by[d][0]++;
    });
    sess.summary = { t: sess.end, mode: sess.mode, bp, n: sess.mode === "exam" ? sess.items.length : answered, c: correct, by, secs: Math.round((sess.end - sess.start) / 1000) };
    if (answered || sess.mode === "exam") { const s = U.load(); s.sessions.push(sess.summary); s.sessions = s.sessions.slice(-100); U.save(); }
    go("#/session");
  }
  function showResults() {
    const s = sess.summary, exam = sess.mode === "exam", pct = U.pct(s.c, s.n);
    const wrongQs = sess.items.filter((q) => (exam || sess.checked[q.id]) && !U.grade(q, sess.resp[q.id]));
    app().innerHTML = `<h1>${exam ? "Exam result" : "Session summary"}</h1>
      <div class="card"><div class="row between"><div><div class="big">${s.c} / ${s.n} <span class="${pct >= 80 ? "ok" : "no"}">${pct}%</span></div>
      <div class="hint">Time used: ${U.fmtTime(s.secs)}. ${exam ? "Cisco does not publish a fixed passing score for CCNA; 80%+ here is only a rough readiness indicator." : ""}</div></div>
      <div class="row"><a class="btn" href="#/progress">Progress</a><a class="btn sec" href="#/${sess.mode}">New session</a></div></div></div>
      <h2>Domain breakdown</h2><div class="card">${Object.entries(s.by).map(([d, [c, n]]) => `<div class="drow"><div>${esc(B.domainName(d))}</div>${bar(U.pct(c, n), U.pct(c, n) >= 80 ? "g" : U.pct(c, n) >= 60 ? "y" : "r")}<div>${c}/${n}</div></div>`).join("") || "No answers recorded."}</div>
      <h2>Review of incorrect answers (${wrongQs.length})</h2><div id="rev"></div>`;
    wrongQs.forEach((q) => { const w = document.createElement("div"); w.className = "revitem"; w.appendChild(Qz.render(q, { pres: sess.pres[q.id], resp: sess.resp[q.id], reveal: true })); w.insertAdjacentHTML("beforeend", Qz.feedback(q, false)); $("#rev").appendChild(w); });
    if (!wrongQs.length) $("#rev").innerHTML = `<div class="card">Nothing to review — all answered questions were correct.</div>`;
  }

  // ---------- single question ----------
  route(/^q\/(.+)$/, (id) => {
    const q = C.questions.find((x) => x.id === id); if (!q) { app().innerHTML = "<h1>Not found</h1>"; return; }
    app().innerHTML = `<h1>Question ${esc(q.id)}</h1><div id="qwrap"></div><div id="fbwrap"></div><div class="row"><button class="btn" id="s-check">Check answer</button><a class="btn sec" href="javascript:history.back()">Back</a></div>`;
    let resp, pres = Qz.pres(q);
    const draw = (rev) => { $("#qwrap").innerHTML = ""; $("#qwrap").appendChild(Qz.render(q, { pres, resp, reveal: rev, onChange: (r) => (resp = r) })); };
    draw(false);
    $("#s-check").onclick = () => { if (!U.answered(q, resp)) return; const ok = U.grade(q, resp); U.recordAnswer(q.id, ok); draw(true); $("#fbwrap").innerHTML = Qz.feedback(q, ok); $("#s-check").disabled = true; };
  });

  // ---------- progress ----------
  route(/^progress$/, () => {
    const bp = B.cur(), st = domStats(bp), s = U.load();
    const qs = B.questions(bp);
    const weakObj = {};
    qs.forEach((q) => { const x = stat(q.id); if (!x.n) return; q.obj.filter((o) => B.objInBp(o, bp)).forEach((o) => { const w = weakObj[o] || (weakObj[o] = [0, 0]); w[0] += x.c; w[1] += x.n; }); });
    const weak = Object.entries(weakObj).filter(([, w]) => w[1] >= 2).map(([o, w]) => [o, U.pct(w[0], w[1]), w[1]]).sort((a, b) => a[1] - b[1]).slice(0, 6).filter((w) => w[1] < 80);
    const doms = B.data(bp).domains;
    const wrong = qs.filter((q) => stat(q.id).last === 0).length;
    app().innerHTML = `<h1>Progress — ${esc(B.data(bp).name)}</h1>
      <h2>Performance by domain</h2><div class="card">${doms.map((d) => { const x = st[d.id], p = U.pct(x.c, x.n); return `<div class="drow"><div>${esc(d.name)} <span class="hint">(${d.weight}%)</span></div>${bar(p, !x.n ? "" : p >= 80 ? "g" : p >= 60 ? "y" : "r")}<div>${x.n ? p + "%" : "—"} <span class="hint">${x.n} ans.</span></div></div>`; }).join("")}</div>
      <h2>Weak objectives &amp; revision recommendations</h2><div class="card">${weak.length ? weak.map(([o, p, n]) => `<div class="drow"><div><b>${esc(o.split(":")[1])}</b> ${esc(B.objText(o).slice(0, 90))}</div>${bar(p, "r")}<div>${p}% <span class="hint">${n} ans.</span></div></div>`).join("") + `<p class="hint">Revise the matching notes and labs, then use Learning mode filtered by these objectives.</p>` : `<p class="hint">No weak objectives identified yet (needs at least 2 answers per objective, below 80%).</p>`}
        ${wrong ? `<a class="btn" href="#/practice/focus=wrong">Practice the ${wrong} question(s) you last got wrong</a>` : ""}</div>
      <h2>History</h2><div class="card">${s.sessions.length ? `<table><tr><th>Date</th><th>Mode</th><th>Exam</th><th>Score</th><th>Time</th></tr>${s.sessions.slice().reverse().slice(0, 20).map((x) => `<tr><td>${new Date(x.t).toLocaleString()}</td><td>${x.mode}</td><td>v${x.bp === "11" ? "1.1" : "2.0"}</td><td>${x.c}/${x.n} (${U.pct(x.c, x.n)}%)</td><td>${U.fmtTime(x.secs)}</td></tr>`).join("")}</table>` : "No sessions yet."}</div>
      <div class="row"><button class="btn sec" id="p-exp">Export progress (JSON)</button><button class="btn sec" id="p-reset">Reset progress</button></div><pre id="p-out" class="exhibit" hidden></pre>`;
    $("#p-exp").onclick = () => { const o = $("#p-out"); o.hidden = false; o.textContent = U.exportProgress(); };
    $("#p-reset").onclick = () => { if (confirm("Delete all saved progress?")) { U.resetProgress(); nav(); } };
  });

  // ---------- syllabus coverage ----------
  route(/^syllabus$/, () => {
    const bp = B.cur(), d = B.data(bp), qs = B.questions(bp);
    const rows = d.objectives.map(([n, t]) => { const id = bp + ":" + n; return { n, t, id, q: qs.filter((q) => q.obj.includes(id)).length, l: C.labs.filter((l) => (l.obj || []).includes(id)).length, no: C.notes.filter((x) => (x.obj || []).includes(id)).length }; });
    const gaps = rows.filter((r) => !r.q).length;
    app().innerHTML = `<h1>Syllabus map — ${esc(d.name)}</h1><p class="hint">${esc(d.statusNote)} ${gaps ? `<b>${gaps}</b> objective(s) have no question yet.` : "Every objective has at least one question."}</p>
      <div class="card"><table><tr><th>Obj.</th><th>Objective</th><th>Questions</th><th>Labs</th><th>Notes</th></tr>${rows.map((r) => `<tr class="${r.q ? "" : "gap"}"><td>${r.n}</td><td>${esc(r.t)}</td><td>${r.q}</td><td>${r.l}</td><td>${r.no}</td></tr>`).join("")}</table></div>`;
  });

  // ---------- labs ----------
  route(/^labs$/, () => {
    app().innerHTML = `<h1>Labs &amp; troubleshooting exercises</h1><p class="hint">Designed for Cisco Packet Tracer (Catalyst 2960 / ISR 4321-class devices). Each lab states known Packet Tracer limitations. Packet Tracer is not run by this app: build the lab, then compare with the solution.</p>
      <div class="grid2">${C.labs.map((l) => `<a class="card act" href="#/lab/${l.id}"><h3>${esc(l.title)} ${U.load().done[l.id] ? "✔" : ""}</h3><div class="qmeta"><span class="tag">${l.kind === "troubleshooting" ? "Troubleshooting" : "Configuration"}</span><span class="tag d${l.level}">${U.diffName[l.level]}</span>${(l.obj || []).filter((o) => B.objInBp(o)).map((o) => `<span class="tag">${esc(o.split(":")[1])}</span>`).join("")}</div><p>${esc(l.objective)}</p></a>`).join("")}</div>`;
  });
  route(/^lab\/(.+)$/, (id) => {
    const l = C.labs.find((x) => x.id === id); if (!l) { app().innerHTML = "<h1>Not found</h1>"; return; }
    const ul = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    app().innerHTML = `<p><a href="#/labs">← All labs</a></p><h1>${esc(l.title)}</h1>
      <div class="qmeta"><span class="tag">${l.kind === "troubleshooting" ? "Troubleshooting" : "Configuration"}</span><span class="tag d${l.level}">${U.diffName[l.level]}</span>${l.obj.map((o) => `<span class="tag" title="${esc(B.objText(o))}">v${o.startsWith("11") ? "1.1" : "2.0"} ${esc(o.split(":")[1])}</span>`).join("")}</div>
      <div class="card"><h3>Objective</h3><p>${esc(l.objective)}</p><h3>Topology</h3><pre class="exhibit">${esc(l.topology)}</pre><h3>Devices</h3>${ul(l.devices)}
      ${l.initial ? `<h3>Initial configuration</h3><pre class="exhibit">${esc(l.initial)}</pre>` : ""}<h3>Tasks</h3><ol>${l.tasks.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      <h3>Expected results</h3>${ul(l.expected)}<h3>Verification commands</h3><pre class="exhibit">${esc(l.verify.join("\n"))}</pre>
      <div class="pt"><b>Packet Tracer notes:</b> ${esc(l.pt)}</div></div>
      <div class="row"><button class="btn" id="l-sol">Show solution</button><button class="btn sec" id="l-done">${U.load().done[l.id] ? "Mark as not done" : "Mark as completed"}</button></div>
      <div id="sol" hidden class="card"><h3>Complete solution</h3><pre class="exhibit">${esc(l.solution)}</pre><h3>Explanation</h3><p>${esc(l.explanation)}</p><h3>Common mistakes</h3>${ul(l.mistakes)}${l.dc ? `<div class="dcnote"><b>Datacenter perspective (beyond the exam):</b> ${esc(l.dc)}</div>` : ""}</div>`;
    $("#l-sol").onclick = () => { $("#sol").hidden = !$("#sol").hidden; };
    $("#l-done").onclick = () => { const s = U.load(); s.done[l.id] = !s.done[l.id]; U.save(); nav(); };
  });

  // ---------- notes ----------
  route(/^notes$/, () => {
    const kinds = [["concept", "Concepts"], ["datacenter", "Datacenter comparisons"]];
    app().innerHTML = `<h1>Concepts &amp; datacenter notes</h1>` + kinds.map(([k, name]) => `<h2>${name}</h2><div class="grid2">${C.notes.filter((n) => (n.kind || "concept") === k).map((n) => `<a class="card act" href="#/note/${n.id}"><h3>${esc(n.title)}</h3><div class="qmeta">${(n.obj || []).filter((o) => B.objInBp(o)).map((o) => `<span class="tag">${esc(o.split(":")[1])}</span>`).join("")}</div></a>`).join("")}</div>`).join("");
  });
  route(/^note\/(.+)$/, (id) => {
    const n = C.notes.find((x) => x.id === id); if (!n) { app().innerHTML = "<h1>Not found</h1>"; return; }
    app().innerHTML = `<p><a href="#/notes">← All notes</a></p><h1>${esc(n.title)}</h1>${n.kind === "datacenter" ? `<div class="dcnote"><b>Beyond the CCNA exam:</b> this note compares exam concepts with datacenter practice. It is complementary material and not required for the exam.</div>` : ""}
      <div class="card prose">${n.html}</div>
      ${(n.cmds || []).length ? `<h2>Commands</h2><div class="card"><table><tr><th>Command</th><th>Purpose</th></tr>${n.cmds.map((c) => `<tr><td><code>${esc(c[0])}</code></td><td>${esc(c[1])}</td></tr>`).join("")}</table></div>` : ""}
      <div class="row"><a class="btn sec" href="#/learn">Practice related questions</a></div>`;
  });

  // ---------- glossary ----------
  route(/^glossary(?:\/(.*))?$/, (focus) => {
    app().innerHTML = `<h1>Technical glossary</h1><input id="g-f" class="search" placeholder="Filter by acronym, name or definition…" value="${esc(focus || "")}"><div id="g-list"></div>`;
    const draw = () => {
      const f = $("#g-f").value.toLowerCase();
      const list = C.glossary.filter((g) => !f || [g.acr, g.full, g.fr, g.def].join(" ").toLowerCase().includes(f)).sort((a, b) => a.acr.localeCompare(b.acr));
      $("#g-list").innerHTML = list.map((g) => `<div class="card gl ${focus && g.acr === focus ? "focus" : ""}"><h3>${esc(g.acr)} <span class="hint">${esc(g.full)}</span></h3>${g.fr ? `<div class="hint">FR : ${esc(g.fr)}</div>` : ""}<p>${esc(g.def)}</p>${g.ex ? `<p><b>Example:</b> ${esc(g.ex)}</p>` : ""}${(g.related || []).length ? `<div class="hint">Related: ${g.related.map((r) => `<a href="#/glossary/${encodeURIComponent(r)}">${esc(r)}</a>`).join(", ")}</div>` : ""}</div>`).join("") || "<p>No entry.</p>";
    };
    $("#g-f").addEventListener("input", () => { focus = ""; draw(); }); draw();
    const f = U.$(".gl.focus"); if (f) f.scrollIntoView();
  });

  // ---------- search ----------
  route(/^search\/(.*)$/, (qs) => {
    const res = C.search.query(qs), groups = {};
    res.forEach((d) => (groups[d.kind] = groups[d.kind] || []).push(d));
    app().innerHTML = `<h1>Search: “${esc(qs)}”</h1><p class="hint">${res.length} result(s)</p>` + Object.entries(groups).map(([k, a]) => `<h2>${k} <span class="hint">(${a.length})</span></h2><div class="card">${a.slice(0, 25).map((d) => `<div class="sres"><a href="${d.href}">${esc(d.title)}</a></div>`).join("")}${a.length > 25 ? `<div class="hint">…and ${a.length - 25} more — refine your search.</div>` : ""}</div>`).join("");
  });

  // ---------- boot ----------
  route(/^.*$/, () => { app().innerHTML = "<h1>Page not found</h1>"; });
  window.addEventListener("hashchange", nav);
  window.addEventListener("DOMContentLoaded", () => {
    C.search.build();
    $("#sform").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#sq").value.trim(); if (v) go("#/search/" + encodeURIComponent(v)); });
    nav();
  });
})();
