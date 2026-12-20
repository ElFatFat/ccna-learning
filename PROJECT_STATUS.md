# CCNA Training Platform — Project Status

Last updated: 2026-12-20

## How to run
Open `index.html` in a browser (no server, no build, no dependencies). Progress is stored in `localStorage`.
- Validate content: `node tools/validate.mjs` (schema, ids, objective/domain consistency, duplicates, coverage, answer-length bias).
- Answer-length check: `node tools/lengths.mjs`.
- Regenerate the computed questions: `node tools/gen-calc.mjs` (deterministic, seeded; rewrites `content/questions/calc.js`).

## Exam blueprints (verified from Cisco PDFs, retrieved 2026-12-20)
- **v1.1 (current)**: 6 domains, 53 objectives; available through 2 Feb 2027 (Cisco). Default in the app.
- **v2.0 (officially published by Cisco)**: 5 domains, 29 objectives; first testing date 3 Feb 2027 (Cisco Press). Selectable in the app.
- Both are stored in `content/objectives.js`; every question maps to objectives of one or both (`"11:2.5"`, `"20:2.5"`).
- v2.0 weightings and details may change "without notice" per Cisco.

## Completed
- **Phases 1–2**: app shell, router, learn / practice / exam modes, 5 question types (single, multi, matching, ordering, CLI entry), per-option explanations, timer, flag/palette, results with domain breakdown, progress/weakness tracking, syllabus coverage map, global search, glossary (EN/FR), dark/light theme.
- **Phase 3 content**: **1,005 original questions**, 14 labs (11 configuration + 3 troubleshooting), 25 notes (19 concept, 6 datacenter), 76 glossary entries.
- **Continuation pass (this session)**: question bank grown from 173 to 1,005 in validated batches (see below), gap objectives filled, "question source" filter and an exam cap on generated drills added to the app.
- **Phase 4 QA (partial)**: validator 0 errors / 0 warnings; both blueprints 100% objective coverage with no objective below 2 questions; headless UI test (jsdom) answered all 973 v1.1 questions correctly through the real UI for all 5 types, plus exam flow, results, progress, v2.0 switch, no JS errors.

## Question bank composition (1,005)
- **489 hand-written** (`nf, na, ip, svc, sec, auto, ext1–ext6`): concepts, scenarios, exhibits, troubleshooting, topology, multi-answer; each has a per-option `why`.
- **516 generated** (`calc.js`, tag `gen`): computed families so answers are correct by construction: subnetting (network/broadcast/hosts/masks/same-subnet/VLSM/summarization), wildcard masks and ACL evaluation, binary conversion, IPv6 (compression, expansion, EUI-64 both ways, address types, subnets, multicast), routing (longest-prefix match, AD, floating static, OSPF cost/DR/router-ID), STP root/root-port/costs, EtherChannel mode pairs, ports, DSCP, syslog, NTP stratum, DHCP pool maths, NAT tables, port-security modes.
- Types: single 806, multi 46, match 30, fill 115, order 8. Difficulty 1/2/3 = 234/568/203. Formats: concept 510, scenario 214, config 113, output 106, troubleshooting 47, topology 15.
- By v1.1 domain (questions touching the domain): Fundamentals 392, Access 133, IP Connectivity 140, IP Services 169, Security 131, Automation 52; v2.0 AI/Ops 65.
- Exam mode samples by official domain weight and caps generated drills at 25% of each domain share.

## Architecture
- `content/` (data only): `objectives.js`, `glossary.js`, `notes.js`, `labs.js`, `qhelper.js`, `questions/*.js`. Add a file + one `<script>` line in `index.html` to extend.
- `js/core.js` (util, storage, blueprint filter, grading, search), `js/quiz.js` (renderer/feedback), `js/app.js` (router/views/sessions). Options are shuffled at display time.
- `tools/validate.mjs`, `tools/lengths.mjs`, `tools/gen-calc.mjs` + `tools/gen/*.mjs` (generator modules).

## Documentation verification (2026-12-20)
- All 489 hand-written questions were reviewed against Cisco documentation (and IETF/IEEE only where Cisco is silent) by six Sonnet reviewers, one per domain (NF 101, NA 89, IP 77, SVC 72, SEC 82, AUTO 68). **No keyed answer was found wrong**; 45 items were flagged, all minor except two medium ones (SVC-066, NA-043/054), and **all were fixed**: exhibit realism (OSPFv3 NORTRID message, NAT statistics, RESTCONF module prefix, HSRP object tracking), ambiguous distractors (SVC-066 "write network", NF-033/063/070/092, IP-039/042), explanations that over-claimed (storm control, ESP/NAT, SDN control plane vs Catalyst Center, LLDP defaults, Rapid PVST+ default on Catalyst 9000, SCP prerequisites), a match question with duplicate labels (AUTO-031), an order question with two valid orders (SVC-018), and a v2.0 mis-tag (AUTO-067).
- The 516 generated questions are computed in code; their embedded fact tables (AD defaults, syslog levels, DSCP, well-known ports, IPv6 multicast groups, OSPF/STP costs, EtherChannel modes, port-security modes, NTP stratum) were re-checked by hand against standard Cisco values.
- Reviewer caveats: a few items could not be confirmed on a Cisco page (SEC-064 zero-hit ACL display, NF-063 inactive-port wording, Catalyst 9800 LAG/LACP behaviour in NA-074/NA-028, LLDP default on Catalyst 9000 in NA-010). Near-duplicate pairs the reviewers noted (e.g. SEC-001/036, IP-016/058, NA-005/040) are intentional variants but may appear in one session.
- AUTO-047 keeps Puppet/Chef as labelled enrichment: only Ansible and Terraform are named in the exam topics.

## Known limitations / honesty notes
- Documentation review was done by AI reviewers reading Cisco pages, not by a certified human instructor or by running the commands on devices; treat it as a strong check, not a guarantee, and report any doubt.
- Many hand-written distractors are short; answer-length bias is 6% of questions by the validator metric, not zero.
- Labs were written for Packet Tracer but **not executed** in Packet Tracer. Each lab lists feature caveats.
- UI was tested headlessly (jsdom), not visually in a real browser: layout/CSS, drag-and-drop ordering and mobile width are unchecked.
- Fundamentals is over-represented (subnetting drills); use the "Question source" filter in Learn/Practice to focus.
- Some objectives are still lightly covered (4–8 questions): 11:5.2, 5.8, 5.9, 6.1, 6.2; v2.0 4.1 (AAA), 4.2 (SFTP/SCP), 4.4, 4.5.
- Passing score: Cisco publishes none; the app's 80% line is only a readiness indicator.
- Datacenter notes are intentionally beyond the exam and marked as such.

## Next priorities
1. Open in a real browser: layout, drag-and-drop ordering, mobile width.
2. A human CCNA/CCNP review of difficulty-3, output and config questions and, ideally, running the config/output items on a lab device.
3. Add more hand-written items for the lightly covered objectives above, and more topology/exhibit items.
4. Run labs in Packet Tracer and correct version-specific commands; add notes for new v2.0 topics (agentic AI, prompts, SFTP/SCP, DNS records).
5. Sanity-check the weak spots in generated wording (e.g. repeated phrasing) and add further families (ACL design, IPv6 troubleshooting).
