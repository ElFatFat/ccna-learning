import { rnd, ri, pick, shuf, ip2n, n2ip, mask, netOf, size, fmt, add } from "./lib.mjs";
const hex = (n, w = 4) => n.toString(16).padStart(w, "0");

/* ---------- IPv6 ---------- */
function compress(h) { // h: array of 8 numbers; compress longest zero run (>=2)
  const s = h.map((x) => x.toString(16));
  let best = [-1, 0], cur = [-1, 0];
  for (let i = 0; i < 8; i++) { if (h[i] === 0) { if (cur[0] < 0) cur = [i, 1]; else cur[1]++; if (cur[1] > best[1]) best = cur.slice(); } else cur = [-1, 0]; }
  if (best[1] < 2) return s.join(":");
  const L = s.slice(0, best[0]).join(":"), R = s.slice(best[0] + best[1]).join(":");
  return `${L}::${R}`;
}
const full = (h) => h.map((x) => hex(x)).join(":");
function ipv6() {
  const D = "11:1", O = ["11:1.8", "20:1.4"], REL = ["n:ipv6"];
  // Compression: two zero runs of different length (2 and 3)
  for (let i = 0; i < 8; i++) {
    const pre = pick([0x2001, 0xfd12, 0x2a01, 0x2600]), mid = ri(1, 0xfff), tail = ri(1, 0xffff);
    const g = i % 2 ? [pre, 0, 0, 0, mid, 0, 0, tail] : [pre, 0, 0, mid, 0, 0, 0, tail];
    const runs = i % 2 ? [[1, 3], [5, 2]] : [[1, 2], [4, 3]];
    const longest = runs.slice().sort((x, y) => y[1] - x[1])[0], other = runs.find((r) => r !== longest);
    const st = g.map((x) => x.toString(16));
    const mkc = (run) => `${st.slice(0, run[0]).join(":")}::${st.slice(run[0] + run[1]).join(":")}`;
    const correct = mkc(longest);
    const both = `${st.slice(0, runs[0][0]).join(":")}::${st.slice(runs[0][0] + runs[0][1], runs[1][0]).join(":")}::${st.slice(runs[1][0] + runs[1][1]).join(":")}`;
    add({ type: "single", domain: D, obj: O, d: 2, fmt: "concept", tags: ["ipv6"], related: REL,
      q: `Which is the shortest valid representation of the IPv6 address ${full(g)}?`,
      correct: [correct, "Leading zeros are dropped in each group and the single longest run of all-zero groups is replaced by '::'."],
      wrong: [[mkc(other), "Only the shorter run of zeros was replaced; compressing the longest run gives the shortest form."], [st.join(":"), "Leading zeros were removed but no run of zero groups was replaced by '::', so it is longer than necessary."], [both, "'::' may appear only once in an address; using it twice is invalid."], [full(g), "Nothing was shortened: leading zeros and zero runs were kept."]],
      explanation: `Rules: remove leading zeros in each 16-bit group, then replace the longest consecutive run of zero groups with '::' (only once). Result: ${correct}.` });
  }
  // Expansion
  for (let i = 0; i < 6; i++) {
    const h = [0x2001, 0xdb8, ri(1, 0xffff), ri(1, 0xff), 0, 0, 0, ri(1, 0xff)];
    if (i % 2) { h[4] = 0; h[5] = 0; h[6] = ri(1, 0xfff); h[3] = 0; }
    const comp = compress(h), correct = full(h);
    const m1 = h.slice(); const k = m1.findIndex((x) => x === 0); m1[k] = 1;
    const m2 = h.slice(); [m2[1], m2[2]] = [m2[2], m2[1]];
    const m3 = h.slice(); m3.reverse();
    const m4 = h.slice(); m4[7] = (m4[7] + 0x10) & 0xffff;
    add({ type: "single", domain: D, obj: O, d: 2, fmt: "concept", tags: ["ipv6"], related: REL,
      q: `Which is the fully expanded form of the IPv6 address ${comp}?`,
      correct: [correct, "'::' stands for the missing run of zero groups, and each group is padded to four hex digits."],
      wrong: [[full(m1), "A zero group was replaced by a non-zero value."], [full(m2), "Two groups were swapped."], [full(m4), "The last group was altered."], [full(m3), "The group order was reversed."]],
      explanation: `Count the groups that are present in ${comp}; the '::' hides enough zero groups to reach eight. Pad each group to four digits: ${correct}.` });
  }
  // EUI-64
  for (let i = 0; i < 10; i++) {
    const b = Array.from({ length: 6 }, () => ri(0, 255)); b[0] &= 0xfc; if (i % 3 === 0) b[0] |= 0x02;
    const mac = `${hex(b[0] << 8 | b[1])}.${hex(b[2] << 8 | b[3])}.${hex(b[4] << 8 | b[5])}`;
    const fl = (x) => x ^ 0x02;
    const form = (arr) => [arr[0] << 8 | arr[1], arr[2] << 8 | arr[3], arr[4] << 8 | arr[5], arr[6] << 8 | arr[7]].map((x) => hex(x)).join(":");
    const c = form([fl(b[0]), b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]]);
    const w1 = form([b[0], b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]]);
    const w2 = form([fl(b[0]), b[1], b[2], b[3], b[4], b[5], 0xff, 0xfe]);
    const w3 = form([b[0] ^ 0x01, b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]]);
    const w4 = form([fl(b[0]), b[1], b[2], 0xfe, 0xff, b[3], b[4], b[5]]);
    add({ type: "single", domain: D, obj: ["11:1.9", "11:1.8", "20:1.4"], d: 3, fmt: "concept", tags: ["ipv6", "eui64"], related: REL,
      q: `An interface with MAC address ${mac} uses modified EUI-64. What is the resulting 64-bit interface identifier?`,
      correct: [c, "FFFE is inserted in the middle of the MAC and the seventh bit (universal/local) of the first byte is flipped."],
      wrong: [[w1, "The universal/local bit was not flipped."], [w2, "FFFE must be inserted in the middle of the MAC, not appended."], [w3, "The wrong bit was flipped; modified EUI-64 inverts the U/L bit (0x02 of the first byte)."], [w4, "The inserted value must be FF FE in that order."]],
      explanation: `Split the MAC into two halves, insert FF:FE between them and invert bit 7 of the first byte (XOR 0x02). ${mac} becomes ${c}.` });
  }
  // Address type
  const types = [["FE80::1", "Link-local unicast"], ["fe80::a8bb:ccff:fe00:1100", "Link-local unicast"], ["2001:db8:acad:1::10", "Global unicast"], ["2a02:1234:5678::1", "Global unicast"], ["FD12:3456:789A:1::1", "Unique local unicast"], ["FC00:db8::5", "Unique local unicast"], ["::1", "Loopback"], ["FF02::1", "Multicast (link-local scope)"], ["FF02::5", "Multicast (link-local scope)"], ["FF05::1:3", "Multicast (site-local scope)"], ["FF02::1:FF00:1", "Multicast (link-local scope)"], ["::", "Unspecified address"], ["2000::1", "Global unicast"], ["FEBF::1", "Link-local unicast"]];
  const pool = ["Link-local unicast", "Global unicast", "Unique local unicast", "Loopback", "Multicast (link-local scope)", "Unspecified address", "Anycast"];
  const reasons = { "Link-local unicast": "FE80::/10 addresses are valid only on the local link.", "Global unicast": "2000::/3 addresses are globally routable.", "Unique local unicast": "FC00::/7 (in practice FD00::/8) is the private-use range.", "Loopback": "::1 is the IPv6 loopback address.", "Multicast (link-local scope)": "FF00::/8 is multicast, and FF02 is link-local scope.", "Multicast (site-local scope)": "FF00::/8 is multicast, and the scope digit 5 is site-local.", "Unspecified address": ":: means 'no address' and is used as a source during autoconfiguration.", "Anycast": "Anycast addresses come from the unicast space and cannot be told apart by the prefix." };
  for (const [a, t] of types) {
    const wrong = shuf(pool.filter((x) => x !== t && x !== "Anycast" && !(t.startsWith("Multicast") && x.startsWith("Multicast")))).slice(0, 3);
    add({ type: "single", domain: D, obj: ["11:1.9", "20:1.4"], d: 1, fmt: "concept", tags: ["ipv6"], related: REL,
      q: `What type of IPv6 address is ${a}?`, correct: [t, reasons[t]],
      wrong: wrong.map((w) => [w, `Not correct: ${reasons[w]}`]),
      explanation: `Identify the type from the leading bits: FE80::/10 link-local, 2000::/3 global unicast, FC00::/7 unique local, FF00::/8 multicast, ::1 loopback. ${a} is ${t.toLowerCase()}.` });
  }
  // /64 subnets from a prefix
  for (const [p, nm] of [[48, "a /48"], [56, "a /56"], [52, "a /52"], [60, "a /60"], [40, "a /40"], [32, "a /32"]]) {
    const n = 2 ** (64 - p);
    add({ type: "single", domain: D, obj: O, d: 2, fmt: "concept", tags: ["ipv6"], related: REL,
      q: `A site receives ${nm} IPv6 prefix and wants to create standard /64 LAN subnets. How many /64 subnets are available?`,
      correct: [fmt(n), `${64 - p} bits remain between /${p} and /64, so 2^${64 - p} = ${fmt(n)} subnets.`],
      wrong: [[fmt(n / 2), "One bit too few."], [fmt(n * 2), "One bit too many."], [fmt(64 - p), "That is the number of subnet bits, not the number of subnets."], [fmt(n * 4), "Two bits too many."]],
      explanation: `Subnets = 2^(64 - prefix length) = 2^${64 - p} = ${fmt(n)}. LANs use /64 so SLAAC can work, so every extra prefix bit halves the number of LANs available.` });
  }
  // Well-known multicast
  const mc = [["FF02::1", "All nodes on the link"], ["FF02::2", "All routers on the link"], ["FF02::5", "All OSPFv3 routers"], ["FF02::6", "OSPFv3 designated routers"], ["FF02::a", "All EIGRP routers"], ["FF02::1:2", "All DHCPv6 relay agents and servers"], ["FF02::fb", "Multicast DNS (mDNS)"], ["FF02::d", "All PIM routers"]];
  for (const [a, d] of mc) {
    add({ type: "single", domain: D, obj: ["11:1.9", "20:1.4"], d: 2, fmt: "concept", tags: ["ipv6"], related: REL,
      q: `Which function is associated with the IPv6 multicast address ${a}?`, correct: [d, `${a} is the well-known link-local multicast group for: ${d.toLowerCase()}.`],
      wrong: mc.filter((x) => x[0] !== a).sort(() => rnd() - 0.5).slice(0, 4).map((x) => [x[1], `That describes ${x[0]}.`]),
      explanation: `Well-known IPv6 multicast groups: FF02::1 all nodes, FF02::2 all routers, FF02::5 and FF02::6 OSPFv3, FF02::a EIGRP, FF02::1:2 DHCPv6. ${a} = ${d}.` });
  }
}

