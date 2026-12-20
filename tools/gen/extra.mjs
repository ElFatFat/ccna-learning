import { rnd, ri, pick, shuf, ip2n, n2ip, mask, netOf, bcOf, size, fmt, randIP, add } from "./lib.mjs";
const D = "11:1", OBJ = ["11:1.6", "20:1.3"], REL = ["n:ipv4-subnetting"];
const h4 = (n) => n.toString(16);

export function run() {
  /* Multi: pick the two usable hosts */
  for (const p of [24, 25, 26, 27, 28, 29, 30, 27, 26, 28]) {
    const ip = randIP(), n = netOf(ip, p), sz = size(p), b = n + sz - 1;
    const u = () => n + ri(1, sz - 2);
    let a = u(), c = u(); if (a === c) c = a === b - 1 ? n + 1 : a + 1;
    add({ type: "multi", domain: D, obj: OBJ, d: 2, fmt: "scenario", tags: ["subnetting", "multi"], related: REL,
      q: `Which TWO addresses can be assigned to hosts in the subnet ${n2ip(n)}/${p}?`,
      correct: [[n2ip(a), `Inside ${n2ip(n)}-${n2ip(b)} and neither the network nor the broadcast address.`], [n2ip(c), `Inside ${n2ip(n)}-${n2ip(b)} and neither the network nor the broadcast address.`]],
      wrong: [[n2ip(n), "This is the network address."], [n2ip(b), "This is the broadcast address."], [n2ip(b + 1 + ri(1, 3)), "This address belongs to the next subnet."], [n2ip(n - 1 - ri(0, 2)), "This address belongs to the previous subnet."]],
      explanation: `The ${n2ip(n)}/${p} subnet spans ${n2ip(n)} to ${n2ip(b)}. Usable host addresses run from ${n2ip(n + 1)} to ${n2ip(b - 1)}; the first address is the network and the last is the broadcast.` });
  }
  /* VLSM allocation: second subnet start */
  for (let i = 0; i < 8; i++) {
    const base = pick(["192.168.", "172.16.", "10.1."]) + (i % 2 ? `${ri(1, 9)}.0` : `${ri(1, 9)}.0`);
    const needs = shuf([100, 60, 50, 30, 25, 12, 6]).slice(0, 3).sort((a, b) => b - a);
    const pf = needs.map((N) => { let p = 30; while (2 ** (32 - p) - 2 < N) p--; return p; });
    let cur = ip2n(base); const subs = pf.map((p) => { const s = cur; cur += size(p); return [s, p]; });
    if (cur - ip2n(base) > 256) continue;
    const [A, B, C] = subs;
    const target = pick([1, 2]), t = subs[target];
    add({ type: "single", domain: D, obj: OBJ, d: 3, fmt: "scenario", tags: ["vlsm"], related: REL,
      q: `A /24 network ${base}/24 is divided with VLSM for departments needing ${needs.join(", ")} hosts. Subnets are assigned from the largest requirement to the smallest, starting at the beginning of the block with the smallest suitable mask. What is the network address and prefix for the ${target === 1 ? "second" : "third"} subnet?`,
      correct: [`${n2ip(t[0])}/${t[1]}`, `Allocations in order: ${subs.map((x) => `${n2ip(x[0])}/${x[1]}`).join(", ")}; each starts where the previous one ends.`],
      wrong: [[`${n2ip(t[0] + size(t[1]))}/${t[1]}`, "This skips one block, leaving a gap after the previous subnet."], [`${n2ip(t[0])}/${t[1] - 1}`, "The mask is one bit too short for the stated host requirement."], [`${n2ip(t[0] - size(pf[target - 1] === undefined ? 1 : t[1]))}/${t[1]}`, "This overlaps the preceding subnet."], [`${n2ip(ip2n(base))}/${t[1]}`, "This starts at the beginning of the block, which belongs to the first subnet."]],
      explanation: `Size each subnet for its host count (${needs.map((N, k) => `${N} hosts needs /${pf[k]}`).join(", ")}) and place them back to back, largest first. The sequence is ${subs.map((x) => `${n2ip(x[0])}/${x[1]}`).join(", ")}.` });
  }
  /* Borrowed bits for N subnets */
  for (const [N, base] of [[5, "192.168.10.0"], [9, "192.168.20.0"], [3, "172.16.5.0"], [14, "10.1.1.0"], [30, "192.168.50.0"], [60, "172.20.1.0"], [2, "192.168.7.0"], [17, "192.168.100.0"]]) {
    const bits = Math.ceil(Math.log2(N)), p = 24 + bits;
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "scenario", tags: ["subnetting"], related: REL,
      q: `A company needs ${N} equal subnets from ${base}/24, borrowing the fewest bits possible. Which new prefix length does it use?`,
      correct: [`/${p}`, `${bits} borrowed bits provide ${2 ** bits} subnets, which covers ${N}, while ${bits - 1} bits provide only ${2 ** (bits - 1)}.`],
      wrong: [[`/${p - 1}`, `Only ${2 ** (bits - 1)} subnets: not enough.`], [`/${p + 1}`, `It works, but borrows one more bit than necessary and halves the hosts per subnet.`], [`/${p + 2}`, "It borrows two more bits than necessary."], [`/${p - 2}`, `Only ${2 ** Math.max(0, bits - 2)} subnets: not enough.`]],
      explanation: `Find the smallest n with 2^n >= ${N}: n = ${bits}. New prefix = 24 + ${bits} = /${p}, giving ${2 ** bits} subnets of ${fmt(2 ** (32 - p) - 2)} hosts.` });
  }
  /* IPv6 next /64 subnet */
  for (let i = 0; i < 8; i++) {
    const sub = pick([0x9, 0x1f, 0xff, 0x10, 0x2a, 0x3ff, 0xfe, 0xa9]) + i, pre = `2001:db8:${pick(["acad", "beef", "cafe", "1234"])}`;
    const f = (v) => `${pre}:${h4(v)}::/64`;
    add({ type: "single", domain: D, obj: ["11:1.8", "20:1.4"], d: 2, fmt: "concept", tags: ["ipv6"], related: ["n:ipv6"],
      q: `A site uses the LAN subnet ${f(sub)}. What is the next consecutive /64 subnet in the same /48?`,
      correct: [f(sub + 1), "Subnet IDs count in hexadecimal, so the subnet field increments by one."],
      wrong: [[f(sub + 10), "That adds ten in hexadecimal; the next subnet increments by one."], [`${pre}:${h4(sub)}::1/64`, "That is a host address, not the next subnet."], [`${pre}:${h4(sub)}:1::/64`, "That changes the interface-ID side of the address, not the subnet ID."], [f(Number("0x" + String(sub + 1) ) % 65536), "That treats the subnet ID as decimal instead of hexadecimal."]],
      explanation: `IPv6 subnet IDs are hexadecimal. In a /48 the fourth group is the subnet ID, so ${f(sub)} is followed by ${f(sub + 1)}. Remember that after 9 comes A and after F comes 10.` });
  }
  /* Reverse EUI-64 */
  for (let i = 0; i < 6; i++) {
    const b = Array.from({ length: 6 }, () => ri(0, 255)); b[0] &= 0xfc; if (i % 2) b[0] |= 0x02;
    const x2 = (v) => v.toString(16).padStart(2, "0");
    const id = [b[0] ^ 2, b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]];
    const idStr = [0, 2, 4, 6].map((k) => x2(id[k]) + x2(id[k + 1])).join(":");
    const mac = `${x2(b[0])}${x2(b[1])}.${x2(b[2])}${x2(b[3])}.${x2(b[4])}${x2(b[5])}`;
    const bad = (arr) => `${x2(arr[0])}${x2(arr[1])}.${x2(arr[2])}${x2(arr[3])}.${x2(arr[4])}${x2(arr[5])}`;
    add({ type: "single", domain: D, obj: ["11:1.9", "20:1.4"], d: 3, fmt: "concept", tags: ["ipv6", "eui64"], related: ["n:ipv6"],
      q: `An interface identifier generated with modified EUI-64 is ${idStr}. What is the interface MAC address?`,
      correct: [mac, "Remove the FFFE in the middle and flip the universal/local bit back."],
      wrong: [[bad([id[0], b[1], b[2], b[3], b[4], b[5]]), "The U/L bit was not flipped back."], [bad([b[0], b[1], b[2], id[3], id[4], b[3]]), "FFFE bytes were left in the address."], [bad([b[0] ^ 1, b[1], b[2], b[3], b[4], b[5]]), "The wrong bit was flipped."], [bad([b[0], b[2], b[1], b[3], b[4], b[5]]), "Two bytes were swapped."]],
      explanation: `Reverse the process: drop FF FE from the middle of ${idStr} and invert bit 7 of the first byte (XOR 0x02). The resulting MAC address is ${mac}.` });
  }
  /* AD recall */
  const ads = [["directly connected", 0], ["static route", 1], ["external BGP", 20], ["internal EIGRP", 90], ["OSPF", 110], ["IS-IS", 115], ["RIP", 120], ["external EIGRP", 170], ["internal BGP", 200]];
  for (const [nm, v] of ads) {
    add({ type: "single", domain: "11:3", obj: ["11:3.1", "20:3.1"], d: 1, fmt: "concept", tags: ["routing", "ad"], related: ["n:routing"],
      q: `What is the default administrative distance of ${nm} routes on a Cisco router?`,
      correct: [String(v), `${nm.charAt(0).toUpperCase() + nm.slice(1)} routes use a default AD of ${v}.`],
      wrong: ads.filter((a) => a[1] !== v).sort(() => rnd() - 0.5).slice(0, 4).map((a) => [String(a[1]), `${a[1]} is the default AD of ${a[0]} routes.`]),
      explanation: `Default ADs: connected 0, static 1, eBGP 20, EIGRP 90, OSPF 110, IS-IS 115, RIP 120, external EIGRP 170, iBGP 200. A lower value is more trusted, so ${nm} (${v}) ranks accordingly.` });
  }
  /* STP cost recall */
  const sc = [["10 Mbps", 100], ["100 Mbps", 19], ["1 Gbps", 4], ["10 Gbps", 2]];
  for (const [nm, v] of sc) for (const k of [0, 1]) {
    add({ type: "single", domain: "11:2", obj: ["11:2.5", "20:2.5"], d: 2, fmt: "concept", tags: ["stp"], related: ["n:stp"],
      q: k ? `A switch reaches the root bridge over one ${nm} link only. With the default short path-cost method, what does this link add to the path cost?` : `What is the default (short method) STP port cost of a ${nm} Ethernet link?`,
      correct: [String(v), `With the short method a ${nm} link has a cost of ${v}.`],
      wrong: sc.filter((a) => a[1] !== v).map((a) => [String(a[1]), `${a[1]} is the cost of a ${a[0]} link.`]).concat([[String(v * 2), "That is twice the correct value."]]),
      explanation: `Short-method costs: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2. Faster links have lower cost, and the path cost is the sum of the port costs along the path to the root.` });
  }
}
