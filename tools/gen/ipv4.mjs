import { rnd, ri, pick, shuf, ip2n, n2ip, mask, netOf, bcOf, size, ord, randIP, fmt, add } from "./lib.mjs";
const D = "11:1", OBJ = ["11:1.6", "20:1.3"], REL = ["n:ipv4-subnetting"];
const oct = (p) => Math.floor(p / 8);
const blk = (p) => 2 ** (8 - (p % 8));
const octVal = (ip, o) => +ip.split(".")[o];

export function run() {
  // Network / broadcast address
  for (const p of [17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 19, 21, 26, 27]) {
    const ip = randIP(), n = n2ip(netOf(ip, p)), b = n2ip(bcOf(ip, p)), o = oct(p), bs = blk(p), v = octVal(ip, o), lo = Math.floor(v / bs) * bs;
    const ex = `A /${p} mask is ${n2ip(mask(p))}, so the block size in the ${ord[o]} octet is ${bs}. The value ${v} falls in the block ${lo}-${lo + bs - 1}, so the network address is ${n} and the broadcast address is ${b}.`;
    const alt = rnd() < 0.5;
    add({ type: "fill", domain: D, obj: OBJ, d: o >= 2 ? 2 : 3, fmt: "concept", prompt: "Network address:", tags: ["subnetting"], related: REL,
      q: alt ? `A host is configured with ${ip}/${p}. Enter the network address of its subnet.` : `An interface shows IP address ${ip} with subnet mask ${n2ip(mask(p))}. Enter the network (subnet) address.`,
      answer: [n, `${n}/${p}`], explanation: ex });
    add({ type: "fill", domain: D, obj: OBJ, d: o >= 2 ? 2 : 3, fmt: "concept", prompt: "Broadcast address:", tags: ["subnetting"], related: REL,
      q: alt ? `A PC uses ${ip}/${p}. Enter the directed broadcast address of its subnet.` : `Host ${ip} is on a network with mask ${n2ip(mask(p))}. Enter the broadcast address for that subnet.`,
      answer: [b], explanation: ex });
  }
  // Usable hosts
  for (const p of [20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 19, 18]) {
    const h = 32 - p, ans = 2 ** h - 2;
    const viaMask = rnd() < 0.5;
    add({ type: "single", domain: D, obj: OBJ, d: 1, fmt: "concept", tags: ["subnetting"], related: REL,
      q: viaMask ? `How many usable host addresses does a subnet with mask ${n2ip(mask(p))} provide?` : `How many usable host addresses are available in each /${p} subnet?`,
      correct: [fmt(ans), `There are ${h} host bits, so 2^${h} = ${fmt(2 ** h)} addresses minus the network and broadcast addresses gives ${fmt(ans)}.`],
      wrong: [[fmt(2 ** h), "That counts every address and forgets to subtract the network and broadcast addresses."], [fmt(2 ** h - 1), "Only one reserved address was subtracted; both the network and broadcast addresses are unusable."], [fmt(2 ** (h + 1) - 2), "That is the result for a mask one bit shorter (one more host bit)."], [fmt(2 ** (h - 1) - 2), "That is the result for a mask one bit longer (one fewer host bit)."]],
      explanation: `Usable hosts = 2^(host bits) - 2. A /${p} leaves ${h} host bits, so ${fmt(ans)} addresses can be assigned to devices.` });
  }
  // Mask <-> prefix
  for (const p of [17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30]) {
    const m = n2ip(mask(p));
    const cand = [p - 1, p + 1, p - 2, p + 2, p + 3].filter((x) => x > 8 && x < 31);
    add({ type: "single", domain: D, obj: OBJ, d: 1, fmt: "concept", tags: ["subnetting"], related: REL,
      q: `Which prefix length is equivalent to the subnet mask ${m}?`,
      correct: [`/${p}`, `${m} has ${p} consecutive one-bits, written /${p}.`],
      wrong: cand.map((x) => [`/${x}`, `${n2ip(mask(x))} is the mask for /${x}, not for ${m}.`]),
      explanation: `Count the one-bits: each 255 octet contributes 8, and the partial octet contributes the number of leading ones in its binary value. ${m} gives ${p}.` });
    add({ type: "single", domain: D, obj: OBJ, d: 1, fmt: "concept", tags: ["subnetting"], related: REL,
      q: `Which dotted-decimal mask corresponds to /${p}?`,
      correct: [m, `${p} one-bits followed by ${32 - p} zero-bits is ${m}.`],
      wrong: cand.map((x) => [n2ip(mask(x)), `That is the mask for /${x}.`]),
      explanation: `/${p} means ${p} network bits. Fill whole octets with 255 and convert the remaining bits: ${m}.` });
  }
  // Same subnet
  for (const p of [22, 23, 25, 26, 27, 28, 29, 21, 20, 26]) {
    const ip = randIP(), n = netOf(ip, p), sz = size(p);
    const mk = (base) => n2ip(base + ri(1, sz - 2));
    const correct = mk(n);
    const wrong = [1, -1, 2, -2].map((k) => { const nn = n + sz * k; return [mk(nn), `That address belongs to the neighboring subnet ${n2ip(nn)}/${p}.`]; });
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "scenario", tags: ["subnetting"], related: REL,
      q: `Host A uses ${ip}/${p}. Which of these hosts is in the same subnet as Host A?`,
      correct: [correct, `${correct} lies between ${n2ip(n)} and ${n2ip(n + sz - 1)}, the same /${p} block as ${ip}.`],
      wrong, explanation: `Find the block: the /${p} subnet of ${ip} is ${n2ip(n)}-${n2ip(n + sz - 1)} (network ${n2ip(n)}, broadcast ${n2ip(n + sz - 1)}). Only an address inside this range is on the same subnet.` });
  }
  // Valid host
  for (const p of [24, 25, 26, 27, 28, 29, 30, 23, 22, 27]) {
    const ip = randIP(), n = netOf(ip, p), sz = size(p), b = n + sz - 1;
    const valid = n + (sz > 4 ? ri(2, sz - 3) : 1);
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "scenario", tags: ["subnetting"], related: REL,
      q: `An administrator must assign a static address to a server in the subnet ${n2ip(n)}/${p}. Which address is valid for a host?`,
      correct: [n2ip(valid), `It is inside ${n2ip(n)}/${p} and is neither the network nor the broadcast address.`],
      wrong: [[n2ip(n), "This is the network address; it identifies the subnet and cannot be assigned to a host."], [n2ip(b), "This is the broadcast address of the subnet and cannot be assigned to a host."], [n2ip(b + 2), `This address is in the next subnet (${n2ip(b + 1)}/${p}).`], [n2ip(n - 2), `This address is in the previous subnet.`]],
      explanation: `The /${p} subnet ${n2ip(n)} spans ${n2ip(n)}-${n2ip(b)}. Usable hosts run from ${n2ip(n + 1)} to ${n2ip(b - 1)}.` });
  }
  // First / last usable
  for (const p of [20, 22, 25, 26, 27, 28, 29, 30, 19, 23]) {
    const ip = randIP(), n = netOf(ip, p), sz = size(p), b = n + sz - 1, last = rnd() < 0.5;
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "concept", tags: ["subnetting"], related: REL,
      q: `Host ${ip}/${p} needs the ${last ? "last" : "first"} usable address of its subnet for its default gateway. Which address is that?`,
      correct: last ? [n2ip(b - 1), "One below the broadcast address is the highest assignable host address."] : [n2ip(n + 1), "One above the network address is the lowest assignable host address."],
      wrong: last ? [[n2ip(b), "This is the broadcast address."], [n2ip(b - 2), "This is a valid host, but not the last one."], [n2ip(b + 1), "This is the next subnet's network address."], [n2ip(n + 1), "This is the first usable address, not the last."]]
        : [[n2ip(n), "This is the network address."], [n2ip(n + 2), "This is valid, but not the first usable address."], [n2ip(n - 1), "This is the broadcast address of the previous subnet."], [n2ip(b - 1), "This is the last usable address, not the first."]],
      explanation: `${ip}/${p} sits in ${n2ip(n)}-${n2ip(b)}. First usable = network + 1 = ${n2ip(n + 1)}; last usable = broadcast - 1 = ${n2ip(b - 1)}.` });
  }
  // Minimum prefix for N hosts
  for (const N of [6, 12, 25, 30, 50, 60, 100, 125, 250, 400, 1000, 2000]) {
    let p = 30; while (2 ** (32 - p) - 2 < N) p--;
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "scenario", tags: ["subnetting", "vlsm"], related: REL,
      q: `A new VLAN must support ${fmt(N)} hosts. Which is the longest prefix length (smallest subnet) that still provides enough usable addresses?`,
      correct: [`/${p}`, `/${p} gives ${fmt(2 ** (32 - p) - 2)} usable addresses, which covers ${fmt(N)}, and /${p + 1} would give only ${fmt(2 ** (31 - p) - 2)}.`],
      wrong: [[`/${p + 1}`, `Only ${fmt(2 ** (31 - p) - 2)} usable addresses: not enough.`], [`/${p - 1}`, `It works but wastes half the space; /${p} is the tightest fit.`], ...(p + 2 <= 30 ? [[`/${p + 2}`, `Only ${fmt(2 ** (30 - p) - 2)} usable addresses: far too small.`]] : []), [`/${p - 2}`, "It provides far more addresses than needed."], [`/${p - 3}`, "It provides far more addresses than needed."]],
      explanation: `Find the smallest number of host bits h with 2^h - 2 >= ${fmt(N)}. Here h = ${32 - p}, so the prefix is /${p}.` });
  }
  // Subnet count
  for (const [b, n, base] of [[24, 26, "192.168.10.0"], [24, 27, "192.168.20.0"], [24, 28, "172.16.5.0"], [24, 29, "10.1.1.0"], [16, 20, "172.16.0.0"], [16, 22, "10.5.0.0"], [16, 23, "172.20.0.0"], [20, 24, "10.16.0.0"], [24, 25, "192.168.30.0"]]) {
    const s = 2 ** (n - b), h = 2 ** (32 - n) - 2;
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "concept", tags: ["subnetting"], related: REL,
      q: `The network ${base}/${b} is divided into equal /${n} subnets. How many subnets result and how many usable hosts does each have?`,
      correct: [`${fmt(s)} subnets, ${fmt(h)} hosts each`, `${n - b} borrowed bits give 2^${n - b} = ${fmt(s)} subnets; ${32 - n} host bits leave ${fmt(h)} usable hosts.`],
      wrong: [[`${fmt(s / 2)} subnets, ${fmt(h)} hosts each`, "One borrowed bit too few was counted."], [`${fmt(s)} subnets, ${fmt(h + 2)} hosts each`, "That forgets to subtract the network and broadcast addresses."], [`${fmt(s * 2)} subnets, ${fmt(h)} hosts each`, "One borrowed bit too many was counted."], [`${fmt(s)} subnets, ${fmt(h * 2 + 2)} hosts each`, "That uses one host bit too many."]],
      explanation: `Subnets = 2^(new prefix - old prefix) = 2^${n - b} = ${fmt(s)}. Hosts = 2^(32 - ${n}) - 2 = ${fmt(h)}. Borrowing ${n - b} bits multiplies the number of subnets by ${fmt(s)} and shrinks each one to ${fmt(h)} usable hosts.` });
  }
  // Next subnet
  for (const p of [20, 21, 22, 25, 26, 27, 28, 29, 19, 23]) {
    const ip = randIP(), n = netOf(ip, p), sz = size(p);
    add({ type: "single", domain: D, obj: OBJ, d: 2, fmt: "concept", tags: ["subnetting"], related: REL,
      q: `The subnet ${n2ip(n)}/${p} is in use. What is the network address of the next consecutive /${p} subnet?`,
      correct: [n2ip(n + sz), `Each /${p} block holds ${fmt(sz)} addresses, so the next network is ${n2ip(n)} + ${fmt(sz)}.`],
      wrong: [[n2ip(n + sz - 1), "This is the broadcast address of the current subnet."], [n2ip(n + sz / 2), "This is the middle of the current subnet."], [n2ip(n + sz * 2), "This skips one subnet."], [n2ip(n + sz + 1), "This is the first host of the next subnet, not its network address."]],
      explanation: `Add the block size (${fmt(sz)}) to the current network address: ${n2ip(n)} + ${fmt(sz)} = ${n2ip(n + sz)}.` });
  }
  // Route summarization
  for (const [k, pre] of [[1, "172.16"], [2, "10.20"], [2, "192.168"], [3, "172.18"], [3, "10.4"], [2, "172.24"], [3, "192.168"], [4, "10.8"], [1, "10.0"], [2, "10.64"]]) {
    const cnt = 2 ** k, t = ri(0, Math.floor(255 / cnt) - 1) * cnt, p = 24 - k;
    const nets = Array.from({ length: cnt }, (_, i) => `${pre}.${t + i}.0/24`);
    const sum = `${pre}.${t}.0/${p}`;
    add({ type: "single", domain: D, obj: OBJ, d: 3, fmt: "scenario", tags: ["summarization"], related: REL,
      q: `A router must advertise one summary route that covers exactly these contiguous networks: ${nets.join(", ")}. Which summary is correct?`,
      correct: [sum, `The ${cnt} networks differ only in the last ${k} bit(s) of the third octet, so ${p} common bits give ${sum}.`],
      wrong: [[`${pre}.${t}.0/${p + 1}`, `This covers only half of the networks (${2 ** (k - 1)} of ${cnt}).`], [`${pre}.${t}.0/${p - 1}`, "This is broader than necessary and would include networks that are not listed."], [`${pre}.${t}.0/${p - 2}`, "This summary is much too broad."], [`${pre}.${t + 1}.0/${p}`, "The summary address must be the lowest network of the aligned block."]],
      explanation: `${cnt} contiguous /24 networks starting at a multiple of ${cnt} summarize into a /${p}. Check alignment: the first network (${t}) must be divisible by ${cnt}.` });
  }
  // Wildcard masks (domain security / ACL)
  const ACLD = "11:5", ACLO = ["11:5.6", "20:4.6"];
  for (const p of [19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 18]) {
    const wc = n2ip(~mask(p) >>> 0);
    add({ type: "fill", domain: ACLD, obj: ACLO, d: 2, fmt: "config", prompt: "Wildcard mask:", tags: ["acl", "wildcard"], related: ["n:acl"],
      q: `Enter the wildcard mask that matches every host in a /${p} network when used in an ACL entry.`,
      answer: [wc], explanation: `A wildcard mask is the inverse of the subnet mask. ${n2ip(mask(p))} inverted is ${wc}; zero bits must match, one bits are ignored.` });
  }
  for (const [p, pre] of [[22, "10.1.4"], [21, "172.16.8"], [26, "192.168.1"], [27, "192.168.50"], [20, "10.32"], [28, "172.20.4"], [23, "10.9.6"], [25, "192.168.7"]]) {
    const base = pre.split(".").length === 3 ? `${pre}.0` : `${pre}.0.0`;
    let nb = netOf(base, p); const net = n2ip(nb), wc = n2ip(~mask(p) >>> 0), wm = n2ip(mask(p));
    add({ type: "single", domain: ACLD, obj: ACLO, d: 3, fmt: "config", tags: ["acl", "wildcard"], related: ["n:acl"],
      q: `Which standard ACL entry permits exactly the hosts in ${net}/${p}?`,
      correct: [`access-list 10 permit ${net} ${wc}`, `${wc} is the inverse of ${wm}, so exactly the ${fmt(size(p))} addresses of ${net}/${p} match.`],
      wrong: [[`access-list 10 permit ${net} ${wm}`, "A subnet mask was used where a wildcard mask is required."], [`access-list 10 permit ${net} ${n2ip(~mask(p - 1) >>> 0)}`, `This wildcard matches twice as many addresses (a /${p - 1}).`], [`access-list 10 permit ${net} ${n2ip(~mask(p + 1) >>> 0)}`, `This wildcard matches only half of the subnet (a /${p + 1}).`], [`access-list 10 permit host ${net}`, "This matches a single address."]],
      explanation: `Wildcard = 255.255.255.255 minus the subnet mask. For /${p}: ${wc}. A zero bit means 'must match', a one bit means 'ignore'.` });
  }
  // Binary conversion
  for (const v of [192, 168, 172, 224, 248, 252, 10, 130, 200, 31, 64, 240]) {
    const bin = v.toString(2).padStart(8, "0");
    add({ type: "fill", domain: D, obj: ["11:1.6"], d: 1, fmt: "concept", prompt: "8-bit binary:", tags: ["binary"], related: REL,
      q: `Convert the decimal octet ${v} to 8-bit binary (digits only, no spaces).`, answer: [bin],
      explanation: `${v} = ${bin.split("").map((b, i) => (b === "1" ? 2 ** (7 - i) : null)).filter((x) => x !== null).join(" + ")}. Place a 1 in each position (128, 64, 32, 16, 8, 4, 2, 1) that is added.` });
  }
  for (const bin of ["11000000", "10101000", "11111000", "11100000", "00001010", "11111100", "01111111", "10000001"]) {
    const v = parseInt(bin, 2);
    add({ type: "fill", domain: D, obj: ["11:1.6"], d: 1, fmt: "concept", prompt: "Decimal:", tags: ["binary"], related: REL,
      q: `Convert the binary octet ${bin} to decimal.`, answer: [String(v)],
      explanation: `Add the place values of every 1-bit: ${bin.split("").map((b, i) => (b === "1" ? 2 ** (7 - i) : null)).filter((x) => x !== null).join(" + ")} = ${v}. Each bit position has a fixed weight: 128, 64, 32, 16, 8, 4, 2, 1 from left to right.` });
  }
}
