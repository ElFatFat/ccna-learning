/* Live families: IPv4 addressing, subnetting, wildcard masks. */
(function () {
  const G = window.CCNA.gen, { ip2n, n2ip, m, wc, net, size, fmt, ord, fit } = G.h;
  const base = { group: "Subnetting", domain: "11:1", obj: ["11:1.6", "20:1.3"], related: ["n:ipv4-subnetting"], tags: ["subnetting"], fmt: "concept", d: 2 };
  const def = (o) => G.def({ ...base, ...o });
  const blockText = (ip, p) => {
    const o = Math.floor((p - 1) / 8), bs = 2 ** (8 * (o + 1) - p), v = +ip.split(".")[o], lo = Math.floor(v / bs) * bs;
    return `The /${p} mask is ${m(p)}, so the interesting octet is the ${ord[o]} one and the block size is 256 - ${m(p).split(".")[o]} = ${bs}. ${v} falls in the block ${lo}-${lo + bs - 1}.`;
  };
  const prefixes = [17, 18, 19, 20, 21, 22, 23, 25, 26, 26, 27, 27, 28, 28, 29, 30];
  const show = (r, ip, p) => (r.chance(0.6) ? `${ip}/${p}` : `${ip} with mask ${m(p)}`);

  def({ id: "netaddr", name: "Network address", make(r) {
    const p = r.pick(prefixes), ip = r.hostIn(p), n = n2ip(net(ip, p));
    return { d: p > 24 ? 2 : 3, q: `A host is configured with ${show(r, ip, p)}. Enter the network address of its subnet.`, prompt: "Network address:", kb: "ip", answer: [n, `${n}/${p}`],
      explanation: `${blockText(ip, p)} The network address is the start of that block: ${n}. The broadcast address is ${n2ip(net(ip, p) + size(p) - 1)}.` };
  } });
  def({ id: "bcast", name: "Broadcast address", make(r) {
    const p = r.pick(prefixes), ip = r.hostIn(p), n = net(ip, p), b = n2ip(n + size(p) - 1);
    return { d: p > 24 ? 2 : 3, q: `A PC uses ${show(r, ip, p)}. Enter the directed broadcast address of its subnet.`, prompt: "Broadcast address:", kb: "ip", answer: [b, `${b}/${p}`],
      explanation: `${blockText(ip, p)} The broadcast address is the last address of the block, one below the next network (${n2ip(n + size(p))}): ${b}.` };
  } });
  def({ id: "hosts", name: "Usable hosts per subnet", d: 1, make(r) {
    const p = r.ri(18, 30), h = 32 - p, a = 2 ** h - 2, ask = r.pick([`/${p}`, `mask ${m(p)}`]);
    return { q: r.pick([`How many usable host addresses does a subnet with ${ask.startsWith("/") ? "prefix length " + ask : ask} provide?`, `You assign ${ask} to a new LAN. How many addresses can be given to interfaces and hosts?`]),
      correct: [fmt(a), `${h} host bits: 2^${h} - 2 = ${fmt(a)}.`],
      wrong: [[fmt(a + 2), "This counts the network and broadcast addresses, which cannot be assigned."], [fmt(a + 1), "Only one reserved address was removed; both the network and the broadcast address are unusable."], [fmt(2 ** (h + 1) - 2), `That is the size of a /${p - 1}: one host bit too many.`], ...(h > 2 ? [[fmt(2 ** (h - 1) - 2), `That is the size of a /${p + 1}: one host bit too few.`]] : [])],
      explanation: `Usable hosts = 2^(host bits) - 2. A /${p} leaves 32 - ${p} = ${h} host bits, so 2^${h} - 2 = ${fmt(a)}.` };
  } });
  def({ id: "masks", name: "Mask and prefix conversion", d: 1, make(r) {
    const p = r.ri(12, 30), cand = [p - 1, p + 1, p - 2, p + 2, p + 3].filter((x) => x > 8 && x < 31), rev = r.chance(0.5);
    const ex = `Every 255 octet counts 8 bits; the partial octet adds its leading ones (128=1, 192=2, 224=3, 240=4, 248=5, 252=6, 254=7). ${m(p)} is /${p}.`;
    return rev ? { q: `Which dotted-decimal mask corresponds to /${p}?`, correct: [m(p), `${p} one-bits followed by ${32 - p} zero-bits.`], wrong: cand.map((x) => [m(x), `That is the mask for /${x}.`]), explanation: ex }
      : { q: `Which prefix length is equivalent to the subnet mask ${m(p)}?`, correct: [`/${p}`, `${m(p)} has ${p} consecutive one-bits.`], wrong: cand.map((x) => [`/${x}`, `/${x} is ${m(x)}.`]), explanation: ex };
  } });
  def({ id: "samesubnet", name: "Same subnet or not", fmt: "scenario", make(r) {
    const p = r.pick([20, 21, 22, 23, 25, 26, 27, 28, 29]), ip = r.hostIn(p), n = net(ip, p), sz = size(p), c = r.host(n, p);
    if (c === ip) return null;
    return { q: `Host A uses ${ip}/${p}. Which host can Host A reach without sending the packet to its default gateway?`,
      correct: [c, `It lies between ${n2ip(n + 1)} and ${n2ip(n + sz - 2)}, the same /${p} subnet as Host A.`],
      wrong: [1, -1, 2, -2].map((k) => [r.host(n + sz * k, p), `It belongs to ${n2ip(n + sz * k)}/${p}, a different subnet, so the traffic goes through the gateway.`]),
      explanation: `A host delivers directly only inside its own subnet. ${blockText(ip, p)} Host A's subnet is ${n2ip(n)}-${n2ip(n + sz - 1)}; anything outside it goes to the default gateway.` };
  } });
  def({ id: "validhost", name: "Assignable address", fmt: "scenario", make(r) {
    const p = r.pick([22, 23, 25, 26, 27, 28, 29, 30]), n = net(r.ip(), p), sz = size(p), b = n + sz - 1;
    // in subnets shorter than /24, .0 and .255 can be ordinary hosts: a favourite exam trap
    const trap = p < 24 && r.chance(0.7), v = trap ? n + 256 * r.ri(1, sz / 256 - 1) - r.ri(0, 1) : ip2n(r.host(n, p));
    return { d: trap ? 3 : 2, q: `Which address can be assigned to a server in ${n2ip(n)}/${p}?`,
      correct: [n2ip(v), trap ? `It looks like a network or broadcast address, but in a /${p} it is an ordinary host address inside the block.` : "It is inside the subnet and is neither the network nor the broadcast address."],
      wrong: [[n2ip(n), "This is the network address."], [n2ip(b), "This is the broadcast address."], [n2ip(b + r.ri(2, 3)), `It belongs to the next subnet (${n2ip(b + 1)}/${p}).`], [n2ip(n - 2), "It belongs to the previous subnet."]],
      explanation: `${n2ip(n)}/${p} spans ${n2ip(n)}-${n2ip(b)}, so hosts can use ${n2ip(n + 1)}-${n2ip(b - 1)}.${p < 24 ? " Only the first and last address of the whole block are reserved, not every .0 and .255." : ""}` };
  } });
  def({ id: "edgehost", name: "First and last usable host", make(r) {
    const p = r.pick([19, 20, 21, 22, 23, 25, 26, 27, 28, 29]), ip = r.hostIn(p), n = net(ip, p), b = n + size(p) - 1, last = r.chance(0.5);
    if (ip2n(ip) === (last ? b - 1 : n + 1)) return null; // the host cannot own the gateway address
    return { q: `The standard is to give the ${last ? "last" : "first"} usable address of each subnet to the default gateway. Which gateway address should host ${ip}/${p} use?`,
      correct: last ? [n2ip(b - 1), "One below the broadcast address."] : [n2ip(n + 1), "One above the network address."],
      wrong: last ? [[n2ip(b), "This is the broadcast address."], [n2ip(b - 2), "Valid, but not the last usable address."], [n2ip(b + 1), "This is the next subnet's network address."], [n2ip(n + 1), "This is the first usable address."]]
        : [[n2ip(n), "This is the network address."], [n2ip(n + 2), "Valid, but not the first usable address."], [n2ip(n - 1), "This is the broadcast address of the previous subnet."], [n2ip(b - 1), "This is the last usable address."]],
      explanation: `${blockText(ip, p)} The subnet is ${n2ip(n)}-${n2ip(b)}: first usable ${n2ip(n + 1)}, last usable ${n2ip(b - 1)}.` };
  } });
  def({ id: "fit", name: "Smallest subnet for N hosts", fmt: "scenario", tags: ["subnetting", "vlsm"], make(r) {
    const p = r.ri(20, 29), max = 2 ** (32 - p) - 2, min = 2 ** (31 - p) - 1, N = r.chance(0.35) ? r.pick([min, max]) : r.ri(min, max), h = 32 - p;
    return { q: `A new VLAN needs addresses for ${fmt(N)} interfaces, gateway included. Which is the longest prefix (smallest subnet) that is large enough?`,
      correct: [`/${p}`, `/${p} provides ${fmt(max)} usable addresses; /${p + 1} provides only ${fmt(min - 1)}.`],
      wrong: [[`/${p + 1}`, `Only ${fmt(min - 1)} usable addresses: too small.`], [`/${p - 1}`, `Large enough, but /${p} already fits, so this wastes half of the block.`], [`/${p - 2}`, "Large enough, but far bigger than needed."], ...(p < 29 ? [[`/${p + 2}`, `Only ${fmt(2 ** (30 - p) - 2)} usable addresses: far too small.`]] : [])],
      explanation: `Find the smallest h with 2^h - 2 >= ${fmt(N)}. h = ${h} gives ${fmt(max)}, h = ${h - 1} gives only ${fmt(min - 1)}. Prefix = 32 - ${h} = /${p}.` };
  } });
  def({ id: "subnetcount", name: "Subnets and hosts after borrowing", make(r) {
    const b = r.pick([16, 20, 22, 23, 24, 24, 24]), k = r.ri(1, Math.min(6, 30 - b)), n = b + k, s = 2 ** k, h = 2 ** (32 - n) - 2, nn = n2ip(net(r.ip(), b)), T = (x, y) => `${fmt(x)} subnet${x === 1 ? "" : "s"}, ${fmt(y)} usable hosts each`;
    return { q: `${nn}/${b} is divided into equal /${n} subnets. What is the result?`, correct: [T(s, h), `${k} borrowed bits: 2^${k} = ${fmt(s)}; ${32 - n} host bits: 2^${32 - n} - 2 = ${fmt(h)}.`],
      wrong: [[T(s / 2, h), "One borrowed bit was missed."], [T(s, h + 2), "The network and broadcast addresses were not subtracted."], [T(s * 2, h), "One borrowed bit too many was counted."], [T(s, h * 2 + 2), "One host bit too many was counted."]],
      explanation: `Subnets = 2^(${n} - ${b}) = ${fmt(s)}. Usable hosts = 2^(32 - ${n}) - 2 = ${fmt(h)}.` };
  } });
  def({ id: "nextnet", name: "Next subnet", make(r) {
    const p = r.pick([19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30]), n = net(r.ip(), p), sz = size(p);
    return { q: `${n2ip(n)}/${p} is in use. What is the next consecutive /${p} network?`, correct: [n2ip(n + sz), `The current block ends at ${n2ip(n + sz - 1)}; the next one starts right after it.`],
      wrong: [[n2ip(n + sz - 1), "This is the broadcast address of the current subnet."], [n2ip(n + sz / 2), "This is the middle of the current subnet."], [n2ip(n + sz * 2), "This skips one subnet."], [n2ip(n + sz + 1), "This is the first host of the next subnet, not its network address."]],
      explanation: `A /${p} contains ${fmt(sz)} addresses, so networks start every ${fmt(sz)} addresses. ${n2ip(n)} + ${fmt(sz)} = ${n2ip(n + sz)}, one above the current broadcast address.` };
  } });
  def({ id: "vlsm", name: "VLSM allocation", d: 3, fmt: "scenario", tags: ["vlsm"], make(r) {
    const root = net(r.ip(), 24), depts = r.some(["Sales", "Engineering", "Guest Wi-Fi", "Servers", "Voice", "Cameras", "Printers"], 3);
    const needs = [r.ri(40, 120), r.ri(20, 60), r.ri(3, 28)].sort((a, b) => b - a), pf = needs.map(fit);
    if (new Set(needs).size < 3) return null;
    let cur = root; const s = pf.map((p) => { const x = cur; cur += size(p); return [x, p]; });
    if (cur - root > 256) return null;
    const t = r.pick([1, 2]), [a, p] = s[t], list = s.map((x) => `${n2ip(x[0])}/${x[1]}`);
    const wrong = [[`${n2ip(a + size(p))}/${p}`, "This leaves an unused gap after the previous subnet."], [`${n2ip(root)}/${p}`, "The start of the block is already used by the largest subnet."], [`${n2ip(a)}/${p + 1}`, `Too small: a /${p + 1} has only ${2 ** (31 - p) - 2} usable addresses.`], [`${n2ip(a)}/${p - 1}`, "Larger than required, so it is not the smallest suitable subnet."]];
    return { exhibit: `Block: ${n2ip(root)}/24\n${depts.map((d, i) => `${G.h.pad(d, 14)}${needs[i]} addresses`).join("\n")}`,
      q: `Subnets are allocated back to back from the start of the block, largest requirement first, each with the smallest suitable size. Which subnet does ${depts[t]} receive?`,
      correct: [list[t], `It starts right after ${list[t - 1]}.`], wrong,
      explanation: `Size each subnet (${needs.map((N, i) => `${N} needs /${pf[i]}`).join(", ")}), then place them in order: ${list.join(", ")}.` };
  } });
  def({ id: "borrow", name: "Bits to borrow for N subnets", fmt: "scenario", make(r) {
    const k = r.ri(2, 5), N = r.ri(2 ** (k - 1) + 1, 2 ** k), b = k > 3 ? r.pick([16, 20, 22]) : r.pick([16, 20, 24, 24]), p = b + k, nn = n2ip(net(r.ip(), b));
    return { q: `A company must split ${nn}/${b} into at least ${N} equal subnets while keeping them as large as possible. Which prefix length should it use?`,
      correct: [`/${p}`, `${k} borrowed bits give ${2 ** k} subnets; ${k - 1} would give only ${2 ** (k - 1)}.`],
      wrong: [[`/${p - 1}`, `Only ${2 ** (k - 1)} subnets: not enough.`], [`/${p + 1}`, "Enough subnets, but each one is half the possible size."], [`/${p + 2}`, "Borrows two bits more than needed."], ...(k > 2 ? [[`/${p - 2}`, `Only ${2 ** (k - 2)} subnets: not enough.`]] : [])], pad: [[`/${p + 3}`, "Borrows three bits more than needed."]],
      explanation: `Find the smallest n with 2^n >= ${N}: n = ${k} (${2 ** k} subnets). New prefix = ${b} + ${k} = /${p}, with ${fmt(2 ** (32 - p) - 2)} usable hosts per subnet.` };
  } });
  def({ id: "summary", name: "Route summarization", d: 3, fmt: "scenario", obj: ["11:1.6", "11:3.3", "20:1.3"], tags: ["summarization"], make(r) {
    const k = r.ri(1, 4), c = 2 ** k, t = c * r.ri(0, 256 / c - 1), pre = r.pick([`10.${r.ri(0, 250)}`, `172.${r.ri(16, 31)}`, "192.168"]), p = 24 - k, S = (o, x) => `${pre}.${o}.0/${x}`;
    const nets = Array.from({ length: c }, (_, i) => S(t + i, 24)), txt = c > 4 ? `${nets[0]} through ${nets[c - 1]}` : nets.join(", ");
    const up = n2ip(net(`${pre}.${t}.0`, p - 1));
    return { q: `Which single route summarizes exactly these networks: ${txt}?`, correct: [S(t, p), `${c} aligned /24 networks share the first ${p} bits.`],
      wrong: [[S(t, p + 1), `Covers only ${c / 2} of the ${c} networks.`], [`${up}/${p - 1}`, "Covers all of them, but also networks that are not in the list."], [S(t + c - 1, 24), "This is only the last network of the range."], [S(t + (t + c < 256 ? c : -c), p), "Right size, wrong block: it covers the neighboring range."]],
      explanation: `${c} contiguous /24 networks = 2^${k}, so shorten the prefix by ${k}: /${p}. The first network (${t}) is a multiple of ${c}, so the block is aligned and the summary is exact.` };
  } });
  def({ id: "binary", name: "Binary and decimal octets", d: 1, obj: ["11:1.6"], tags: ["binary"], make(r) {
    const v = r.chance(0.4) ? r.pick([128, 192, 224, 240, 248, 252, 254]) : r.ri(1, 254), bin = v.toString(2).padStart(8, "0"), sum = [...bin].map((b, i) => (b === "1" ? 2 ** (7 - i) : 0)).filter(Boolean).join(" + ");
    const ex = `Bit values from left to right: 128, 64, 32, 16, 8, 4, 2, 1. ${bin} = ${sum}${sum === String(v) ? "" : " = " + v}.`;
    return r.chance(0.5) ? { q: `Convert the decimal octet ${v} to 8-bit binary.`, prompt: "8 bits:", kb: "num", answer: [bin], explanation: ex } : { q: `Convert the binary octet ${bin} to decimal.`, prompt: "Decimal:", kb: "num", answer: [String(v)], explanation: ex };
  } });
  def({ id: "twohosts", name: "Pick the valid hosts", tags: ["subnetting", "multi"], fmt: "scenario", make(r) {
    const p = r.pick([22, 23, 25, 26, 27, 28, 29]), n = net(r.ip(), p), b = n + size(p) - 1, a = r.host(n, p), c = r.host(n, p); if (a === c) return null;
    const ok = `Inside ${n2ip(n + 1)}-${n2ip(b - 1)}.`;
    return { q: `Which two addresses can be assigned to hosts in the subnet ${n2ip(n)}/${p}?`, correct: [[a, ok], [c, ok]],
      wrong: [[n2ip(n), "This is the network address."], [n2ip(b), "This is the broadcast address."], [n2ip(b + r.ri(2, 4)), "This belongs to the next subnet."], [n2ip(n - r.ri(2, 4)), "This belongs to the previous subnet."]],
      explanation: `The subnet spans ${n2ip(n)}-${n2ip(b)}. Remove the first (network) and last (broadcast) address: hosts use ${n2ip(n + 1)}-${n2ip(b - 1)}.` };
  } });
  def({ id: "overlap", name: "Overlapping subnets", d: 3, fmt: "troubleshooting", make(r) {
    const p = r.pick([22, 23, 25, 26, 27]), n = net(r.ip(), p), q2 = p + r.ri(1, 2), a = net(r.host(n, p), q2), sz = size(p);
    const o = [1, 2, -1, -2].map((k) => { const x = n + k * sz; return [`${n2ip(x)}/${p}`, `It covers ${n2ip(x)}-${n2ip(x + sz - 1)}, entirely outside the existing subnet.`]; });
    return { q: `R1 already has an interface in ${n2ip(n)}/${p}. Adding which subnet to another interface makes IOS report that the addresses overlap?`,
      correct: [`${n2ip(a)}/${q2}`, `It is contained in ${n2ip(n)}-${n2ip(n + sz - 1)}.`], wrong: o,
      explanation: `Two subnets overlap when one contains the other's network address. ${n2ip(n)}/${p} runs to ${n2ip(n + sz - 1)}, and ${n2ip(a)}/${q2} lies inside that range. IOS rejects it with '% ${n2ip(a)} overlaps with ...'.` };
  } });
  def({ id: "private", name: "Private, public and special addresses", group: "Subnetting", d: 1, obj: ["11:1.7", "20:1.3"], tags: ["private"], make(r) {
    const priv = () => r.pick([`10.${r.ri(0, 255)}.${r.ri(0, 255)}.${r.ri(1, 254)}`, `172.${r.ri(16, 31)}.${r.ri(0, 255)}.${r.ri(1, 254)}`, `192.168.${r.ri(0, 255)}.${r.ri(1, 254)}`]);
    const pub = [[`172.${r.pick([15, 32, 33, 40, 48])}.${r.ri(0, 255)}.${r.ri(1, 254)}`, "The private 172 range is only 172.16.0.0-172.31.255.255."], [`192.${r.pick([167, 169, 178])}.${r.ri(1, 250)}.${r.ri(1, 254)}`, "Only 192.168.0.0/16 is private."], [`11.${r.ri(0, 255)}.${r.ri(0, 255)}.${r.ri(1, 254)}`, "The private range is 10.0.0.0/8; 11.x.x.x is public."], [`${r.pick([8, 9, 23, 52])}.${r.ri(1, 250)}.${r.ri(1, 250)}.${r.ri(1, 254)}`, "This is globally routable space."], [`169.254.${r.ri(1, 254)}.${r.ri(1, 254)}`, "169.254.0.0/16 is link-local (APIPA), not RFC 1918 private space."]];
    const c = priv(); return { q: "Which address belongs to the RFC 1918 private ranges?", correct: [c, "It falls inside 10.0.0.0/8, 172.16.0.0/12 or 192.168.0.0/16."], wrong: pub,
      explanation: "RFC 1918 ranges: 10.0.0.0/8, 172.16.0.0/12 (172.16-172.31) and 192.168.0.0/16. The /12 is the usual trap: 172.15.x.x and 172.32.x.x are public." };
  } });

  /* ---- wildcard masks (security) ---- */
  const acl = { group: "Security", domain: "11:5", obj: ["11:5.6", "20:4.6"], related: ["n:acl"], tags: ["acl", "wildcard"], fmt: "config" };
  def({ ...acl, id: "wildcard", name: "Wildcard masks", make(r) {
    const p = r.ri(12, 30), n = n2ip(net(r.ip(), p));
    return { q: `Enter the wildcard mask that matches exactly the network ${n} ${r.chance(0.5) ? m(p) : "/" + p} in an ACL entry.`, prompt: "Wildcard mask:", kb: "ip", answer: [wc(p)],
      explanation: `Subtract the subnet mask from 255.255.255.255: 255.255.255.255 - ${m(p)} = ${wc(p)}. Zero bits must match, one bits are ignored.` };
  } });
  def({ ...acl, id: "aclentry", name: "Standard ACL entry for a subnet", d: 3, make(r) {
    const p = r.pick([20, 21, 22, 23, 25, 26, 27, 28, 29]), n = n2ip(net(r.ip(), p)), num = r.ri(1, 99), L = (x) => `access-list ${num} permit ${n}${x}`;
    return { q: `Which entry permits exactly the hosts of ${n}/${p}?`, correct: [L(" " + wc(p)), `${wc(p)} is the inverse of ${m(p)}.`],
      wrong: [[L(" " + m(p)), "A subnet mask is used where a wildcard mask is required."], [L(" " + wc(p - 1)), `Matches twice as many addresses (a /${p - 1}).`], [L(" " + wc(p + 1)), `Matches only half of the subnet (a /${p + 1}).`], [L(""), "Without a wildcard, a standard ACL entry matches the single host address."]],
      explanation: `Wildcard = 255.255.255.255 - ${m(p)} = ${wc(p)}. It leaves ${32 - p} host bits free, which is exactly ${fmt(size(p))} addresses.` };
  } });
  def({ ...acl, id: "aclrange", name: "What does this wildcard match?", d: 3, make(r) {
    const p = r.pick([20, 21, 22, 23, 25, 26, 27, 28, 29]), n = net(r.ip(), p), sz = size(p), inn = r.host(n, p);
    return { exhibit: `access-list ${r.ri(1, 99)} permit ${n2ip(n)} ${wc(p)}`, fmt: "output", q: "Which source address does this entry permit?", correct: [inn, `It is inside ${n2ip(n)}-${n2ip(n + sz - 1)}.`],
      wrong: [[r.host(n + sz, p), "It is above the matched range."], [r.host(n - sz, p), "It is below the matched range."], [r.host(n + 2 * sz, p), "It is two blocks above the matched range."], [r.host(n + 3 * sz, p), "It is outside the matched range."]],
      explanation: `Add the wildcard to the address to get the end of the range: ${n2ip(n)} + ${wc(p)} = ${n2ip(n + sz - 1)}. The entry permits every source from ${n2ip(n)} to ${n2ip(n + sz - 1)}.` };
  } });
})();
