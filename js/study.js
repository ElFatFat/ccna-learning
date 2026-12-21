/* Study logic: spaced review, adaptive selection, daily goal and streak, readiness estimate. No DOM. */
(function () {
  const C = window.CCNA, U = C.util, B = C.bp, G = C.gen, S = (C.study = {});
  const DAY = 864e5, WAIT = [0, 10 * 6e4, DAY, 4 * DAY, 10 * DAY, 25 * DAY, 60 * DAY]; // delay before the next review, per box
  S.rec = (k) => U.load().q[k] || null;

  // ---------- recording ----------
  // A box only moves up when the review was due, so drilling one skill 30 times in a row does not fake long-term memory.
  // A miss needs two correct answers on separate days (box 1 -> 2 -> 3) before it leaves the "missed" list.
  S.record = (q, ok) => {
    const s = U.load(), k = U.key(q), now = Date.now(), r = s.q[k] || (s.q[k] = { n: 0, c: 0, h: "", box: 0, due: 0 });
    r.n++; if (ok) r.c++; r.last = ok ? 1 : 0; r.t = now; r.h = (r.h + (ok ? 1 : 0)).slice(-10);
    if (!ok) { r.box = 1; r.due = now + WAIT[1]; }
    else if (!r.box) { r.box = q.gen ? 3 : 4; r.due = now + WAIT[r.box]; }
    else if (now >= r.due) { r.box = Math.min(6, r.box + 1); r.due = now + WAIT[r.box]; }
    S.tick(); U.save();
  };
  S.guessed = (q) => { const r = S.rec(U.key(q)); if (r) { r.box = 2; r.due = Date.now() + DAY; U.save(); } };
  S.missed = (r) => !!r && r.box > 0 && r.box < 3 && /0/.test(r.h);

  // ---------- daily goal and streak ----------
  S.tick = () => { const s = U.load(), d = U.day(); s.days[d] = (s.days[d] || 0) + 1; const ks = Object.keys(s.days).sort(); if (ks.length > 400) delete s.days[ks[0]]; };
  S.today = () => U.load().days[U.day()] || 0;
  S.ACTIVE = 5; // answers that make a day count
  const back = (i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); return U.day(d.getTime()); };
  // One rest day is allowed in any 7 days. Today is never counted as missed.
  S.streak = () => {
    const D = U.load().days, on = (i) => (D[back(i)] || 0) >= S.ACTIVE; let n = on(0) ? 1 : 0, rest = -9;
    for (let i = 1; i < 400; i++) { if (on(i)) n++; else { if (i - rest < 7 || !on(i + 1)) break; rest = i; } }
    return n;
  };
  S.week = () => [6, 5, 4, 3, 2, 1, 0].map((i) => ({ day: back(i), n: U.load().days[back(i)] || 0 }));

  // ---------- review queue ----------
  S.due = (bp) => {
    const now = Date.now(), out = [];
    for (const [k, r] of Object.entries(U.load().q)) {
      if (!r.box || r.due > now) continue;
      const o = k.startsWith("gen:") ? G.families[k.slice(4)] : C.find(k); if (o && B.inBp(o, bp)) out.push({ k, r });
    }
    return out.sort((a, b) => a.r.box - b.r.box || a.r.due - b.r.due);
  };
  S.toId = (k) => (k.startsWith("gen:") ? G.one(k.slice(4)).id : k); // a due skill comes back as a new variant

  // ---------- mastery ----------
  S.level = (r) => { if (!r || !r.n) return 0; const c = (r.h.match(/1/g) || []).length / r.h.length; if (r.h.length < 4 || c < 0.7) return 1; return r.h.length >= 8 && c >= 0.85 && r.box >= 4 ? 3 : 2; };
  S.levelName = ["New", "Learning", "Good", "Strong"];
  // Recent results per domain, smoothed towards 50% so that a few answers cannot look like mastery.
  S.domains = (bp) => {
    const out = {}; B.data(bp).domains.forEach((d) => (out[d.id] = { d, c: 0, n: 0, seen: 0, total: 0 }));
    const add = (q, k) => { const o = out[B.domainOf(q, bp)], r = S.rec(k); if (!o) return; o.total++; if (!r || !r.n) return; o.seen++; const h = r.h.slice(-3); o.n++; o.c += (h.match(/1/g) || []).length / h.length; };
    B.questions(bp).forEach((q) => add(q, q.id)); G.inBp(bp).forEach((f) => add(f, "gen:" + f.id));
    Object.values(out).forEach((o) => { const a = o.c + 1, b = o.n - o.c + 1; o.mean = a / (a + b); o.sd = Math.sqrt((a * b) / ((a + b) ** 2 * (a + b + 1))); });
    return out;
  };
  S.readiness = (bp) => {
    const D = Object.values(S.domains(bp)), n = D.reduce((a, o) => a + o.n, 0), m = D.reduce((a, o) => a + (o.d.weight / 100) * o.mean, 0), v = D.reduce((a, o) => a + ((o.d.weight / 100) * o.sd) ** 2, 0), e = 1.64 * Math.sqrt(v);
    return { n, enough: n >= 60 && D.every((o) => o.n >= 5), lo: Math.max(0, Math.round(100 * (m - e))), hi: Math.min(100, Math.round(100 * (m + e))), domains: D };
  };

  // ---------- selection ----------
  const wpick = (a, w) => { const W = a.map(w), t = W.reduce((x, y) => x + y, 0); let r = Math.random() * t; for (let i = 0; i < a.length; i++) if ((r -= W[i]) <= 0) return a[i]; return a[a.length - 1]; };
  const tap = (q) => q.type === "single" || q.type === "multi";
  S.tapOnly = () => { const t = U.load().settings.tapOnly; return t == null ? U.coarse() : t; };
  const GEN_SHARE = 0.3; // calculation and simulation items in the everyday mix
  // Next id for the endless mix. st: { ids, results: [1,0,...] }
  S.next = (bp, st) => {
    const only = S.tapOnly(), recent = new Set(st.ids.slice(-40)), fams = st.ids.slice(-12).filter((x) => x.startsWith("G-")).map((x) => x.split("-")[1]);
    const fresh = (k) => (k.startsWith("gen:") ? !fams.includes(k.slice(4)) : !recent.has(k)), can = (id) => { const q = C.find(id); return q && (!only || tap(q)); };
    if (Math.random() < 0.4) { const d = S.due(bp).filter((x) => fresh(x.k)).slice(0, 12); for (const x of U.shuffle(d)) { const id = S.toId(x.k); if (can(id)) return id; } }
    const D = S.domains(bp), last = st.results.slice(-10), acc = last.length > 3 ? last.reduce((a, b) => a + b, 0) / last.length : 0.7, want = acc > 0.85 ? 3 : acc > 0.55 ? 2 : 1;
    const dom = wpick(Object.values(D), (o) => o.d.weight * (1.25 - o.mean)).d.id, w = (d) => [6, 2, 0.5][Math.abs(d - want)];
    if (Math.random() < GEN_SHARE) {
      const f = G.inBp(bp).filter((x) => B.domainOf(x, bp) === dom && !fams.includes(x.id));
      for (let i = 0; i < 6 && f.length; i++) { const q = G.one(wpick(f, (x) => w(x.d) * [3, 3, 1.5, 0.7][S.level(S.rec("gen:" + x.id))]).id); if (!only || tap(q)) return q.id; }
    }
    const pool = B.questions(bp).filter((q) => (!only || tap(q)) && !recent.has(q.id)), inD = pool.filter((q) => B.domainOf(q, bp) === dom), src = inD.length ? inD : pool, un = src.filter((q) => !S.rec(q.id));
    if (un.length) return wpick(un, (q) => w(q.difficulty)).id;
    return src.sort((a, b) => S.rec(a.id).t - S.rec(b.id).t)[Math.floor(Math.random() * Math.min(10, src.length))].id;
  };
  // Endless drill on a list of skills: weaker skills come up more often.
  S.nextDrill = (fids, st) => { const last = st.ids.length ? st.ids[st.ids.length - 1].split("-")[1] : "", a = fids.length > 1 ? fids.filter((x) => x !== last) : fids; return G.one(wpick(a, (x) => [3, 3, 1.5, 1][S.level(S.rec("gen:" + x))])).id; };

  // n distinct live questions that satisfy a filter
  S.live = (fams, n, ok) => { const out = []; if (!fams.length) return out; let list = U.shuffle(fams); for (let i = 0; out.length < n && i < n * 6 + 60; i++) { if (i && i % list.length === 0) list = U.shuffle(list); const q = G.one(list[i % list.length].id); if (!ok || ok(q)) out.push(q); } return out; };
  // Learning mode: due items first, then unseen ones; easier items lead, but every session reaches the harder levels.
  S.learnSet = (pool, n) => {
    const now = Date.now(), r = (q) => S.rec(U.key(q)), rank = (q) => (!r(q) ? 1 : r(q).due <= now ? 0 : 2), sorted = U.shuffle(pool).sort((a, b) => rank(a) - rank(b)), quota = { 1: Math.ceil(n * 0.4), 2: Math.ceil(n * 0.4), 3: n }, out = [];
    for (const d of [1, 2, 3]) out.push(...sorted.filter((q) => q.difficulty === d).slice(0, Math.min(quota[d], n - out.length)));
    if (out.length < n) { const h = new Set(out); out.push(...sorted.filter((q) => !h.has(q)).slice(0, n - out.length)); }
    return out.sort((a, b) => a.difficulty - b.difficulty);
  };
  // Exam: exact domain weights (largest remainder), at most 25% live items per domain, least recently seen questions first.
  S.examSet = (bp, n) => {
    const all = B.questions(bp), doms = B.data(bp).domains, raw = doms.map((d) => (n * d.weight) / 100), cnt = raw.map(Math.floor); let left = n - cnt.reduce((a, b) => a + b, 0);
    raw.map((x, i) => [x - cnt[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) cnt[i]++; });
    const out = []; doms.forEach((d, i) => {
      const live = S.live(G.inBp(bp).filter((f) => B.domainOf(f, bp) === d.id), Math.floor(cnt[i] * 0.25));
      const hand = U.shuffle(all.filter((q) => B.domainOf(q, bp) === d.id)).sort((a, b) => ((S.rec(a.id) || {}).t || 0) - ((S.rec(b.id) || {}).t || 0)), top = U.shuffle(hand.slice(0, cnt[i] * 3));
      const p = [...live, ...top.slice(0, cnt[i] - live.length)]; out.push(...p);
    });
    if (out.length < n) { const h = new Set(out.map((q) => q.id)); out.push(...U.shuffle(all.filter((q) => !h.has(q.id))).slice(0, n - out.length)); }
    return U.shuffle(out);
  };
  // Daily challenge: 8 questions fixed by the date, the same for everybody on the same blueprint.
  S.dailySet = (bp, day) => {
    const r = G.rng([...(day + bp)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7)), hand = B.questions(bp).filter((q) => q.type === "single"), fams = r.shuf(G.inBp(bp).filter((f) => !["netaddr", "bcast", "wildcard", "staticcmd"].includes(f.id))), doms = r.shuf(B.data(bp).domains), out = [];
    doms.slice(0, 5).forEach((d) => { const p = hand.filter((q) => B.domainOf(q, bp) === d.id); if (p.length) out.push(r.pick(p)); });
    for (const f of fams) { if (out.length >= 8) break; const q = G.make(f.id, r.ri(1, 2 ** 30)); if (q && tap(q)) out.push(q); }
    return out.sort((a, b) => a.difficulty - b.difficulty);
  };
})();
