/* Sprints: 90 seconds of quick, computed questions. Personal bests only; sprints do not change mastery or the review plan. */
(function () {
  const C = window.CCNA, U = C.util, G = C.gen, S = C.study, Qz = C.quiz, esc = U.esc, $ = U.$;
  const P = (C.sprint = {}), SECS = 90, COST = 5;
  P.list = [
    { id: "subnet", name: "Subnetting", text: "Masks, hosts, ranges, next networks", fams: ["hosts", "masks", "samesubnet", "validhost", "edgehost", "fit", "nextnet", "borrow"] },
    { id: "ports", name: "Ports and numbers", text: "Well-known ports, syslog levels, AD, DSCP", fams: ["ports", "sysname", "advalue", "dscp"] },
    { id: "wild", name: "Wildcards and ranges", text: "ACL entries, wildcard masks, private space", fams: ["aclentry", "aclrange", "private"] },
    { id: "v6", name: "IPv6", text: "Types, shortening, /64 counts, multicast", fams: ["v6type", "v6short", "v6count", "v6next", "v6mcast"] },
    { id: "mix", name: "Everything", text: "All of the above, shuffled", fams: null },
  ];
  P.list[4].fams = P.list.slice(0, 4).flatMap((x) => x.fams);
  let run = null;
  P.stop = () => { if (run) { clearInterval(run.t); clearTimeout(run.w); run = null; } };

  P.menu = () => {
    const best = U.load().best;
    C.app().innerHTML = `<h1>Sprint</h1><p class="lead">${SECS} seconds. One tap per answer. A wrong answer costs ${COST} seconds, so accuracy beats guessing.</p>
      <div class="grid2">${P.list.map((m) => `<a class="card act" href="#/sprint/${m.id}"><h3>${m.name}</h3><p>${m.text}</p><div class="hint">${best[m.id] ? `Personal best: <b>${best[m.id]}</b>` : "No score yet"}</div></a>`).join("")}</div>
      <p class="hint">Sprints count towards your daily goal but not towards mastery. Prefer no clock? Use <a href="#/skills">Skills</a>.</p>`;
  };
  P.play = (id) => {
    const m = P.list.find((x) => x.id === id); if (!m) return C.go("#/sprint"); P.stop();
    C.app().innerHTML = `<div class="sprint ready"><h1>${m.name} sprint</h1><p>${m.text}. ${SECS} seconds, minus ${COST} for each miss.</p><button class="btn main" id="sp-go">Start</button><p class="hint keys">Keyboard: 1 to 4 to answer</p></div>`;
    $("#sp-go").onclick = () => begin(m); $("#sp-go").focus();
  };
  const begin = (m) => { run = { m, end: Date.now() + SECS * 1000, ok: 0, n: 0, combo: 0, best: 0, miss: [], last: "", lock: false }; run.t = setInterval(tick, 100); next(); };
  const tick = () => { if (!run) return; const l = Math.max(0, run.end - Date.now()), b = $("#sp-bar"); if (b) { b.style.width = (100 * l) / (SECS * 1000) + "%"; $("#sp-t").textContent = Math.ceil(l / 1000); b.classList.toggle("r", l < 15000); } if (l <= 0) end(); };
  const next = () => {
    if (!run) return; let q, k = 0; do { q = G.one(U.pick(run.m.fams)); } while ((q.type !== "single" || q.gen === run.last) && k++ < 40);
    run.last = q.gen; run.q = q; run.pres = Qz.pres(q); run.lock = false;
    C.app().innerHTML = `<div class="sprint"><div class="shead"><button class="btn ghost" id="sp-end">Stop</button><div class="bar"><i id="sp-bar"></i></div><div class="scount"><span id="sp-t"></span></div></div><div class="spscore" role="status"><b>${run.ok}</b>${run.combo > 2 ? `<span class="combo">${run.combo} in a row</span>` : ""}</div>${q.exhibit ? Qz.exhibit(q.exhibit) : ""}<div class="qtext">${esc(q.q)}</div><div class="opts spopts ${q.options.some((o) => o.length > 24) ? "long" : ""}">${run.pres.perm.map((o, i) => `<button class="opt" data-o="${o}"><span class="mark" aria-hidden="true">${i + 1}</span><span class="otxt">${esc(q.options[o])}</span></button>`).join("")}</div></div>`;
    $("#sp-end").onclick = end; U.$$("[data-o]").forEach((b) => (b.onclick = () => answer(b))); tick();
  };
  const answer = (b) => {
    if (!run || run.lock) return; run.lock = true; const q = run.q, o = +b.dataset.o, ok = o === q.answer[0]; run.n++;
    if (ok) { run.ok++; run.combo++; run.best = Math.max(run.best, run.combo); S.tick(); U.save(); b.classList.add("good"); run.w = setTimeout(next, 140); }
    else { run.combo = 0; run.end -= COST * 1000; run.miss.push({ q, pres: run.pres, resp: [o] }); b.classList.add("bad"); const g = $(`[data-o="${q.answer[0]}"]`); g.classList.add("good"); run.w = setTimeout(next, 1100); }
  };
  P.key = (e) => { if (!run || e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key)) return; const b = U.$$("[data-o]")[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } };
  const end = () => {
    const r = run; if (!r) return; P.stop(); U.save(); const s = U.load(), acc = U.pct(r.ok, r.n), old = s.best[r.m.id] || 0, valid = acc >= 70, rec = valid && r.ok > old; if (rec) { s.best[r.m.id] = r.ok; U.save(); }
    const fam = {}; r.miss.forEach((x) => (fam[x.q.gen] = (fam[x.q.gen] || 0) + 1)); const weak = Object.keys(fam).sort((a, b) => fam[b] - fam[a]).slice(0, 3);
    C.app().innerHTML = `<h1>${rec && old ? "New personal best" : r.m.name + " sprint"}</h1><div class="card result"><div class="big">${r.ok}</div><div><b>${acc}% accuracy</b> over ${U.plural(r.n, "answer")}${r.best > 2 ? `<br>Longest run: ${r.best} in a row` : ""}<br><span class="hint">${!valid && r.n ? "Bests need at least 70% accuracy." : old && !rec ? `Personal best: ${old}` : ""}</span></div></div>
      <div class="row"><button class="btn" id="sp-again">Go again</button><a class="btn sec" href="#/sprint">Other sprints</a>${weak.length ? `<a class="btn sec" href="#/drill/${weak.join("+")}">Drill what you missed</a>` : ""}</div>
      ${r.miss.length ? `<h2>What went wrong</h2><div id="rev"></div>` : ""}`;
    r.miss.forEach((x) => { const w = document.createElement("div"); w.className = "revitem open"; w.appendChild(Qz.render(x.q, { pres: x.pres, resp: x.resp, reveal: true })); w.insertAdjacentHTML("beforeend", Qz.feedback(x.q)); $("#rev").appendChild(w); });
    $("#sp-again").onclick = () => begin(r.m); window.scrollTo(0, 0);
  };
})();
