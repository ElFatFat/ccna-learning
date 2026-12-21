# CCNA Training Platform — Project Status

Last updated: 2026-12-22

## How to run
Open `index.html` in a browser (no server, no build, no dependencies). Progress is stored in `localStorage`.
- Validate content: `node tools/validate.mjs` (schema, ids, objective/domain consistency, duplicates, coverage, answer-length bias).
- Answer-length check: `node tools/lengths.mjs`.
- Test the live questions: `node tools/fuzz.mjs [draws] [--part i/n]` (structure checks for all skills, independent solvers in `tools/verify.mjs` for 39 of them); samples: `--show <skill>`.
- Test the app in real Chrome at phone and desktop size: `node tools/e2e.mjs [phone|desktop] [screenshot folder]`.
- On a phone, or to install it, the folder must be served over https (any static host). `sw.js` then adds offline use; it does nothing when opened as a file.

## Exam blueprints (verified from Cisco PDFs, retrieved 2026-12-20)
- **v1.1 (current)**: 6 domains, 53 objectives; available through 2 Feb 2027 (Cisco). Default in the app.
- **v2.0 (officially published by Cisco)**: 5 domains, 29 objectives; first testing date 3 Feb 2027 (Cisco Press). Selectable in the app.
- Both are stored in `content/objectives.js`; every question maps to objectives of one or both (`"11:2.5"`, `"20:2.5"`).
- v2.0 weightings and details may change "without notice" per Cisco.

## Completed
- **Phases 1–2**: app shell, router, learn / practice / exam modes, 5 question types (single, multi, matching, ordering, CLI entry), per-option explanations, timer, flag/palette, results with domain breakdown, progress/weakness tracking, syllabus coverage map, global search, glossary (EN/FR), dark/light theme.
- **Phase 3 content**: 489 hand-written questions, 83 live skills, 14 labs (11 configuration + 3 troubleshooting), 25 notes (19 concept, 6 datacenter), 76 glossary entries.
- **Term tools** (2026-12-22): *Definitions* (pick the closest of four short definitions), *Data units* (name the data at a layer, and the reverse) and *Levels* (sort a term into data, segment, packet, frame or bits), at `#/terms`. A new glossary entry needs a short definition in `content/terms.js`; `validate.mjs` checks this. The short definitions and levels were written from general knowledge and not checked against Cisco pages.
- **Rework of 2026-12-21**: pre-generated drills replaced by 83 live skills with unlimited variants; quick play (adaptive, endless), spaced review, daily challenge, 90-second sprints, skill levels, daily goal and forgiving streak, resume after refresh, new layout for phone and PC, IOS abbreviations accepted in typed commands.
- **Phase 4 QA (partial)**: validator 0 errors and 0 warnings; every objective of both blueprints covered; fuzz run and real-browser test pass (2026-12-21).

## Questions
- **489 hand-written** (`content/questions/`), each with a reason per option.
- **83 live skills** (`content/gen/`): built from a seed when needed. The id `G-<skill>-<seed>` always rebuilds the same question, so changing a generator changes old ids. Statistics are kept per skill (`gen:<skill>`), not per variant.
- Exam mode samples by official domain weight; at most 25% of a domain is live. Quick play uses about 30% live questions.

## Architecture
- `content/` (data only): `objectives.js`, `glossary.js`, `terms.js` (short definitions and term levels), `notes.js`, `labs.js`, `qhelper.js`, `questions/*.js`. Add a file + one `<script>` line in `index.html` to extend.
- `js/core.js` (util, validated storage, blueprint filter, grading, search), `js/study.js` (review schedule, adaptive choice, readiness), `js/quiz.js` (renderer/feedback), `js/session.js` (all session modes), `js/sprint.js`, `js/terms.js` (quick term tools), `js/app.js` (router/views).
- `tools/`: `validate.mjs`, `lengths.mjs`, `fuzz.mjs`, `verify.mjs`, `e2e.mjs`, `load.mjs`.

## Documentation verification (2026-12-20)
- All 489 hand-written questions were reviewed against Cisco documentation (and IETF/IEEE only where Cisco is silent) by six Sonnet reviewers, one per domain (NF 101, NA 89, IP 77, SVC 72, SEC 82, AUTO 68). **No keyed answer was found wrong**; 45 items were flagged, all minor except two medium ones (SVC-066, NA-043/054), and **all were fixed**: exhibit realism (OSPFv3 NORTRID message, NAT statistics, RESTCONF module prefix, HSRP object tracking), ambiguous distractors (SVC-066 "write network", NF-033/063/070/092, IP-039/042), explanations that over-claimed (storm control, ESP/NAT, SDN control plane vs Catalyst Center, LLDP defaults, Rapid PVST+ default on Catalyst 9000, SCP prerequisites), a match question with duplicate labels (AUTO-031), an order question with two valid orders (SVC-018), and a v2.0 mis-tag (AUTO-067).
- Live skills (2026-12-21): two AI reviewers acting as critics read samples of all 83 skills; their confirmed findings were fixed. No device was used.
- Reviewer caveats: a few items could not be confirmed on a Cisco page (SEC-064 zero-hit ACL display, NF-063 inactive-port wording, Catalyst 9800 LAG/LACP behaviour in NA-074/NA-028, LLDP default on Catalyst 9000 in NA-010). Near-duplicate pairs the reviewers noted (e.g. SEC-001/036, IP-016/058, NA-005/040) are intentional variants but may appear in one session.
- AUTO-047 keeps Puppet/Chef as labelled enrichment: only Ansible and Terraform are named in the exam topics.

## Known limitations / honesty notes
- Documentation review was done by AI reviewers reading Cisco pages, not by a certified human instructor or by running the commands on devices; treat it as a strong check, not a guarantee, and report any doubt.
- Many hand-written distractors are short; in 53 of 428 choice questions (12%) the correct option is clearly the longest.
- Labs were written for Packet Tracer but **not executed** in Packet Tracer. Each lab lists feature caveats.
- Tested in headless Chrome only (375 px and 1280 px). Safari/iOS, Firefox and screen readers are untested, and so is dragging in ordering questions (the arrows are tested).
- Progress stays in one browser; moving it means export and import, which replaces the data on the other device.
- Some objectives are still lightly covered (4–8 questions): 11:5.2, 5.8, 5.9, 6.1, 6.2; v2.0 4.1 (AAA), 4.2 (SFTP/SCP), 4.4, 4.5.
- Passing score: Cisco publishes none; the app's readiness range is only a study guide.
- Datacenter notes are intentionally beyond the exam and marked as such.

## Next priorities
1. Try it on a real iPhone and Android phone.
2. A human CCNA/CCNP review of difficulty-3, output and config questions and, ideally, running the config/output items on a lab device.
3. Add more hand-written items for the lightly covered objectives above, and more topology/exhibit items.
4. Run labs in Packet Tracer and correct version-specific commands; add notes for new v2.0 topics (agentic AI, prompts, SFTP/SCP, DNS records).
5. Sanity-check the weak spots in generated wording (e.g. repeated phrasing) and add further families (ACL design, IPv6 troubleshooting).
