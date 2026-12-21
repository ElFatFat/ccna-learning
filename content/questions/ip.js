/* Domain 3 (v1.1): IP Connectivity. Includes v2.0-only items (OSPFv3, domain "20:3"). Original questions. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:3";

  single({ id: "IP-001", domain: D, obj: ["11:3.1", "20:3.1"], difficulty: 1, format: "output",
    exhibit: "O    10.1.2.0/24 [110/65] via 10.0.0.2, 00:10:21, GigabitEthernet0/1",
    q: "In this routing table entry, what does the value 65 represent?",
    options: ["The administrative distance of OSPF", "The OSPF cost (metric) to reach the network", "The number of seconds since the route was learned", "The maximum number of equal-cost paths"], answer: [1],
    why: ["The administrative distance is the first number in brackets (110).", "The second number in brackets is the metric; for OSPF it is the cumulative interface cost.", "The age of the route is 00:10:21, shown after the next hop.", "The entry shows one next hop and no path count."],
    explanation: "The format is [administrative distance/metric]. 110 identifies OSPF as the source and 65 is the total cost of the path to 10.1.2.0/24.", related: ["g:AD", "g:Metric"] });

  match({ id: "IP-002", domain: D, obj: ["11:3.1", "20:3.1"], difficulty: 1, format: "output",
    q: "Match each routing table code with its meaning.",
    left: ["C", "L", "S", "O"],
    right: ["Directly connected network", "Local /32 route for a router interface address", "Manually configured static route", "Learned through OSPF", "Learned through EIGRP"],
    answer: [0, 1, 2, 3],
    explanation: "C marks connected networks, L marks the local interface address as a /32 host route, S is static and O is OSPF. EIGRP routes are labeled D, which is why that distractor is wrong." });

  single({ id: "IP-003", domain: D, obj: ["11:3.1", "11:3.2", "20:3.1"], difficulty: 2, format: "output",
    exhibit: "R1# show ip route\nGateway of last resort is 203.0.113.1 to network 0.0.0.0\n\nS*   0.0.0.0/0 [1/0] via 203.0.113.1\n     10.0.0.0/8 is variably subnetted, 3 subnets, 3 masks\nC       10.1.1.0/24 is directly connected, GigabitEthernet0/0\nL       10.1.1.1/32 is directly connected, GigabitEthernet0/0\nO       10.2.0.0/16 [110/20] via 10.1.1.2, 00:03:11, GigabitEthernet0/0",
    q: "How will R1 forward a packet destined to 8.8.8.8?",
    options: ["It is dropped because no specific route exists", "It is sent to 10.1.1.2 because OSPF has a lower metric", "It is sent to 203.0.113.1 using the default route", "It is sent out Gi0/0 as a connected route"], answer: [2],
    why: ["The default route 0.0.0.0/0 matches every destination that has no more specific route.", "The OSPF route is 10.2.0.0/16 and does not match 8.8.8.8.", "The default route (gateway of last resort) is the only match, so the next hop is 203.0.113.1.", "The connected network is 10.1.1.0/24, which does not include 8.8.8.8."],
    explanation: "A router uses the longest matching prefix. 0.0.0.0/0 has a prefix length of 0, so it is used only when nothing more specific matches. The 'S*' code marks a static route that is a candidate default." });

  single({ id: "IP-004", domain: D, obj: ["11:3.2", "20:3.1"], difficulty: 2, format: "output",
    exhibit: "R1# show ip route\nO  10.1.0.0/16   [110/30] via 192.168.1.2\nO  10.1.1.0/24   [110/40] via 192.168.2.2\nO  10.1.1.128/25 [110/50] via 192.168.3.2\nS* 0.0.0.0/0     [1/0]   via 192.168.4.2",
    q: "Through which next hop does R1 forward a packet destined to 10.1.1.200?",
    options: ["192.168.1.2", "192.168.2.2", "192.168.4.2", "192.168.3.2"], answer: [3],
    why: ["The /16 matches but is less specific than other matching routes.", "The /24 matches but the /25 is more specific.", "The default route matches all addresses but has the shortest prefix.", "10.1.1.200 is inside 10.1.1.128/25 (.128-.255), the longest matching prefix, so its next hop is used even though its metric is higher."],
    explanation: "Forwarding is decided by longest prefix match first. Metric and administrative distance are compared only between routes to the same prefix.", related: ["n:routing"] });

  single({ id: "IP-005", domain: D, obj: ["11:3.2", "20:3.1"], difficulty: 3, format: "scenario",
    exhibit: "R1# show ip route\nS   10.5.0.0/16 [1/0]   via 192.168.1.2\nO   10.5.5.0/24 [110/20] via 192.168.2.2",
    q: "R1 receives a packet for 10.5.5.9. A colleague argues that the static route should be used because 1 is lower than 110. Which statement is correct?",
    options: ["The static route is used because administrative distance is evaluated before prefix length", "The OSPF route is used because the /24 is a longer match than the /16", "Both routes are used and traffic is load-balanced", "The packet is dropped because the routes conflict"], answer: [1],
    why: ["Administrative distance only arbitrates between routes with the same prefix and length.", "The /24 is the longest prefix that contains 10.5.5.9, so it wins regardless of AD.", "Load balancing applies to equal-cost routes with identical prefixes.", "Different prefixes never conflict; both coexist in the table."],
    explanation: "Order of preference: longest prefix match, then lowest administrative distance (between sources for the same prefix), then lowest metric (within one protocol)." });

  single({ id: "IP-006", domain: D, obj: ["11:3.2"], difficulty: 2, format: "scenario",
    q: "A router learns the prefix 172.16.4.0/24 from OSPF, from RIP, and from a static route configured with an administrative distance of 115. Which source is installed in the routing table?",
    options: ["The static route", "The RIP route", "All three, for load balancing", "The OSPF route"], answer: [3],
    why: ["The static route's AD of 115 is higher than OSPF's 110.", "RIP has a default AD of 120, the highest of the three.", "Only routes with the best AD are installed; there is no load balancing across protocols.", "OSPF has the default AD of 110, which is the lowest of 110, 115 and 120."],
    explanation: "For identical prefixes, the router installs the route with the lowest administrative distance. Default values: connected 0, static 1, EIGRP 90, OSPF 110, RIP 120.", related: ["g:AD"] });

  fill({ id: "IP-007", domain: D, obj: ["11:3.1", "11:3.4", "20:3.1"], difficulty: 2, format: "scenario", prompt: "Total OSPF cost:",
    q: "With the default OSPF reference bandwidth (100 Mbps), a route crosses two FastEthernet links and one GigabitEthernet link before reaching the destination network. Enter the total OSPF cost to that network (digits only).",
    answer: ["3"],
    explanation: "Cost = reference bandwidth / interface bandwidth with a minimum of 1. FastEthernet = 100/100 = 1 and GigabitEthernet = 100/1000 = 0.1 rounded up to 1, so the total over three links is 3. This is why the reference bandwidth should be raised in modern networks.", related: ["g:Metric"] });

  single({ id: "IP-008", domain: D, obj: ["11:3.1", "20:3.1"], difficulty: 2, format: "output",
    exhibit: "R1# show ip route 172.16.20.5\nRouting entry for 172.16.20.0/24\n  Known via \"ospf 1\", distance 110, metric 41, type intra area\n  Last update from 10.0.12.2 on GigabitEthernet0/2, 00:00:44 ago\n  Routing Descriptor Blocks:\n  * 10.0.12.2, from 2.2.2.2, 00:00:44 ago, via GigabitEthernet0/2\n      Route metric is 41, traffic share count is 1",
    q: "Which statement about forwarding a packet to 172.16.20.5 is correct?",
    options: ["R1 sends it out Gi0/2 to next hop 10.0.12.2", "R1 sends it to the router with router ID 10.0.12.2", "R1 drops it because the metric is above 40", "R1 uses the route only if its administrative distance is 0"], answer: [0],
    why: ["The descriptor block shows the next hop 10.0.12.2 reached via Gi0/2.", "2.2.2.2 is the router ID of the advertising router; 10.0.12.2 is the next-hop interface IP.", "There is no metric ceiling that would cause drops in OSPF.", "Administrative distance 0 applies to connected networks only."],
    explanation: "'show ip route <address>' displays the route used for a specific destination: protocol, AD, metric, next hop and exit interface." });

  fill({ id: "IP-009", domain: D, obj: ["11:3.3", "20:3.2"], difficulty: 1, format: "config", prompt: "R1(config)#",
    q: "Enter the command that creates an IPv4 default route using next hop 192.0.2.1.",
    answer: ["ip route 0.0.0.0 0.0.0.0 192.0.2.1"],
    explanation: "A default route matches every destination: network 0.0.0.0 with mask 0.0.0.0. It is used as the gateway of last resort when no more specific route exists.", related: ["n:routing"] });

  single({ id: "IP-010", domain: D, obj: ["11:3.3", "20:3.2"], difficulty: 2, format: "config",
    q: "Which command creates a static route to 172.16.50.0/24 using next hop 10.0.0.2?",
    options: ["ip route 172.16.50.0 255.255.255.0 10.0.0.2", "ip route 172.16.50.0 0.0.0.255 10.0.0.2", "ip route 10.0.0.2 172.16.50.0 255.255.255.0", "ip route 172.16.50.0/24 10.0.0.2"], answer: [0],
    why: ["Network, subnet mask, then next hop is the correct IOS syntax.", "A wildcard mask is used by ACLs and OSPF network statements, not by static routes.", "The destination network must come before the next hop.", "IOS IPv4 static routes need a dotted-decimal mask, not CIDR notation."],
    explanation: "Syntax: ip route <destination> <subnet mask> {next-hop | exit-interface} [administrative distance]. Remember to configure the return route on the other router." });

  single({ id: "IP-011", domain: D, obj: ["11:3.3", "20:3.2"], difficulty: 2, format: "scenario",
    q: "A backup static route to 10.20.0.0/16 must be used only when the OSPF-learned route to the same prefix disappears. Which administrative distance should be configured on the static route?",
    options: ["1", "90", "109", "130"], answer: [3],
    why: ["The default AD of 1 is lower than OSPF, so the static route would always win.", "90 is lower than OSPF's 110, so it would be preferred.", "109 is still lower than 110.", "A value higher than 110 keeps the static route hidden until OSPF's route is removed."],
    explanation: "A floating static route has an AD higher than the primary route's source so it only enters the routing table when the primary route is withdrawn.", related: ["l:lab-static-floating"] });

  single({ id: "IP-012", domain: D, obj: ["11:3.3", "20:3.2"], difficulty: 2, format: "config",
    q: "Which command creates a host route to the single address 203.0.113.25 via next hop 10.0.0.1?",
    options: ["ip route 203.0.113.25 255.255.255.0 10.0.0.1", "ip route 203.0.113.25 0.0.0.0 10.0.0.1", "ip route 203.0.113.0 255.255.255.255 10.0.0.1", "ip route 203.0.113.25 255.255.255.255 10.0.0.1"], answer: [3],
    why: ["A /24 mask would create a network route for 203.0.113.0/24 (and is an invalid host bit pattern).", "A mask of 0.0.0.0 makes a default-style route.", "The /32 mask is correct but the destination address is wrong.", "A host route uses the exact address with mask 255.255.255.255 (/32)."],
    explanation: "A host route has a /32 mask. Because it is the longest possible prefix, it overrides any broader route to the same address." });

  single({ id: "IP-013", domain: D, obj: ["11:3.3", "20:3.2", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show running-config | include ip route\nip route 10.2.5.0 255.255.255.0 192.168.1.2\n\nR1# show ip interface brief\nGigabitEthernet0/0   192.168.2.1   YES manual up   up\n\nR1# show ip route 10.2.5.0\n% Network not in table",
    q: "The static route is configured, but it does not appear in the routing table. What is the cause?",
    options: ["Static routes require an administrative distance to be installed", "The next hop 192.168.1.2 is not in any connected network of R1", "The destination mask must be 255.255.0.0", "The interface Gi0/0 must be configured as passive"], answer: [1],
    why: ["The default AD of 1 is applied automatically.", "R1's only interface is on 192.168.2.0/24, so the next hop cannot be resolved and the route is not installed.", "The mask matches the intended /24; a different mask would change the destination, not the install condition.", "Passive interfaces apply to routing protocols, not static routes."],
    explanation: "A static route is installed only if its next hop is reachable through a route in the table (usually a connected network) or its exit interface is up. Check that the next hop belongs to a connected subnet." });

  single({ id: "IP-014", domain: D, obj: ["11:3.3", "20:3.2"], difficulty: 2, format: "config",
    q: "Which command creates an IPv6 default route to the next hop 2001:db8:12::2?",
    options: ["ip route ::/0 2001:db8:12::2", "ipv6 route 0.0.0.0 0.0.0.0 2001:db8:12::2", "ipv6 route ::/0 2001:db8:12::2", "ipv6 default-gateway 2001:db8:12::2"], answer: [2],
    why: ["The 'ip route' command is for IPv4.", "IPv6 routes use prefix/length notation, not IPv4-style masks.", "::/0 matches every IPv6 destination and the command is 'ipv6 route'.", "'default-gateway' is used on Layer 2 switches without routing and is not an IPv6 router command."],
    explanation: "IPv6 static routes use 'ipv6 route <prefix>/<length> <next-hop>' and require 'ipv6 unicast-routing' to forward IPv6 traffic.", related: ["n:ipv6"] });

  fill({ id: "IP-015", domain: D, obj: ["11:3.3", "20:3.2"], difficulty: 3, format: "config", prompt: "R1(config)#",
    q: "R1 must reach 2001:db8:2::/64 through neighbor FE80::2, which is reachable out GigabitEthernet0/1. Enter the full IPv6 static route command.",
    answer: ["ipv6 route 2001:db8:2::/64 gigabitethernet0/1 fe80::2", "ipv6 route 2001:db8:2::/64 gigabitethernet 0/1 fe80::2", "ipv6 route 2001:db8:2::/64 gi0/1 fe80::2", "ipv6 route 2001:db8:2::/64 g0/1 fe80::2"],
    explanation: "A link-local next hop is only meaningful on one link, so the exit interface must be specified: 'ipv6 route <prefix> <interface> <link-local next hop>'." });

  multi({ id: "IP-016", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "concept",
    q: "Which TWO parameters must match on two routers for them to form an OSPF neighbor adjacency on a shared Ethernet segment?",
    options: ["Area ID", "OSPF process ID", "Hello and dead timers", "Router ID", "Interface priority"], answer: [0, 2],
    why: ["Neighbors must agree on the area for the shared subnet.", "The process ID is locally significant and may differ.", "Mismatched timers prevent hellos from being accepted.", "Router IDs must be unique; matching IDs cause problems.", "Priority only influences DR election and may differ."],
    explanation: "Adjacency requirements: same subnet and mask, same area, matching hello/dead intervals, matching authentication, same stub flags, unique router IDs and MTU consistency for the database exchange.", related: ["n:ospf"] });

  single({ id: "IP-017", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "output",
    exhibit: "R3# show ip ospf neighbor\nNeighbor ID   Pri  State       Dead Time  Address     Interface\n1.1.1.1       100  FULL/DR     00:00:33   10.0.0.1    Gi0/0\n2.2.2.2       90   FULL/BDR    00:00:31   10.0.0.2    Gi0/0\n4.4.4.4       1    2WAY/DROTHER 00:00:36  10.0.0.4    Gi0/0",
    q: "R3 and R4 are both DROTHER routers on this segment. Why is the neighbor state with 4.4.4.4 two-way and not full?",
    options: ["It is a misconfiguration; both routers must be restarted", "DROTHERs only form full adjacencies with the DR and BDR", "The hello timers are mismatched", "R4's priority is too low to exchange databases"], answer: [1],
    why: ["The state is normal and requires no restart.", "To limit adjacencies on a multi-access segment, routers that are neither DR nor BDR stay in 2-WAY with each other.", "A hello mismatch would prevent the neighbor from appearing at all.", "Priority affects the election only; the state is a result of roles."],
    explanation: "DR/BDR election reduces the number of adjacencies. Every router forms a full adjacency with the DR and BDR; DROTHER-to-DROTHER stays at 2-WAY, which is healthy." });

  single({ id: "IP-018", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "scenario",
    exhibit: "Router  Priority  Router ID\nR1      100       1.1.1.1\nR2      100       2.2.2.2\nR3      50        9.9.9.9\nR4      0         8.8.8.8",
    q: "All four routers join the same Ethernet segment at the same time. Which routers become DR and BDR?",
    options: ["R3 (DR) and R2 (BDR)", "R1 (DR) and R2 (BDR)", "R2 (DR) and R1 (BDR)", "R3 (DR) and R4 (BDR)"], answer: [2],
    why: ["R3's priority 50 is lower than R1 and R2, so it is not elected despite the highest router ID.", "R1 and R2 tie on priority, then the higher router ID (2.2.2.2) wins the DR role, not R1.", "Highest priority is 100 on R1 and R2; R2 has the higher router ID and becomes DR, R1 becomes BDR.", "R4 has priority 0 and can never be DR or BDR."],
    explanation: "Election: highest priority wins, ties broken by highest router ID, and priority 0 makes a router ineligible.", related: ["g:DR"] });

  single({ id: "IP-019", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 3, format: "scenario",
    q: "R1 is the DR on a LAN segment. A new router R5 with OSPF priority 255 is connected and fully establishes adjacencies. What is the result?",
    options: ["R5 immediately becomes the DR because of its higher priority", "R1 stays the DR until it fails or its OSPF process is restarted", "R5 becomes the BDR and R1 is demoted to DROTHER", "The segment re-elects after exactly 40 seconds"], answer: [1],
    why: ["OSPF DR election does not preempt a working DR.", "The election is non-preemptive: an existing DR keeps its role even if a router with a higher priority joins.", "The BDR would already exist and keeps its role; R1 would not be demoted.", "The dead interval does not trigger a new election while the DR is healthy."],
    explanation: "To make a new router DR, either bring the current DR down or clear the OSPF process (clear ip ospf process) after changing priorities.", related: ["l:lab-ospf-dr"] });

  single({ id: "IP-020", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "output",
    exhibit: "R1# show ip interface brief\nGigabitEthernet0/0    10.0.0.1     up up\nGigabitEthernet0/1    192.168.1.1  up up\nLoopback0             1.1.1.1      up up\nLoopback1             172.16.255.1 up up\n\nR1(config)# router ospf 1\n(no router-id command is configured)",
    q: "What router ID does R1 select when OSPF process 1 starts?",
    options: ["192.168.1.1", "10.0.0.1", "172.16.255.1", "1.1.1.1"], answer: [2],
    why: ["It is the highest physical interface, but loopbacks take precedence over physical interfaces.", "This is the lowest-numbered physical interface address and not selected.", "Among loopback interfaces the highest IP address is used (172.16.255.1 > 1.1.1.1).", "1.1.1.1 is a loopback, but it is not the highest loopback address."],
    explanation: "Router ID order: manual 'router-id', then the highest IPv4 address of an active loopback interface, then the highest IPv4 address of an active physical interface." });

  fill({ id: "IP-021", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 1, format: "config", prompt: "R1(config-router)#",
    q: "Enter the command that statically sets the OSPF router ID to 1.1.1.1.",
    answer: ["router-id 1.1.1.1"],
    explanation: "A configured router ID overrides loopback/interface selection. If the process is already running, restart it with 'clear ip ospf process' for the change to take effect." });

  single({ id: "IP-022", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "config",
    exhibit: "R1 interfaces:\n  Gi0/0  192.168.10.5/30\n  Gi0/1  192.168.10.65/26",
    q: "Which command enables OSPF in area 0 only on Gi0/0?",
    options: ["network 192.168.10.0 0.0.0.255 area 0", "network 192.168.10.0 0.0.0.3 area 0", "network 192.168.10.4 0.0.0.3 area 1", "network 192.168.10.4 0.0.0.3 area 0"], answer: [3],
    why: ["The /24 wildcard also matches Gi0/1 (192.168.10.65).", "This range covers 192.168.10.0-3, which does not include Gi0/0 (192.168.10.5).", "This enables the correct interface but in area 1, not area 0.", "The wildcard 0.0.0.3 matches 192.168.10.4-7, which contains only Gi0/0, and the area is correct."],
    explanation: "An OSPF network statement enables OSPF on every interface whose IP address falls inside the range given by network address plus wildcard mask." });

  single({ id: "IP-023", domain: D, obj: ["11:3.4", "20:3.3", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show ip protocols\nRouting Protocol is \"ospf 1\"\n  Router ID 1.1.1.1\n  Routing for Networks:\n    10.0.0.0 0.0.0.255 area 0\n    192.168.1.0 0.0.0.255 area 0\n  Passive Interface(s):\n    GigabitEthernet0/0\n    GigabitEthernet0/1\nR1 Gi0/0 = 10.0.0.1/24 (link to R2)   Gi0/1 = 192.168.1.1/24 (LAN)",
    q: "R1 never forms an OSPF adjacency with R2. What is the problem?",
    options: ["The network statements use the wrong wildcard mask", "Gi0/0 is passive, so R1 sends no OSPF hello packets on the link to R2", "The router ID 1.1.1.1 is not reachable from the neighbor", "Both interfaces must be placed in different OSPF areas"], answer: [1],
    why: ["10.0.0.0 0.0.0.255 matches Gi0/0 correctly.", "A passive interface advertises its network but does not send or accept hellos, so no neighbor can form there.", "Router IDs do not have to be reachable addresses.", "The area is irrelevant to the passive-interface issue."],
    explanation: "Only user-facing LAN interfaces should be passive. Remove it from the link toward the neighbor with 'no passive-interface g0/0'.", related: ["l:ts-ospf-neighbor"] });

  single({ id: "IP-024", domain: D, obj: ["11:3.4", "11:3.2", "20:3.3"], difficulty: 3, format: "scenario",
    q: "An engineer changes the OSPF reference bandwidth with 'auto-cost reference-bandwidth 10000' on one router only, and leaves the others at the default. What is the likely consequence?",
    options: ["All routers automatically learn the new value from the changed router", "Routers compute inconsistent costs, which can lead to suboptimal routing paths", "Adjacencies on that router drop because the reference bandwidth must match", "OSPF automatically falls back to hop count"], answer: [1],
    why: ["The reference bandwidth is a local setting and is not advertised.", "Each router calculates link costs locally, so mismatched values make paths look different on each router.", "Neighbors can form even if the values differ; the command influences only cost calculation.", "OSPF never uses hop count as a metric."],
    explanation: "Configure the same reference bandwidth on every router in the OSPF domain, or set costs manually per interface, to keep path calculation consistent." });

  single({ id: "IP-025", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "config",
    q: "Two routers are connected by a single Ethernet link and no other devices share the segment. Which interface command on both routers avoids a DR/BDR election and speeds up adjacency?",
    options: ["ip ospf priority 255", "ip ospf network point-to-point", "ip ospf cost 1", "ip ospf hello-interval 1"], answer: [1],
    why: ["Priority 255 on both ends still triggers an election.", "Setting the network type to point-to-point removes the DR/BDR election on that link.", "Cost does not affect the election.", "The hello interval changes timing, not the network type, and must match on both ends."],
    explanation: "The default network type on Ethernet is broadcast, which elects a DR and BDR. For two routers on a dedicated link, point-to-point is cleaner: it uses a 10-second hello and has no election.", related: ["n:ospf"] });

  match({ id: "IP-026", domain: D, obj: ["11:3.4", "20:3.3", "20:2.4"], difficulty: 1, format: "output",
    q: "Match each OSPF verification command with the information it primarily provides.",
    left: ["show ip ospf neighbor", "show ip ospf interface brief", "show ip protocols", "show ip route ospf"],
    right: ["Neighbor states, priorities and DR/BDR roles", "Area, cost and state of each OSPF-enabled interface", "Router ID, networks advertised and passive interfaces", "Only the OSPF-learned routes in the routing table", "Contents of the link-state database"],
    answer: [0, 1, 2, 3],
    explanation: "These four commands cover most OSPF verification tasks. 'show ip ospf database' (the distractor) displays the LSDB." });

  single({ id: "IP-027", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 3, format: "concept",
    q: "On an Ethernet segment, which multicast address do DROTHER routers use to send link-state updates to the DR and BDR?",
    options: ["224.0.0.5", "224.0.0.6", "224.0.0.9", "224.0.0.10"], answer: [1],
    why: ["224.0.0.5 (AllSPFRouters) is used for hellos and updates sent by the DR to all routers.", "224.0.0.6 (AllDRouters) reaches only the DR and BDR.", "224.0.0.9 is used by RIPv2.", "224.0.0.10 is used by EIGRP."],
    explanation: "OSPF uses 224.0.0.5 for all OSPF routers and 224.0.0.6 for the DR and BDR. In IPv6 the equivalents are FF02::5 and FF02::6." });

  single({ id: "IP-028", domain: "20:3", obj: ["20:3.3"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show ipv6 ospf\nR1(config)# ipv6 router ospf 1\n%OSPFv3-4-NORTRID: Process 1 could not pick a router-id, please configure manually\n\nR1 interfaces have only IPv6 addresses; no IPv4 address is configured anywhere on the router.",
    q: "An OSPFv3 process on a router with only IPv6 addresses fails to start because it has no router ID. What is the fix?",
    options: ["Enable 'ipv6 unicast-routing' separately on each interface", "Configure a 32-bit router ID manually with the router-id command", "Use OSPFv2 network statements that list the IPv6 prefixes", "Configure area 0 as a stub area on the router"], answer: [1],
    why: ["'ipv6 unicast-routing' is a global command and is not the cause of this message.", "OSPFv3 still uses a 32-bit router ID in IPv4 format, which must be configured manually when no IPv4 address exists.", "OSPFv2 network statements cannot carry IPv6 prefixes.", "Area type is unrelated to the process starting."],
    explanation: "OSPFv3 enables the protocol per interface (ipv6 ospf <pid> area <id>) but retains the 32-bit router ID format. Without an IPv4 address on any interface it must be set explicitly.", related: ["n:ospf"] });

  fill({ id: "IP-029", domain: "20:3", obj: ["20:3.3"], difficulty: 2, format: "config", prompt: "R1(config-if)#",
    q: "Enter the interface command that enables OSPFv3 process 1 for IPv6 in area 0 on this interface.",
    answer: ["ipv6 ospf 1 area 0", "ipv6 ospf 1 area 0.0.0.0", "ospfv3 1 ipv6 area 0", "ospfv3 1 ipv6 area 0.0.0.0"],
    explanation: "OSPFv3 is activated per interface instead of through network statements. The process itself is created with 'ipv6 router ospf 1' (or the address-family model in newer IOS XE)." });

  single({ id: "IP-030", domain: D, obj: ["11:3.5", "20:3.4"], difficulty: 1, format: "concept",
    q: "What is the primary purpose of a first hop redundancy protocol?",
    options: ["Load-balance traffic between VLANs on a single multilayer switch", "Provide a default gateway that survives the failure of a physical router", "Encrypt traffic between the host and its default gateway at Layer 2", "Dynamically assign IP addresses and masks to hosts on the LAN"], answer: [1],
    why: ["FHRPs do not provide inter-VLAN load balancing.", "Hosts use a virtual gateway IP/MAC shared by several routers, so a failure is transparent to them.", "FHRPs do not encrypt traffic.", "Address assignment is done by DHCP."],
    explanation: "Hosts have a single configured default gateway. An FHRP presents a virtual IP address that another router takes over if the active router fails.", related: ["g:FHRP"] });

  single({ id: "IP-031", domain: D, obj: ["11:3.5", "20:3.4"], difficulty: 2, format: "output",
    exhibit: "R1# show standby brief\nInterface  Grp  Pri P State    Active    Standby   Virtual IP\nGi0/0      1    100   Active   local     10.0.0.3  10.0.0.254\n\nR2# show standby brief\nInterface  Grp  Pri P State    Active    Standby   Virtual IP\nGi0/0      1    110   Standby  10.0.0.2  local     10.0.0.254",
    q: "R2 has a higher priority than R1 but is the standby router. Why?",
    options: ["Preemption is not enabled on R2", "The virtual IP is configured incorrectly", "The hello timers do not match", "R1 has a higher IP address, which always overrides priority"], answer: [0],
    why: ["The 'P' column is empty on both routers; without preempt a recovered or newly started router does not take over from the current active router.", "Both routers show the same virtual IP in group 1.", "A timer mismatch would prevent the standby from learning the active router.", "The IP address is only a tie-breaker when priorities are equal."],
    explanation: "HSRP preemption is disabled by default. R1 became active first and keeps the role until it fails. Add 'standby 1 preempt' on R2 to let the higher priority router take over.", related: ["l:lab-hsrp"] });

  single({ id: "IP-032", domain: D, obj: ["11:3.5", "20:3.4"], difficulty: 2, format: "concept",
    q: "Which statement about VRRP is correct?",
    options: ["It is a Cisco-proprietary protocol", "It is an open standard using master and backup roles", "It requires preemption to be enabled manually", "It can only be used on Layer 2 switches"], answer: [1],
    why: ["HSRP is Cisco-proprietary; VRRP is defined by the IETF (RFC 9568).", "VRRP is standardized and elects a master router and one or more backup routers.", "VRRP preempts by default, unlike HSRP.", "VRRP runs on routers and Layer 3 switches."],
    explanation: "VRRP and HSRP provide similar functions: virtual IP, priority-based election. Differences include terminology (master/backup vs active/standby), standardization and default preemption.", related: ["g:VRRP", "g:HSRP"] });

  single({ id: "IP-033", domain: D, obj: ["11:3.5", "20:3.4"], difficulty: 2, format: "topology",
    exhibit: "PC1 ---[ SW1 ]---+--- R1 Gi0/0 10.0.0.2/24 (HSRP active)\n                 +--- R2 Gi0/0 10.0.0.3/24 (HSRP standby)\nHSRP group 1 virtual IP: 10.0.0.1",
    q: "Which default gateway should be configured on PC1?",
    options: ["10.0.0.2", "10.0.0.3", "10.0.0.1", "Both 10.0.0.2 and 10.0.0.3"], answer: [2],
    why: ["That is the real address of R1; failover would break connectivity.", "That is the real address of R2.", "The virtual IP stays with whichever router is active.", "Hosts cannot use two gateways for the same destination in this way."],
    explanation: "Hosts always point to the virtual IP, which moves to the surviving router. This is the whole point of an FHRP." });

  single({ id: "IP-034", domain: D, obj: ["11:3.5", "20:3.4"], difficulty: 3, format: "scenario",
    q: "R1 is the HSRP active router. Its uplink to the WAN fails, but its LAN interface stays up, so it continues to be active and drops user traffic. Which HSRP feature addresses this?",
    options: ["Increasing the hello and hold timers on both routers", "Interface tracking that decrements the priority when the uplink fails", "Configuring a second virtual IP address on the LAN interface", "Disabling preemption on R2 so it cannot take over the role"], answer: [1],
    why: ["Longer timers only delay failure detection.", "Tracking the uplink lowers R1's priority below R2's, so the standby router takes over (with preempt).", "A second virtual IP does not help the active router's lost uplink.", "Disabling preemption would prevent R2 from taking over."],
    explanation: "HSRP only monitors its own interface by default. Object or interface tracking links priority to the health of an upstream path, and preempt must be enabled on the standby router so it can take over." });

  single({ id: "IP-035", domain: D, obj: ["11:3.2", "11:3.1", "20:3.1"], difficulty: 2, format: "output",
    exhibit: "R1# show ipv6 route\nS   ::/0 [1/0]\n     via FE80::1, GigabitEthernet0/0\nO   2001:DB8::/32 [110/20]\n     via FE80::2, GigabitEthernet0/1\nS   2001:DB8:3::/48 [1/0]\n     via FE80::3, GigabitEthernet0/2",
    q: "Which exit interface does R1 use for a packet destined to 2001:db8:3::10?",
    options: ["GigabitEthernet0/0", "GigabitEthernet0/1", "GigabitEthernet0/2", "The packet is dropped because there are two matching specific routes"], answer: [2],
    why: ["That is the default route, which has the shortest prefix.", "The /32 matches but a longer prefix exists.", "2001:db8:3::/48 is the longest matching prefix for the destination.", "Several matching routes are normal; the longest prefix is selected."],
    explanation: "IPv6 forwarding also uses the longest prefix match. The administrative distance of the OSPF route is irrelevant here because the /48 is more specific." });

  single({ id: "IP-036", domain: D, obj: ["11:3.1", "11:3.3", "20:2.4"], difficulty: 2, format: "output",
    exhibit: "R1# ping 172.16.9.1\nType escape sequence to abort.\nSending 5, 100-byte ICMP Echos to 172.16.9.1, timeout is 2 seconds:\nU.U.U\nSuccess rate is 0 percent (0/5)",
    q: "What does the 'U' in the ping output indicate?",
    options: ["The packet was successfully delivered", "A router returned an ICMP destination unreachable message", "The ping timed out without any response", "The packet exceeded its TTL before reaching the destination"], answer: [1],
    why: ["A successful echo is displayed as an exclamation mark (!).", "'U' means an ICMP unreachable was received, typically because a router had no route to the destination.", "A timeout is displayed as a period (.).", "TTL expiry is displayed as '&'."],
    explanation: "Ping symbols: ! success, . timeout, U destination unreachable, M could not fragment, Q source quench. A U often points to a missing route on a router along the path." });

  order({ id: "IP-037", domain: D, obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "concept",
    q: "Arrange the OSPF neighbor states in the order they are normally traversed when an adjacency forms.",
    items: ["Down", "Init", "2-Way", "ExStart", "Exchange", "Loading", "Full"],
    explanation: "Hello packets move a neighbor from Down to Init and, once the router sees its own ID in the neighbor's hello, to 2-Way. On multi-access networks the DR/BDR election occurs then. ExStart/Exchange swap database descriptors, Loading requests missing LSAs, and Full means databases are synchronized.", related: ["n:ospf"] });

  single({ id: "IP-038", domain: D, obj: ["11:3.2", "11:3.4", "20:3.3"], difficulty: 2, format: "scenario",
    q: "A router learns two OSPF routes to 10.8.0.0/16, each with a cost of 20, through different next hops. What happens?",
    options: ["Only the route with the lowest next-hop IP address is installed", "Both routes are installed and traffic is load-balanced across them", "Both routes are rejected until the costs differ", "The router uses one route and keeps the other as a floating route"], answer: [1],
    why: ["The next-hop address is not a tie-breaker in the routing table.", "Equal-cost paths are installed together (up to the maximum-paths value, default 4 on IOS) and traffic is shared per flow/destination.", "OSPF supports equal-cost multipath by design.", "Floating routes depend on a higher administrative distance, not equal cost."],
    explanation: "Equal cost multipath (ECMP) is a basic OSPF feature. In large datacenters ECMP across many spine links is the primary way to use all available bandwidth.", dc: "Leaf-spine fabrics rely on ECMP across all spines; there is no blocked link as in STP." });
})();
