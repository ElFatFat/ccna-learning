/* Question rendering (all question types) + feedback. Pure UI: no persistence here. */
(function () {
  const C = window.CCNA, U = C.util, esc = U.esc;
  const Q = (C.quiz = {});

  // Presentation state: randomised display order, kept stable while a question is on screen / navigated back to.
  Q.pres = (q) => {
    const p = {};
    if (q.options) p.perm = U.shuffle(q.options.map((_, i) => i));
    if (q.type === "match") p.rperm = U.shuffle(q.right.map((_, i) => i));
    if (q.type === "order") {
      let o; do { o = U.shuffle(q.items.map((_, i) => i)); } while (q.items.length > 1 && o.every((v, i) => v === i));
      p.iperm = o;
    }
    return p;
  };

  Q.exhibit = (t) => `<pre class="exhibit" tabindex="0" aria-label="Exhibit">${esc(t)}</pre>`;
  const meta = (q) => `<div class="qmeta"><span class="tag">${esc(q.gen ? C.gen.families[q.gen].name : C.bp.domainName(C.bp.domainOf(q) || q.domain))}</span><span class="tag d${q.difficulty}">${U.diffName[q.difficulty]}</span></div>`;

  // opts: {pres, resp, reveal, onChange(resp)} -> returns element
  Q.render = (q, opts) => {
    const pres = opts.pres, reveal = !!opts.reveal, locked = reveal;
    const el = document.createElement("div"); el.className = "qcard";
    let resp = opts.resp;
    let h = meta(q) + (q.exhibit ? Q.exhibit(q.exhibit) : "") + `<div class="qtext" tabindex="-1">${esc(q.q)}</div>`;
    if (!reveal) {
      if (q.type === "multi") h += `<div class="hint">Choose ${q.answer.length} answers.</div>`;
      if (q.type === "fill" && U.isCli(q)) h += `<div class="hint">Type the command. Standard IOS abbreviations are accepted.</div>`;
      if (q.type === "match") h += `<div class="hint">Match each item with the correct choice.</div>`;
      if (q.type === "order") h += `<div class="hint">Put the items in order: use the arrows, or select an item and then its new position.</div>`;
    }
    el.innerHTML = h + `<div class="body"></div>`;
    const body = U.$(".body", el);
    const emit = () => opts.onChange && opts.onChange(resp);

    if (q.type === "single" || q.type === "multi") {
      resp = resp || [];
      body.className = "body opts"; body.setAttribute("role", "group"); body.setAttribute("aria-label", "Answers");
      pres.perm.forEach((oi, pos) => {
        const row = document.createElement(locked ? "div" : "button"); if (!locked) row.type = "button";
        const isC = q.answer.includes(oi), sel = resp.includes(oi);
        row.className = "opt" + (sel ? " sel" : "") + (reveal ? (isC ? " good" : sel ? " bad" : " dim") : "");
        row.dataset.pos = pos;
        const mark = reveal && isC ? "✓" : reveal && sel ? "✕" : String.fromCharCode(65 + pos);
        row.innerHTML = `<span class="mark ${q.type === "multi" ? "sq" : ""}" aria-hidden="true">${mark}</span><span class="otxt">${esc(q.options[oi])}${reveal ? `<span class="sr">${isC ? " (correct answer)" : ""}${sel ? " (your answer)" : ""}</span>` : ""}${reveal && q.why && q.why[oi] ? `<span class="why">${esc(q.why[oi])}</span>` : ""}</span>`;
        if (!locked) {
          row.setAttribute("aria-pressed", sel);
          row.addEventListener("click", () => {
            if (q.type === "single") resp = [oi];
            else resp = resp.includes(oi) ? resp.filter((x) => x !== oi) : resp.length >= q.answer.length ? resp.slice(1).concat(oi) : resp.concat(oi);
            U.$$(".opt", body).forEach((r, k) => { const on = resp.includes(pres.perm[k]); r.classList.toggle("sel", on); r.setAttribute("aria-pressed", on); });
            emit();
          });
        }
        body.appendChild(row);
      });
    } else if (q.type === "match") {
      resp = resp || q.left.map(() => -1);
      q.left.forEach((l, i) => {
        const row = document.createElement("div"), ok = resp[i] === q.answer[i]; row.className = "mrow" + (reveal ? (ok ? " good" : " bad") : "");
        if (reveal) row.innerHTML = `<div class="ml">${esc(l)}</div><div class="mr">${ok ? "✓" : resp[i] >= 0 ? `✕ <s>${esc(q.right[resp[i]])}</s><br>✓` : "✓"} ${esc(q.right[q.answer[i]])}</div>`;
        else {
          row.innerHTML = `<div class="ml">${esc(l)}</div><select aria-label="${esc(l)}"><option value="-1">Select…</option>` + pres.rperm.map((ri) => `<option value="${ri}" ${resp[i] === ri ? "selected" : ""}>${esc(q.right[ri])}</option>`).join("") + `</select>`;
          U.$("select", row).addEventListener("change", (e) => { resp = resp.slice(); resp[i] = +e.target.value; emit(); });
        }
        body.appendChild(row);
      });
    } else if (q.type === "order") {
      let cur = (resp || pres.iperm).slice(), held = -1;
      const move = (from, to) => { const [m] = cur.splice(from, 1); cur.splice(to, 0, m); held = -1; resp = cur.slice(); draw(); emit(); const r = U.$(`.orow[data-pos="${to}"] .grab`, body); if (r) r.focus(); };
      const draw = () => {
        body.innerHTML = "";
        cur.forEach((oi, pos) => {
          const row = document.createElement("div"); row.className = "orow" + (reveal ? (oi === pos ? " good" : " bad") : "") + (held === pos ? " sel" : ""); row.dataset.pos = pos; row.draggable = !locked;
          row.innerHTML = `<span class="mark" aria-hidden="true">${pos + 1}</span>` + (locked ? `<span class="otxt">${esc(q.items[oi])}</span>` : `<button type="button" class="grab otxt" aria-label="Position ${pos + 1}: ${esc(q.items[oi])}">${esc(q.items[oi])}</button><span class="arrows"><button type="button" data-d="-1" aria-label="Move up" ${pos ? "" : "disabled"}>▲</button><button type="button" data-d="1" aria-label="Move down" ${pos < cur.length - 1 ? "" : "disabled"}>▼</button></span>`);
          if (!locked) {
            U.$$("[data-d]", row).forEach((b) => b.addEventListener("click", () => move(pos, pos + +b.dataset.d)));
            U.$(".grab", row).addEventListener("click", () => { if (held < 0 || held === pos) { held = held === pos ? -1 : pos; draw(); U.$(`.orow[data-pos="${pos}"] .grab`, body).focus(); } else move(held, pos); });
            row.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", String(pos)); e.dataTransfer.effectAllowed = "move"; });
            row.addEventListener("dragover", (e) => e.preventDefault());
            row.addEventListener("drop", (e) => { e.preventDefault(); const from = parseInt(e.dataTransfer.getData("text/plain"), 10); if (from >= 0 && from !== pos) move(from, pos); });
          }
          body.appendChild(row);
        });
        if (reveal && !U.grade(q, resp)) body.insertAdjacentHTML("beforeend", `<div class="answerline"><b>Correct order</b><ol>${q.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div>`);
      };
      body.className = "body orders"; draw();
    } else if (q.type === "fill") {
      resp = resp || ""; const cli = U.isCli(q), mode = q.kb === "num" ? "numeric" : q.kb === "ip" ? "decimal" : "text", ok = reveal && U.grade(q, resp);
      body.innerHTML = `<form class="fillrow ${cli ? "cli" : ""} ${reveal ? (ok ? "good" : "bad") : ""}"><label class="prompt" for="fill-in">${esc(q.prompt || "Router#")}</label><input id="fill-in" type="text" inputmode="${mode}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" ${locked ? "disabled" : ""} value="${esc(resp)}"></form>` +
        (reveal && !(ok && U.norm(resp) === U.norm(q.answer[0])) ? `<div class="answerline"><b>${ok ? "Full form" : "Correct answer"}:</b> <code>${esc(q.answer[0])}</code></div>` : "");
      const inp = U.$("input", body), form = U.$("form", body);
      // Phone number pads have no "." on some keyboards: accept a comma and turn it into a dot.
      inp.addEventListener("input", () => { if (q.kb === "ip" && inp.value.includes(",")) inp.value = inp.value.replace(/,/g, "."); resp = inp.value; emit(); });
      form.addEventListener("submit", (e) => { e.preventDefault(); if (opts.onSubmit) opts.onSubmit(); });
    }
    return el;
  };

  // Notes that teach a question: explicit links first, otherwise the concept note that covers the same objective.
  Q.notesFor = (q) => {
    const ids = (q.related || []).filter((r) => r.startsWith("n:")).map((r) => r.slice(2));
    if (!ids.length) { const n = C.notes.find((x) => (x.kind || "concept") === "concept" && (x.obj || []).includes(q.obj[0])); if (n) ids.push(n.id); }
    return ids.map((i) => C.notes.find((n) => n.id === i)).filter(Boolean);
  };

  // Explanation block shown after checking an answer.
  Q.feedback = (q) => {
    let h = `<div class="fb"><div class="fbtxt">${esc(q.explanation)}</div>`;
    if (q.dc) h += `<details class="dcnote"><summary>Datacenter perspective (beyond the exam)</summary>${esc(q.dc)}</details>`;
    const rel = Q.notesFor(q).map((n) => `<a href="#/note/${n.id}">${esc(n.title)}</a>`).concat((q.related || []).map((r) => {
      if (r.startsWith("g:")) return `<a href="#/glossary/${encodeURIComponent(r.slice(2))}">${esc(r.slice(2))}</a>`;
      if (r.startsWith("l:")) { const l = C.labs.find((x) => x.id === r.slice(2)); return l ? `<a href="#/lab/${l.id}">Lab: ${esc(l.title)}</a>` : ""; }
      return "";
    }).filter(Boolean));
    if (q.gen) rel.push(`<a href="#/drill/${q.gen}">Drill this skill</a>`);
    if (rel.length) h += `<div class="related"><b>Learn more:</b> ${rel.join(" · ")}</div>`;
    const objs = q.obj.filter((o) => C.bp.objInBp(o)), show = objs.length ? objs : q.obj;
    return h + `<div class="objs hint">Exam topic ${show.map((o) => `<span title="${esc(C.bp.objText(o))}">${esc(o.split(":")[1])}</span>`).join(", ")} · <button type="button" class="link" data-copy="${esc(q.id)}">Copy question ${esc(q.id)}</button></div></div>`;
  };
  Q.asText = (q) => `[${q.id}]\n${q.exhibit ? q.exhibit + "\n\n" : ""}${q.q}\n${q.options ? q.options.map((o, i) => `${q.answer.includes(i) ? "*" : "-"} ${o}`).join("\n") : q.type === "fill" ? "Answer: " + q.answer.join(" | ") : q.type === "order" ? q.items.join(" -> ") : q.left.map((l, i) => `${l} = ${q.right[q.answer[i]]}`).join("\n")}\n\n${q.explanation}`;
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-copy]"); if (!b) return; const t = Q.asText(C.find(b.dataset.copy)), done = () => U.toast("Question copied, with its answer and explanation."); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => U.toast("Copying is blocked by the browser.")); else U.toast("Copying is not available here."); });
})();
