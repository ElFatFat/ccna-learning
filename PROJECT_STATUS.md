# CCNA Training Platform — Project Status

Last updated: 2026-12-20

## How to run
Open `index.html` in a browser (no server, no build, no dependencies). Progress is stored in `localStorage`.
Validate content: `node tools/validate.mjs` (structure, coverage, duplicates). Answer-length check: `node tools/lengths.mjs`.

## Exam blueprints (verified from Cisco PDFs, retrieved 2026-12-20)
- **v1.1 (current)**: 6 domains, 53 objectives; available through 2 Feb 2027 (Cisco). Default in the app.
- **v2.0 (officially published by Cisco)**: 5 domains, 29 objectives; first testing date 3 Feb 2027 (Cisco Press). Selectable in the app.
- Both are stored in `content/objectives.js`; every question maps to objectives of one or both (`"11:2.5"`, `"20:2.5"`).
- The v2.0 PDF text is Cisco's published list; weightings and details may change "without notice" per Cisco.

## Completed
- **Phase 1–2**: app shell, router, learn / practice / exam modes, 5 question types (single, multi, matching, ordering with drag+buttons, CLI entry), feedback with per-option explanations, timer, flag/palette, results with domain breakdown + review, progress/weakness tracking, syllabus coverage map, global search (questions, commands, concepts, labs, glossary), glossary (EN with FR), dark/light theme.
- **Phase 3 content**: 173 original questions, 14 labs (11 configuration + 3 troubleshooting), 25 notes (19 concept, 6 datacenter-comparison), 76 glossary entries.
- **Phase 4 QA (partial)**: validator = 0 errors/0 warnings; both blueprints 100% objective coverage; headless UI test (jsdom): every v1.1 question answered correctly through the real UI for all 5 types, exam flow, results, progress, v2.0 switch, no JS errors. Answer-length tell reduced from 51% to 6% of questions.

## Architecture
- `content/` (data only): `objectives.js`, `glossary.js`, `notes.js`, `labs.js`, `qhelper.js`, `questions/{nf,na,ip,svc,sec,auto}.js`. Add a file + one `<script>` line in `index.html` to extend.
- `js/core.js` (util, storage, blueprint filter, grading, search), `js/quiz.js` (question renderer/feedback), `js/app.js` (router/views/sessions). Options are shuffled at display time, so stored answer positions are irrelevant to learners.
- Question schema and rules are enforced by `tools/validate.mjs`.

## Counts
Questions 173 by v1.1 domain: Fundamentals 31, Access 30, IP Connectivity 36, IP Services 20, Security 25, Automation 17, plus 14 v2.0-only items (Access 3, Routing 2, Services/Security 4, AI/Ops 5). Types: single 123, multi 17, match 14, fill 15, order 4. Difficulty 1/2/3 = 44/100/29.

## Known limitations / honesty notes
- Content was written and self-reviewed by one author; no independent expert or lab verification of every answer yet. Treat as study aid; verify against Cisco docs.
- Labs were written for Packet Tracer but **not executed** in Packet Tracer in this session. Each lab lists feature caveats (DHCP snooping/DAI, LACP, VRRP not or only partly supported).
- UI was tested headlessly (jsdom), not visually in a real browser (Chrome extension was unavailable). Layout/CSS and drag-and-drop need a manual look.
- Datacenter notes are intentionally beyond the exam and marked as such.
- Passing score: Cisco publishes none; the app's 80% line is only a readiness indicator.

## Gaps identified (input for the next content pass, see `promt-continue.md`)
- Thin coverage (1 question): v1.1 1.7, 1.10, 2.7, 5.9, 6.1, 6.2; v2.0 1.2, 1.6, 4.2 (SFTP/SCP), plus few v2.0 items for 1.5, 5.x.
- Only 3 topology-format and 29 advanced-difficulty questions; 17 multiple-answer questions; add more multi-answer and subnetting/VLSM calculation variety, QoS, wireless GUI, REST/JSON output interpretation, IPv6 troubleshooting.
- Independent review (qa-reviewer agent) of the ~25 hardest questions not yet done.

## Next priorities
1. Open in a real browser: check layout, drag-and-drop ordering, mobile width.
2. Run the continuation prompt: 25–40 gap-focused questions (no subagents unless needed).
3. Targeted technical review of difficulty-3 and output-analysis questions.
4. Run labs in Packet Tracer and correct any version-specific commands.
5. Expand toward 500+ questions per domain weights (v1.1 and v2.0).
