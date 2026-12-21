/* Router and views. Sessions live in session.js, sprints in sprint.js, study logic in study.js. */
(function () {
  const C = window.CCNA, U = C.util, B = C.bp, S = C.study, G = C.gen, X = C.session, esc = U.esc, $ = U.$;
  const app = (C.app = () => $("#app"));
  const tone = (p) => (p >= 80 ? "g" : p >= 60 ? "y" : "r");
  C.drow = (label, p, right) => `<div class="drow"><div>${label}</div><div class="bar"><i class="${tone(p)}" style="width:${p}%"></i></div><div class="num">${right}</div></div>`;

  // ---------- router ----------
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  const TAB = { "": "", session: "play", play: "play", drill: "skills", skills: "skills", exam: "exam", sprint: "sprint", terms: "terms", more: "more", learn: "practice", practice: "practice", review: "", daily: "", labs: "labs", lab: "labs", notes: "notes", note: "notes", glossary: "glossary", progress: "progress", syllabus: "progress" };
  function nav() {
    let hash = location.hash.replace(/^#\/?/, ""); try { decodeURIComponent(hash); } catch (e) { hash = ""; }
    const first = hash.split("/")[0]; if (first !== "session") X.pause(); if (first !== "sprint") C.sprint.stop(); C.terms.stop();
    document.body.classList.toggle("focus", first === "session" || /^(sprint|terms)\/./.test(hash));
    for (const [re, fn] of routes) { const m = hash.match(re); if (m) { window.scrollTo(0, 0); fn(...m.slice(1).map((x) => (x == null ? "" : decodeURIComponent(x)))); break; } }
    const tab = TAB[first] === undefined ? "more" : TAB[first];
    U.$$("[data-tab]").forEach((a) => { const on = a.dataset.tab === tab || (a.dataset.tab === "more" && a.closest(".tabs") && !["", "play", "skills", "exam"].includes(tab)); a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (first !== "session" && first !== "sprint" && !/^terms\/./.test(hash)) { const h = $("h1", app()); if (h && nav.ready) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } nav.ready = true;
  }
  const go = (C.go = (h) => { if (location.hash === h || (h === "#/" && !location.hash)) nav(); else location.hash = h; });

  // ---------- home ----------
  route(/^$/, () => {
    const bp = B.cur(), s = U.load(), goal = s.settings.goal, td = S.today(), st = S.streak(), due = S.due(bp).length, act = X.active(), day = U.day(), dl = s.daily[day + ":" + bp], rd = S.readiness(bp), fresh = !Object.keys(s.q).length, p = Math.min(1, td / goal), other = bp === "11" ? "20" : "11";
    const D = rd.domains.filter((o) => o.n >= 3).sort((a, b) => a.mean - b.mean)[0];
    app().innerHTML = `<h1 class="sr">Study</h1>
      ${act ? `<a class="card act resume" href="#/session"><b>Continue where you left off</b><span class="hint">${esc(X.label())}</span></a>` : ""}
      <section class="hero"><div class="ring" role="img" aria-label="${td} of ${goal} questions today"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43"/><circle class="v" cx="50" cy="50" r="43" stroke-dasharray="${(270.2 * p).toFixed(1)} 271"/></svg><div><b>${td}</b><span>of ${goal} today</span></div></div>
        <div class="hero-t"><p>${fresh ? "Start with a mixed set. It adapts to your answers and never runs out." : td >= goal ? "Daily goal reached. Anything more is a bonus." : D ? `Your weakest area right now: <b>${esc(D.d.name)}</b>. Quick play will show it more often.` : "Quick play mixes new questions with the ones you are due to review."}</p>
          <a class="btn main big-btn" href="#/play">Quick play</a>
          <div class="week" aria-label="Last seven days">${S.week().map((w) => `<div><i class="${w.n >= goal ? "f" : w.n >= S.ACTIVE ? "h" : ""}" title="${w.day}: ${w.n}"></i><span>${"SMTWTFS"[new Date(w.day + "T12:00").getDay()]}</span></div>`).join("")}<div class="stk"><b>${st}</b> day streak</div></div></div></section>
      <div class="grid2 tiles">
        <a class="card act ${due ? "hot" : ""}" href="#/review"><h2>Review${due ? ` <span class="count">${due > 99 ? "99+" : due}</span>` : ""}</h2><p>${due ? "Due today. Missed skills return as new questions." : "Nothing due. Answers come back here when it is time."}</p></a>
        <a class="card act" href="#/daily"><h2>Daily challenge</h2><p>${dl ? `Done: ${dl.c} of ${dl.n}. A new one tomorrow.` : "Eight questions, one attempt, new every day."}</p></a>
        <a class="card act" href="#/sprint"><h2>Sprint</h2><p>90 seconds of subnetting, ports or IPv6 against your best score.</p></a>
        <a class="card act" href="#/terms/def"><h2>Definitions</h2><p>Ten terms: pick the closest definition. ${C.terms.known("def")} of ${C.terms.total("def")} known.</p></a>
        <a class="card act" href="#/terms/unit"><h2>Data units</h2><p>Segment, packet, frame: name the data at each layer. ${C.terms.known("unit")} of ${C.terms.total("unit")} known.</p></a>
        <a class="card act" href="#/terms/level"><h2>Levels</h2><p>Hub, TTL, VLAN: at which layer do they belong? ${C.terms.known("level")} of ${C.terms.total("level")} known.</p></a>
        <a class="card act" href="#/skills"><h2>Skills</h2><p>${G.inBp(bp).length} skills with unlimited generated questions.</p></a>
        <a class="card act" href="#/practice"><h2>Practice</h2><p>Choose a domain, topic, difficulty or format.</p></a>
        <a class="card act" href="#/exam"><h2>Mock exam</h2><p>Timed and weighted like the real exam, no feedback until the end.</p></a>
      </div>
      <div class="card readi"><div><h2>Readiness</h2>${rd.enough ? `<p>Estimated score on questions like these: <b>${rd.lo} to ${rd.hi}%</b></p>` : `<p class="hint">Answer about 60 different questions across all domains to see an estimate (${rd.n} so far).</p>`}</div><a class="btn sec" href="#/progress">Details</a></div>
      <p class="hint">Preparing for ${esc(B.data(bp).name)}. ${esc(B.data(bp).statusNote)} <button class="link" id="h-bp">Switch to ${esc(C.blueprints[other].name.replace("CCNA 200-301 ", ""))}</button></p>`;
    $("#h-bp").onclick = () => { B.set(other); nav(); };
  });

  // ---------- one-tap starts ----------
  const resumeOr = async (mode, title, o) => { const a = X.active(); if (a && a.mode === mode && (a.title || "") === (title || "") && a.bp === B.cur()) return go("#/session"); await X.start(Object.assign({ mode, title }, o)); if (!location.hash.startsWith("#/session")) go(X.active() ? "#/session" : "#/"); };
  const replace = (fn) => { history.replaceState(null, "", "#/"); fn(); }; // so that Back leaves the session instead of starting a new one
  route(/^play$/, () => replace(() => resumeOr("play")));
  route(/^review$/, () => { const d = S.due(B.cur()).slice(0, 15); if (!d.length) { app().innerHTML = `<h1>Nothing to review</h1><p class="lead">Questions return here after increasing delays: a day, then four days, then longer as you keep getting them right. Missed ones return sooner.</p><a class="btn" href="#/play">Quick play</a>`; return; } replace(() => resumeOr("review", "", { ids: U.shuffle(d).map((x) => S.toId(x.k)) })); });
  route(/^daily$/, () => {
    const day = U.day(), bp = B.cur(), k = day + ":" + bp, d = U.load().daily[k];
    if (d) { app().innerHTML = `<h1>Daily challenge</h1><div class="card result"><div class="big">${d.c}/${d.n}</div><div><div class="grid-share">${[...d.g].map((x) => `<i class="${x === "1" ? "g" : "r"}"></i>`).join("")}</div><span class="hint">You have already played today. The next challenge starts at midnight.</span></div></div><a class="btn" href="#/play">Quick play</a>`; return; }
    replace(() => resumeOr("daily", "Daily " + day, { day: k, ids: S.dailySet(bp, day).map((q) => q.id) }));
  });
  route(/^drill\/([a-z0-9+]+)$/, (f) => { const ids = f.split("+").filter((x) => G.families[x]); if (!ids.length) return go("#/skills"); replace(() => resumeOr("drill", ids.length === 1 ? G.families[ids[0]].name : ids.length > 6 ? G.families[ids[0]].group : ids.map((x) => G.families[x].name).join(", "), { fams: ids })); });

  // ---------- skills ----------
  route(/^skills$/, () => {
    const bp = B.cur(), by = {}; G.inBp(bp).forEach((f) => (by[f.group] = by[f.group] || []).push(f));
    const dots = (l) => `<span class="lvl l${l}" aria-hidden="true"><i></i><i></i><i></i></span><span class="lname">${S.levelName[l]}</span>`;
    app().innerHTML = `<h1>Skills</h1><p class="lead">Every skill builds new questions on the spot, so you can drill until it is automatic. A skill is strong after consistent answers over several days.</p>` + Object.entries(by).map(([g, fs]) => { const lv = fs.map((f) => S.level(S.rec("gen:" + f.id))); return `<section class="card skills"><div class="row between"><h2>${esc(g)} <span class="hint">${lv.filter((x) => x === 3).length} of ${fs.length} strong</span></h2><a class="btn sec" href="#/drill/${fs.map((f) => f.id).join("+")}">Drill all</a></div><ul>${fs.map((f, i) => `<li><a href="#/drill/${f.id}"><span>${esc(f.name)}</span>${dots(lv[i])}</a></li>`).join("")}</ul></section>`; }).join("");
  });

  // ---------- sprint ----------
  route(/^sprint$/, () => C.sprint.menu());
  route(/^sprint\/(\w+)$/, (id) => C.sprint.play(id));

  // ---------- terms ----------
  route(/^terms$/, () => C.terms.menu());
  route(/^terms\/(\w+)$/, (tool) => C.terms.play(tool));

  // ---------- setup screens ----------
  const setup = (mode, pre) => {
    const bp = B.cur(), exam = mode === "exam", opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}" ${k === String(v || "") ? "selected" : ""}>${esc(t)}</option>`).join(""), sel = (id, label, o, v) => `<label>${label}<select id="${id}">${opt(o, v)}</select></label>`;
    const doms = { "": "All domains" }; B.data(bp).domains.forEach((d) => (doms[d.id] = d.name)); const objs = { "": "All topics" }; B.data(bp).objectives.forEach((o) => (objs[bp + ":" + o[0]] = `${o[0]} ${o[1].slice(0, 80)}`));
    const note = pre && pre.note && C.notes.find((n) => n.id === pre.note), lastExams = U.load().sessions.filter((x) => x.mode === "exam" && x.bp === bp).slice(-5).reverse();
    app().innerHTML = exam ? `<h1>Mock exam</h1><p class="lead">Questions follow the official domain weights of ${esc(B.data(bp).name)}. You see answers only at the end. The clock pauses when you leave the exam.</p>
      <div class="card form"><fieldset class="choice"><legend>Length</legend>${[[25, "30 min"], [50, "60 min"], [100, "120 min"]].map(([n, t]) => `<label><input type="radio" name="f-n" value="${n}" ${n === 50 ? "checked" : ""}><span><b>${n}</b> questions<br>${t}</span></label>`).join("")}</fieldset><button class="btn main" id="f-go">Start exam</button></div>
      ${lastExams.length ? `<h2>Recent exams</h2><div class="card">${lastExams.map((x) => C.drow(new Date(x.t).toLocaleDateString(), U.pct(x.c, x.n), `${U.pct(x.c, x.n)}%`)).join("")}</div>` : ""}`
      : `<h1>${mode === "learn" ? "Guided learning" : "Practice"}</h1><div class="seg" role="group" aria-label="Mode"><a href="#/practice" class="${mode === "practice" ? "on" : ""}">Free practice</a><a href="#/learn" class="${mode === "learn" ? "on" : ""}">Guided, easy to hard</a></div>
      <div class="card form"><div class="fgrid">${note ? `<p>Topic: <b>${esc(note.title)}</b> · <a href="#/practice">clear</a></p>` : sel("f-dom", "Domain", doms) + sel("f-obj", "Exam topic", objs, pre && pre.obj)}
        ${mode === "practice" ? sel("f-diff", "Difficulty", { "": "All", 1: "Foundation", 2: "Intermediate", 3: "Advanced" }) + sel("f-type", "Question type", { "": "All", ...U.typeName }) + sel("f-fmt", "Format", { "": "All", ...U.formatName }) + sel("f-focus", "Show", { "": "Everything", new: "Not seen yet", wrong: "Missed before" }, pre && pre.focus) : ""}
        ${sel("f-src", "Source", { "": "Written and generated", hand: "Written questions only", gen: "Generated questions only" })}${sel("f-n", "Questions", { 10: "10", 20: "20", 40: "40" }, 10)}</div>
        <p class="hint" id="f-avail" role="status"></p><button class="btn main" id="f-go">Start</button></div>`;
    const v = (id) => ($(id) ? $(id).value : "");
    const match = (q) => (!note || q.obj.some((o) => note.obj.includes(o))) && (!v("#f-dom") || B.domainOf(q, bp) === v("#f-dom")) && (!v("#f-obj") || q.obj.includes(v("#f-obj")));
    const fine = (q) => (!v("#f-diff") || q.difficulty === +v("#f-diff")) && (!v("#f-type") || q.type === v("#f-type")) && (!v("#f-fmt") || q.format === v("#f-fmt"));
    const seen = (k) => { const r = S.rec(k), f = v("#f-focus"); return !f || (f === "new" ? !r : S.missed(r)); };
    const hand = () => (v("#f-src") === "gen" ? [] : B.questions(bp).filter((q) => match(q) && fine(q) && seen(q.id)));
    const fams = () => (v("#f-src") === "hand" ? [] : G.inBp(bp).filter((f) => match(f) && seen("gen:" + f.id)));
    const live = (n) => S.live(fams(), n, fine);
    const upd = () => { if (exam) return; const h = hand().length, g = live(1).length ? fams().length : 0; $("#f-avail").textContent = h || g ? `${U.plural(h, "written question")}${g ? ` and unlimited questions from ${U.plural(g, "skill")}` : ""} match.` : "Nothing matches. Relax a filter."; $("#f-go").disabled = !h && !g; };
    U.$$(".form select").forEach((s) => s.addEventListener("change", () => { if (s.id === "f-dom" && $("#f-obj")) $("#f-obj").value = ""; if (s.id === "f-obj" && s.value) $("#f-dom").value = ""; upd(); })); upd();
    $("#f-go").onclick = () => {
      if (exam) return X.start({ mode, ids: S.examSet(bp, +U.$("[name=f-n]:checked").value).map((q) => q.id) });
      const n = +v("#f-n"), h = hand(), g = live(h.length ? Math.max(Math.round(n * 0.3), n - h.length) : n), k = Math.min(h.length, n - g.length), set = mode === "learn" ? S.learnSet([...h, ...g], n) : U.shuffle([...U.shuffle(h).slice(0, k), ...g]);
      if (set.length) X.start({ mode, ids: set.map((q) => q.id) });
    };
  };
  route(/^learn$/, () => setup("learn"));
  route(/^practice(?:\/(\w+)=(.+))?$/, (k, v) => setup("practice", k ? { [k]: v } : null));
  route(/^exam$/, () => setup("exam"));

  // ---------- single question ----------
  route(/^q\/(.+)$/, (id) => {
    const q = C.find(id); if (!q) { app().innerHTML = `<h1>Question not found</h1><a class="btn" href="#/">Back to study</a>`; return; }
    app().innerHTML = `<h1>Question ${esc(q.id)}</h1><div id="qwrap"></div><div id="fbwrap"></div><div class="row"><button class="btn" id="q-check">Check</button><button class="btn sec" id="q-back">Back</button></div>`;
    let resp; const pres = C.quiz.pres(q), draw = (rev) => { $("#qwrap").innerHTML = ""; $("#qwrap").appendChild(C.quiz.render(q, { pres, resp, reveal: rev, onChange: (r) => (resp = r), onSubmit: check })); };
    const check = () => { if ($("#q-check").disabled) return; if (!U.answered(q, resp)) return U.toast("Answer the question first."); S.record(q, U.grade(q, resp)); draw(true); $("#fbwrap").innerHTML = C.quiz.feedback(q); $("#q-check").disabled = true; };
    draw(false); $("#q-check").onclick = check; $("#q-back").onclick = () => (history.length > 1 ? history.back() : go("#/"));
  });

  // ---------- progress ----------
  route(/^progress$/, () => {
    const bp = B.cur(), s = U.load(), rd = S.readiness(bp), objs = {}, tot = Object.values(s.q).reduce((a, r) => [a[0] + r.c, a[1] + r.n], [s.legacy.c, s.legacy.n]);
    const add = (q, k) => { const r = S.rec(k); if (!r || !r.n) return; q.obj.filter((o) => B.objInBp(o, bp)).forEach((o) => { const w = objs[o] || (objs[o] = [0, 0]), h = r.h.slice(-4); w[0] += (h.match(/1/g) || []).length; w[1] += h.length; }); };
    B.questions(bp).forEach((q) => add(q, q.id)); G.inBp(bp).forEach((f) => add(f, "gen:" + f.id));
    const weak = Object.entries(objs).filter(([, w]) => w[1] >= 3).map(([o, w]) => [o, U.pct(w[0], w[1])]).filter((w) => w[1] < 80).sort((a, b) => a[1] - b[1]).slice(0, 6), missed = B.questions(bp).filter((q) => S.missed(S.rec(q.id))).length;
    app().innerHTML = `<h1>Progress</h1>
      <div class="grid3"><div class="stat"><div class="big">${tot[1]}</div>answers so far</div><div class="stat"><div class="big">${U.pct(tot[0], tot[1])}%</div>correct overall</div><div class="stat"><div class="big">${S.streak()}</div>day streak</div></div>
      <h2>Readiness by domain</h2><div class="card">${rd.domains.map((o) => C.drow(`${esc(o.d.name)} <span class="hint">${o.d.weight}% of exam</span>`, o.n ? Math.round(o.mean * 100) : 0, o.n ? `${Math.round(o.mean * 100)}%<span class="hint"> ${o.seen}/${o.total} seen</span>` : `<span class="hint">not started</span>`)).join("")}
        <p class="hint">${rd.enough ? `Estimated score on questions like these: ${rd.lo} to ${rd.hi}%. ` : ""}Based on your latest answers per question, and pulled towards 50% while there are few. It is a study guide, not a prediction of the Cisco result.</p></div>
      <h2>Topics to work on</h2><div class="card">${weak.length ? weak.map(([o, p]) => C.drow(`<a href="#/practice/obj=${o}"><b>${esc(o.split(":")[1])}</b> ${esc(B.objText(o).slice(0, 90))}</a>`, p, p + "%")).join("") : `<p class="hint">No weak topic yet. One appears here after at least three answers with less than 80% correct.</p>`}
        <div class="row">${missed ? `<a class="btn" href="#/practice/focus=wrong">Practice ${U.plural(missed, "missed question")}</a>` : ""}<a class="btn sec" href="#/syllabus">Exam topics and coverage</a></div></div>
      <h2>History</h2><div class="card scroll">${s.sessions.length ? `<table><tr><th>Date</th><th>Mode</th><th>Score</th><th>Time</th></tr>${s.sessions.slice(-20).reverse().map((x) => `<tr><td>${new Date(x.t).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</td><td>${esc(x.mode)}</td><td>${x.c}/${x.n} (${U.pct(x.c, x.n)}%)</td><td>${U.fmtTime(x.secs)}</td></tr>`).join("")}</table>` : `<p class="hint">Finished sessions are listed here.</p>`}</div>`;
  });

  // ---------- more: reference, settings, data ----------
  route(/^more$/, () => {
    const st = U.load().settings, L = [["#/sprint", "Sprint"], ["#/terms", "Terms"], ["#/practice", "Practice"], ["#/labs", "Labs"], ["#/notes", "Notes"], ["#/glossary", "Glossary"], ["#/progress", "Progress"], ["#/syllabus", "Exam topics"]];
    app().innerHTML = `<h1>More</h1><form id="m-s" role="search"><input id="m-q" class="search" type="search" placeholder="Search questions, commands, glossary" aria-label="Search"></form><div class="grid2 links">${L.map((l) => `<a class="card act" href="${l[0]}">${l[1]}</a>`).join("")}</div>
      <h2>Settings</h2><div class="card form"><label>Exam version<select id="m-bp">${Object.values(C.blueprints).map((b) => `<option value="${b.id}" ${b.id === st.bp ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select></label>
        <label>Daily goal<select id="m-goal">${[10, 20, 30, 50, 80].map((n) => `<option ${n === st.goal ? "selected" : ""} value="${n}">${n} questions</option>`).join("")}</select></label>
        <label class="chk"><input type="checkbox" id="m-inst" ${st.instant ? "checked" : ""}><span>Check single-answer questions on the first tap<br><span class="hint">Turn off to confirm each answer with Check.</span></span></label>
        <label class="chk"><input type="checkbox" id="m-tap" ${S.tapOnly() ? "checked" : ""}><span>Quick play: tap-only questions<br><span class="hint">Leaves out typing, matching and ordering.</span></span></label></div>
      <h2>Your data</h2><div class="card"><p class="hint">Progress is stored only in this browser. To continue on another device, export it here and import the file there.</p><div class="row"><button class="btn sec" id="m-exp">Export progress</button><label class="btn sec">Import progress<input type="file" id="m-imp" accept=".json,application/json" class="sr"></label><button class="btn sec danger" id="m-reset">Reset progress</button></div></div>
      <h2>Keyboard</h2><div class="card scroll"><table><tr><td>1 to 6, or A to F</td><td>Choose an answer</td></tr><tr><td>Enter</td><td>Check, then next question</td></tr><tr><td>← →</td><td>Previous, next</td></tr><tr><td>M</td><td>Flag a question (exam)</td></tr><tr><td>/</td><td>Search</td></tr></table></div>
      <p class="hint">Original practice content. Not affiliated with or endorsed by Cisco.</p>`;
    const set = (k, v) => { U.load().settings[k] = v; U.save(); };
    $("#m-s").onsubmit = (e) => { e.preventDefault(); const v = $("#m-q").value.trim(); if (v) go("#/search/" + encodeURIComponent(v)); };
    $("#m-bp").onchange = (e) => B.set(e.target.value); $("#m-goal").onchange = (e) => set("goal", +e.target.value); $("#m-inst").onchange = (e) => set("instant", e.target.checked); $("#m-tap").onchange = (e) => set("tapOnly", e.target.checked);
    $("#m-exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([U.exportProgress()], { type: "application/json" })); a.download = `ccna-progress-${U.day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
    $("#m-imp").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const t = await f.text(); e.target.value = ""; if (!(await U.confirm("Replace the progress on this device?", "The imported file overwrites everything stored in this browser.", "Import and replace"))) return; try { U.importProgress(t); X.reset(); U.toast("Progress imported."); nav(); } catch (err) { U.toast("This file is not a CCNA progress export."); } };
    $("#m-reset").onclick = async () => { if (await U.confirm("Delete all progress?", "Answers, streak, best scores and history are removed from this browser. Export first if you want a backup.", "Delete progress")) { U.resetProgress(); X.reset(); U.toast("Progress deleted."); nav(); } };
  });

  route(/^session$/, () => X.view());

  // ---------- syllabus coverage ----------
  route(/^syllabus$/, () => {
    const bp = B.cur(), d = B.data(bp), qs = B.questions(bp);
    const rows = d.objectives.map(([n, t]) => { const id = bp + ":" + n; return { n, t, id, q: qs.filter((q) => q.obj.includes(id)).length, g: C.gen.list.filter((f) => f.obj.includes(id)).length, l: C.labs.filter((l) => (l.obj || []).includes(id)).length, no: C.notes.filter((x) => (x.obj || []).includes(id)).length }; });
    const gaps = rows.filter((r) => !r.q).length;
    app().innerHTML = `<h1>Syllabus map — ${esc(d.name)}</h1><p class="hint">${esc(d.statusNote)} ${gaps ? `<b>${gaps}</b> objective(s) have no question yet.` : "Every objective has at least one question."}</p>
      <div class="card scroll"><table><tr><th>Obj.</th><th>Objective</th><th>Questions</th><th>Live skills</th><th>Labs</th><th>Notes</th></tr>${rows.map((r) => `<tr class="${r.q ? "" : "gap"}"><td>${r.n}</td><td>${esc(r.t)}</td><td>${r.q ? `<a href="#/practice/obj=${r.id}">${r.q}</a>` : 0}</td><td>${r.g || ""}</td><td>${r.l}</td><td>${r.no}</td></tr>`).join("")}</table></div>`;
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
      <div class="card"><h3>Objective</h3><p>${esc(l.objective)}</p><h3>Topology</h3><pre class="exhibit" tabindex="0">${esc(l.topology)}</pre><h3>Devices</h3>${ul(l.devices)}
      ${l.initial ? `<h3>Initial configuration</h3><pre class="exhibit" tabindex="0">${esc(l.initial)}</pre>` : ""}<h3>Tasks</h3><ol>${l.tasks.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      <h3>Expected results</h3>${ul(l.expected)}<h3>Verification commands</h3><pre class="exhibit" tabindex="0">${esc(l.verify.join("\n"))}</pre>
      <div class="pt"><b>Packet Tracer notes:</b> ${esc(l.pt)}</div></div>
      <div class="row"><button class="btn" id="l-sol">Show solution</button><button class="btn sec" id="l-done">${U.load().done[l.id] ? "Mark as not done" : "Mark as completed"}</button></div>
      <div id="sol" hidden class="card"><h3>Complete solution</h3><pre class="exhibit" tabindex="0">${esc(l.solution)}</pre><h3>Explanation</h3><p>${esc(l.explanation)}</p><h3>Common mistakes</h3>${ul(l.mistakes)}${l.dc ? `<div class="dcnote"><b>Datacenter perspective (beyond the exam):</b> ${esc(l.dc)}</div>` : ""}</div>`;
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
      ${(n.cmds || []).length ? `<h2>Commands</h2><div class="card scroll"><table><tr><th>Command</th><th>Purpose</th></tr>${n.cmds.map((c) => `<tr><td><code>${esc(c[0])}</code></td><td>${esc(c[1])}</td></tr>`).join("")}</table></div>` : ""}
      <div class="row">${(n.obj || []).find((o) => B.objInBp(o)) ? `<a class="btn" href="#/practice/note=${n.id}">Practice this topic</a>` : ""}${C.session.active() ? `<a class="btn sec" href="#/session">Back to my session</a>` : ""}</div>`;
  });

  // ---------- glossary ----------
  route(/^glossary(?:\/(.*))?$/, (focus) => {
    app().innerHTML = `<h1>Technical glossary</h1><p><a href="#/terms/def">Practise these definitions</a></p><input id="g-f" class="search" placeholder="Filter by acronym, name or definition…" value="${esc(focus || "")}"><div id="g-list"></div>`;
    const draw = () => {
      const f = $("#g-f").value.toLowerCase();
      const list = C.glossary.filter((g) => !f || [g.acr, g.full, g.fr, g.def].join(" ").toLowerCase().includes(f)).sort((a, b) => a.acr.localeCompare(b.acr));
      $("#g-list").innerHTML = list.map((g) => `<div class="card gl ${focus && g.acr === focus ? "focus" : ""}"><h3>${esc(g.acr)} <span class="hint">${esc(g.full)}</span></h3>${g.fr ? `<div class="hint">FR : ${esc(g.fr)}</div>` : ""}<p>${esc(g.def)}</p>${g.ex ? `<p><b>Example:</b> ${esc(g.ex)}</p>` : ""}${(g.related || []).length ? `<div class="hint">Related: ${g.related.map((r) => `<a href="#/glossary/${encodeURIComponent(r)}">${esc(r)}</a>`).join(", ")}</div>` : ""}</div>`).join("") || "<p>No entry.</p>";
    };
    $("#g-f").setAttribute("aria-label", "Filter the glossary"); $("#g-f").addEventListener("input", () => { focus = ""; draw(); }); draw();
    const f = U.$(".gl.focus"); if (f) f.scrollIntoView();
  });

  // ---------- search ----------
  route(/^search\/(.*)$/, (qs) => {
    const res = C.search.query(qs), groups = {};
    res.forEach((d) => (groups[d.kind] = groups[d.kind] || []).push(d));
    app().innerHTML = `<h1>Search: “${esc(qs)}”</h1><p class="hint">${U.plural(res.length, "result")}</p>` + Object.entries(groups).map(([k, a]) => `<h2>${k} <span class="hint">(${a.length})</span></h2><div class="card">${a.slice(0, 25).map((d) => `<div class="sres"><a href="${d.href}">${esc(d.title)}</a></div>`).join("")}${a.length > 25 ? `<div class="hint">…and ${a.length - 25} more — refine your search.</div>` : ""}</div>`).join("");
  });

  // ---------- boot ----------
  route(/^.*$/, () => { app().innerHTML = `<h1>Page not found</h1><a class="btn" href="#/">Back to study</a>`; });
  window.addEventListener("hashchange", nav);
  window.addEventListener("storage", (e) => { if (e.key && e.key !== "ccna.platform.v1") return; if (X.stale() && location.hash.startsWith("#/session")) { app().innerHTML = `<h1>Progress changed in another tab</h1><p class="lead">This tab stopped so that nothing is overwritten.</p><button class="btn" id="st-go">Continue here</button>`; $("#st-go").onclick = nav; } });
  document.addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !document.body.classList.contains("focus") && $("#sq").offsetParent) { e.preventDefault(); $("#sq").focus(); return; } C.sprint.key(e); C.terms.key(e); X.key(e); });
  window.addEventListener("DOMContentLoaded", () => {
    $("#sform").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#sq").value.trim(); if (v) go("#/search/" + encodeURIComponent(v)); });
    nav();
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
  });
})();
