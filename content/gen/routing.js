/* Live families: routing table logic, static routes, OSPF, FHRP. Answers are simulated, not looked up. */
(function () {
  const G = window.CCNA.gen, { ip2n, n2ip, m, wc, net, mask, size, hex, pad } = G.h;
  const base = { group: "Routing", domain: "11:3", related: ["n:routing"], tags: ["routing"], d: 2 };
  const def = (o) => G.def({ ...base, ...o });
  const OSPF = { obj: ["11:3.4", "20:3.3"], related: ["n:ospf"], tags: ["ospf"] };
  const AD = [["Directly connected", 0], ["Static", 1], ["External BGP", 20], ["Internal EIGRP", 90], ["OSPF", 110], ["RIP", 120], ["External EIGRP", 170], ["Internal BGP", 200]];
  const has = (rt, d) => net(d, rt.p) === ip2n(rt.net);

  def({ id: "lpm", name: "Longest prefix match", d: 3, fmt: "output", obj: ["11:3.2", "11:3.1", "20:3.1"], make(r) {
    const a = r.ri(1, 250), b = r.ri(0, 254), D = `10.${a}.${b}.${r.ri(1, 254)}`, dn = ip2n(D);
    const nh = r.some(Array.from({ length: 9 }, (_, i) => `172.16.${i + 1}.2`), 6), code = () => r.pick([["O", 110], ["D", 90], ["S", 1], ["B", 20]]);
    const near = r.some([25, 26, 27, 28], 2).sort(), cands = [[16, net(D, 16)], [r.pick([20, 22, 23]), null], [24, net(D, 24)], [near[0], null], [near[1], null]];
    const routes = cands.map(([p, n], i) => { const c = code(), hit = n !== null || r.chance(0.5), nn = n === null ? (hit ? net(D, p) : (net(D, p) ^ size(p)) >>> 0) : n; return { net: n2ip(nn), p, c: c[0], ad: c[1], met: { S: 0, O: r.ri(2, 300), D: r.pick([3072, 3328, 28416, 130816, 156160]), B: 0 }[c[0]], nh: nh[i] }; });
    if (r.chance(0.35)) routes[2].net = n2ip((net(D, 24) ^ 256) >>> 0);
    const list = r.some(routes, 4); list.push({ net: "0.0.0.0", p: 0, c: "S*", ad: 1, met: 0, nh: nh[5] });
    const ok = list.filter((x) => has(x, D)).sort((x, y) => y.p - x.p), best = ok[0], low = ok.slice().sort((x, y) => x.ad - y.ad)[0];
    return { exhibit: `R1# show ip route | begin Gateway\nGateway of last resort is ${nh[5]} to network 0.0.0.0\n\n${list.sort((x, y) => ip2n(x.net) - ip2n(y.net) || x.p - y.p).map((x) => `${pad(x.c, 6)}${x.net}/${x.p} [${x.ad}/${x.met}] via ${x.nh}`).join("\n")}`,
      q: `R1 receives a packet for ${D}. To which next hop is it forwarded?`, correct: [best.nh, `${best.p ? `${best.net}/${best.p}` : "The default route"} is the most specific route that contains ${D}.`],
      wrong: list.filter((x) => x !== best).map((x) => [x.nh, has(x, D) ? (x === low && x.ad < best.ad ? `${x.net}/${x.p} matches and has a low administrative distance, but AD is never compared between different prefix lengths.` : `${x.net}/${x.p} matches, but /${best.p} is longer.`) : `${x.net}/${x.p} ends at ${n2ip(ip2n(x.net) + size(x.p) - 1)} and does not contain ${D}.`]),
      explanation: `Forwarding uses the longest matching prefix. Routes containing ${D}: ${ok.map((x) => `${x.net}/${x.p}`).join(", ")}. The longest is /${best.p}. AD and metric only decide which route for one identical prefix enters the table.` };
  } });
  def({ id: "adpick", name: "Which source wins?", fmt: "scenario", obj: ["11:3.1", "20:3.1"], make(r) {
    const s = r.some(AD, 4), b = s.slice().sort((x, y) => x[1] - y[1])[0], pre = `${r.lan()}.0/24`;
    return { q: `R1 learns ${pre} from four sources: ${s.map((x) => x[0]).join(", ")}. With default administrative distances, which one is installed in the routing table?`,
      correct: [b[0], `Lowest administrative distance (${b[1]}).`], wrong: s.filter((x) => x !== b).map((x) => [x[0], `Default AD ${x[1]}, higher than ${b[1]}.`]),
      explanation: `For one identical prefix the lowest AD wins: ${s.slice().sort((x, y) => x[1] - y[1]).map((x) => `${x[0]} ${x[1]}`).join(", ")}. Metrics are compared only between routes from the same protocol.` };
  } });
  def({ id: "advalue", name: "Administrative distance values", d: 1, fmt: "concept", obj: ["11:3.1", "20:3.1"], make(r) {
    const x = r.pick(AD), rev = x[1] > 0 && r.chance(0.5);
    return { q: rev ? `A routing table entry for ${r.lan()}.0/24 shows [${x[1]}/${{ 0: 0, 1: 0, 20: 0, 90: 130816, 110: r.ri(2, 300), 120: r.ri(1, 15), 170: 2560512, 200: 0 }[x[1]]}] with default settings. What kind of route is it?` : `What is the default administrative distance of ${x[0] === "Directly connected" ? "a directly connected" : "an " + x[0].replace("Internal", "internal").replace("External", "external")} route?`.replace("an Static", "a static").replace("an RIP", "a RIP"),
      correct: [String(x[rev ? 0 : 1]), `${x[0]}: ${x[1]}.`], wrong: AD.filter((y) => y !== x && !(rev && y[1] === 0)).map((y) => [String(y[rev ? 0 : 1]), `${y[0]}: ${y[1]}.`]),
      explanation: "Default AD: connected 0, static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120, external EIGRP 170, iBGP 200. In [AD/metric], the first number is the AD; lower is more trusted." };
  } });
  def({ id: "floating", name: "Floating static routes", fmt: "scenario", obj: ["11:3.3", "20:3.2"], make(r) {
    const [nm, ad] = r.pick([["OSPF", 110], ["internal EIGRP", 90], ["RIP", 120], ["external BGP", 20]]), dst = `${r.lan()}.0`, A = `10.255.${r.ri(0, 9)}.2`, good = r.ri(ad + 1, 254), low = r.pick([1, 5, Math.max(2, ad - 15)]);
    if (r.chance(0.5)) {
      const sad = r.chance(0.5) ? good : low, up = r.chance(0.6), stat = !up || sad < ad;
      return { d: 3, exhibit: `R1 learns ${dst}/24 through ${nm} (default AD).\nR1(config)# ip route ${dst} 255.255.255.0 ${A} ${sad}\n\n${up ? `The ${nm} route is currently available.` : `The ${nm} neighbor has just failed.`}\nThe next hop ${A} is reachable.`, q: `Which route to ${dst}/24 is in the routing table?`,
        correct: stat ? [`The static route, AD ${sad}`, up ? `${sad} is lower than ${ad}, so the static route is preferred.` : sad < ad ? `Its AD ${sad} is lower than ${ad}, so it was already installed before the failure and simply stays.` : "The dynamic route is gone, so the floating static route is installed."] : [`The ${nm} route, AD ${ad}`, `${ad} is lower than ${sad}, so the static route floats in reserve.`],
        wrong: [stat ? [`The ${nm} route, AD ${ad}`, up ? `${ad} is higher than ${sad}.` : sad < ad ? `It was never in the table, because ${ad} is higher than ${sad}.` : "That route was withdrawn when the neighbor failed."] : [`The static route, AD ${sad}`, `${sad} is higher than ${ad}, so it stays out of the table for now.`], ["Both routes, load balanced", "Routes from different sources with different AD are never installed together."], ["Neither route until the configuration is reloaded", "The table is recalculated immediately; no reload is needed."]],
        explanation: `Lowest AD wins while both exist: static ${sad}, ${nm} ${ad}. A static route is a floating backup only if its AD is higher than that of the primary route.` };
    }
    const w = [...new Set([1, Math.max(2, ad - 15), ad - 1, 10])].filter((x) => x < ad);
    return { fmt: "config", q: `A static route to ${dst}/24 must be used only when the ${nm} route to the same prefix is lost. Which command does this?`, correct: [`ip route ${dst} 255.255.255.0 ${A} ${good}`, `AD ${good} is higher than ${ad}.`],
      wrong: [...w.map((x) => [`ip route ${dst} 255.255.255.0 ${A} ${x}`, `AD ${x} is lower than ${ad}, so the static route would replace the ${nm} route.`]), [`ip route ${dst} 255.255.255.0 ${A}`, "The default AD of 1 beats every dynamic protocol."]],
      explanation: `The number after the next hop is the administrative distance. It must be higher than the primary source's AD (${nm}: ${ad}).` };
  } });
  def({ id: "staticcmd", name: "Type a static route", fmt: "config", obj: ["11:3.3", "20:3.2"], make(r) {
    const k = r.pick(["net", "default", "host"]), nh = `192.0.2.${r.ri(1, 14)}`, p = r.pick([24, 24, 23, 22, 26, 27, 28]), n = n2ip(net(r.ip(), p)), h = r.ip();
    const [what, dst, mk] = k === "net" ? [`the network ${n}/${p}`, n, m(p)] : k === "default" ? ["all destinations without a more specific route (a default route)", "0.0.0.0", "0.0.0.0"] : [`the single host ${h}`, h, "255.255.255.255"];
    return { q: `Enter the command that creates a static route to ${what} through next hop ${nh}.`, prompt: "R1(config)#", answer: [`ip route ${dst} ${mk} ${nh}`],
      explanation: `Syntax: ip route <destination> <subnet mask> <next hop>. Static routes use a subnet mask, not a wildcard mask. ${k === "default" ? "0.0.0.0 0.0.0.0 matches everything with the shortest possible prefix." : k === "host" ? "A host route has the mask 255.255.255.255 (/32)." : `/${p} is ${m(p)}.`}` };
  } });
  def({ id: "v6static", name: "IPv6 static routes", d: 3, fmt: "config", obj: ["11:3.3", "20:3.2"], related: ["n:routing", "n:ipv6"], make(r) {
    const s = hex(r.ri(1, 0xffff)), i = `GigabitEthernet0/${r.ri(0, 2)}`, ll = `fe80::${r.ri(1, 9)}`, gl = `2001:db8:ff::${r.ri(1, 9)}`, D = `2001:db8:${s}::/48`;
    return { q: `R1 must reach ${D} through a neighbor on ${i}. The neighbor's addresses are ${gl} and ${ll}. Which command installs a working route?`,
      correct: r.chance(0.5) ? [`ipv6 route ${D} ${i} ${ll}`, "A link-local next hop is valid when the exit interface is given."] : [`ipv6 route ${D} ${gl}`, "A global next hop can be resolved without naming the interface."],
      wrong: [[`ipv6 route ${D} ${ll}`, "A link-local next hop exists on every link, so the exit interface is mandatory."], [`ip route ${D} ${gl}`, "'ip route' is the IPv4 command."], [`ipv6 route 2001:db8:${s}:: ffff:ffff:ffff:: ${gl}`, "IPv6 routes use prefix-length notation, never a mask."], [`ipv6 route ${D} ${i} 2001:db8:ff::${r.ri(10, 99)}`, "This next hop is not one of the neighbor's addresses."]],
      explanation: "Syntax: ipv6 route <prefix/length> [exit interface] <next hop>. With a link-local next hop the interface is required because fe80:: addresses are only unique per link." };
  } });
  def({ id: "ospfcost", name: "OSPF interface cost", ...OSPF, fmt: "concept", make(r) {
    const bw = r.pick([10, 100, 1000, 10000]), ref = r.pick([100, 100, 1000, 10000, 100000]), c = Math.max(1, Math.floor(ref / bw)), nm = bw >= 1000 ? `${bw / 1000} Gbps` : `${bw} Mbps`, clamp = ref < bw;
    const w = [[String(c * 10), "Ten times too high."], ...(c >= 10 ? [[String(c / 10), "Ten times too low."]] : []), ...(clamp ? [["0", "The cost can never be lower than 1."], [String(bw / ref), "The division is inverted; cost is reference divided by interface bandwidth."]] : [["0", "The minimum OSPF cost is 1."]]), [String(ref === 100 ? c * 100 : Math.max(1, Math.floor(100 / bw))), ref === 100 ? "A hundred times too high." : "This uses the default reference bandwidth of 100 Mbps, but it was changed."]];
    return { q: `${ref === 100 ? "OSPF uses its default reference bandwidth." : `The router is configured with 'auto-cost reference-bandwidth ${ref}'.`} What is the cost of a ${nm} interface?`, correct: [String(c), `${ref} / ${bw}${clamp ? " is below 1, and the minimum cost is 1" : ` = ${c}`}.`], wrong: w, pad: [[String(c * 2), "Twice the correct value."], [String(c + 1), "One too many."]],
      explanation: `Cost = reference bandwidth / interface bandwidth, both in Mbps, minimum 1. Default reference: 100 Mbps, so every link of 100 Mbps or faster costs 1 until you raise it (identically on all routers).` };
  } });
  def({ id: "ospfpath", name: "OSPF best path", ...OSPF, d: 3, fmt: "topology", make(r) {
    const c = () => r.pick([1, 4, 5, 10, 15, 20, 30, 64, 100]), A = [c(), c()], B = [c(), c()], L = c(), a = A[0] + A[1] + L, b = B[0] + B[1] + L; if (a === b) return null;
    const w = a < b ? "R2" : "R3", t = Math.min(a, b), o = w === "R2" ? "R3" : "R2";
    return { exhibit: `R1 --cost ${A[0]}-- R2 --cost ${A[1]}-- R4 --cost ${L}-- 10.4.4.0/24\nR1 --cost ${B[0]}-- R3 --cost ${B[1]}-- R4\n\nEach value is the cost of the outgoing interface in the direction of 10.4.4.0/24.`, q: "Which OSPF route to 10.4.4.0/24 does R1 install?", correct: [`Through ${w}, cost ${t}`, `The three outgoing costs add up to ${t}; the other path costs ${Math.max(a, b)}.`],
      wrong: [[`Through ${o}, cost ${Math.max(a, b)}`, "This total is higher."], [`Through ${w}, cost ${t - L}`, "The cost of R4's interface on the destination network was forgotten."], ["Through both R2 and R3, load balanced", "Load balancing needs equal total costs."]],
      explanation: `OSPF adds the cost of every outgoing interface up to and including the destination network. Through R2: ${A[0]} + ${A[1]} + ${L} = ${a}. Through R3: ${B[0]} + ${B[1]} + ${L} = ${b}.` };
  } });
  const rid = (r) => `${r.ri(1, 220)}.${r.ri(0, 9)}.${r.ri(0, 9)}.${r.ri(1, 9)}`;
  def({ id: "ospfdr", name: "DR and BDR election", ...OSPF, d: 3, fmt: "scenario", make(r) {
    const rs = ["R1", "R2", "R3", "R4"].map((n) => ({ n, p: r.pick([0, 1, 1, 1, 50, 100, 200]), id: rid(r) })); if (new Set(rs.map((x) => x.id)).size < 4) return null;
    const el = rs.filter((x) => x.p).sort((a, b) => b.p - a.p || ip2n(b.id) - ip2n(a.id)); if (el.length < 2) return null;
    const table = rs.map((x) => `${x.n}   priority ${pad(x.p, 5)}router ID ${x.id}`).join("\n"), late = r.chance(0.35), beat = (x, w) => (x.p < w.p ? `Its priority ${x.p} is lower than ${w.n}'s ${w.p}.` : `Same priority as ${w.n}, but the lower router ID ${x.id}.`);
    if (late) {
      const np = r.pick([200, 255]);
      return { exhibit: `${table}\n\nAll four routers started together and the election is complete.`, q: `R5 (priority ${np}, router ID 240.1.1.1) is now connected to the segment. Which router is the DR?`, correct: [el[0].n, "The existing DR keeps its role; OSPF does not preempt."],
        wrong: [["R5", "A higher priority does not take the role from a working DR."], [el[1].n, "This is the BDR; it takes over only if the DR fails."], ...rs.filter((x) => x !== el[0] && x !== el[1]).map((x) => [x.n, x.p ? `It is neither DR nor BDR: ${beat(x, el[1])}` : "Priority 0 is never elected."])],
        explanation: `The original election chose ${el[0].n} as DR and ${el[1].n} as BDR. The election is not preemptive: R5 becomes DROTHER until a role becomes vacant.` };
    }
    const bdr = r.chance(0.5), t = el[bdr ? 1 : 0];
    return { exhibit: table, q: `The four routers start at the same time on one Ethernet segment. Which one becomes ${bdr ? "BDR" : "DR"}?`, correct: [t.n, `Election order: ${el.map((x) => x.n).join(", ")}.`],
      wrong: rs.filter((x) => x !== t).map((x) => [x.n, !x.p ? "Priority 0 is never elected." : el.indexOf(x) < el.indexOf(t) ? "This router becomes the DR, not the BDR." : beat(x, t)]),
      explanation: `Highest priority first, then highest router ID; priority 0 is excluded. DR: ${el[0].n}, BDR: ${el[1].n}.` };
  } });
  def({ id: "ospfrid", name: "OSPF router ID", ...OSPF, d: 3, fmt: "config", make(r) {
    const man = r.chance(0.3), lo = r.chance(0.6), down = r.chance(0.5), P = (a) => `${a}.${r.ri(0, 99)}.${r.ri(0, 99)}.${r.ri(1, 99)}`;
    const L = [P(r.ri(1, 9)), P(r.ri(1, 9))], [g0, g1] = r.shuf([P(10), P(172)]), g2 = P(192), M = `${r.ri(1, 9)}.${r.ri(1, 9)}.${r.ri(1, 9)}.${r.ri(1, 9)}`; if (new Set([...L, M]).size < 3) return null;
    const hi = (a) => a.slice().sort((x, y) => ip2n(y) - ip2n(x))[0], phys = down ? [g0, g1] : [g0, g1, g2], ans = man ? M : lo ? hi(L) : hi(phys);
    const ex = [...(lo ? [`Loopback0            ${pad(L[0], 16)} up   up`, `Loopback1            ${pad(L[1], 16)} up   up`] : []), `GigabitEthernet0/0   ${pad(g0, 16)} up   up`, `GigabitEthernet0/1   ${pad(g1, 16)} up   up`, `GigabitEthernet0/2   ${pad(g2, 16)} ${down ? "administratively down   down" : "up   up"}`].join("\n") + `\n\nrouter ospf 1${man ? `\n router-id ${M}` : ""}\n network 0.0.0.0 255.255.255.255 area 0`;
    return { exhibit: ex, q: "The OSPF process starts with the interfaces in this state. Which router ID does it use?", correct: [ans, man ? "The router-id command always wins." : lo ? "Highest loopback address, because no router-id is configured." : "Highest address on an interface that is up, because there is no router-id and no loopback."],
      wrong: [...(lo ? L : []), g0, g1, g2].filter((x) => x !== ans).map((x) => [x, x === g2 && down ? "That interface is down, so its address is not considered." : man ? "Interface addresses are ignored when router-id is configured." : lo && !L.includes(x) ? "Loopbacks are preferred over physical interfaces, whatever the value." : "Another address in the same category is higher."]), pad: [["0.0.0.0", "This is not a usable router ID."], ["255.255.255.255", "This is not a usable router ID; it comes from the network statement."]],
      explanation: "Order: 1) router-id command, 2) highest IPv4 address on a loopback that is up, 3) highest IPv4 address on another interface that is up. The choice is made when the process starts and stays until it is restarted." };
  } });
  def({ id: "ospfadj", name: "Why is OSPF not FULL?", ...OSPF, d: 3, fmt: "troubleshooting", make(r) {
    const f = r.pick(["hello", "area", "mask", "mtu", "passive", "prio"]), n = `10.${r.ri(0, 250)}.${r.ri(0, 250)}`, x = { ip: `${n}.1`, p: 24, area: 0, h: 10, d: 40, mtu: 1500, pr: 1, pid: r.ri(1, 9), pas: 0 }, y = { ...x, ip: `${n}.2`, pid: r.ri(10, 99) }, bad = r.pick([x, y]);
    if (f === "hello") { bad.h = r.pick([5, 15, 30]); bad.d = bad.h * 4; } if (f === "area") bad.area = r.ri(1, 9); if (f === "mask") bad.p = r.pick([25, 26, 23]); if (f === "mtu") bad.mtu = r.pick([1400, 1476, 9000]); if (f === "passive") bad.pas = 1; if (f === "prio") x.pr = y.pr = 0;
    const st = { mtu: "EXSTART/EXCHANGE", prio: "2WAY/DROTHER" }[f];
    const T = { hello: ["Hello and dead timers do not match", "Set the same timers on both interfaces."], area: ["The interfaces are in different areas", "The area ID in the hello must match."], mask: ["The subnet masks do not match", "On a broadcast network the mask in the hello must match."], mtu: ["The interface MTU values do not match", "Neighbors stall while exchanging database descriptions."], passive: ["One of the interfaces is passive", "A passive interface sends no hellos."], prio: ["Both routers have OSPF priority 0", "With no DR, the two routers stay in 2-WAY."] };
    const show = (nm, o) => `${nm}# show ip ospf interface GigabitEthernet0/0\n  Internet Address ${o.ip}/${o.p}, Area ${o.area}\n  Process ID ${o.pid}, Network Type BROADCAST, Priority ${o.pr}\n  Timer intervals: Hello ${o.h}, Dead ${o.d}${o.pas ? "\n  No Hellos (Passive interface)" : ""}\n${nm}# show ip interface GigabitEthernet0/0 | include MTU\n  MTU is ${o.mtu} bytes`;
    return { exhibit: `${show("R1", x)}\n\n${show("R2", y)}\n\nNeighbor state on R1: ${st || "(neighbor not listed)"}\n(output condensed)`, q: "R1 and R2 are directly connected, but the adjacency does not reach FULL. What is the cause?", correct: [T[f][0], T[f][1]],
      wrong: [["The OSPF process IDs are different", "The process ID is local to each router and does not need to match."], ...Object.keys(T).filter((k) => k !== f).map((k) => [T[k][0], { hello: "Hello and dead timers are identical on both sides.", area: "Both interfaces are in the same area.", mask: "Both interfaces use the same prefix length.", mtu: "Both interfaces have the same MTU.", passive: "Neither interface is shown as passive.", prio: "At least one priority is not 0." }[k]])],
      explanation: `${T[f][0]}. Must match: area, hello/dead timers, subnet mask (broadcast), authentication and MTU; router IDs must be unique. Neighbor missing points to hello parameters or a passive interface; stuck in EXSTART/EXCHANGE points to MTU. Process IDs may differ.` };
  } });
  def({ id: "ospfnetwork", name: "OSPF network statement", ...OSPF, fmt: "config", make(r) {
    const p = r.pick([24, 25, 26, 27, 28, 30, 22, 23]), n = net(r.ip(), p), N = n2ip(n), i = r.host(n, p), L = (a, w, ar = 0) => `network ${a} ${w} area ${ar}`;
    return { q: `R1's interface GigabitEthernet0/1 is ${i}/${p}. Which command enables OSPF area 0 on it?`, correct: r.chance(0.4) ? [L(i, "0.0.0.0"), "The 0.0.0.0 wildcard matches exactly this interface address."] : [L(N, wc(p)), `The range ${N}-${n2ip(n + size(p) - 1)} contains ${i}.`],
      wrong: [[L(n2ip(n + size(p)), wc(p)), "This range is the next subnet and does not contain the interface address."], [L(N, wc(p), 1), "The interface would be placed in area 1."], [`network ${N} area 0`, "The wildcard mask is mandatory in OSPFv2."], [L(n2ip(n - size(p)), wc(p)), "This range is the previous subnet and does not contain the interface address."]],
      explanation: `The statement selects interfaces by address: an interface joins the area when its address matches the network and wildcard pair. ${wc(p)} is the wildcard for /${p}.` };
  } });
  def({ id: "hsrp", name: "HSRP active router", d: 3, fmt: "output", obj: ["11:3.5", "20:3.4"], related: ["n:fhrp"], tags: ["fhrp"], make(r) {
    const n = r.lan(), pr = () => r.pick([90, 100, 100, 110, 120, 150]), x = { n: "R1", ip: `${n}.2`, p: pr(), pre: r.chance(0.5) }, y = { n: "R2", ip: `${n}.3`, p: pr(), pre: r.chance(0.5) }, hi = y.p >= x.p ? y : x, lo = hi === x ? y : x, sim = r.chance(0.5);
    const ex = [x, y].map((o) => `interface GigabitEthernet0/0      ! ${o.n}\n ip address ${o.ip} 255.255.255.0\n standby 1 ip ${n}.1\n standby 1 priority ${o.p}${o.pre ? "\n standby 1 preempt" : ""}`).join("\n\n");
    const back = r.pick([x, y]), other = back === x ? y : x, act = sim ? hi : back.p > other.p && back.pre ? back : other, oth = act === x ? y : x;
    const why = sim ? (hi.p === lo.p ? "Priorities are equal, so the higher interface address wins." : "It has the higher priority.") : act === back ? "It has a higher priority and preemption is configured." : back.p > other.p ? `${back.n} has the higher priority, but without preempt it does not take the role back.` : `${back.n}'s priority is not higher, so the current active router keeps the role.`;
    return { exhibit: ex, q: sim ? "Both routers start at the same time. Which router becomes active?" : `${back.n} was down for maintenance and ${other.n} is active. ${back.n} is now back online. Which router is active after HSRP converges?`, correct: [`${act.n}`, why],
      wrong: [[oth.n, sim ? (hi.p === lo.p ? `Its interface address ${oth.ip} is the lower one.` : `Its priority ${oth.p} is lower than ${act.p}.`) : oth === back ? (back.p > other.p ? "It has the higher priority but no preempt command, so it stays standby." : `Its priority ${back.p} is not higher than ${other.p}, so it cannot take over.`) : `${back.n} has the higher priority and preempt, so it takes the role back.`], [`Both, each for half of the hosts`, "One HSRP group has exactly one active router. Sharing the load needs a second group, or GLBP."], [`${oth.n} until its hold timer expires, then ${act.n}`, sim ? "Both routers take part in the election from the start." : "The hold timer matters only when hellos from the active router stop."]],
      explanation: `${why} HSRP prefers the highest priority (default 100), then the highest interface address. A router that arrives later takes over only with 'preempt' and a higher priority.` };
  } });
})();