/* ---------- Routing ---------- */
function routing() {
  const D = "11:3";
  const codes = [["O", 110], ["D", 90], ["S", 1], ["R", 120], ["B", 20]];
  // Longest prefix match
  for (let i = 0; i < 12; i++) {
    const a = ri(1, 200), b = ri(0, 250), c = ri(1, 254);
    const base = `10.${a}.${b}`;
    const nhs = shuf(["192.0.2.1", "192.0.2.5", "198.51.100.2", "198.51.100.9", "203.0.113.1", "203.0.113.6"]);
    const routes = [
      { net: `0.0.0.0`, p: 0, nh: nhs[0], code: "S*", ad: 1, m: 0 },
      { net: `10.${a}.0.0`, p: 16, nh: nhs[1], code: pick(["S", "D", "O"]), ad: 0, m: ri(10, 3000) },
      { net: `${base}.0`, p: 24, nh: nhs[2], code: "O", ad: 110, m: ri(2, 200) },
      { net: `${base}.${pick([0, 64, 128, 192])}`, p: 26, nh: nhs[3], code: "O", ad: 110, m: ri(2, 200) },
    ];
    routes[1].ad = ({ S: 1, D: 90, O: 110 })[routes[1].code];
    // pick destination
    const dest = `10.${a}.${rnd() < 0.35 ? (b + 1) % 256 : b}.${c}`, dn = ip2n(dest);
    const match = (r) => (dn & mask(r.p)) >>> 0 === ip2n(r.net);
    const best = routes.filter(match).sort((x, y) => y.p - x.p)[0];
    const sel = routes.filter(match);
    const ex = "R1# show ip route\n" + routes.map((r) => `${r.code.padEnd(2)}  ${r.net}/${r.p} [${r.ad}/${r.m}] via ${r.nh}`).join("\n");
    const correct = best.nh, others = routes.filter((r) => r.nh !== correct).map((r) => r.nh);
    const lowestAD = routes.filter(match).sort((x, y) => x.ad - y.ad)[0];
    const wrong = [[nhs[0] === correct ? nhs[4] : nhs[0], "That is a next hop for a shorter or non-matching route."], ...others.map((x) => [x, "The route using this next hop is not the longest match for the destination."])];
    if (lowestAD.nh !== correct) wrong.unshift([lowestAD.nh, "It has a lower administrative distance, but AD is compared only between routes of the same prefix length; the longest prefix wins first."]);
    add({ type: "single", domain: D, obj: ["11:3.2", "11:3.1", "20:3.1"], d: 3, fmt: "output", tags: ["routing"], related: ["n:routing"],
      exhibit: ex, q: `R1 receives a packet destined for ${dest}. Which next hop does it use?`,
      correct: [correct, `${best.net}/${best.p} is the most specific route matching ${dest}, so it is chosen regardless of AD or metric.`],
      wrong, explanation: `Routing decisions: 1) longest prefix match, 2) lowest AD among equal prefixes, 3) lowest metric. The matching routes are ${sel.map((r) => `${r.net}/${r.p}`).join(", ")}; the longest is /${best.p}.` });
  }
  // AD selection
  const src = [["Directly connected", 0], ["Static route", 1], ["EIGRP (internal)", 90], ["OSPF", 110], ["RIP", 120], ["EIGRP (external)", 170]];
  for (let i = 0; i < 10; i++) {
    const set = shuf(src).slice(0, 4), best = set.slice().sort((a, b) => a[1] - b[1])[0];
    const net = `10.${ri(1, 250)}.${ri(0, 255)}.0/24`;
    add({ type: "single", domain: D, obj: ["11:3.1", "20:3.1"], d: 2, fmt: "scenario", tags: ["routing", "ad"], related: ["n:routing"],
      q: `R1 learns the identical prefix ${net} from several sources: ${set.map((s) => s[0]).join(", ")}. All use default administrative distance. Which source is installed in the routing table?`,
      correct: [best[0], `${best[0]} has the lowest default administrative distance (${best[1]}) among the offered sources.`],
      wrong: set.filter((s) => s !== best).map((s) => [s[0], `Its default AD is ${s[1]}, which is higher than ${best[1]}.`]).concat([["The route with the lowest metric", "Metric is compared only between routes of the same protocol; AD decides between protocols."]]),
      explanation: `For the same prefix and length, the lowest AD wins. Default values: connected 0, static 1, EIGRP 90, OSPF 110, RIP 120, external EIGRP 170.` });
  }
  // Floating static
  for (const [name, ad, opts] of [["OSPF", 110, [1, 5, 90, 130]], ["EIGRP", 90, [1, 5, 80, 120]], ["RIP", 120, [1, 90, 110, 200]], ["OSPF", 110, [2, 10, 100, 150]], ["EIGRP", 90, [1, 10, 70, 150]]]) {
    const good = opts.find((x) => x > ad);
    add({ type: "single", domain: D, obj: ["11:3.3", "20:3.2"], d: 2, fmt: "config", tags: ["routing", "floating"], related: ["n:routing"],
      q: `A static route must act only as a backup when the ${name} route to the same prefix disappears. Which administrative distance should be configured at the end of the 'ip route' command?`,
      correct: [String(good), `${good} is higher than ${name}'s default AD of ${ad}, so the static route stays out of the table until the ${name} route is lost.`],
      wrong: opts.filter((x) => x !== good).map((x) => [String(x), `${x} is lower than ${name}'s AD of ${ad}, so the static route would replace the ${name} route.`]),
      explanation: `A floating static route uses an AD higher than the primary route's AD, for example 'ip route 10.0.0.0 255.0.0.0 192.0.2.1 ${good}'.` });
  }
  // OSPF cost
  for (const [bw, ref] of [[10, 100], [100, 100], [1000, 100], [1000, 1000], [10000, 10000], [10, 1000], [100, 1000], [1.544, 100], [45, 100], [100, 10000], [1000, 10000], [2.048, 100]]) {
    let c = Math.max(1, Math.floor(ref / bw));
    add({ type: "single", domain: D, obj: ["11:3.4", "20:3.3"], d: 2, fmt: "concept", tags: ["ospf"], related: ["n:ospf"],
      q: `An OSPF router uses a reference bandwidth of ${fmt(ref)} Mbps. What is the OSPF cost of an interface with a bandwidth of ${bw} Mbps?`,
      correct: [String(c), `Cost = reference bandwidth / interface bandwidth = ${ref} / ${bw}, truncated, with a minimum of 1 = ${c}.`],
      wrong: [[String(c * 10), "That is ten times too high."], [String(Math.max(1, Math.floor(c / 10)) === c ? c + 1 : Math.max(1, Math.floor(c / 10))), "That is one tenth of the correct value."], [String(c + 1), "OSPF truncates the result; it does not round up."], [String(Math.max(1, Math.floor(ref / bw / 2)) === c ? c * 2 : Math.max(1, Math.floor(ref / bw / 2))), "The division was done incorrectly."], [String(c * 100), "That is far too high."]],
      explanation: `OSPF cost = reference bandwidth (default 100 Mbps) divided by interface bandwidth, minimum 1. With ${ref} Mbps and ${bw} Mbps the cost is ${c}. Change the reference with 'auto-cost reference-bandwidth'.` });
  }
  // OSPF path totals
  for (let i = 0; i < 6; i++) {
    const cs = [1, 10, 15, 20, 64, 100, 5];
    const p1 = [pick(cs), pick(cs)], p2 = [pick(cs)], t1 = p1[0] + p1[1], t2 = p2[0];
    if (t1 === t2) continue;
    add({ type: "single", domain: D, obj: ["11:3.4", "20:3.3"], d: 2, fmt: "scenario", tags: ["ospf"], related: ["n:ospf"],
      q: `R1 can reach 10.9.9.0/24 over Path A (two links with OSPF costs ${p1[0]} and ${p1[1]}) or Path B (one link with cost ${p2[0]}). Which path does OSPF install, and what is the total cost?`,
      correct: t1 < t2 ? [`Path A, cost ${t1}`, "OSPF sums the outgoing interface costs along the path; the lower total wins."] : [`Path B, cost ${t2}`, "OSPF sums the outgoing interface costs along the path; the lower total wins."],
      wrong: t1 < t2 ? [[`Path B, cost ${t2}`, `Path B's total (${t2}) is higher than Path A's (${t1}).`], [`Path A, cost ${t1 + t2}`, "The two paths' costs must not be added together."], [`Path A, cost ${Math.max(p1[0], p1[1])}`, "The costs of all links on the path are added, not just the largest."], [`Both paths, load balanced`, "Equal-cost load balancing needs identical totals."]]
        : [[`Path A, cost ${t1}`, `Path A's total (${t1}) is higher than Path B's (${t2}).`], [`Path B, cost ${t1 + t2}`, "The two paths' costs must not be added together."], [`Path B, cost ${t2 + 1}`, "The total is simply the configured link cost."], [`Both paths, load balanced`, "Equal-cost load balancing needs identical totals."]],
      explanation: `Total OSPF cost is the sum of the outgoing interface costs: Path A = ${p1[0]} + ${p1[1]} = ${t1}; Path B = ${t2}. The lowest cost is installed.` });
  }
  // DR/BDR election
  for (let i = 0; i < 8; i++) {
    const rs = ["R1", "R2", "R3", "R4"].map((n, k) => ({ n, pri: pick([0, 1, 1, 1, 50, 100, 200]), rid: `${ri(1, 9)}.${ri(1, 9)}.${ri(1, 9)}.${ri(1, 9)}` }));
    const rids = new Set(rs.map((r) => r.rid)); if (rids.size < 4) continue;
    const el = rs.filter((r) => r.pri > 0).sort((a, b) => b.pri - a.pri || ip2n(b.rid) - ip2n(a.rid));
    if (el.length < 2) continue;
    const bdr = i % 2 === 1, tgt = bdr ? el[1] : el[0];
    add({ type: "single", domain: D, obj: ["11:3.4", "20:3.3"], d: 3, fmt: "scenario", tags: ["ospf", "dr"], related: ["n:ospf"],
      exhibit: rs.map((r) => `${r.n}: router ID ${r.rid}, OSPF priority ${r.pri}`).join("\n"),
      q: `Four routers boot at the same time on one Ethernet segment with the values above. Which router becomes the ${bdr ? "BDR" : "DR"}?`,
      correct: [tgt.n, `Highest priority wins, ties go to the highest router ID, and priority 0 is not eligible. Order of election: ${el.map((r) => r.n).join(", ")}.`],
      wrong: rs.filter((r) => r.n !== tgt.n).map((r) => [r.n, r.pri === 0 ? "Priority 0 makes it ineligible for DR/BDR." : `It ranks ${el.findIndex((x) => x.n === r.n) + 1} in the election order (priority ${r.pri}, ID ${r.rid}).`]),
      explanation: `Election: highest OSPF priority, then highest router ID; priority 0 never participates. The DR is ${el[0].n} and the BDR is ${el[1].n}.` });
  }
  // Router ID selection
  for (let i = 0; i < 5; i++) {
    const lo = i % 2 === 0 ? `10.255.${ri(0, 9)}.${ri(1, 9)}` : null, manual = i === 4 ? `9.9.9.${ri(1, 9)}` : null;
    const pf = shuf(["192.168", "172.16", "10.0", "10.10", "172.20"]); const g0 = `${pf[0]}.${ri(1, 9)}.1`, g1 = `${pf[1]}.${ri(1, 9)}.1`, g2 = `${pf[2]}.${ri(1, 9)}.1`;
    const act = [g0, g1, g2];
    const rid = manual || lo || act.sort((a, b) => ip2n(b) - ip2n(a))[0];
    const ex = [`interface Loopback0${lo ? `\n ip address ${lo} 255.255.255.255` : "\n (no IP address)"}`, `interface Gi0/0\n ip address ${g0} 255.255.255.0`, `interface Gi0/1\n ip address ${g1} 255.255.255.0`, `interface Gi0/2\n ip address ${g2} 255.255.255.0`, `router ospf 1${manual ? `\n router-id ${manual}` : ""}`].join("\n");
    const distract = [g0, g1, g2, lo].filter((x) => x && x !== rid);
    add({ type: "single", domain: D, obj: ["11:3.4", "20:3.3"], d: 3, fmt: "config", tags: ["ospf", "rid"], related: ["n:ospf"],
      exhibit: ex, q: "All interfaces are up/up when OSPF process 1 starts. Which router ID does the router use?",
      correct: [rid, manual ? "A manually configured router-id always takes precedence." : lo ? "With no manual router ID, the highest loopback IP address is preferred over physical interfaces." : "With no manual ID and no loopback address, the highest IP address among active interfaces is used."],
      wrong: distract.concat(["0.0.0.0"]).map((x) => [x, x === "0.0.0.0" ? "A router ID of 0.0.0.0 is not valid." : "A different address ranks higher in the router ID selection order."]),
      explanation: `Router ID order: 1) 'router-id' command, 2) highest loopback IP, 3) highest IP of an active physical interface. Result: ${rid}.` });
  }
}

