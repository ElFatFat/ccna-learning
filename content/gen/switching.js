/* Live families: VLANs, trunks, STP, EtherChannel, MAC learning, wireless channels. */
(function () {
  const G = window.CCNA.gen, { hex, pad } = G.h;
  const base = { group: "Switching", domain: "11:2", related: ["n:vlans-trunks"], tags: ["vlan"], d: 2 };
  const def = (o) => G.def({ ...base, ...o });
  const STP = { obj: ["11:2.5", "20:2.5"], related: ["n:stp"], tags: ["stp"] };
  const mac = (r) => `0c${hex(r.ri(0, 255), 2)}.${hex(r.ri(0, 65535), 4)}.${hex(r.ri(0, 65535), 4)}`, bid = (a, b) => a.p - b.p || (a.m < b.m ? -1 : 1);
  const cost = { "10 Mbps": 100, "100 Mbps": 19, "1 Gbps": 4, "10 Gbps": 2 }, speeds = Object.keys(cost);

  def({ id: "stproot", name: "STP root bridge", ...STP, fmt: "scenario", make(r) {
    const v = r.ri(2, 99), sw = ["SW1", "SW2", "SW3", "SW4"].map((n) => ({ n, p: r.pick([4096, 24576, 28672, 32768, 32768, 32768]) + v, m: mac(r) })), s = sw.slice().sort(bid), [a, b] = s;
    return { exhibit: `VLAN ${v}\n${sw.map((x) => `${x.n}   priority ${x.p}   address ${x.m}`).join("\n")}`, q: `Which switch is the root bridge for VLAN ${v}?`, correct: [a.n, a.p === b.p ? `Several switches share priority ${a.p}; ${a.n} has the lowest MAC address.` : `It has the lowest priority (${a.p}).`],
      wrong: sw.filter((x) => x !== a).map((x) => [x.n, x.p === a.p ? `Same priority, but ${x.m} is higher than ${a.m}.` : `Its priority ${x.p} is higher than ${a.p}.`]),
      explanation: `The lowest bridge ID wins: priority first, then MAC address. The shown priority includes the VLAN ID (configured value + ${v}).` };
  } });
  def({ id: "stprootport", name: "STP root port", ...STP, d: 3, fmt: "topology", make(r) {
    const s = [r.pick(speeds), r.pick(speeds), r.pick(speeds)], A = cost[s[0]], B = cost[s[1]] + cost[s[2]]; if (A === B) return null;
    const w = A < B ? "Gi0/1" : "Gi0/2";
    return { exhibit: `SW1 is the root bridge. Short path-cost method.\n\nSW3 Gi0/1 --- ${s[0]} --- SW1\nSW3 Gi0/2 --- ${s[1]} --- SW2 --- ${s[2]} --- SW1`, q: "Which port is SW3's root port?", correct: [w, `Its total path cost is ${Math.min(A, B)}, against ${Math.max(A, B)}.`],
      wrong: [[w === "Gi0/1" ? "Gi0/2" : "Gi0/1", `Its total path cost is ${Math.max(A, B)}.`], ["Both ports, because each leads to SW1", "A non-root switch has exactly one root port per VLAN."], ["Whichever port comes up first", "The choice depends on path cost, not on timing."]],
      explanation: `Short-method costs: 10 Mbps 100, 100 Mbps 19, 1 Gbps 4, 10 Gbps 2. Gi0/1: ${A}. Gi0/2: ${cost[s[1]]} + ${cost[s[2]]} = ${B}. The lowest total is the root port, even if it crosses more switches.` };
  } });
  def({ id: "stpdesig", name: "STP designated port", ...STP, d: 3, fmt: "scenario", make(r) {
    const tie = r.chance(0.45), a = { n: "SW2", c: r.pick([2, 4, 19, 23]), p: r.pick([32768, 32768, 28672]) + 1, m: mac(r) }, b = { n: "SW3", c: tie ? a.c : r.pick([2, 4, 19, 23]), p: r.pick([32768, 32768, 28672]) + 1, m: mac(r) }; if (!tie && a.c === b.c) return null;
    const w = a.c !== b.c ? (a.c < b.c ? a : b) : bid(a, b) < 0 ? a : b, l = w === a ? b : a, why = a.c !== b.c ? `${w.n} has the lower root path cost (${w.c} against ${l.c}).` : a.p !== b.p ? `Root path costs are equal, and ${w.n} has the lower bridge priority.` : `Root path costs and priorities are equal, and ${w.n} has the lower MAC address.`;
    return { exhibit: `SW1 is the root bridge. SW2 and SW3 are also connected to each other.\n\n${[a, b].map((x) => `${x.n}   root path cost ${pad(x.c, 4)} bridge ID ${x.p} ${x.m}`).join("\n")}\n\nSW2-SW3 link: 10 Mbps (cost 100), so neither switch uses it to reach the root.`, q: "Which switch has the designated port on the SW2-SW3 segment?", correct: [w.n, why],
      wrong: [[l.n, "It loses the comparison, so its port on this segment is an alternate (discarding) port."], ["Both switches", "Each segment has exactly one designated port; two would create a loop."], ["Neither switch, the segment is unused", "Every segment has a designated port."]],
      explanation: `Designated port: 1) lowest root path cost, 2) lowest bridge ID, 3) lowest port ID. ${why}` };
  } });
  def({ id: "stpcost", name: "STP port costs", ...STP, d: 1, fmt: "concept", make(r) {
    const k = r.ri(1, 3), s = Array.from({ length: k }, () => r.pick(speeds)), t = s.reduce((a, x) => a + cost[x], 0);
    const near = [t + 2, t + 4, t + 19, Math.abs(t - 4), Math.abs(t - 2), ...Object.values(cost)].filter((x) => x && x !== t);
    return { d: k > 1 ? 2 : 1, q: k === 1 ? `With the short path-cost method, what is the default STP cost of a ${s[0]} port?` : `A switch reaches the root bridge over ${k} links in sequence: ${s.join(", ")}. What is its root path cost with the default short method?`, correct: [String(t), k > 1 ? `The link costs add up: ${s.map((x) => cost[x]).join(" + ")} = ${t}.` : `${s[0]} links have a default cost of ${t}.`], wrong: near.map((x) => [String(x), k === 1 && speeds.find((z) => cost[z] === x) ? `That is the cost of a ${speeds.find((z) => cost[z] === x)} link.` : k > 1 ? `The links cost ${s.map((z) => cost[z]).join(" + ")} = ${t}.` : "No link speed has this default cost."]),
      explanation: `Defaults: 10 Mbps 100, 100 Mbps 19, 1 Gbps 4, 10 Gbps 2. ${k > 1 ? "The root path cost is the sum over all links on the way to the root." : "Faster links cost less."}` };
  } });
  def({ id: "echannel", name: "EtherChannel modes", obj: ["11:2.4", "20:2.1"], related: ["n:etherchannel"], tags: ["etherchannel"], fmt: "scenario", make(r) {
    const M = { active: "LACP", passive: "LACP", desirable: "PAgP", auto: "PAgP", on: "static" }, k = Object.keys(M), a = r.pick(k), b = r.pick(k), g = r.ri(1, 48), start = ["active", "desirable"];
    const res = a === "on" || b === "on" ? (a === b ? "static" : null) : M[a] === M[b] && (start.includes(a) || start.includes(b)) ? M[a] : null;
    const O = { LACP: "An LACP EtherChannel forms", PAgP: "A PAgP EtherChannel forms", static: "A static EtherChannel forms, without negotiation", null: "No EtherChannel forms" };
    const why = res === "static" ? "Both sides bundle unconditionally." : res ? "Both sides speak the same protocol and at least one of them starts the negotiation." : a === "on" || b === "on" ? "'on' sends no negotiation packets, so a negotiating partner never completes the bundle." : M[a] !== M[b] ? "LACP and PAgP do not understand each other." : "Both sides wait for the other one to start.";
    return { exhibit: `SW1(config-if-range)# channel-group ${g} mode ${a}\nSW2(config-if-range)# channel-group ${g} mode ${b}`, q: "Speed, duplex, trunk mode and allowed VLANs match on all member ports. What is the result?", correct: [O[res], why], wrong: Object.keys(O).filter((x) => x !== String(res)).map((x) => [O[x], { null: "These modes are compatible, so the bundle comes up.", LACP: "LACP needs active or passive on both sides, with at least one active.", PAgP: "PAgP needs desirable or auto on both sides, with at least one desirable.", static: "A static bundle needs 'on' on both sides." }[x]]),
      explanation: `LACP: active starts, passive waits. PAgP: desirable starts, auto waits. 'on' works only with 'on'. ${a} + ${b}: ${why}` };
  } });
  def({ id: "dtp", name: "DTP trunk negotiation", obj: ["11:2.2", "20:2.1"], fmt: "scenario", tags: ["trunk"], make(r) {
    const k = ["access", "trunk", "dynamic auto", "dynamic desirable"], a = r.pick(k), b = r.pick(k), s = [a, b]; if (s.includes("access") && s.includes("trunk")) return null;
    const t = !s.includes("access") && !(a === "dynamic auto" && b === "dynamic auto");
    return { exhibit: `SW1(config-if)# switchport mode ${a}\nSW2(config-if)# switchport mode ${b}`, q: "Both ports support DTP and are in the same VTP domain. What does the link become?", correct: t ? ["A trunk on both ends", "At least one side asks for a trunk and the other side accepts or is already trunking."] : ["An access link on both ends", s.includes("access") ? "Access mode never trunks, and the dynamic side falls back to access." : "Both sides wait passively, so neither asks for a trunk."],
      wrong: [t ? ["An access link on both ends", "One side actively negotiates or forces a trunk."] : ["A trunk on both ends", "No side successfully requests a trunk."], ["A trunk on SW1 and an access port on SW2", "This would need a forced trunk facing a forced access port."], ["The ports are err-disabled", "DTP mode combinations do not err-disable a port."]],
      explanation: "dynamic auto trunks only if the other side asks (trunk or desirable). dynamic desirable asks actively. auto + auto stays access. Best practice: configure 'trunk' or 'access' explicitly and add 'switchport nonegotiate'." };
  } });
  def({ id: "nativevlan", name: "Native VLAN mismatch", obj: ["11:2.2", "20:2.1"], d: 3, fmt: "troubleshooting", tags: ["trunk"], make(r) {
    const [a, b, c] = r.some([1, 10, 20, 30, 40, 50, 99, 100, 200, 999], 3), tag = r.chance(0.4), src = tag ? c : a, dst = tag ? c : b;
    return { exhibit: `SW1 Gi0/1: switchport mode trunk, native VLAN ${a}\nSW2 Gi0/1: switchport mode trunk, native VLAN ${b}\nAll VLANs exist on both switches and are allowed on the trunk.`, q: `SW1 sends a frame that belongs to VLAN ${src} over the trunk. In which VLAN does SW2 place it (ignore STP inconsistency blocking)?`, correct: [`VLAN ${dst}`, tag ? `VLAN ${c} is not native on SW1, so the frame carries tag ${c}.` : `VLAN ${a} is native on SW1, so the frame is untagged and SW2 assigns its own native VLAN.`],
      wrong: [tag ? [`VLAN ${b}`, "Only untagged frames go to the native VLAN."] : [`VLAN ${a}`, "The frame carries no tag, so SW2 cannot know its original VLAN."], tag ? [`VLAN ${a}`, "SW1's native VLAN only affects untagged frames."] : [`VLAN ${c}`, "Nothing associates the frame with this VLAN."], ["None, SW2 drops it", "The trunk stays up; the mismatch is only reported by CDP and STP."]],
      explanation: `802.1Q leaves native VLAN frames untagged, and the receiver puts untagged frames in its own native VLAN. ${tag ? "Tagged frames keep their VLAN." : `Here traffic leaks from VLAN ${a} to VLAN ${b}.`} Configure the same native VLAN on both ends.` };
  } });
  def({ id: "trunkvlans", name: "Which VLANs cross the trunk?", obj: ["11:2.2", "11:2.1", "20:2.1"], d: 3, fmt: "output", tags: ["trunk"], make(r) {
    const all = r.some([10, 20, 30, 40, 50, 60, 70, 80], 5).sort((a, b) => a - b), [no1, no2] = r.some(all, 2), A = all.filter((v) => v !== no1), B = all.filter((v) => v !== no2), out = A.filter((v) => B.includes(v)), L = (x) => x.join(",");
    return { exhibit: `SW1# show interfaces trunk (condensed)\nPort      Vlans allowed on trunk\nGi0/1     ${L(A)}\n\nSW2# show interfaces trunk (condensed)\nPort      Vlans allowed on trunk\nGi0/1     ${L(B)}\n\nVLANs ${L(all)} exist on both switches.`, q: "SW1 Gi0/1 and SW2 Gi0/1 are the two ends of one trunk. Which VLANs have end-to-end connectivity across it?", correct: [L(out), "These VLANs are allowed on both ends."],
      wrong: [[L(A), `VLAN ${no2} is not allowed on SW2.`], [L(B), `VLAN ${no1} is not allowed on SW1.`], [L(all), "Existing in the VLAN database is not enough; the VLAN must be allowed on both ends."]],
      explanation: `A VLAN needs to exist, be active and be allowed on both ends. VLAN ${no1} is missing on SW1 and VLAN ${no2} on SW2. Add one with 'switchport trunk allowed vlan add <id>'; without 'add' the list is replaced.` };
  } });
  def({ id: "macforward", name: "MAC learning and flooding", obj: ["11:1.13"], domain: "11:1", d: 2, fmt: "output", tags: ["mac"], related: ["n:vlans-trunks"], make(r) {
    const v = r.pick([10, 20, 30]), M = Array.from({ length: 4 }, () => r.mac()); if (new Set(M).size < 4) return null;
    const P = r.some([1, 2, 3, 4, 5, 6, 7, 8], 4).map((x) => `Fa0/${x}`), kind = r.pick(["known", "known", "unknown", "bcast", "same"]), rows = [[M[0], P[0]], [M[1], P[1]], [M[2], kind === "same" ? P[3] : P[2]]], inn = P[3];
    const dst = { known: M[0], unknown: M[3], bcast: "ffff.ffff.ffff", same: M[2] }[kind], src = r.mac(), fl = `Floods it out all VLAN ${v} ports except ${inn}`;
    const C = { known: [`Forwards it only out ${P[0]}`, "The destination is in the table."], unknown: [fl, "The destination is not in the table: unknown unicast."], bcast: [fl, "Broadcast frames are always flooded within the VLAN."], same: ["Discards the frame", "The destination is on the port where the frame arrived."] }[kind];
    return { exhibit: `SW1# show mac address-table dynamic vlan ${v}\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n${rows.map((x) => `${pad(v, 8)}${x[0]}    DYNAMIC     ${x[1]}`).join("\n")}`, q: `A frame arrives on ${inn} (VLAN ${v}) with source ${src} and destination ${dst}. What does SW1 do with it?`, correct: C,
      wrong: [[`Forwards it only out ${P[0]}`, "The table does not map this destination to that port."], [fl, "Flooding is only for broadcast, multicast and unknown unicast."], [`Forwards it only out ${P[1]}`, "That port belongs to another MAC address."], ["Discards the frame", kind === "unknown" ? "Switches flood unknown unicast; they do not drop it." : "Nothing in this situation makes the switch drop it."], [`Floods it out all VLAN ${v} ports, including ${inn}`, "A switch never sends a frame back out the port it arrived on."]].filter((x) => x[0] !== C[0]),
      explanation: `The switch first learns source ${src} on ${inn}, then looks up the destination: known = forward out one port, unknown or broadcast = flood in the VLAN except the arrival port, same port = filter.` };
  } });
  def({ id: "discovery", name: "CDP and LLDP visibility", obj: ["11:2.3", "20:2.3"], fmt: "scenario", tags: ["cdp", "lldp"], related: ["n:network-components"], make(r) {
    const s = () => ({ c: r.chance(0.6), l: r.chance(0.6) }), a = s(), b = s(), c = a.c && b.c, l = a.l && b.l, line = (n, o) => `${n}: ${o.c ? "cdp run" : "no cdp run"}, ${o.l ? "lldp run" : "no lldp run"}`;
    const O = [["Only 'show cdp neighbors'", c && !l], ["Only 'show lldp neighbors'", l && !c], ["Both commands", c && l], ["Neither command", !c && !l]], W = "It does not match the protocols that both switches run.";
    const ok = O.find((x) => x[1]);
    return { exhibit: `${line("SW1", a)}\n${line("SW2", b)}\n\nInterface-level settings are at their defaults.`, q: "SW1 and SW2 are directly connected Cisco switches. Which command on SW1 lists SW2 as a neighbor?", correct: [ok[0], `Run by both: ${[c && "CDP", l && "LLDP"].filter(Boolean).join(" and ") || "neither protocol"}.`], wrong: O.filter((x) => !x[1]).map((x) => [x[0], W]),
      explanation: "SW1 can list SW2 only for a protocol that SW2 sends and SW1 processes, so it must be enabled on both. CDP is Cisco proprietary; LLDP is the IEEE 802.1AB standard and is enabled globally with 'lldp run'." };
  } });
  def({ id: "roas", name: "Inter-VLAN routing fault", obj: ["11:2.1", "11:2.2", "20:2.1", "20:2.4"], d: 3, fmt: "troubleshooting", tags: ["vlan", "roas"], make(r) {
    const [v, o] = r.some([10, 20, 30, 40, 50], 2), n = `192.168.${v}`, f = r.pick(["enc", "allow", "acc", "gw", "mask"]);
    const enc = f === "enc" ? v * 10 : v, al = f === "allow" ? `${o},99` : `${[v, o].sort((a, b) => a - b).join(",")},99`, ac = f === "acc" ? o : v, gw = f === "gw" ? `${n}.254` : `${n}.1`, ho = r.ri(130, 200), pcm = f === "mask" ? "255.255.255.128" : "255.255.255.0";
    const T = { enc: ["The subinterface uses the wrong 802.1Q VLAN ID", `encapsulation dot1Q must be ${v}; the subinterface number is only a label.`], allow: [`VLAN ${v} is not allowed on the trunk`, "The switch does not carry this VLAN to the router."], acc: ["The PC's switch port is in the wrong VLAN", `It should be in VLAN ${v}.`], gw: ["The PC has the wrong default gateway", `R1's address in this VLAN is ${n}.1.`], mask: ["The PC has the wrong subnet mask", "With /25, the gateway .1 is outside the PC's subnet."] };
    return { exhibit: `PC1 (VLAN ${v}): ${n}.${ho} mask ${pcm} gateway ${gw}\n\nSW1\n interface FastEthernet0/1            ! to PC1\n  switchport mode access\n  switchport access vlan ${ac}\n interface GigabitEthernet0/1         ! to R1\n  switchport mode trunk\n  switchport trunk allowed vlan ${al}\n\nR1\n interface GigabitEthernet0/0.${v}\n  encapsulation dot1Q ${enc}\n  ip address ${n}.1 255.255.255.0`, q: `PC1 belongs in VLAN ${v} but cannot reach other networks. All interfaces are up. What is the problem?`, correct: T[f],
      wrong: Object.keys(T).filter((k) => k !== f).map((k) => [T[k][0], { enc: `encapsulation dot1Q ${v} is correct.`, allow: `VLAN ${v} is in the allowed list.`, acc: `Fa0/1 is in VLAN ${v}.`, gw: `The gateway matches R1's address ${n}.1.`, mask: "The mask matches the one on R1." }[k]]), explanation: `${T[f][0]}: ${T[f][1]} Check router-on-a-stick from the host outwards: address, mask and gateway, access VLAN, trunk allowed list, dot1Q ID, subinterface address.` };
  } });
  def({ id: "wifichannel", name: "2.4 GHz channel planning", group: "Fundamentals", domain: "11:1", obj: ["11:1.11", "20:1.5"], fmt: "scenario", tags: ["wireless"], related: ["n:wireless"], make(r) {
    const u = r.ri(1, 11), ok = [], bad = []; for (let c = 1; c <= 11; c++) if (c !== u) (Math.abs(c - u) >= 5 ? ok : bad).push(c); if (!ok.length || bad.length < 3) return null;
    const c = r.pick(ok), W = bad.map((x) => [`Channel ${x}`, `Only ${Math.abs(x - u)} channel(s) away, so the signals overlap.`]); if (u) W.push([`Channel ${u}`, "Same channel: both access points share the airtime (co-channel interference)."]);
    return { q: `An access point uses channel ${u} (2.4 GHz, 20 MHz wide). Which channel can a neighboring access point use without overlapping it?`, correct: [`Channel ${c}`, `${Math.abs(c - u)} channels away; 5 is enough.`], wrong: W,
      explanation: "2.4 GHz channels are 5 MHz apart but about 20 MHz wide, so two channels need to be at least 5 numbers apart. This is why 1, 6 and 11 are the standard plan." };
  } });
})();
