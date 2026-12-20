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

  const meta = (q) => `<div class="qmeta"><span class="tag">${esc(q.id)}</span><span class="tag d${q.difficulty}">${U.diffName[q.difficulty]}</span><span class="tag">${U.typeName[q.type]}</span><span class="tag">${U.formatName[q.format]}</span></div>`;

  // opts: {pres, resp, reveal, onChange(resp)} -> returns element
  Q.render = (q, opts) => {
    const pres = opts.pres, reveal = !!opts.reveal, locked = reveal || !!opts.locked;
    const el = document.createElement("div"); el.className = "qcard";
    let resp = opts.resp;
    let h = meta(q) + `<div class="qtext">${esc(q.q)}</div>`;
    if (q.exhibit) h += `<pre class="exhibit">${esc(q.exhibit)}</pre>`;
    if (q.type === "multi") h += `<div class="hint">Choose ${q.answer.length} answers.</div>`;
    if (q.type === "fill") h += `<div class="hint">Type the command exactly as you would enter it in the IOS CLI (abbreviations are accepted where listed).</div>`;
    if (q.type === "match") h += `<div class="hint">Match each item on the left with the correct choice.</div>`;
    if (q.type === "order") h += `<div class="hint">Put the items in the correct order. Drag items or use the arrow buttons.</div>`;
    h += `<div class="body"></div>`;
    el.innerHTML = h;
    const body = U.$(".body", el);
    const emit = () => opts.onChange && opts.onChange(resp);

    if (q.type === "single" || q.type === "multi") {
      resp = resp || [];
      body.className = "body opts";
      pres.perm.forEach((oi, pos) => {
        const row = document.createElement("div");
        const isC = q.answer.includes(oi), sel = resp.includes(oi);
        row.className = "opt" + (sel ? " sel" : "") + (reveal ? (isC ? " good" : sel ? " bad" : "") : "");
        const letter = String.fromCharCode(65 + pos);
        row.innerHTML = `<span class="mark ${q.type === "multi" ? "sq" : ""}">${letter}</span><span class="otxt">${esc(q.options[oi])}${reveal && q.why && q.why[oi] ? `<span class="why">${isC ? "✔ " : "✘ "}${esc(q.why[oi])}</span>` : ""}</span>`;
        if (!locked) row.addEventListener("click", () => {
          if (q.type === "single") resp = [oi];
          else resp = resp.includes(oi) ? resp.filter((x) => x !== oi) : resp.concat(oi);
          U.$$(".opt", body).forEach((r, k) => r.classList.toggle("sel", resp.includes(pres.perm[k])));
          emit();
        });
        body.appendChild(row);
      });
    } else if (q.type === "match") {
      resp = resp || q.left.map(() => -1);
      q.left.forEach((l, i) => {
        const row = document.createElement("div"); row.className = "mrow";
        const opts2 = `<option value="-1">— select —</option>` + pres.rperm.map((ri) => `<option value="${ri}" ${resp[i] === ri ? "selected" : ""}>${esc(q.right[ri])}</option>`).join("");
        const verdict = reveal ? (resp[i] === q.answer[i] ? ` <span class="ok">✔</span>` : ` <span class="no">✘ → ${esc(q.right[q.answer[i]])}</span>`) : "";
        row.innerHTML = `<div class="ml">${esc(l)}</div><select ${locked ? "disabled" : ""}>${opts2}</select>${verdict}`;
        U.$("select", row).addEventListener("change", (e) => { resp = resp.slice(); resp[i] = +e.target.value; emit(); });
        body.appendChild(row);
      });
    } else if (q.type === "order") {
      resp = resp || pres.iperm.slice();
      const draw = () => {
        body.innerHTML = "";
        resp.forEach((oi, pos) => {
          const row = document.createElement("div"); row.className = "orow"; row.draggable = !locked; row.dataset.pos = pos;
          const good = reveal ? (oi === pos ? " good" : " bad") : "";
          row.classList.add(...(good ? [good.trim()] : []));
          row.innerHTML = `<span class="mark">${pos + 1}</span><span class="otxt">${esc(q.items[oi])}</span>` + (locked ? "" : `<span class="arrows"><button type="button" data-d="-1" aria-label="Move up">▲</button><button type="button" data-d="1" aria-label="Move down">▼</button></span>`);
          if (!locked) {
            row.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
              const to = pos + +b.dataset.d; if (to < 0 || to >= resp.length) return;
              resp = resp.slice(); [resp[pos], resp[to]] = [resp[to], resp[pos]]; draw(); emit();
            }));
            row.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", String(pos)); e.dataTransfer.effectAllowed = "move"; });
            row.addEventListener("dragover", (e) => e.preventDefault());
            row.addEventListener("drop", (e) => {
              e.preventDefault(); const from = +e.dataTransfer.getData("text/plain"); if (isNaN(from) || from === pos) return;
              resp = resp.slice(); const [m] = resp.splice(from, 1); resp.splice(pos, 0, m); draw(); emit();
            });
          }
          body.appendChild(row);
        });
        if (reveal) body.insertAdjacentHTML("beforeend", `<div class="answerline"><b>Correct order:</b> ${q.items.map((t, i) => `${i + 1}. ${esc(t)}`).join(" → ")}</div>`);
      };
      body.className = "body orders"; draw(); emit();
    } else if (q.type === "fill") {
      resp = resp || "";
      body.innerHTML = `<div class="fillrow"><span class="prompt">${esc(q.prompt || "Router#")}</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? "disabled" : ""} value="${esc(resp)}"></div>` +
        (reveal ? `<div class="answerline"><b>Accepted:</b> <code>${q.answer.map(esc).join("</code> or <code>")}</code></div>` : "");
      U.$("input", body).addEventListener("input", (e) => { resp = e.target.value; emit(); });
    }
    return el;
  };

  // Explanation block shown after checking an answer.
  Q.feedback = (q, ok) => {
    let h = `<div class="fb ${ok ? "fb-ok" : "fb-no"}"><div class="fbhead">${ok ? "Correct" : "Incorrect"}</div><div class="fbtxt">${esc(q.explanation)}</div>`;
    if (q.dc) h += `<div class="dcnote"><b>Datacenter perspective (beyond the exam):</b> ${esc(q.dc)}</div>`;
    const rel = (q.related || []).map((r) => {
      if (r.startsWith("g:")) return `<a href="#/glossary/${encodeURIComponent(r.slice(2))}">${esc(r.slice(2))}</a>`;
      if (r.startsWith("n:")) { const n = C.notes.find((x) => x.id === r.slice(2)); return n ? `<a href="#/note/${n.id}">${esc(n.title)}</a>` : ""; }
      if (r.startsWith("l:")) { const l = C.labs.find((x) => x.id === r.slice(2)); return l ? `<a href="#/lab/${l.id}">Lab: ${esc(l.title)}</a>` : ""; }
      return "";
    }).filter(Boolean);
    if (rel.length) h += `<div class="related"><b>Related:</b> ${rel.join(" · ")}</div>`;
    h += `<div class="objs"><b>Objectives:</b> ${q.obj.map((o) => `<span class="tag" title="${esc(C.bp.objText(o))}">v${o.split(":")[0] === "11" ? "1.1" : "2.0"} ${esc(o.split(":")[1])}</span>`).join(" ")}</div></div>`;
    return h;
  };
})();
