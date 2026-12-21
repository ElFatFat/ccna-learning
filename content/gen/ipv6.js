/* Live families: IPv6 addressing. */
(function () {
  const G = window.CCNA.gen, { hex, fmt } = G.h;
  const base = { group: "IPv6", domain: "11:1", obj: ["11:1.8", "20:1.4"], related: ["n:ipv6"], tags: ["ipv6"], fmt: "concept", d: 2 };
  const def = (o) => G.def({ ...base, ...o });
  const full = (g) => g.map((x) => hex(x, 4)).join(":"), bare = (g) => g.map((x) => hex(x)).join(":");
  const runs = (g) => { const out = []; let s = -1; for (let i = 0; i <= 8; i++) { if (i < 8 && g[i] === 0) { if (s < 0) s = i; } else if (s >= 0) { out.push([s, i - s]); s = -1; } } return out; };
  const cut = (g, [s, n]) => `${g.slice(0, s).map((x) => hex(x)).join(":")}::${g.slice(s + n).map((x) => hex(x)).join(":")}`;
  const short = (g) => { const rr = runs(g).filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1] || a[0] - b[0]); return rr.length ? cut(g, rr[0]) : bare(g); };
  const site = (r) => [0x2001, 0xdb8, r.ri(1, 0xffff)];

  def({ id: "v6short", name: "Shorten an IPv6 address", make(r) {
    const a = r.ri(1, 0xfff), z = r.ri(1, 0xffff), h = r.pick([0x2001, 0xfd12, 0x2a01, 0x2600]);
    const g = r.pick([[h, 0, 0, 0, a, 0, 0, z], [h, 0, 0, a, 0, 0, 0, z], [h, r.ri(1, 0xff), 0, 0, a, 0, 0, 0]]), rr = runs(g).sort((x, y) => y[1] - x[1]);
    if (rr.length < 2 || rr[0][1] === rr[1][1]) return null;
    const [f, s] = rr.slice().sort((x, y) => x[0] - y[0]), H = (x) => x.map((v) => hex(v)).join(":"), two = `${H(g.slice(0, f[0]))}::${H(g.slice(f[0] + f[1], s[0]))}::${H(g.slice(s[0] + s[1]))}`;
    return { q: `Which is the shortest valid form of ${full(g)}?`, correct: [cut(g, rr[0]), "Leading zeros are removed and the longest run of zero groups becomes '::'."],
      wrong: [[cut(g, rr[1]), "Valid, but only the shorter run of zeros was compressed."], [bare(g), "Valid, but no run of zero groups was replaced by '::'."], [two, "'::' may appear only once; twice makes the address ambiguous and invalid."]],
      explanation: `Remove leading zeros in every group, then replace the longest run of all-zero groups with '::', once only: ${cut(g, rr[0])}.` };
  } });
  def({ id: "v6long", name: "Expand an IPv6 address", make(r) {
    const g = r.pick([[...site(r), r.ri(1, 0xff), 0, 0, 0, r.ri(1, 0xff)], [...site(r), 0, 0, 0, r.ri(1, 0xfff), r.ri(1, 0xff)], [0xfe80, 0, 0, 0, 0, 0, r.ri(1, 0xfff), r.ri(1, 0xff)], [0x2001, 0xdb8, 0, 0, r.ri(1, 0xff), 0, 0, 1]]);
    const c = short(g), right = (x) => (x ? hex(x).padEnd(4, "0") : "0000"), w1 = g.map(right).join(":"), z = runs(g).sort((x, y) => y[1] - x[1])[0];
    const swapIdx = z[0] + z[1] < 8 ? z[0] + z[1] : z[0] - 1, sh = g.slice(); [sh[z[0]], sh[swapIdx]] = [sh[swapIdx], sh[z[0]]];
    return { q: `Which is the full, uncompressed form of ${c}?`, correct: [full(g), "'::' restores the missing zero groups, and each group is padded on the left to four digits."],
      wrong: [[w1, "Zeros were added on the right of each group; leading zeros are the ones that may be omitted."], [full(sh), "The restored zero groups are in the wrong place."], [full([...g.slice(0, z[0]), ...g.slice(z[0] + 1)]), "This has only seven groups; an IPv6 address has eight."]],
      explanation: `Count the groups shown in ${c}; '::' stands for the ${z[1]} missing zero groups so that the total is eight. Then pad each group on the left: ${full(g)}.` };
  } });
  const bytes = (r) => { const b = Array.from({ length: 6 }, () => r.ri(0, 255)); b[0] &= 0xfc; if (r.chance(0.25)) b[0] |= 2; return b; };
  const macs = (b) => [0, 2, 4].map((k) => hex((b[k] << 8) | b[k + 1], 4)).join("."), iid = (a) => [0, 2, 4, 6].map((k) => hex((a[k] << 8) | a[k + 1], 4)).join(":");
  def({ id: "eui64", name: "Build a modified EUI-64 ID", d: 3, obj: ["11:1.9", "20:1.4"], tags: ["ipv6", "eui64"], make(r) {
    const b = bytes(r), [a, ...t] = b, f = [a ^ 2, t[0], t[1], 0xff, 0xfe, t[2], t[3], t[4]];
    return { q: `An interface with MAC address ${macs(b)} uses modified EUI-64. What is its 64-bit interface ID?`, correct: [iid(f), "FFFE is inserted in the middle and the universal/local bit of the first byte is inverted."],
      wrong: [[iid([a, ...f.slice(1)]), "The universal/local bit was not inverted."], [iid([a ^ 2, ...t, 0xff, 0xfe]), "FFFE goes in the middle of the MAC, not at the end."], [iid([a ^ 1, ...f.slice(1)]), "The wrong bit was inverted (0x01 instead of 0x02)."], [iid([a ^ 2, t[0], t[1], 0xfe, 0xff, t[2], t[3], t[4]]), "The inserted value is FFFE, not FEFF."]],
      explanation: `Split the MAC in half, insert FFFE, then invert bit 0x02 of the first byte: ${hex(a, 2)} becomes ${hex(a ^ 2, 2)}. Result: ${iid(f)}.` };
  } });
  def({ id: "uneui64", name: "Recover the MAC from EUI-64", d: 3, obj: ["11:1.9", "20:1.4"], tags: ["ipv6", "eui64"], make(r) {
    const b = bytes(r), [a, ...t] = b, f = [a ^ 2, t[0], t[1], 0xff, 0xfe, t[2], t[3], t[4]];
    return { q: `A neighbor's link-local address is fe80::${iid(f).replace(/(^|:)0{1,3}/g, "$1")}, generated with modified EUI-64. What is its MAC address?`, correct: [macs(b), "FFFE is removed and the universal/local bit is inverted back."],
      wrong: [[macs([a ^ 2, ...t]), "The universal/local bit was not inverted back."], [macs([a, t[0], t[1], 0xff, 0xfe, t[2]]), "The FFFE filler was kept as part of the MAC."], [macs([a ^ 4, ...t]), "The wrong bit was inverted."], [macs([a, t[0], t[2], t[1], t[3], t[4]]), "Two bytes were swapped."]],
      explanation: `Drop FFFE from the middle and invert bit 0x02 of the first byte: ${hex(a ^ 2, 2)} becomes ${hex(a, 2)}. MAC: ${macs(b)}.` };
  } });
  def({ id: "v6type", name: "IPv6 address types", d: 1, obj: ["11:1.9", "20:1.4"], make(r) {
    const T = { "Global unicast": "2000::/3 is globally routable.", "Link-local unicast": "fe80::/10 is valid only on the local link.", "Unique local unicast": "fc00::/7 (fd00::/8 in practice) is private space.", "Multicast": "ff00::/8 is multicast.", "Loopback": "::1 is the loopback address.", "Unspecified": ":: means 'no address yet'." };
    const t = r.pick(["Global unicast", "Global unicast", "Link-local unicast", "Link-local unicast", "Unique local unicast", "Unique local unicast", "Multicast", "Multicast", "Loopback", "Unspecified"]), tail = `${hex(r.ri(1, 0xffff))}::${hex(r.ri(1, 0xffff))}`;
    const a = { "Global unicast": `${hex(r.pick([0x2001, 0x2400, 0x2600, 0x2a02, 0x2c0f, 0x2804]))}:${tail}`, "Link-local unicast": `${r.pick(["fe80", "fe80", "fe90", "febf"])}::${hex(r.ri(1, 0xffff))}:${hex(r.ri(1, 0xffff))}`, "Unique local unicast": `${r.pick(["fd", "fd", "fc"])}${hex(r.ri(0, 255), 2)}:${tail}`, Multicast: `ff0${r.pick([2, 5, 8, "e"])}::${hex(r.ri(1, 0xffff))}`, Loopback: "::1", Unspecified: "::" }[t];
    return { q: `What type of IPv6 address is ${a}?`, correct: [t, T[t]], wrong: Object.keys(T).filter((x) => x !== t).map((x) => [x, `No: ${T[x]}`]),
      explanation: `Read the first bits: 2000::/3 (2xxx or 3xxx) global unicast, fe80::/10 (fe80-febf) link-local, fc00::/7 (fcxx or fdxx) unique local, ff00::/8 multicast. ${a} is ${t.toLowerCase()}.` };
  } });
  def({ id: "v6count", name: "How many /64 networks?", make(r) {
    const p = r.pick([44, 48, 52, 56, 58, 60, 61, 62]), k = 64 - p, n = 2 ** k;
    return { q: `A site receives a /${p} IPv6 prefix. How many /64 LANs can it create?`, correct: [fmt(n), `${k} subnet bits: 2^${k} = ${fmt(n)}.`],
      wrong: [[fmt(n / 2), "One subnet bit too few."], [fmt(n * 2), "One subnet bit too many."], [fmt(k), "That is the number of subnet bits, not of subnets."], [fmt(n - 2), "IPv6 does not reserve the first and last subnet."]].filter((x) => x[0] !== "0"), pad: [[fmt(n * 4), "Two subnet bits too many."]],
      explanation: `Subnet bits = 64 - ${p} = ${k}, and 2^${k} = ${fmt(n)}. Every /64 can hold 2^64 interface IDs, which SLAAC needs.` };
  } });
  def({ id: "v6next", name: "Next /64 in hexadecimal", make(r) {
    const s = site(r), v = r.pick([r.ri(1, 0xf) * 16 + 9, r.ri(1, 0xe) * 16 + 0xf, r.ri(1, 0xf) * 256 + 0xff, r.ri(1, 0xfffe)]), f = (x) => `${bare(s)}:${hex(x)}::/64`, dec = parseInt(String(Number(hex(v)) + 1), 16);
    const wrong = [[f(v + 0x10), "The subnet ID grew by 16, not by 1."], [f(v - 1), "That is the previous subnet."], [`${bare(s)}:${hex(v)}:1::/64`, "The change is beyond the first 64 bits, so this is the same /64."], ...(Number.isNaN(dec) || dec === v + 1 ? [] : [[f(dec), "The subnet ID was incremented as if it were decimal."]])];
    return { q: `A site numbers its LANs consecutively. Which /64 follows ${f(v)}?`, correct: [f(v + 1), `${hex(v)} + 1 = ${hex(v + 1)} in hexadecimal.`], wrong,
      explanation: `With a /48 site prefix, the fourth group is the subnet ID and it counts in hexadecimal: after 9 comes a, after f comes 10. ${hex(v)} + 1 = ${hex(v + 1)}.` };
  } });
  def({ id: "v6mcast", name: "Well-known IPv6 multicast", obj: ["11:1.9", "20:1.4"], make(r) {
    const mc = [["ff02::1", "All nodes on the link"], ["ff02::2", "All routers on the link"], ["ff02::5", "All OSPFv3 routers"], ["ff02::6", "OSPFv3 DR and BDR"], ["ff02::a", "All EIGRP for IPv6 routers"], ["ff02::1:2", "All DHCPv6 servers and relay agents"], ["ff02::1:ff00:0/104", "Solicited-node addresses used by neighbor discovery"]], x = r.pick(mc), rev = r.chance(0.5), i = rev ? 1 : 0;
    return { q: rev ? `Which IPv6 multicast address or range is used for this purpose: ${x[1]}?` : `What is the IPv6 multicast address or range ${x[0]} used for?`, correct: [x[1 - i], `${x[0]}: ${x[1]}.`], wrong: mc.filter((y) => y !== x).map((y) => [y[1 - i], `${y[0]}: ${y[1]}.`]),
      explanation: "ff02::/16 is link-local scope: ::1 all nodes, ::2 all routers, ::5 and ::6 OSPFv3, ::a EIGRP, ::1:2 DHCPv6, ::1:ffxx:xxxx solicited-node. IPv6 has no broadcast; these groups replace it." };
  } });
  def({ id: "v6solicited", name: "Solicited-node multicast", d: 3, obj: ["11:1.9", "20:1.4"], make(r) {
    const g = [...site(r), r.ri(1, 0xff), r.ri(1, 0xffff), r.ri(1, 0xffff), r.ri(0x1000, 0xffff), r.ri(0x1000, 0xffff)], lo = g[6] & 0xff, S = (x, y) => `ff02::1:${x}:${hex(y)}`;
    return { q: `Which solicited-node multicast address does the interface ${bare(g)} join?`, correct: [S("ff" + hex(lo, 2), g[7]), "The last 24 bits of the unicast address are appended to ff02::1:ff00:0/104."],
      wrong: [[S(hex(g[6]), g[7]), "The last 32 bits were copied; only the last 24 are used, after the fixed ff byte."], [`ff02::${hex(g[6])}:${hex(g[7])}`, "The 1:ff part of the prefix is missing."], [S("ff" + hex(g[6] >> 8, 2), g[7]), "The wrong byte was taken from the seventh group."], [`fe80::1:ff${hex(lo, 2)}:${hex(g[7])}`, "fe80::/10 is link-local unicast, not multicast."]],
      explanation: `Take the last six hex digits (${hex(lo, 2)}:${hex(g[7], 4)}) and append them to ff02::1:ff. Neighbor Discovery sends its solicitations there instead of broadcasting as ARP does.` };
  } });
  def({ id: "v6prefix", name: "Find the IPv6 prefix", make(r) {
    const s = site(r), n = r.ri(0x10, 0xffff), g = [...s, n, r.ri(1, 0xffff), 0, 0, r.ri(1, 0xffff)], p = r.pick([64, 64, 60, 56, 48]), mk = p === 48 ? 0 : (0xffff << (64 - p)) & 0xffff;
    const N = (v, x) => `${v ? bare([...s, v]) : bare(s)}::/${x}`; const v = n & mk;
    const wrong = [[N(n, p), "Bits beyond the prefix length must be zero in a prefix."], [N(v, p === 64 ? 60 : 64), "The prefix length does not match the one given with the address."], [`${bare([...s, n, g[4]])}::/${p}`, "Interface ID bits were kept in the prefix."], [p === 48 ? `${bare([s[0], s[1], s[2] ^ 1])}::/48` : N((v + (0x10000 - mk)) & 0xffff, p), "This is a different block."]];
    return { d: p === 64 ? 2 : 3, q: `What is the subnet prefix, written correctly with every bit beyond the prefix length set to zero, of the address ${short(g)}/${p}?`, correct: [N(v, p), `The first ${p} bits are kept and the rest are zero.`], wrong,
      explanation: `Each group is 16 bits and each hex digit 4 bits. /${p} keeps ${p / 4} hex digits: ${N(v, p)}.` };
  } });
})();