/* ---------- Layer 2 ---------- */
function layer2() {
  const D = "11:2";
  // STP root election
  for (let i = 0; i < 8; i++) {
    const pris = [4096, 8192, 16384, 24576, 32768, 32768, 32768, 32768];
    const sw = ["SW1", "SW2", "SW3", "SW4"].map((n) => ({ n, pri: pick(pris), mac: `0c${hex(ri(0, 255), 2)}.${hex(ri(0, 65535))}.${hex(ri(0, 65535))}` }));
    const key = (s) => [s.pri, s.mac]; const sorted = sw.slice().sort((a, b) => a.pri - b.pri || (a.mac < b.mac ? -1 : a.mac > b.mac ? 1 : 0));
    if (sorted[0].pri === sorted[1].pri && sorted[0].mac === sorted[1].mac) continue;
    const root = sorted[0];
    const tie = sorted[1].pri === root.pri;
    add({ type: "single", domain: D, obj: ["11:2.5", "20:2.5"], d: 2, fmt: "scenario", tags: ["stp"], related: ["n:stp"],
      exhibit: sw.map((s) => `${s.n}: bridge priority ${s.pri}, MAC ${s.mac}`).join("\n"),
      q: "All four switches run Rapid PVST+ in the same VLAN and are connected together. Which switch becomes the root bridge?",
      correct: [root.n, tie ? `The lowest priority (${root.pri}) is shared, so the lowest MAC address (${root.mac}) breaks the tie.` : `${root.n} has the lowest bridge priority (${root.pri}).`],
      wrong: sw.filter((s) => s !== root).map((s) => [s.n, s.pri > root.pri ? `Its priority ${s.pri} is higher than ${root.pri}.` : `Same priority, but its MAC ${s.mac} is higher than ${root.mac}.`]),
      explanation: `Bridge ID = priority + MAC. The switch with the lowest bridge ID is root. Compare priority first; if equal, the lowest MAC address wins. Winner: ${root.n}.` });
  }
  // STP root port
  const cost = { 10: 100, 100: 19, 1000: 4, 10000: 2 }, nm = { 10: "10 Mbps", 100: "100 Mbps (Fast Ethernet)", 1000: "1 Gbps", 10000: "10 Gbps" };
  for (let i = 0; i < 8; i++) {
    const sp = () => pick([10, 100, 1000, 10000]);
    const s1 = sp(), s2 = sp(), s3 = sp();
    const A = cost[s1], B = cost[s2] + cost[s3];
    if (A === B) continue;
    const rp = A < B ? "Gi0/1" : "Gi0/2";
    add({ type: "single", domain: D, obj: ["11:2.5", "20:2.5"], d: 3, fmt: "topology", tags: ["stp"], related: ["n:stp"],
      exhibit: `SW1 is the root bridge.\nSW3 Gi0/1 --- ${nm[s1]} --- SW1\nSW3 Gi0/2 --- ${nm[s2]} --- SW2 --- ${nm[s3]} --- SW1\nUse the default (short) STP path costs: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2.`,
      q: "Which port does SW3 elect as its root port?",
      correct: [`${rp}`, `Path via Gi0/1 costs ${A}; path via Gi0/2 costs ${cost[s2]} + ${cost[s3]} = ${B}. ${rp} has the lower total.`],
      wrong: [[rp === "Gi0/1" ? "Gi0/2" : "Gi0/1", "Its cumulative path cost to the root is higher."], ["Both ports become root ports", "A switch has exactly one root port per VLAN."], ["Neither; SW3 becomes the root bridge", "SW1 is the root bridge in this topology."]],
      explanation: `The root port is the port with the lowest cumulative cost to the root. Cost is added for each link the BPDU crosses: Gi0/1 = ${A}, Gi0/2 = ${B}.` });
  }
  // EtherChannel modes
  const mode = { active: "LACP", passive: "LACP", desirable: "PAgP", auto: "PAgP", on: "static" };
  const res = (a, b) => { if (a === "on" || b === "on") return a === b ? "Static EtherChannel forms" : "No EtherChannel forms"; if (mode[a] !== mode[b]) return "No EtherChannel forms"; if (a === "passive" && b === "passive") return "No EtherChannel forms"; if (a === "auto" && b === "auto") return "No EtherChannel forms"; return mode[a] === "LACP" ? "LACP EtherChannel forms" : "PAgP EtherChannel forms"; };
  const reasonOf = { "LACP EtherChannel forms": "At least one side is active, so LACP negotiation starts and succeeds.", "PAgP EtherChannel forms": "At least one side is desirable, so PAgP negotiation starts and succeeds.", "Static EtherChannel forms": "Both sides use 'on' and bundle without negotiating.", "No EtherChannel forms": "The modes are incompatible: both sides are passive/auto, or the protocols differ, or 'on' is paired with a negotiating mode." };
  const pairs = [["active", "active"], ["active", "passive"], ["passive", "passive"], ["desirable", "desirable"], ["desirable", "auto"], ["auto", "auto"], ["on", "on"], ["on", "active"], ["active", "desirable"], ["passive", "desirable"], ["on", "desirable"], ["passive", "active"]];
  for (const [a, b] of pairs) {
    const r = res(a, b);
    const all = ["LACP EtherChannel forms", "PAgP EtherChannel forms", "Static EtherChannel forms", "No EtherChannel forms"];
    add({ type: "single", domain: D, obj: ["11:2.4", "20:2.1"], d: 2, fmt: "scenario", tags: ["etherchannel"], related: ["n:etherchannel"],
      q: `SW1 uses 'channel-group 1 mode ${a}' and SW2 uses 'channel-group 1 mode ${b}' on two matching, correctly cabled interfaces with identical speed, duplex and VLAN settings. What happens?`,
      correct: [r, reasonOf[r]], wrong: all.filter((x) => x !== r).map((x) => [x, x === "No EtherChannel forms" ? "The modes chosen are compatible, so a channel does form." : "That is not the outcome for this combination of modes."]),
      explanation: `LACP modes: active and passive; PAgP modes: desirable and auto; static: on. A channel forms when at least one side initiates (active/desirable) with a compatible protocol, or both use 'on'. Here: ${r}.` });
  }
}
export function run() { ipv6(); routing(); layer2(); }
