/* Authoring helpers: each sets the "type" and registers the question. See tools/validate.mjs for the schema. */
(function () {
  const C = window.CCNA;
  const add = (type) => (q) => { q.type = type; C.questions.push(q); };
  C.mk = { single: add("single"), multi: add("multi"), match: add("match"), order: add("order"), fill: add("fill") };
})();
