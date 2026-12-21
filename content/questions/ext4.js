/* Extension pack 4: IP Connectivity (domain 3) and IP Services (domain 4). Original content. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const P = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: "11:3", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const PM = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => multi({ id, domain: "11:3", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const V = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: "11:4", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const VM = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => multi({ id, domain: "11:4", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });

  /* ---------- 3.1 / 3.2 routing table and forwarding ---------- */
  P("IP-043", ["11:3.1", "20:3.1"], 1, "output", "In the route entry 'O 10.1.1.0/24 [110/20] via 10.0.0.2, 00:05:12, GigabitEthernet0/0', what does the value 110 represent?",
    ["The OSPF cost", "The administrative distance", "The number of hops", "The route age in seconds"], [1],
    ["The cost is the second number (20).", "The first number in brackets is the administrative distance; 110 is OSPF's default.", "OSPF does not use hop count.", "The age is the 00:05:12 timestamp."],
    "A route entry shows [AD/metric]. AD ranks the trustworthiness of the source; the metric ranks paths within one protocol.");
  P("IP-044", ["11:3.1", "20:3.1"], 1, "output", "What does the code 'S*' next to 0.0.0.0/0 in the routing table mean?",
    ["A static route that is a candidate default route", "An OSPF summary route that is advertised by an ABR", "A connected network on one of the router interfaces", "A route that was learned through the EIGRP protocol"], [0],
    ["S marks a static route, and the asterisk marks the candidate default.", "OSPF routes carry the letter O.", "Connected networks use C.", "EIGRP routes use D."],
    "The 'gateway of last resort' is derived from the starred route. Without one, packets to unknown destinations are dropped.");
  P("IP-045", ["11:3.1"], 1, "output", "Which routing table codes represent directly connected networks and the router's own interface addresses?",
    ["C and L", "S and O", "D and B", "R and E"], [0],
    ["C is connected and L is a local /32 host route for the interface address.", "S is static and O is OSPF.", "D is EIGRP and B is BGP.", "R is RIP and E is EGP."],
    "IOS XE installs both a C route (the subnet) and an L route (the interface address as /32).");
  P("IP-046", ["11:3.2", "20:3.1"], 2, "concept", "A router has routes to the same destination from several sources. What is the order of decision?",
    ["Longest prefix, then lowest AD, then lowest metric", "Lowest metric, then longest prefix, then lowest AD", "Lowest AD, then longest prefix, then lowest metric", "Highest AD, then shortest prefix"], [0],
    ["The most specific prefix always wins first; AD compares routes with the same prefix length; metric compares routes of the same protocol.", "Metric is not compared across different prefixes.", "AD never overrides a longer prefix.", "Higher AD is less trusted."],
    "Forwarding follows the longest-match rule. AD and metric only break ties between routes for the identical prefix.");
  P("IP-047", ["11:3.2", "11:3.3"], 2, "scenario", "R1 has a static route 10.0.0.0/8 (AD 1) and an OSPF route 10.1.1.0/24 (AD 110). A packet is destined to 10.1.1.55. Which route is used?",
    ["The static route, because its AD is lower", "The OSPF route, because it has the longer prefix", "Both routes, load balanced", "Neither, because the sources differ"], [1],
    ["AD is not compared when prefixes differ.", "A /24 is more specific than a /8, so it wins regardless of AD.", "Load balancing needs equal prefixes and metrics.", "The routing table can hold routes from different sources."],
    "Longest prefix match comes before administrative distance in forwarding decisions.");
  P("IP-048", ["11:3.2", "20:3.1"], 2, "concept", "OSPF has two paths to the same prefix, each with an identical total cost. What does the router do by default?",
    ["Installs only the path whose neighbor has the lower router ID", "Installs both paths and load balances (up to the maximum-paths limit)", "Discards both routes because the tie cannot be resolved", "Installs only the path that has the higher bandwidth"], [1],
    ["Router ID is not used to break path ties.", "Equal-cost multipath installs several routes, up to 4 by default.", "Equal paths are valid.", "Bandwidth is already reflected in cost."],
    "Use 'maximum-paths' under the OSPF process to change the number of equal-cost routes installed.");
  /* 3.3 static routing */
  P("IP-049", ["11:3.3", "20:3.2"], 1, "config", "Which command creates a static route to 192.168.2.0/24 through the next hop 10.0.0.2?",
    ["ip route 192.168.2.0 255.255.255.0 10.0.0.2", "ip route 10.0.0.2 192.168.2.0 255.255.255.0", "route static 192.168.2.0/24 10.0.0.2", "ip static 192.168.2.0 10.0.0.2"], [0],
    ["Syntax: ip route <network> <mask> <next hop>.", "The order of arguments is wrong.", "This is not a real IOS command.", "This is not a real IOS command."],
    "A static route can use the next-hop IP, the exit interface or both. Verify with 'show ip route static'.");
  P("IP-050", ["11:3.3"], 1, "config", "Which command configures an IPv4 default route toward 203.0.113.1?",
    ["ip route 0.0.0.0 0.0.0.0 203.0.113.1", "ip default-gateway 203.0.113.1", "ip route 255.255.255.255 0.0.0.0 203.0.113.1", "ip route default 203.0.113.1"], [0],
    ["A route with prefix and mask all zeros matches every destination.", "'ip default-gateway' is for devices that are not routing.", "That is a host route to the broadcast address.", "This is not valid IOS syntax."],
    "The default route has the shortest possible prefix (/0) and is used only when nothing more specific matches.");
  P("IP-051", ["11:3.3"], 2, "config", "Which mask is used in a static host route to the single address 192.168.9.9?",
    ["255.255.255.0", "255.255.255.255", "255.255.0.0", "0.0.0.0"], [1],
    ["That matches a whole /24.", "A /32 mask matches exactly one address.", "That matches a /16.", "That is a default route."],
    "Host routes (/32) are used to steer traffic to a specific device, for example to force a path through a firewall.");
  P("IP-052", ["11:3.3", "20:3.2"], 3, "scenario", "On a multi-access Ethernet link, which static route form is generally preferred?",
    ["Only the exit interface, such as 'ip route 10.5.0.0 255.255.0.0 Gi0/1'", "The next-hop IP address (optionally with the interface)", "A route pointing at the router's own address", "A route with a metric of 0 and no next hop"], [1],
    ["With only the interface, the router ARPs for every destination, which burdens the network.", "A next-hop address lets the router resolve one neighbor MAC address.", "Pointing at itself would create a loop.", "There is no such concept in static routing."],
    "Interface-only static routes suit point-to-point links. On Ethernet specify the next hop.");
  P("IP-053", ["11:3.3", "20:3.2"], 3, "troubleshooting", "The route 'ip route 10.5.0.0 255.255.0.0 172.16.9.2' is configured, but it does not appear in 'show ip route'. The router has no route to 172.16.9.2. Why?",
    ["The next hop is unreachable, so the static route is not installed", "Static routes need an administrative distance of 110 to be installed", "OSPF must be enabled on the router first", "The mask 255.255.0.0 is not a valid mask for a static route"], [0],
    ["A static route is installed only if its next hop is resolvable through another route or connected network.", "The default AD is 1.", "No dynamic routing protocol is needed for a static route.", "255.255.0.0 is a valid mask."],
    "Make the next hop reachable (correct address, interface up, connected subnet) and the route appears.");
  P("IP-054", ["11:3.3", "20:3.2"], 2, "config", "Which command configures an IPv6 default route toward 2001:db8:ffff::1?",
    ["ipv6 route ::/0 2001:db8:ffff::1", "ip route ::/0 2001:db8:ffff::1", "ipv6 route 0.0.0.0/0 2001:db8:ffff::1", "ipv6 default-gateway 2001:db8:ffff::1"], [0],
    ["The IPv6 default prefix is ::/0.", "'ip route' is IPv4.", "0.0.0.0/0 is IPv4.", "This is not the routing command."],
    "Remember to enable 'ipv6 unicast-routing' so the router forwards IPv6 packets; without it the router acts only as an IPv6 host.");
  P("IP-055", ["11:3.3", "20:3.2"], 3, "scenario", "A backup ISP link should be used only when the primary static default route fails. Which configuration is correct?",
    ["Two default routes with the same administrative distance", "A second default route with a higher AD, for example 200", "A second default route that is given an AD of 0", "A default route that points to a /32 host route"], [1],
    ["Equal AD would load balance.", "A floating static route with higher AD stays unused until the primary disappears.", "AD 0 is reserved for connected networks.", "A /32 is not a default route."],
    "Example: 'ip route 0.0.0.0 0.0.0.0 198.51.100.1 200'. Pair it with IP SLA tracking if the primary can fail without the link going down.");
  /* 3.4 OSPF */
  order({ id: "IP-056", domain: "11:3", obj: ["11:3.4", "20:3.3"], difficulty: 2, format: "concept", q: "Arrange the OSPF neighbor states in the order they are reached on a broadcast network.",
    items: ["Down", "Init", "2-Way", "ExStart", "Exchange", "Loading", "Full"],
    explanation: "Neighbors move from Down to Init when a Hello is received, 2-Way when they see themselves in each other's Hello, then synchronize databases through ExStart, Exchange and Loading before reaching Full." });
  P("IP-057", ["11:3.4", "20:3.3"], 2, "concept", "What are the default OSPF Hello and Dead intervals on a broadcast Ethernet network?",
    ["5 and 20 seconds", "10 and 40 seconds", "30 and 120 seconds", "60 and 180 seconds"], [1],
    ["Those are not the OSPF defaults.", "Broadcast and point-to-point networks use 10/40.", "30/120 applies to non-broadcast networks.", "Those are not OSPF defaults."],
    "Hello and Dead intervals must match between neighbors. The Dead interval is four times the Hello interval by default.");
  PM("IP-058", ["11:3.4", "20:3.3"], 2, "troubleshooting", "Which TWO parameters must match for two OSPF routers to become neighbors on a shared segment?",
    ["Hello and Dead intervals", "The OSPF process ID configured on each router", "Area ID", "The router ID, which must be identical on both routers", "The OSPF cost configured on the interface"], [0, 2],
    ["Mismatched timers prevent adjacency.", "The process ID is locally significant.", "Neighbors must be in the same area on the link.", "Router IDs must be unique, not identical.", "Costs may differ."],
    "Other requirements: same subnet and mask, same authentication, same MTU (for full adjacency), compatible network type and stub flags.");
  P("IP-059", ["11:3.4", "20:3.3"], 2, "config", "Which network statement enables OSPF on interfaces in 10.1.1.0/24 in area 0?",
    ["network 10.1.1.0 0.0.0.255 area 0", "network 10.1.1.0 0.0.0.0 area 0", "network 10.1.1.0/24 area 0", "network 10.1.1.0 area 0 mask 0.0.0.255"], [0],
    ["OSPF network statements use wildcard masks.", "A 0.0.0.0 wildcard matches only an interface whose address is exactly 10.1.1.0.", "CIDR notation is not accepted.", "This is not valid IOS syntax."],
    "Any interface whose address falls inside the specified range is enabled in the area. Alternatively use 'ip ospf 1 area 0' on the interface.");
  P("IP-060", ["11:3.4", "20:3.3"], 2, "config", "What does 'passive-interface GigabitEthernet0/2' do under the OSPF process?",
    ["Stops the interface from sending Hellos, but still advertises its network", "Removes the network from OSPF so it is no longer advertised", "Shuts the interface down administratively", "Raises the interface cost to the maximum value"], [0],
    ["No Hellos means no neighbors form, yet the connected network is still advertised.", "The network statement still covers it.", "The interface stays up.", "Cost is unchanged."],
    "Use passive interfaces toward user LANs so routing updates are not exchanged with hosts.");
  P("IP-061", ["11:3.4", "20:3.3"], 3, "scenario", "Two OSPF routers connected by a point-to-point Ethernet link do not need a DR. Which interface command stops the DR/BDR election?",
    ["ip ospf priority 0", "ip ospf network point-to-point", "ip ospf cost 1", "ip ospf hello-interval 5"], [1],
    ["Priority 0 prevents that router from being DR/BDR but the election still occurs.", "A point-to-point network type removes the election and speeds up adjacency.", "Cost does not affect the network type.", "Timers are not related to election."],
    "Set the same network type on both sides. Mismatched types (for example broadcast vs point-to-point) lead to inconsistent behavior.");
  P("IP-062", ["11:3.4", "20:3.3"], 3, "output", "A neighbor stays in EXSTART/EXCHANGE and never reaches FULL. What is a common cause?",
    ["An MTU mismatch between the two interfaces", "Different OSPF process IDs", "A different hostname", "A different interface description"], [0],
    ["Database descriptor packets are dropped when MTUs differ.", "Process IDs are locally significant.", "Hostnames do not matter.", "Descriptions do not matter."],
    "Fix the MTU on both sides (or use 'ip ospf mtu-ignore' as a workaround). Compare the MTU on both routers with 'show interfaces'.",
    { exhibit: "R1# show ip ospf neighbor\nNeighbor ID  Pri  State            Dead Time  Address    Interface\n2.2.2.2        1   EXSTART/DR       00:00:36   10.0.0.2   Gi0/0" });
  P("IP-064", ["11:3.4", "20:3.3"], 3, "output", "A neighbor stays in INIT. What does this state mean?",
    ["Hellos are received from the neighbor, but the router has not seen itself in the neighbor's Hello", "The databases of both routers are fully synchronized", "A DR election is currently in progress on the segment", "Authentication between the routers succeeded"], [0],
    ["INIT means one-way communication so far.", "Synchronized neighbors are FULL.", "Election happens at 2-Way.", "Authentication does not define this state."],
    "Check for ACLs blocking OSPF (protocol 89, 224.0.0.5), authentication or a Layer 2 problem that drops multicast in one direction.");
  P("IP-065", ["11:3.4", "20:3.3"], 3, "scenario", "Two OSPF routers in the same area have the same router ID. What is the typical symptom?",
    ["Neighbors do not form properly and LSAs are mishandled, so routes are missing", "Nothing happens, because router IDs are optional in OSPF", "The two routers become DR and BDR automatically", "The Hello timers adjust themselves to avoid the clash"], [0],
    ["Router IDs must be unique in the OSPF domain.", "Each router needs a unique ID.", "Election depends on priority and ID, but duplicates break the database.", "Timers do not auto-adjust."],
    "Configure a unique router-id and restart the process with 'clear ip ospf process'.");
  P("IP-066", ["11:3.4", "20:3.3"], 3, "scenario", "A network has 100 Mbps, 1 Gbps and 10 Gbps links, and OSPF uses the default reference bandwidth. What is the consequence?",
    ["All links of 100 Mbps or faster get a cost of 1, so OSPF cannot prefer the faster links", "Only the 10 Gbps links are ever used for forwarding", "OSPF refuses to start until the bandwidth is configured", "Costs are doubled automatically for the faster links"], [0],
    ["The default 100 Mbps reference gives cost 1 to anything 100 Mbps or faster.", "Routes use equal cost.", "OSPF starts normally.", "There is no such behavior in NAT or routing."],
    "Raise the reference bandwidth consistently on all routers with 'auto-cost reference-bandwidth 10000'.");
  P("IP-067", ["11:3.4", "20:3.3"], 2, "config", "Which OSPF command advertises a default route into the OSPF domain from an edge router that already has one?",
    ["default-information originate", "network 0.0.0.0 255.255.255.255 area 0", "redistribute connected", "ip default-network"], [0],
    ["This command injects a type 5 default route.", "That enables OSPF on all interfaces, not a default route.", "That redistributes connected subnets.", "Legacy classful command."],
    "The originating router needs its own default route (or use the 'always' keyword).");
  /* 3.5 FHRP */
  P("IP-068", ["11:3.5", "20:3.4"], 1, "concept", "What problem do first hop redundancy protocols solve?",
    ["A single default gateway failure leaving hosts without a path off the subnet", "Duplicate MAC addresses appearing on the same VLAN", "Slow DNS responses for the users of the subnet", "Spanning-tree loops between redundant switches"], [0],
    ["FHRPs give hosts a virtual gateway address shared by redundant routers.", "This is not what the feature is for.", "This is not what the feature is for.", "STP handles loops."],
    "Hosts keep one default gateway (the virtual IP). If the active router fails, the standby takes over the virtual IP and MAC.");
  P("IP-069", ["11:3.5", "20:3.4"], 2, "concept", "Which FHRP is an open standard defined by the IETF?",
    ["HSRP", "VRRP", "GLBP", "DTP"], [1],
    ["HSRP is Cisco proprietary.", "VRRP is defined in RFC 9568.", "GLBP is Cisco proprietary.", "DTP is a trunking protocol."],
    "HSRP and GLBP are Cisco proprietary; VRRP is open and available on multi-vendor networks.");
  P("IP-070", ["11:3.5", "20:3.4"], 2, "concept", "Which FHRP can load balance traffic across several gateways within a single group by giving different virtual MACs to clients?",
    ["HSRP", "VRRP", "GLBP", "ICMP redirect"], [2],
    ["HSRP uses one active router per group.", "VRRP uses one master per group.", "GLBP hands out different virtual MACs to share load.", "ICMP redirect is not an FHRP."],
    "With HSRP or VRRP, load sharing needs multiple groups, for example one group per VLAN with alternating active routers.");
  P("IP-071", ["11:3.5", "20:3.4"], 2, "concept", "What is the default HSRP priority?",
    ["0", "50", "100", "255"], [2],
    ["0 prevents the router from becoming active.", "This is not the default value.", "The default is 100.", "255 is the maximum."],
    "The highest priority wins the active role. Ties are broken by the highest IP address. Preempt is off by default.");
  P("IP-072", ["11:3.5", "20:3.4"], 3, "troubleshooting", "Both HSRP routers show 'Active' for group 10 and hosts see duplicate gateway replies. What is the likely cause?",
    ["The routers cannot exchange HSRP hellos, for example due to a blocked multicast or a trunk issue", "The standby router has a lower priority than the active router", "Preempt is enabled on both of the routers", "The virtual IP is in the wrong address class"], [0],
    ["Without hellos, each router assumes the other has failed.", "Priority differences are normal.", "Preempt does not create two actives.", "IP class is irrelevant."],
    "Check connectivity between the routers, matching group number and version, authentication and any ACL blocking 224.0.0.2/224.0.0.102 UDP 1985.");
  match({ id: "IP-073", domain: "11:3", obj: ["11:3.5", "20:3.4"], difficulty: 2, format: "concept", q: "Match each FHRP with its key characteristic.",
    left: ["HSRP", "VRRP", "GLBP", "FHRP in general"],
    right: ["Cisco proprietary; one active router per group", "Open standard; the highest-priority router is master", "Cisco proprietary; can load balance within one group", "Provides a virtual gateway address for hosts", "Layer 2 loop prevention"], answer: [0, 1, 2, 3],
    explanation: "All FHRPs present a virtual IP and MAC to hosts. HSRP and GLBP are Cisco protocols, VRRP is a standard." });

  /* ---------- 4.1 NAT ---------- */
  V("SVC-030", ["11:4.1", "20:4.3"], 1, "config", "Which command maps the inside host 192.168.1.10 permanently to the public address 203.0.113.10?",
    ["ip nat inside source static 192.168.1.10 203.0.113.10", "ip nat outside source static 192.168.1.10 203.0.113.10", "ip nat pool HOST 192.168.1.10 203.0.113.10", "nat static 192.168.1.10 203.0.113.10"], [0],
    ["Static inside source NAT creates a fixed one-to-one mapping.", "Outside source translates external hosts.", "A pool defines a range, not a mapping.", "This is not a real IOS command."],
    "Static NAT is used for servers that must be reachable from outside through a fixed public address.");
  V("SVC-031", ["11:4.1", "20:4.3"], 2, "config", "Which configuration lets many inside hosts share the public address of interface GigabitEthernet0/1?",
    ["ip nat inside source list 1 interface GigabitEthernet0/1 overload", "ip nat inside source static 192.168.1.0 GigabitEthernet0/1", "ip nat pool PUBLIC GigabitEthernet0/1", "ip nat outside source list 1 overload"], [0],
    ["The 'overload' keyword enables PAT using port numbers.", "A static mapping cannot translate a whole subnet.", "A pool needs address boundaries.", "Outside source is for external addresses."],
    "PAT translates many private addresses to one public address by tracking unique port numbers.");
  V("SVC-032", ["11:4.1", "20:4.3"], 2, "config", "Which interface commands must be applied for NAT to function?",
    ["ip nat inside on the LAN interface and ip nat outside on the WAN interface", "ip nat inside on both of the interfaces of the router", "ip nat outside on the LAN interface and nothing else", "No interface command is needed, because NAT is global"], [0],
    ["The router needs to know which side is inside and outside.", "Both inside would not define an outside.", "The inside side must be defined too.", "Interfaces must be tagged."],
    "Together with the translation rule and an ACL that selects inside hosts, the inside/outside roles complete a NAT configuration.");
  V("SVC-033", ["11:4.1", "20:4.3"], 3, "troubleshooting", "Hosts cannot reach the Internet. 'show ip nat translations' is empty and the configuration contains 'ip nat inside' on Gi0/0 and 'ip nat inside source list 5 interface Gi0/1 overload', but Gi0/1 has no NAT role. What is missing?",
    ["ip nat outside on Gi0/1", "A static route to 10.0.0.0", "ip nat pool", "ip helper-address"], [0],
    ["Gi0/1 must be marked as the outside interface.", "A route is not the reason for no translations.", "A pool is not needed with an interface overload.", "Helper address is for DHCP."],
    "Check roles with 'show ip nat statistics' and confirm that the ACL matches the inside addresses.");
  V("SVC-034", ["11:4.1", "20:4.3"], 3, "scenario", "A dynamic NAT pool holds 4 public addresses and 5 inside hosts try to reach the Internet at the same time. What happens to the 5th host?",
    ["It shares one of the addresses through PAT automatically", "Its traffic is not translated and fails until an address is released", "The router creates a fifth address by itself", "The oldest host is disconnected immediately to free an address"], [1],
    ["Sharing needs the overload keyword.", "Without overload, a pool is one-to-one and runs out.", "Routers cannot invent addresses.", "Translations time out; they are not preempted."],
    "Use 'overload' (PAT) so that many hosts share the pool addresses with different port numbers instead of needing one public address per host.");
  V("SVC-035", ["11:4.1", "20:4.3"], 2, "output", "Which command clears all dynamic NAT translations?",
    ["clear ip nat translation *", "reload nat to restart the translation engine", "no ip nat under the global configuration mode", "clear nat all from privileged EXEC mode"], [0],
    ["This command removes dynamic entries.", "This is not a real IOS command.", "This is not valid IOS syntax.", "This is not valid IOS syntax."],
    "Clearing translations helps after changing a rule; 'show ip nat translations' and 'debug ip nat' aid troubleshooting.");
  /* ---------- 4.2 NTP ---------- */
  V("SVC-036", ["11:4.2"], 1, "config", "Which command makes a router an NTP client of the server 10.1.1.1?",
    ["ntp server 10.1.1.1", "ntp master 10.1.1.1", "clock set 10.1.1.1", "ntp client 10.1.1.1"], [0],
    ["'ntp server' points to the time source.", "'ntp master' makes the device a source.", "'clock set' sets time manually.", "This is not a real IOS command."],
    "Verify with 'show ntp status' and 'show ntp associations'; a synchronized client shows a stratum one higher than its server.");
  fill({ id: "SVC-037", domain: "11:4", obj: ["11:4.2"], difficulty: 2, format: "config", prompt: "R1(config)#",
    q: "Enter the command that makes this router an authoritative NTP server at stratum 3.", answer: ["ntp master 3"],
    explanation: "'ntp master <stratum>' lets a device serve time from its own clock, useful in labs. Clients then synchronize at stratum 4." });
  V("SVC-038", ["11:4.2"], 2, "concept", "Why is consistent time on network devices important?",
    ["It allows log events to be correlated and certificates to validate correctly", "It increases the speed of every interface on the device", "It reduces the size of the routing tables on the routers", "It disables spanning tree on the access switches"], [0],
    ["Accurate timestamps are essential for troubleshooting and security.", "Time does not change speed.", "This is unrelated to the symptom described.", "This is unrelated to the symptom described."],
    "Without synchronized clocks, logs from several devices cannot be aligned and certificates may appear expired.");
  /* ---------- 4.3 DHCP / DNS ---------- */
  order({ id: "SVC-039", domain: "11:4", obj: ["11:4.3", "11:4.6"], difficulty: 1, format: "concept", q: "Arrange the DHCP lease process (DORA) in order.",
    items: ["DHCPDISCOVER (client broadcast)", "DHCPOFFER (server)", "DHCPREQUEST (client)", "DHCPACK (server)"],
    explanation: "Discover, Offer, Request, Acknowledge. The client broadcasts the first message because it has no address yet." });
  V("SVC-040", ["11:4.3", "11:4.6"], 2, "concept", "Which UDP ports does DHCP use for the server and the client?",
    ["UDP 67 (server) and UDP 68 (client)", "UDP 53 and UDP 54", "UDP 161 and UDP 162", "TCP 20 and TCP 21"], [0],
    ["BOOTP/DHCP uses 67 and 68.", "Port 53 is used by DNS.", "161/162 is SNMP.", "20/21 is FTP."],
    "Clients send from UDP 68 to the server's UDP 67. A relay agent forwards the message to the server on UDP 67, and the reply finally reaches the client on UDP 68.");
  V("SVC-041", ["11:4.3", "20:4.4"], 2, "troubleshooting", "A domain's records are fine, but resolvers cannot find which servers answer authoritatively for it. Which record type delegates a zone to its authoritative name servers?",
    ["PTR", "NS", "CNAME", "AAAA"], [1],
    ["PTR is used for reverse lookups of addresses.", "NS records list the authoritative name servers of a zone.", "CNAME defines an alias for another name.", "AAAA maps a name to an IPv6 address."],
    "NS records form the delegation chain used by resolvers: root, then TLD, then the domain's own name servers.");
  V("SVC-042", ["11:4.3"], 1, "config", "Which command tells a router which DNS server to use for name resolution?",
    ["ip name-server 8.8.8.8", "ip dns 8.8.8.8", "dns-server 8.8.8.8", "ip resolver 8.8.8.8"], [0],
    ["'ip name-server' configures resolvers.", "This is not valid IOS syntax.", "That is a DHCP pool command.", "This is not valid IOS syntax."],
    "Use 'ip domain lookup' (older syntax 'ip domain-lookup'; enabled by default) to allow name resolution and 'ip domain name' for the local domain.");
  V("SVC-043", ["11:4.3", "20:4.4"], 2, "concept", "A client asks its configured DNS server for www.example.com, and that server queries other servers until it finds the answer. What is this server's role?",
    ["Recursive resolver", "Root hint only", "DHCP relay", "Authoritative server for every domain"], [0],
    ["A recursive resolver performs the full lookup on behalf of the client.", "Root servers only refer to others.", "DHCP relay forwards DHCP messages.", "No server is authoritative for all domains."],
    "Stub resolvers on clients ask a recursive resolver, which iterates through root, TLD and authoritative servers and caches the results.");
  /* ---------- 4.4 SNMP ---------- */
  V("SVC-044", ["11:4.4", "20:5.4"], 2, "concept", "Which SNMP version sends community strings in clear text and has no encryption?",
    ["SNMPv1/v2c", "SNMPv3 authPriv", "SNMPv3 authNoPriv", "Every version"], [0],
    ["v1 and v2c authenticate only by community string.", "authPriv encrypts.", "authNoPriv authenticates but does not encrypt.", "SNMPv3 offers security options."],
    "SNMPv3 adds user-based security (authentication and privacy). Use it where possible.");
  V("SVC-045", ["11:4.4", "20:5.4"], 2, "concept", "What is a MIB in SNMP?",
    ["A hierarchical database of managed objects identified by OIDs", "A type of encryption key used to protect agent messages", "A syslog severity level used in log messages", "A kind of ACL that limits which managers may poll"], [0],
    ["The MIB defines the variables an agent exposes.", "This is not an encryption key.", "This is not a syslog concept.", "This is not an ACL."],
    "A network management system queries OIDs such as interface counters, CPU and temperature from the agent.");
  V("SVC-046", ["11:4.4", "20:5.4"], 2, "config", "Which command gives a management station read-only SNMP access using the community 'monitor'?",
    ["snmp-server community monitor RO", "snmp-server community monitor RW", "snmp-server host monitor", "snmp community monitor read"], [0],
    ["RO allows get operations only.", "RW also permits set operations.", "That defines a trap receiver.", "This is not valid IOS syntax."],
    "Use read-write communities sparingly, as they allow configuration changes, and protect every community with an ACL or move to SNMPv3.");
  V("SVC-047", ["11:4.4", "20:5.4"], 3, "concept", "An NMS must retrieve a large interface table efficiently from many routers using SNMPv2c. Which operation reduces the number of request-response exchanges?",
    ["Get-request for each OID", "GetBulk-request", "Set-request", "Trap"], [1],
    ["One request per OID is slow for large tables.", "GetBulk retrieves many table rows in a single request.", "Set-request modifies a value rather than reading it.", "A trap is an unsolicited notification from the agent."],
    "SNMPv2c and v3 added GetBulk; v1 relies on GetNext walks, which are chatty on big tables.");
  /* ---------- 4.5 syslog ---------- */
  V("SVC-048", ["11:4.5", "20:5.6"], 1, "config", "Which command sends log messages to a syslog server at 10.1.1.5?",
    ["logging host 10.1.1.5", "syslog server 10.1.1.5", "snmp-server host 10.1.1.5", "logging console 10.1.1.5"], [0],
    ["'logging host' forwards messages.", "This is not valid IOS syntax.", "That is SNMP.", "That controls console logging."],
    "Default destinations are the console and, when enabled, a buffer. Remote logging keeps a persistent copy.");
  V("SVC-049", ["11:4.5", "20:5.6"], 2, "config", "Which command adds the date and time with millisecond precision to log messages?",
    ["service timestamps log datetime msec", "clock timestamps on, entered in global configuration", "logging time msec, entered in global configuration", "ntp timestamps log msec, entered in global configuration"], [0],
    ["This global command enables timestamps in logs.", "This is not valid IOS syntax.", "This is not valid IOS syntax.", "This is not valid IOS syntax."],
    "Time-stamped logs combined with NTP allow reliable incident timelines across devices; milliseconds help order rapid event sequences.");
  V("SVC-050", ["11:4.5", "20:5.6"], 2, "concept", "Where are messages stored when 'logging buffered' is configured?",
    ["In the router's RAM, lost after a reload", "In NVRAM, where it is kept permanently after reloads", "On the remote syslog server that is defined with logging host", "In flash memory next to the IOS image"], [0],
    ["The buffer lives in RAM.", "NVRAM holds startup configuration.", "That is 'logging host'.", "Flash holds IOS images."],
    "View buffered messages with 'show logging'; the buffer is in RAM, so use a syslog server when logs must survive a reload.");
  /* ---------- 4.6 DHCP configuration ---------- */
  V("SVC-051", ["11:4.6", "20:1.7"], 1, "config", "Which DHCP pool command provides clients with their default gateway?",
    ["default-router 192.168.10.1", "gateway 192.168.10.1", "ip default-gateway 192.168.10.1", "dns-server 192.168.10.1"], [0],
    ["'default-router' sets the gateway option.", "This keyword is not valid inside a DHCP pool.", "That is for non-routing devices.", "That sets DNS."],
    "A basic pool contains the network statement, default-router, dns-server and optionally lease; clients then receive full IP settings automatically.");
  V("SVC-052", ["11:4.6", "20:1.7"], 1, "config", "Which interface command makes a router obtain its IPv4 address from a DHCP server?",
    ["ip address dhcp", "ip dhcp client", "dhcp enable", "ip helper-address dhcp"], [0],
    ["'ip address dhcp' turns the interface into a DHCP client.", "This is not valid IOS syntax.", "This is not valid IOS syntax.", "This is not valid IOS syntax."],
    "This is common on branch routers whose WAN interface receives its address from the ISP; if the server supplies a default router, a default route with administrative distance 254 is installed as well.");
  V("SVC-053", ["11:4.6", "20:1.7"], 2, "concept", "Why is a DHCP relay agent needed when the DHCP server sits in another subnet?",
    ["Client broadcasts are not forwarded by routers", "DHCP uses TCP, which routers cannot forward", "Clients cannot use UDP outside their own subnet", "Routers cannot read or process DHCP messages at all"], [0],
    ["The relay converts the broadcast into a unicast to the server.", "DHCP uses UDP.", "Clients do use UDP.", "Routers can process them via relay."],
    "The relay adds its interface address (giaddr) so the server selects a pool for the client subnet.");
  V("SVC-054", ["11:4.6", "20:1.7"], 2, "output", "Which command lists the IP addresses a router has leased and the matching MAC addresses?",
    ["show ip dhcp binding", "show ip dhcp pool", "show dhcp lease", "show arp dhcp"], [0],
    ["Bindings list leased addresses and client IDs.", "The pool command shows usage statistics.", "That shows client leases on the device itself.", "This is not valid IOS syntax."],
    "'show ip dhcp conflict' lists addresses detected as already in use, and 'show ip dhcp binding' lists the active leases with client IDs.");
  V("SVC-055", ["11:4.6", "20:1.7"], 3, "troubleshooting", "Clients receive 169.254.x.x addresses on VLAN 30. The DHCP server is on another VLAN, and 'ip helper-address' is missing from the VLAN 30 SVI. What is the fix?",
    ["Add 'ip helper-address <server>' to interface Vlan30", "Change the DHCP lease time on the server pool", "Disable CDP on the VLAN 30 interfaces", "Reduce the OSPF cost of the VLAN 30 interface"], [0],
    ["The relay is needed on the SVI receiving client broadcasts.", "Lease time does not solve missing relay.", "CDP is unrelated.", "OSPF is unrelated."],
    "Also verify the server has a pool for the VLAN 30 subnet and a route back to it; the relay address (giaddr) selects the correct pool.");
  /* ---------- 4.7 QoS ---------- */
  match({ id: "SVC-056", domain: "11:4", obj: ["11:4.7"], difficulty: 2, format: "concept", q: "Match each QoS function with its description.",
    left: ["Classification", "Marking", "Queuing", "Congestion avoidance"],
    right: ["Identifying which traffic belongs to which class", "Setting a value such as DSCP in the packet header", "Scheduling packets to leave an interface in a defined order", "Dropping some packets early to prevent a full queue", "Limiting the rate of a flow by discarding excess"], answer: [0, 1, 2, 3],
    explanation: "QoS tools: classify, mark, queue, police or shape, and avoid congestion (for example WRED)." });
  V("SVC-057", ["11:4.7"], 3, "concept", "Which statement about policing and shaping is correct?",
    ["Shaping buffers excess traffic and delays it; policing drops or remarks excess traffic", "Policing buffers all of the traffic and delays it", "Shaping works only on traffic in the inbound direction", "Both of them always increase the latency of the flow"], [0],
    ["Shaping smooths bursts at the cost of delay; policing enforces a rate immediately.", "Policing does not buffer.", "Shaping is usually applied outbound.", "Policing adds no delay."],
    "Shape toward a provider that polices; police to protect a link from excessive flows.");
  V("SVC-058", ["11:4.7"], 2, "concept", "Where should the QoS trust boundary normally be placed?",
    ["As close to the source as possible, such as the access switch or IP phone", "Only at the core, where all traffic is aggregated", "Only on the Internet edge router of the company", "Nowhere, since markings from all devices are always trusted"], [0],
    ["Markings from untrusted hosts can be abused.", "Waiting until the core lets untrusted markings traverse the network.", "Too late for internal traffic.", "Users could mark everything high priority."],
    "Mark and trust at the edge so priorities are consistent end to end; re-mark or ignore markings from untrusted ports and devices.");
  V("SVC-059", ["11:4.7"], 3, "concept", "Which set matches Cisco guidelines for good voice quality?",
    ["One-way delay up to 150 ms, jitter up to 30 ms, loss under 1%", "Delay up to 1 s, jitter up to 500 ms, loss under 10%", "Delay under 5 ms, no jitter, no loss", "Any values, since voice uses TCP"], [0],
    ["These are the standard targets.", "Far too lax.", "Unrealistically strict.", "Voice media uses UDP."],
    "Voice needs priority treatment (LLQ) and small packets, while bulk traffic can tolerate delay.");
  V("SVC-060", ["11:4.7"], 3, "concept", "What does WRED do?",
    ["Randomly drops packets as a queue fills to avoid synchronized TCP retransmissions", "Marks every packet of every flow as EF", "Blocks all UDP traffic when the queue is full", "Converts TCP sessions to UDP to reduce delay"], [0],
    ["Early random drops reduce tail drop effects.", "Marking is a different function.", "WRED does not block protocols.", "No protocol conversion."],
    "Weighted Random Early Detection avoids global synchronization and favors higher-priority classes.");
  /* ---------- 4.8 SSH ---------- */
  fill({ id: "SVC-061", domain: "11:4", obj: ["11:4.8"], difficulty: 1, format: "config", prompt: "R1(config)#",
    q: "Enter the command that generates the RSA keys needed for SSH (accept the default prompts).", answer: ["crypto key generate rsa", "crypto key generate rsa modulus 2048", "crypto key generate rsa modulus 3072", "crypto key generate rsa modulus 4096", "crypto key generate rsa general-keys", "crypto key generate rsa general-keys modulus 2048", "crypto key generate rsa general-keys modulus 4096"],
    explanation: "SSH needs a hostname, a domain name and RSA keys. A modulus of at least 2048 bits is recommended; SSHv2 requires at least 768." });
  V("SVC-062", ["11:4.8"], 2, "config", "Which command forces the router to accept only SSH version 2?",
    ["ip ssh version 2", "ssh only 2", "transport input ssh2", "crypto ssh 2"], [0],
    ["This global command sets the version.", "This is not valid IOS syntax.", "This is not valid IOS syntax.", "This is not valid IOS syntax."],
    "Verify with 'show ip ssh'. Also limit VTY access with 'transport input ssh' so that Telnet is refused on the management lines.");
  fill({ id: "SVC-063", domain: "11:4", obj: ["11:4.8"], difficulty: 1, format: "config", prompt: "R1(config-line)#",
    q: "On line vty 0 15, enter the command that allows only SSH sessions.", answer: ["transport input ssh"],
    explanation: "'transport input ssh' blocks Telnet on the VTY lines. Combine it with 'login local' and a local user." });
  V("SVC-064", ["11:4.8"], 2, "troubleshooting", "An administrator types 'crypto key generate rsa' and receives a message that the key cannot be generated without a domain name. What must be configured?",
    ["ip domain-name example.local", "ip name-server", "ip http server", "enable secret"], [0],
    ["The key name uses hostname.domain.", "A DNS server is not needed for key naming.", "HTTP is not needed.", "The secret does not create keys."],
    "Configure the hostname and the domain name before generating keys, because the RSA key pair is named hostname.domain-name.");
  /* ---------- 4.9 TFTP / FTP ---------- */
  V("SVC-065", ["11:4.9"], 2, "concept", "Which statement describes FTP compared with TFTP?",
    ["FTP is connection-oriented and supports user authentication; TFTP is not", "TFTP uses TCP port 21 and supports user logins", "FTP uses UDP port 69 and has no authentication", "Both of them encrypt the transferred data by default"], [0],
    ["FTP uses TCP (port 21 control) and logins; TFTP uses UDP 69 without authentication.", "TFTP uses UDP 69.", "FTP uses TCP.", "Neither encrypts."],
    "For secure transfer use SFTP or SCP, which run over SSH; FTP sends credentials in clear text and TFTP has no authentication.");
  V("SVC-066", ["11:4.9"], 1, "config", "Which command backs up the running configuration to a TFTP server?",
    ["copy running-config tftp:", "copy tftp: running-config", "backup tftp", "backup running-config tftp"], [0],
    ["The source comes first, the destination second.", "That restores a configuration from TFTP.", "This is not valid IOS syntax.", "Obsolete or unrelated."],
    "Document the server address and file name when prompted, and confirm that the server is reachable. The legacy 'write network' form is obsolete; use copy.");
  V("SVC-067", ["11:4.9"], 2, "concept", "How many connections does an FTP session in active mode use?",
    ["One TCP connection for control and one for data", "Only one UDP connection", "Three TCP connections", "No connections, since FTP is connectionless"], [0],
    ["FTP separates control (port 21) and data (port 20 in active mode).", "FTP uses TCP.", "The session does not use three connections.", "FTP is connection-oriented."],
    "In passive mode, the data connection uses a server-chosen high port, which makes it friendlier to client-side firewalls and NAT.");
})();
