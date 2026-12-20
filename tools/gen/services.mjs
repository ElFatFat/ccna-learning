import { rnd, ri, pick, shuf, ip2n, n2ip, mask, netOf, size, fmt, add } from "./lib.mjs";

export function run() {
  /* ---- Syslog ---- */
  const lv = ["emergencies", "alerts", "critical", "errors", "warnings", "notifications", "informational", "debugging"];
  const meaning = ["system unusable", "immediate action needed", "critical condition", "error condition", "warning condition", "normal but significant", "informational", "debugging output"];
  const SO = ["11:4.5", "20:5.6"];
  for (let n = 0; n < 8; n++) {
    const wrong = [n - 1, n + 1, n - 2, n + 2, 7 - n].filter((x) => x >= 0 && x <= 7 && x !== n);
    add({ type: "single", domain: "11:4", obj: SO, d: 1, fmt: "concept", tags: ["syslog"], related: ["n:ops-mgmt"],
      q: `Which numeric syslog severity level corresponds to '${lv[n]}'?`, correct: [String(n), `Level ${n} is ${lv[n]} (${meaning[n]}).`],
      wrong: wrong.map((x) => [String(x), `Level ${x} is ${lv[x]}.`]), explanation: `Syslog severities: 0 emergencies, 1 alerts, 2 critical, 3 errors, 4 warnings, 5 notifications, 6 informational, 7 debugging. Lower numbers are more severe.` });
    add({ type: "single", domain: "11:4", obj: SO, d: 1, fmt: "concept", tags: ["syslog"], related: ["n:ops-mgmt"],
      q: `What is the name of syslog severity level ${n}?`, correct: [lv[n], `Level ${n} = ${lv[n]}.`],
      wrong: shuf(lv.filter((x, i) => i !== n && Math.abs(i - n) <= 3)).concat(lv.filter((x, i) => i !== n)).map((x) => [x, `${x} is level ${lv.indexOf(x)}.`]),
      explanation: `Remember the order 0-7: emergencies, alerts, critical, errors, warnings, notifications, informational, debugging.` });
  }
  for (const n of [2, 3, 4, 5, 6, 1, 7]) {
    const nm = lv[n];
    add({ type: "single", domain: "11:4", obj: SO, d: 2, fmt: "config", tags: ["syslog"], related: ["n:ops-mgmt"],
      q: `A router is configured with 'logging trap ${nm}'. Which messages are sent to the syslog server?`,
      correct: [n === 0 ? "Only level 0" : `Levels 0 through ${n}`, `The configured level and every more severe level (lower number) are sent: 0 to ${n}.`],
      wrong: [[`Levels ${n} through 7`, "Syslog thresholds include the more severe (lower-numbered) messages, not the less severe ones."], [`Only level ${n}`, "The threshold is cumulative, not an exact match."], [`Levels 0 through ${Math.min(7, n + 1)}`, "That includes one level too many."], [`Levels 0 through ${Math.max(0, n - 1)}`, "That excludes the configured level itself."]],
      explanation: `'logging trap ${nm}' (level ${n}) sends messages of severity ${n} and lower numbers (more severe). Use 'logging console', 'logging buffered' or 'logging trap' to set thresholds per destination.` });
  }
  /* ---- Port numbers ---- */
  const ports = [["HTTP", "TCP", 80, "11:4.9"], ["HTTPS", "TCP", 443], ["SSH", "TCP", 22, "11:4.8"], ["Telnet", "TCP", 23], ["FTP control", "TCP", 21, "11:4.9"], ["TFTP", "UDP", 69, "11:4.9"], ["DNS queries", "UDP", 53, "11:4.3"], ["DHCP server", "UDP", 67, "11:4.6"], ["DHCP client", "UDP", 68, "11:4.6"], ["NTP", "UDP", 123, "11:4.2"], ["SNMP agent polling", "UDP", 161, "11:4.4"], ["SNMP traps", "UDP", 162, "11:4.4"], ["Syslog", "UDP", 514, "11:4.5"], ["SMTP", "TCP", 25], ["RADIUS authentication", "UDP", 1812], ["TACACS+", "TCP", 49], ["BGP", "TCP", 179], ["NETCONF over SSH", "TCP", 830], ["POP3", "TCP", 110], ["IMAP", "TCP", 143], ["LDAP", "TCP", 389]];
  const lab = (p) => `${p[1]}/${p[2]}`;
  for (const p of ports) {
    const objs = ["11:1.5", ...(p[3] ? [p[3]] : [])];
    const alt = p[1] === "TCP" ? `UDP/${p[2]}` : `TCP/${p[2]}`;
    const others = shuf(ports.filter((x) => x !== p)).slice(0, 3);
    add({ type: "single", domain: "11:1", obj: objs, d: 1, fmt: "concept", tags: ["ports"], related: ["n:network-components"],
      q: `Which transport protocol and well-known port does ${p[0]} use by default?`, correct: [lab(p), `${p[0]} is registered on ${lab(p)}.`],
      wrong: [[alt, `The port is correct, but ${p[0]} uses ${p[1]}, not ${p[1] === "TCP" ? "UDP" : "TCP"}.`], ...others.map((x) => [lab(x), `${lab(x)} belongs to ${x[0]}.`])],
      explanation: `Well-known ports to memorize: HTTP 80, HTTPS 443, SSH 22, Telnet 23, FTP 21, TFTP UDP 69, DNS 53, DHCP UDP 67/68, NTP UDP 123, SNMP UDP 161/162, syslog UDP 514, TACACS+ TCP 49. ${p[0]} = ${lab(p)}.` });
    const o2 = shuf(ports.filter((x) => lab(x) !== lab(p) && x[0] !== p[0])).slice(0, 3);
    add({ type: "single", domain: "11:1", obj: objs, d: 1, fmt: "concept", tags: ["ports"], related: ["n:network-components"],
      q: `A firewall rule must allow ${lab(p)}. Which service does that port normally carry?`, correct: [p[0], `${lab(p)} is the default for ${p[0]}.`],
      wrong: o2.map((x) => [x[0], `${x[0]} uses ${lab(x)}.`]),
      explanation: `${lab(p)} identifies ${p[0]}. Knowing the common ports helps you write ACLs and read packet captures.` });
  }
  /* ---- DSCP ---- */
  const af = []; for (let c = 1; c <= 4; c++) for (let d = 1; d <= 3; d++) af.push([`AF${c}${d}`, 8 * c + 2 * d]);
  const dscp = [...af, ["EF", 46], ["CS1", 8], ["CS2", 16], ["CS3", 24], ["CS4", 32], ["CS5", 40], ["CS6", 48], ["CS7", 56], ["Default (BE)", 0]];
  for (const [nm, v] of shuf(dscp).slice(0, 14)) {
    const near = shuf(dscp.filter((x) => x[1] !== v)).slice(0, 4);
    add({ type: "fill", domain: "11:4", obj: ["11:4.7"], d: 2, fmt: "concept", prompt: "Decimal DSCP:", tags: ["qos"], related: ["n:qos"],
      q: `Enter the decimal DSCP value for ${nm}.`, answer: [String(v)],
      explanation: `${nm} = ${v}. AFxy = 8x + 2y (x = class, y = drop precedence); EF = 46; CSx = 8x; default = 0.` });
    add({ type: "single", domain: "11:4", obj: ["11:4.7"], d: 2, fmt: "concept", tags: ["qos"], related: ["n:qos"],
      q: `A packet is marked with DSCP ${v}. Which per-hop behavior does it request?`, correct: [nm, `DSCP ${v} maps to ${nm}.`],
      wrong: near.slice(0, 4).map((x) => [x[0], `${x[0]} is DSCP ${x[1]}.`]),
      explanation: `DSCP is the upper 6 bits of the IP ToS byte. Values to know: EF 46 (voice), AF41 34 (video), AF31 26, CS3 24 (signaling), default 0. DSCP ${v} = ${nm}.` });
  }
  /* ---- DHCP pool size ---- */
  for (const [pre, p, ex] of [["192.168.10", 24, [[1, 20]]], ["192.168.20", 24, [[1, 10], [250, 254]]], ["10.1.1", 25, [[1, 5]]], ["172.16.4", 24, [[1, 30], [240, 254]]], ["192.168.30", 26, [[1, 3]]], ["10.0.0", 23, [[1, 50]]]]) {
    const total = 2 ** (32 - p) - 2, excl = ex.reduce((a, [x, y]) => a + (y - x + 1), 0), ans = total - excl;
    const lines = ex.map(([x, y]) => `ip dhcp excluded-address ${pre}.${x} ${pre}.${y}`).join("\n");
    add({ type: "fill", domain: "11:4", obj: ["11:4.6", "20:1.7"], d: 3, fmt: "config", prompt: "Addresses:", tags: ["dhcp"], related: ["n:dhcp-dns"],
      exhibit: `${lines}\nip dhcp pool LAN\n network ${pre}.0 ${n2ip(mask(p))}`,
      q: "How many addresses can the router lease to clients from this pool?", answer: [String(ans)],
      explanation: `A /${p} has ${fmt(total)} usable addresses. The excluded ranges remove ${excl}, so ${fmt(total)} - ${excl} = ${fmt(ans)} can be leased.` });
  }
  /* ---- NTP stratum ---- */
  for (const [k, hops] of [[1, 1], [2, 1], [3, 2], [1, 3], [4, 1], [5, 2], [2, 3], [10, 2]]) {
    const ans = k + hops;
    add({ type: "fill", domain: "11:4", obj: ["11:4.2"], d: 2, fmt: "concept", prompt: "Stratum:", tags: ["ntp"], related: ["n:ops-mgmt"],
      q: hops === 1 ? `An NTP client synchronizes directly to a server at stratum ${k}. At what stratum does the client operate after synchronizing?` : `R1 synchronizes to a stratum ${k} server, and ${hops === 2 ? "R2 synchronizes to R1" : "R2 synchronizes to R1 and R3 synchronizes to R2"}. What stratum is ${hops === 2 ? "R2" : "R3"}?`,
      answer: [String(ans)], explanation: `Each NTP hop adds one to the stratum: server ${k}, so the client ${hops > 1 ? `${hops} hops later` : ""} is ${ans}. Stratum 16 means unsynchronized.` });
  }
  /* ---- Port-security violation modes ---- */
  const outs = { shutdown: "The port is placed in the err-disabled state and a log message is generated", protect: "Violating frames are dropped silently; the port stays up and no message or counter is produced", restrict: "Violating frames are dropped, a log message is generated and the violation counter increments; the port stays up" };
  const bad = ["Violating frames are forwarded normally and a warning is only logged", "The port is switched to a different VLAN until the MAC ages out", "The switch learns the new MAC address and removes the oldest one"];
  const ctx = ["A user plugs a second laptop through a hub into a port limited to one MAC address.", "An unauthorized device connects to a port that already learned its maximum number of secure MAC addresses.", "A technician connects an unknown PC to a secured access port."];
  for (const m of ["shutdown", "protect", "restrict"]) for (const c of ctx) {
    add({ type: "single", domain: "11:5", obj: ["11:5.7", "20:4.7"], d: 2, fmt: "scenario", tags: ["port-security"], related: ["n:l2-security"],
      q: `${c} The port is configured with 'switchport port-security violation ${m}'. What happens?`,
      correct: [outs[m], m === "shutdown" ? "Shutdown is the default violation mode and err-disables the port." : m === "protect" ? "Protect drops without logging or counting." : "Restrict drops, logs and counts but keeps the port up."],
      wrong: [...Object.entries(outs).filter(([k]) => k !== m).map(([k, t]) => [t, `That is the behavior of the '${k}' mode.`]), [bad[ri(0, 2)], "Port security has no such behavior."]],
      explanation: `Violation modes: shutdown (default) err-disables the port; restrict drops and logs while counting violations; protect only drops. Use 'show port-security interface' to see the mode and violation count.` });
  }
  /* ---- NAT translation tables ---- */
  for (let i = 0; i < 10; i++) {
    const pat = i % 2 === 0;
    const il = [`192.168.${ri(1, 9)}.${ri(10, 60)}`, `192.168.${ri(1, 9)}.${ri(61, 120)}`], ig = pat ? [`203.0.113.${ri(2, 9)}`] : [`203.0.113.${ri(2, 9)}`, `203.0.113.${ri(10, 19)}`], out = `198.51.100.${ri(10, 90)}`;
    const rows = pat ? il.map((x, k) => `tcp  ${ig[0]}:${1024 + k * 7}   ${x}:${50000 + k * 11}   ${out}:80   ${out}:80`) : il.map((x, k) => `---  ${ig[k]}   ${x}   ---   ---`);
    const ex = `Router# show ip nat translations\nPro  Inside global${pat ? "      " : "   "}Inside local${pat ? "        " : "    "}Outside local${pat ? "     " : "  "}Outside global\n${rows.join("\n")}`;
    const kind = i % 3, hostIdx = i % 2;
    const q = kind === 0 ? `What address will the remote server see as the source of traffic from ${il[hostIdx]}?` : kind === 1 ? `Which term describes ${il[hostIdx]} in this translation table?` : `Which address is the inside global address used by the host ${il[hostIdx]}?`;
    if (kind === 1) {
      add({ type: "single", domain: "11:4", obj: ["11:4.1", "20:4.3"], d: 2, fmt: "output", tags: ["nat"], related: ["n:nat"], exhibit: ex, q,
        correct: ["Inside local", "It is the private address configured on the inside host."], wrong: [["Inside global", "The inside global address is the public address that represents the inside host."], ["Outside local", "That describes how an outside host appears on the inside network."], ["Outside global", "That is the real address of an outside host."]],
        explanation: "NAT terms: inside local (private address of the inside host), inside global (public address representing it), outside global (real outside host address), outside local (how the outside host appears inside)." });
    } else {
      const g = pat ? ig[0] : ig[hostIdx], cor = pat && kind === 0 ? g : g;
      add({ type: "single", domain: "11:4", obj: ["11:4.1", "20:4.3"], d: 2, fmt: "output", tags: ["nat"], related: ["n:nat"], exhibit: ex, q,
        correct: [cor, `The inside global column shows ${cor} for ${il[hostIdx]}.`],
        wrong: [[il[hostIdx], "That is the inside local address."], [out, "That is the outside (Internet) server address."], [il[1 - hostIdx], "That is another inside host's private address."], [`203.0.113.${ri(100, 120)}`, "That address does not appear in the translation table."]],
        explanation: `Read the table by columns: inside global is the translated (public) address; inside local the private one. For ${il[hostIdx]} the inside global is ${cor}.` });
    }
  }
  /* ---- ACL evaluation ---- */
  const A = `192.168.${ri(1, 20)}.0`, B = `192.168.${ri(21, 40)}.0`, S1 = `10.1.1.${ri(10, 40)}`, S2 = `10.1.2.${ri(10, 40)}`;
  const srcs = [[A, "0.0.0.127"], [A, "0.0.0.255"], [B, "0.0.0.255"], null], dsts = [S1, S2, null];
  const pk = []; for (const s of [A.replace(/0$/, "5"), A.replace(/0$/, "200"), B.replace(/0$/, "7"), "172.16.0.9"]) for (const d of [S1, S2, "10.9.9.9"]) for (const [pr, po] of [["tcp", 80], ["tcp", 443], ["tcp", 22], ["tcp", 23], ["udp", 53]]) pk.push({ s, d, pr, po });
  const inw = (ip, base, wc) => ((ip2n(ip) ^ ip2n(base)) & (~ip2n(wc) >>> 0)) === 0;
  let made = 0, tries = 0;
  while (made < 18 && tries++ < 400) {
    const ls = Array.from({ length: 3 }, () => ({ act: pick(["permit", "deny"]), pr: pick(["tcp", "tcp", "udp", "ip"]), src: pick(srcs), dst: pick(dsts), po: pick([80, 443, 22, 23, 53]) }));
    ls.forEach((l) => { if (l.pr === "udp") l.po = 53; if (l.pr === "tcp" && l.po === 53) l.po = 80; });
    const why = (l, p) => (l.pr !== "ip" && l.pr !== p.pr ? "protocol differs" : l.src && !inw(p.s, l.src[0], l.src[1]) ? "source address is outside the entry" : l.dst && p.d !== l.dst ? "destination does not match" : l.pr !== "ip" && l.po !== p.po ? "port differs" : null);
    const target = made % 4, cands = shuf(pk).filter((p) => { const k = ls.findIndex((l) => !why(l, p)); return (k < 0 ? 3 : k) === target; });
    if (!cands.length) continue;
    const p = cands[0], k = ls.findIndex((l) => !why(l, p)), mi = k < 0 ? 3 : k;
    const text = (l, i) => `${(i + 1) * 10} ${l.act} ${l.pr} ${l.src ? `${l.src[0]} ${l.src[1]}` : "any"} ${l.dst ? `host ${l.dst}` : "any"}${l.pr === "ip" ? "" : ` eq ${l.po}`}`;
    const label = (i) => (i === 3 ? "Dropped by the implicit deny" : `${ls[i].act === "permit" ? "Permitted" : "Denied"} by line ${(i + 1) * 10}`);
    const reason = (i) => (i === 3 ? "Some line matched earlier, so the implicit deny is never reached." : i < mi ? `Line ${(i + 1) * 10} does not match: ${why(ls[i], p)}.` : `Line ${(i + 1) * 10} is never reached because processing stopped at an earlier match.`);
    add({ type: "single", domain: "11:5", obj: ["11:5.6", "20:4.6"], d: 3, fmt: "output", tags: ["acl"], related: ["n:acl"],
      exhibit: `ip access-list extended EDGE\n${ls.map(text).map((x) => " " + x).join("\n")}\n\nA ${p.pr.toUpperCase()} packet arrives inbound: source ${p.s}, destination ${p.d}, destination port ${p.po}.`,
      q: "How does the router process this packet?",
      correct: [label(mi), mi === 3 ? "No line matches, so the implicit 'deny any' drops it." : `Line ${(mi + 1) * 10} is the first match${ls[mi].act === "permit" ? ", and it permits" : ", and it denies"} the packet.`],
      wrong: [0, 1, 2, 3].filter((x) => x !== mi).map((x) => [label(x), reason(x)]),
      explanation: `ACLs are processed top-down and stop at the first match. Check each line's protocol, source, destination and port. If nothing matches, the implicit deny drops the packet. Result: ${label(mi).toLowerCase()}.` });
    made++;
  }
}
