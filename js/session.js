/* Study sessions: play (endless), drill, review, daily, learn, practice, exam. The state is plain JSON, so a refresh never loses it. */
(function () {
  const C = window.CCNA, U = C.util, B = C.bp, S = C.study, Qz = C.quiz, esc = U.esc, $ = U.$;
  const X = (C.session = {});
  const NAME = { play: "Quick play", drill: "Skill drill", review: "Review", daily: "Daily challenge", learn: "Learning", practice: "Practice", exam: "Exam" };
  let s = null, timer = null, tickFrom = 0, freshAt = 0, palOpen = false;
  const cache = new Map(), Q = (i) => { const id = s.ids[i]; if (!cache.has(id)) cache.set(id, C.find(id)); return cache.get(id); };
  const endless = () => s.mode === "play" || s.mode === "drill", isExam = () => s.mode === "exam";
  const persist = () => { bank(); U.load().active = s && !s.done ? s : null; U.save(); };
  X.active = () => { if (!s) { const a = U.load().active; if (a && Array.isArray(a.ids) && a.ids.length && a.ids.every((id) => C.find(id))) s = a; else if (a) { U.load().active = null; U.save(); } } return s && !s.done ? s : null; };
  X.label = () => { const a = X.active(); return a ? `${a.title || NAME[a.mode]}, question ${a.i + 1}${a.mode === "play" || a.mode === "drill" ? "" : " of " + a.ids.length}` : ""; };

  // ---------- life cycle ----------
  // o: { mode, ids?, fams?, title? }
  X.start = async (o) => {
    const a = X.active();
    if (a && a.mode === "exam" && !(await U.confirm("Leave the running exam?", "Starting something else discards the exam in progress.", "Discard exam"))) return;
    if (a && a.mode === "daily" && partDaily() && !(await askDaily())) return;
    if (a && a.mode !== "exam") close(false);
    stop(); cache.clear();
    s = { mode: o.mode, bp: B.cur(), title: o.title || "", fams: o.fams || null, day: o.day || null, ids: (o.ids || []).slice(), i: 0, resp: [], ok: [], pres: [], flags: [], retry: [], guess: [], used: 0, limit: o.mode === "exam" ? o.ids.length * 72 : 0, combo: 0, bestCombo: 0, done: false };
    if (endless()) more();
    persist(); C.go("#/session");
  };
  const more = () => { const st = { ids: s.ids, results: s.ok.filter((x) => x != null) }; s.ids.push(s.mode === "drill" ? S.nextDrill(s.fams, st) : S.next(s.bp, st)); };
  const stop = () => { clearInterval(timer); timer = null; };
  const elapsed = () => s.used + (tickFrom ? (Date.now() - tickFrom) / 1000 : 0), left = () => Math.max(0, s.limit - elapsed());
  const bank = () => { if (s && tickFrom) { s.used = elapsed(); tickFrom = Date.now(); } };
  const partDaily = () => s.mode === "daily" && s.ok.some((x) => x != null) && s.ids.some((_, i) => s.ok[i] == null);
  const askDaily = () => U.confirm("End the daily challenge?", "There is one attempt per day. Unanswered questions count as wrong.", "End challenge");
  X.stale = () => { if (!s || s.done) return false; X.reset(); return true; }; // another tab saved something newer
  X.reset = () => { stop(); s = null; tickFrom = 0; };
  X.pause = () => { if (!s || s.done) return; bank(); tickFrom = 0; stop(); persist(); };
  const run = () => {
    if (!tickFrom) tickFrom = Date.now(); stop();
    let beat = 0; if (isExam()) timer = setInterval(() => { if (++beat % 10 === 0) persist(); const t = $("#timer"), r = left(); if (t) { t.textContent = U.fmtTime(r); if (r < 300 && !t.classList.contains("warn")) { t.classList.add("warn"); U.toast("Five minutes left."); } } if (r <= 0) finish(); }, 1000);
  };
  window.addEventListener("pagehide", () => { if (s && !s.done) { bank(); persist(); } });

  // ---------- answering ----------
  const check = () => {
    const i = s.i, q = Q(i), r = s.resp[i];
    if (s.ok[i] != null) return;
    if (!U.answered(q, r)) { U.toast(q.type === "order" ? "Move at least one item first." : q.type === "multi" ? `Choose ${q.answer.length} answers first.` : "Answer the question first."); return; }
    const ok = U.grade(q, r); s.ok[i] = ok ? 1 : 0;
    if (s.retry[i]) { S.tick(); } else S.record(q, ok);
    s.combo = ok ? s.combo + 1 : 0; s.bestCombo = Math.max(s.bestCombo, s.combo);
    // A miss comes back once in the same session: a new variant for live skills, the same item otherwise.
    if (!ok && !s.retry[i] && s.mode !== "daily" && s.mode !== "drill") { const id = q.gen ? C.gen.one(q.gen).id : q.id, at = endless() ? i + 4 : Math.min(s.ids.length, i + 4); if (endless()) while (s.ids.length < at) more(); s.ids.splice(at, 0, id); [s.resp, s.ok, s.pres, s.flags, s.guess].forEach((a) => { if (a.length > at) a.splice(at, 0, null); }); while (s.retry.length < at) s.retry.push(0); s.retry.splice(at, 0, 1); }
    persist(); draw();
    if (S.today() === U.load().settings.goal) U.toast("Daily goal reached.");
  };
  const step = (d) => {
    if (d > 0 && s.i === s.ids.length - 1) { if (endless()) { if (s.ok[s.i] == null) return check(); more(); } else return isExam() ? submit() : finish(); }
    s.i = Math.max(0, s.i + d); persist(); draw(true);
  };
  const submit = async () => {
    const un = s.ids.filter((_, i) => !U.answered(Q(i), s.resp[i])).length, fl = s.flags.filter(Boolean).length;
    if (await U.confirm("Submit the exam?", `${un ? U.plural(un, "question") + " unanswered. " : "All questions are answered. "}${fl ? U.plural(fl, "question") + " flagged. " : ""}You cannot change answers afterwards.`, "Submit exam")) finish();
  };
  const close = (save) => {
    stop(); bank(); tickFrom = 0; s.done = true; const by = {}; let c = 0, n = 0;
    const part = partDaily();
    s.ids.forEach((_, i) => {
      if (s.retry[i]) return; const q = Q(i); if (part && s.ok[i] == null) s.ok[i] = 0;
      if (isExam()) { const a = U.answered(q, s.resp[i]); s.ok[i] = a && U.grade(q, s.resp[i]) ? 1 : 0; if (a) S.record(q, !!s.ok[i]); } else if (s.ok[i] == null) return;
      n++; c += s.ok[i]; const d = B.domainOf(q, s.bp), x = (by[d] = by[d] || [0, 0]); x[1]++; x[0] += s.ok[i];
    });
    s.sum = { t: Date.now(), mode: s.mode, bp: s.bp, n, c, by, secs: Math.round(s.used) };
    const d = U.load(); if (n) { d.sessions.push(s.sum); d.sessions = d.sessions.slice(-200); }
    if (s.mode === "daily" && n) d.daily[s.day] = { c, n, g: s.ok.map((x) => (x ? 1 : 0)).join("") };
    d.active = null; U.save(); return save;
  };
  const finish = () => { if (!s || s.done) return; close(true); if (location.hash.startsWith("#/session")) results(); else U.toast("Exam time is over. Your result is ready under Exam."); window.scrollTo(0, 0); };

  // ---------- view ----------
  X.view = () => { if (s && s.done) return results(); if (!X.active()) return C.go("#/"); run(); draw(true); };
  const palText = () => `All questions: ${s.ids.filter((_, k) => U.answered(Q(k), s.resp[k])).length} of ${s.ids.length} answered`;
  const draw = (fresh) => {
    if (fresh) freshAt = performance.now();
    const i = s.i, q = Q(i), exam = isExam(), shown = !exam && s.ok[i] != null, last = i === s.ids.length - 1, st = U.load().settings;
    if (!s.pres[i]) s.pres[i] = Qz.pres(q);
    const instant = !exam && st.instant && q.type === "single", ans = s.ok.filter((x, k) => x != null && !s.retry[k]), okN = ans.reduce((a, b) => a + b, 0);
    const chk = shown && last && endless() && ans.length && ans.length % 10 === 0 && !s.retry[i];
    C.app().innerHTML = `<div class="sess">
      <div class="shead">${exam ? `<a class="btn ghost" href="#/">Pause</a>` : ""}<button class="btn ghost" id="s-end" aria-label="${exam ? "Submit exam" : "End session"}">${exam ? "Submit" : "End"}</button>
        <div class="sprog"><div class="stitle">${esc(s.title || NAME[s.mode])}${s.retry[i] ? " · second try" : ""}</div>${endless() ? `<div class="dots" aria-label="${okN} of ${ans.length} correct">${ans.slice(-10).map((x) => `<i class="${x ? "g" : "r"}"></i>`).join("")}</div>` : `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${s.ids.length}" aria-valuenow="${i + 1}"><i style="width:${U.pct(i + (shown ? 1 : 0), s.ids.length)}%"></i></div>`}</div>
        <div class="scount">${exam ? `<span id="timer" class="${left() < 300 ? "warn" : ""}">${U.fmtTime(left())}</span>` : s.combo > 2 ? `<span class="combo">${s.combo} in a row</span>` : ""}<span>${i + 1}${endless() ? "" : "/" + s.ids.length}</span></div></div>
      ${exam ? `<details class="palwrap" ${palOpen ? "open" : ""}><summary>${palText()}</summary><div class="palette">${s.ids.map((_, k) => { const a = U.answered(Q(k), s.resp[k]); return `<button data-k="${k}" class="${k === i ? "cur" : ""} ${a ? "ans" : ""} ${s.flags[k] ? "flag" : ""}" aria-label="Question ${k + 1}${a ? ", answered" : ""}${s.flags[k] ? ", flagged" : ""}">${k + 1}</button>`; }).join("")}</div></details>` : ""}
      <div id="qwrap"></div><div id="fbwrap"></div>
      ${chk ? `<div class="card pausecard"><b>${U.plural(ans.length, "question")}, ${U.pct(okN, ans.length)}% correct.</b> Good place to stop, or keep going.</div>` : ""}
      <div class="sbar ${shown ? (s.ok[i] ? "ok" : "no") : ""}"><div class="sbar-in">
        <button class="btn sec" id="s-prev" ${i ? "" : "disabled"} aria-label="Previous question">←</button>
        <div class="verdict" id="s-verdict" role="status">${shown ? `<b>${s.ok[i] ? "Correct" : "Not quite"}</b>${s.ok[i] && !s.guess[i] && !s.retry[i] ? `<button class="link" id="s-guess">I guessed</button>` : s.guess[i] ? "<span>Back for review tomorrow</span>" : ""}` : ""}</div>
        ${exam ? `<button class="btn sec" id="s-flag" aria-pressed="${!!s.flags[i]}">${s.flags[i] ? "Unflag" : "Flag"}</button>` : ""}
        <button class="btn main" id="s-next" ${shown ? `aria-describedby="s-verdict"` : ""}>${exam ? (last ? "Finish" : "Next") : shown ? (last && !endless() ? "Finish" : "Next") : instant ? "Skip" : "Check"}</button></div></div></div>`;
    $("#qwrap").appendChild(Qz.render(q, { pres: s.pres[i], resp: s.resp[i], reveal: shown, onSubmit: () => main(),
      onChange: (r) => { s.resp[i] = r; if (exam) { persist(); $(".palwrap summary").textContent = palText(); const b = U.$$(".palette button")[i]; b.classList.toggle("ans", U.answered(q, r)); } else if (instant) check(); } }));
    if (shown) $("#fbwrap").innerHTML = Qz.feedback(q);
    const main = (key) => (exam || shown ? step(1) : instant && !U.answered(q, s.resp[i]) ? (key === true ? U.toast("Choose an answer with 1 to 6, or press Skip.") : skip()) : check());
    X.main = main; $("#s-next").onclick = (e) => { if (e.isTrusted && performance.now() - freshAt < 300) return; main(); }; // a double tap must not skip the next question
    if ($(".palwrap")) $(".palwrap").ontoggle = (e) => (palOpen = e.target.open); $("#s-prev").onclick = () => step(-1);
    $("#s-end").onclick = async () => { if (exam) return submit(); if (partDaily() && !(await askDaily())) return; finish(); };
    if ($("#s-flag")) $("#s-flag").onclick = () => { s.flags[i] = !s.flags[i]; persist(); draw(); };
    if ($("#s-guess")) $("#s-guess").onclick = () => { s.guess[i] = 1; S.guessed(q); persist(); draw(); };
    U.$$(".palette button").forEach((b) => (b.onclick = () => { s.i = +b.dataset.k; persist(); draw(true); }));
    if (fresh) window.scrollTo(0, 0);
    const inp = $("#fill-in"); if (inp && !shown && !U.coarse()) inp.focus({ preventScroll: true }); else if (fresh) $(".qtext").focus({ preventScroll: true }); else if (shown) $("#s-next").focus({ preventScroll: true });
    if (!fresh && shown) { const w = s.ok[i] ? $(".opt.good") : $(".opt.bad") || $("#fbwrap"); if (w) { const b = w.getBoundingClientRect(); if (b.bottom > window.innerHeight - 90 || b.top < 60) w.scrollIntoView({ block: "center" }); } }
  };
  const skip = () => { if (s.i < s.ids.length - 1) return step(1); if (endless()) { more(); s.i++; persist(); return draw(true); } finish(); };

  // Keyboard: 1-6 or A-F choose, Enter checks or continues, arrows move, M flags. Ignored while typing.
  X.key = (e) => {
    if (!s || s.done || !$(".sess") || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
    const t = e.target, tag = t.tagName; if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "Enter" && e.repeat) return e.preventDefault(); if (/^Arrow/.test(e.key) && t.closest(".exhibit")) return;
    const k = e.key.toLowerCase(), pos = /^[1-6]$/.test(k) ? +k - 1 : /^[a-f]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
    if (pos >= 0) { const o = U.$$("button.opt")[pos]; if (o) { e.preventDefault(); o.click(); } return; }
    if (e.key === "Enter") { if ((tag === "BUTTON" && !t.classList.contains("opt")) || tag === "A" || tag === "SUMMARY" || (t.classList.contains("opt") && !t.classList.contains("sel"))) return; e.preventDefault(); if (!e.repeat) X.main(true); }
    else if (e.key === "ArrowRight") { if (isExam() || s.ok[s.i] != null) step(1); } else if (e.key === "ArrowLeft") { if (s.i) step(-1); }
    else if (k === "m" && $("#s-flag")) $("#s-flag").click();
  };

  // ---------- results ----------
  const results = () => {
    const r = s.sum, p = U.pct(r.c, r.n), exam = isExam(), wrong = s.ids.map((_, i) => i).filter((i) => !s.retry[i] && s.ok[i] === 0), st = S.streak(), td = S.today(), goal = U.load().settings.goal;
    const again = { play: ["Play again", "#/play"], drill: ["Drill again", "#/drill/" + (s.fams || []).join("+")], review: ["Back to study", "#/"], daily: ["Back to study", "#/"], learn: ["New session", "#/learn"], practice: ["New session", "#/practice"], exam: ["New exam", "#/exam"] }[s.mode];
    const doms = Object.entries(r.by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
    C.app().innerHTML = `<h1>${exam ? "Exam result" : s.mode === "daily" ? "Daily challenge" : "Session summary"}</h1>
      ${r.n ? `<div class="card result"><div class="big">${p}%</div><div><b>${r.c} of ${r.n} correct</b> in ${U.fmtTime(r.secs)}${s.bestCombo > 2 ? `<br>Longest run: ${s.bestCombo} in a row` : ""}<br><span class="hint">Today: ${td} of ${goal} questions${st ? ` · ${U.plural(st, "day")} streak` : ""}</span></div></div>
      ${s.mode === "daily" ? `<div class="card"><div class="grid-share" aria-hidden="true">${s.ok.map((x) => `<i class="${x ? "g" : "r"}"></i>`).join("")}</div><button class="btn sec" id="r-share">Copy result</button></div>` : ""}
      ${exam ? `<p class="hint">Cisco does not publish a passing score. Treat 85% or more on several exams as a sign that you are close to ready.</p>` : ""}
      <div class="row"><a class="btn" href="${again[1]}">${again[0]}</a>${wrong.length ? `<button class="btn sec" id="r-redo">Retry ${wrong.length} missed</button>` : ""}${again[1] === "#/" ? "" : `<a class="btn sec" href="#/">Home</a>`}</div>
      ${doms.length > 1 ? `<h2>By domain</h2><div class="card">${doms.map(([d, [c, n]]) => C.drow(esc(B.domainName(d)), U.pct(c, n), `${c}/${n}`)).join("")}</div>` : ""}
      ${wrong.length ? `<h2>Review your ${wrong.length === 1 ? "mistake" : wrong.length + " mistakes"}</h2><div id="rev"></div>` : `<div class="card">No mistakes this time.</div>`}`
        : `<div class="card">No question was answered in this session.</div><div class="row"><a class="btn" href="${again[1]}">${again[0]}</a><a class="btn sec" href="#/">Home</a></div>`}`;
    wrong.forEach((i) => { const q = Q(i), w = document.createElement("details"); w.className = "revitem"; w.innerHTML = `<summary>${esc(q.q.slice(0, 140))}${q.q.length > 140 ? "…" : ""}</summary>`; w.addEventListener("toggle", () => { if (w.open && !$(".qcard", w)) { w.appendChild(Qz.render(q, { pres: s.pres[i] || Qz.pres(q), resp: s.resp[i], reveal: true })); w.insertAdjacentHTML("beforeend", Qz.feedback(q)); } }); $("#rev").appendChild(w); });
    if ($("#r-redo")) $("#r-redo").onclick = () => X.start({ mode: "review", title: "Missed questions", ids: wrong.map((i) => (Q(i).gen ? C.gen.one(Q(i).gen).id : s.ids[i])) });
    if ($("#r-share")) $("#r-share").onclick = () => { const t = `CCNA daily ${s.day}: ${r.c}/${r.n}\n${s.ok.map((x) => (x ? "🟩" : "🟥")).join("")}`; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => U.toast("Result copied."), () => U.toast("Copying is blocked by the browser.")); };
    $("h1").tabIndex = -1; $("h1").focus({ preventScroll: true });
  };
})();
