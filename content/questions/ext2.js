/* Extension pack 2: Network Fundamentals (domain 1) - components, topologies, cabling, interface issues, TCP/UDP, private IPv4, client OS, wireless, virtualization, switching. Original content. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:1";
  const S = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: D, obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const M = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => multi({ id, domain: D, obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });

  /* 1.1 Network components */
  S("NF-042", ["11:1.1"], 1, "concept", "Which capability distinguishes a multilayer (Layer 3) switch from a Layer 2 switch?",
    ["It routes between VLANs using switched virtual interfaces and a routing table", "It learns MAC addresses from the source of incoming frames and builds a table", "It supports 802.1Q trunking on its ports so VLANs can cross switches", "It floods broadcast frames to every port of the VLAN except the ingress port"], [0],
    ["A Layer 3 switch performs IP routing in hardware, typically through SVIs.", "Every switch learns MAC addresses.", "Layer 2 switches also support trunks.", "Flooding broadcasts is normal Layer 2 behavior."],
    "A multilayer switch combines switching with routing: it can host SVIs and route between VLANs at wire speed, removing the need for an external router on a stick.");
  S("NF-043", ["11:1.1"], 2, "concept", "A security device sits inline in the traffic path, matches packets against attack signatures and can drop them before they reach the server. What is it?",
    ["An intrusion detection system (IDS) on a SPAN port", "A wireless LAN controller", "A Layer 2 switch with port security", "An intrusion prevention system (IPS)"], [3],
    ["An IDS on a mirror port only alerts; it cannot block live traffic.", "A WLC manages access points.", "Port security limits MAC addresses, not attack signatures.", "An IPS operates inline and can block malicious packets."],
    "IDS is passive and out-of-band; IPS is active and inline. Next-generation firewalls usually embed IPS functions together with application awareness.");
  S("NF-044", ["11:1.1"], 1, "concept", "In a controller-based wireless design, which device centrally manages AP configuration, RF settings and client roaming?",
    ["The core router that forwards packets between the buildings", "The DHCP server that leases addresses to wireless clients", "The wireless LAN controller (WLC)", "The distribution switch that aggregates the access layer uplinks"], [2],
    ["A router forwards packets; it does not manage radio settings.", "DHCP leases addresses only.", "The WLC controls lightweight APs over CAPWAP tunnels.", "A switch only provides connectivity to the APs."],
    "Lightweight APs depend on a WLC for configuration, policy and mobility. The WLC can be a physical appliance, a virtual machine or embedded in a switch.");
  S("NF-045", ["11:1.1", "11:2.6"], 2, "scenario", "A company with 300 access points wants one place to apply WLAN, security and RF changes. Which AP architecture fits best?",
    ["Autonomous APs configured one by one", "Lightweight APs joined to a WLC", "Ad hoc wireless mode", "Wireless repeaters on every floor"], [1],
    ["Autonomous APs each carry their own configuration, which does not scale.", "Lightweight APs download configuration from the WLC, so changes happen once.", "Ad hoc mode connects clients directly and has no central management.", "Repeaters extend coverage but do not centralize management."],
    "Controller-based WLANs trade per-device configuration for centralized management, consistent policy and coordinated radio resource management.");
  S("NF-046", ["11:1.1", "11:1.3"], 2, "concept", "Which PoE standard can deliver up to about 30 W per port from the switch (PSE)?",
    ["IEEE 802.3af (PoE)", "IEEE 802.3at (PoE+)", "IEEE 802.1X", "IEEE 802.3ad"], [1],
    ["802.3af provides up to 15.4 W at the port.", "802.3at (PoE+) provides up to 30 W at the port.", "802.1X is port-based authentication.", "802.3ad is link aggregation (LACP)."],
    "PoE (802.3af) 15.4 W, PoE+ (802.3at) 30 W, and 802.3bt up to 60 or 90 W. Always check the power budget of the switch, not only the per-port value.");
  S("NF-047", ["11:1.1", "11:1.13"], 2, "scenario", "A 24-port switch has 12 hosts connected, all in the default VLAN, and every link runs full duplex. How many collision domains and broadcast domains exist on this switch?",
    ["1 collision domain, 12 broadcast domains", "12 collision domains, 12 broadcast domains", "1 collision domain, 1 broadcast domain", "12 collision domains, 1 broadcast domain"], [3],
    ["Each switch port is its own collision domain, so there is not just one.", "VLANs or routers split broadcast domains; here there is only one VLAN.", "A hub would give one collision domain, a switch does not.", "Every active port is a collision domain (12), and all ports share one VLAN, so there is one broadcast domain."],
    "Switches microsegment collision domains per port. Broadcast domains are split by VLANs or routers, so a single VLAN stays one broadcast domain regardless of the number of ports.");
  S("NF-048", ["11:1.1"], 2, "concept", "What does a next-generation firewall (NGFW) provide that a traditional stateful firewall usually does not?",
    ["Application-level visibility and control, such as blocking one function within a web app", "Tracking TCP connection state to allow only return traffic of permitted sessions", "Filtering packets by source and destination IP address and port number", "Stateless packet filtering at line rate using simple access lists"], [0],
    ["NGFWs identify applications and users and can integrate IPS and URL filtering.", "Stateful inspection is already offered by traditional firewalls.", "Address filtering is basic to every firewall.", "Stateless filtering is what ACLs do."],
    "NGFWs add application awareness, user identity, IPS, malware protection and TLS inspection on top of stateful filtering.");

  /* 1.2 Topologies */
  S("NF-049", ["11:1.2", "20:1.1"], 1, "concept", "In a two-tier (collapsed core) campus design, which two layers are combined into a single tier?",
    ["Access and distribution", "Distribution and core", "Core and WAN edge", "Access and core"], [1],
    ["Access switches stay as their own tier.", "The collapsed core merges the distribution and core functions.", "The WAN edge is a separate module.", "Access and core are not adjacent layers."],
    "Two-tier designs suit small or medium sites: access switches connect to a collapsed core/distribution layer that provides routing and policy.");
  S("NF-050", ["11:1.2"], 2, "concept", "In a three-tier campus design, which layer typically aggregates access switches, applies policy and summarizes routes toward the core?",
    ["Access", "Core", "Distribution", "Edge"], [2],
    ["The access layer connects end devices.", "The core provides fast transport and avoids policy processing.", "The distribution layer aggregates access closets and enforces policy and summarization.", "Edge is not one of the three hierarchical layers."],
    "Access connects endpoints, distribution aggregates and enforces policy (and often routes between VLANs), and core provides high-speed backbone connectivity.");
  M("NF-051", ["11:1.2"], 2, "concept", "Which TWO statements about a spine-leaf topology are correct?",
    ["Every leaf switch connects to every spine switch", "Servers connect directly to the spine switches in the fabric", "Leaf switches are normally linked to each other in a full mesh of cables", "Traffic between hosts on different leaves crosses a spine, giving predictable latency", "Adding capacity always requires replacing the existing core switches"], [0, 3],
    ["This full leaf-to-spine mesh is the defining feature.", "Hosts attach to leaf switches, not spines.", "Leaves do not need links among themselves.", "East-west traffic takes the same path length: leaf, spine, leaf.", "Capacity is scaled by adding spines or leaves."],
    "Spine-leaf is common in data centers. It provides consistent east-west latency and scales horizontally. It is a complementary topic and not a core campus requirement.");
  S("NF-052", ["11:1.2"], 3, "scenario", "A company wants to connect 6 sites over a WAN so that every site has a direct link to every other site. How many point-to-point links does a full mesh require?",
    ["6", "12", "30", "15"], [3],
    ["That is the number of sites, not the links.", "That is 2n, two links per site; a full mesh needs five links at every site.", "That is n x (n-1) counted in both directions.", "A full mesh needs n(n-1)/2 = 6 x 5 / 2 = 15 links."],
    "Full mesh gives redundancy and direct paths but grows quickly in cost. Hub-and-spoke needs only n-1 links but concentrates traffic at the hub.");
  S("NF-053", ["11:1.2"], 1, "concept", "Which description best fits a typical SOHO network?",
    ["A spine-leaf fabric with redundant spines and leaf switches in a data center", "A single integrated device providing routing, switching, wireless and NAT toward the ISP", "A three-tier campus design with dedicated core and distribution routers", "A full-mesh MPLS WAN that joins several large data centers together"], [1],
    ["That is a data center design.", "SOHO networks usually use one small multifunction router with a single ISP uplink.", "That is a large campus design.", "That is a large enterprise WAN design."],
    "SOHO sites are small and cost-sensitive: a single integrated router/switch/AP with NAT and DHCP is typical.");
  S("NF-054", ["11:1.2"], 2, "concept", "Which characteristic is associated with public cloud services?",
    ["The customer owns and maintains all physical hardware", "Resources are provisioned on demand and billed by usage", "Capacity is fixed by the equipment purchased", "It cannot be reached from the Internet"], [1],
    ["That describes on-premises infrastructure.", "On-demand self-service and metered usage are core cloud traits.", "Fixed capacity is typical of on-premises deployments.", "Public cloud services are reachable through the Internet or private connections."],
    "Cloud adds elasticity and pay-per-use. Hybrid designs connect on-premises networks to cloud VPCs/VNets using VPN or dedicated links.");
  S("NF-055", ["11:1.2"], 2, "scenario", "A bank needs a WAN circuit with a contractual latency and availability guarantee between two branches. Which option best fits?",
    ["A consumer broadband Internet connection", "A provider MPLS or leased-line service with an SLA", "A public Wi-Fi hotspot", "A site-to-site VPN over a best-effort Internet link"], [1],
    ["Consumer broadband offers no performance guarantee.", "Private provider services such as MPLS or leased lines usually include SLAs.", "Public Wi-Fi is neither private nor guaranteed.", "An Internet VPN is encrypted but still best effort."],
    "WAN choices trade cost against predictability. Private WAN offers SLAs and QoS; Internet VPNs are cheaper but variable.");

  /* 1.3 Cabling and interfaces */
  S("NF-056", ["11:1.3", "20:1.1"], 1, "scenario", "Two buildings are 25 km apart and need a single fiber link. Which medium is required?",
    ["Cat 6a UTP", "OM3 multimode fiber", "Single-mode fiber", "Cat 5e UTP"], [2],
    ["Copper is limited to 100 m for Ethernet.", "Multimode reaches only a few hundred meters at 10G.", "Single-mode fiber with suitable optics reaches tens of kilometers.", "Cat 5e is limited to 100 m."],
    "Single-mode fiber has a small core and one light path, allowing very long distances. Multimode is cheaper and used within buildings or campuses.");
  S("NF-057", ["11:1.3"], 1, "concept", "What is the maximum recommended length of a twisted-pair copper Ethernet segment (for example 1000BASE-T)?",
    ["55 m", "100 m", "300 m", "1000 m"], [1],
    ["55 m is an upper limit for some 10GBASE-T on Cat 6, not the standard length.", "The standard channel limit is 100 m.", "300 m is typical of multimode fiber at 10G.", "1000 m exceeds copper limits."],
    "Beyond 100 m, signal attenuation and crosstalk cause errors. Use fiber or a repeater/switch to extend distance.");
  S("NF-058", ["11:1.3"], 2, "concept", "Two older switches without Auto-MDIX must be connected port to port with copper. Which cable is needed?",
    ["Straight-through", "Rollover (console)", "Crossover", "Coaxial"], [2],
    ["Straight-through is for unlike devices such as switch-to-router or switch-to-PC.", "A rollover cable is for the console port.", "Like devices (switch-to-switch) need a crossover without Auto-MDIX.", "Coax is not used for this."],
    "Auto-MDIX on modern ports detects the cable type, so either type works. Without it, use a crossover between like devices.");
  M("NF-059", ["11:1.3"], 2, "concept", "Which TWO statements correctly compare multimode and single-mode fiber?",
    ["Multimode has a larger core and is used for shorter distances", "Single-mode fiber is limited to about 550 m", "Single-mode fiber has a smaller core and supports much longer links", "Multimode fiber always uses laser optics at 100 km", "Both types use the same transceivers interchangeably"], [0, 2],
    ["The large core carries multiple light paths and causes modal dispersion over distance.", "That is a multimode figure.", "The small core carries a single mode of light.", "Multimode is limited to short ranges.", "Optics must match the fiber type."],
    "Always match the SFP/transceiver to the fiber: SR for multimode and LR/ER/ZR for single-mode.");
  S("NF-060", ["11:1.3"], 2, "concept", "Which Ethernet media type is described as a shared medium with half-duplex operation and collisions?",
    ["A switched full-duplex link", "A hub-based segment", "A fiber point-to-point link", "A port-channel"], [1],
    ["Switched links are dedicated.", "A hub repeats every signal to all ports, so devices share bandwidth and use CSMA/CD.", "Point-to-point fiber has no collisions.", "A port-channel is a logical bundle of switched links."],
    "Shared Ethernet uses CSMA/CD and is half duplex. Switched point-to-point links are full duplex and collision-free.");
  S("NF-061", ["11:1.3"], 3, "concept", "Which cabling supports 10GBASE-T over the full 100 m distance?",
    ["Cat 5", "Cat 5e", "Cat 6a", "Cat 3"], [2],
    ["Cat 5 supports 100 Mbps.", "Cat 5e is specified for 1 Gbps at 100 m, not for 10GBASE-T.", "Cat 6a (augmented) supports 10G at 100 m.", "Cat 3 supports 10 Mbps."],
    "Category ratings: Cat 5e 1 Gbps, Cat 6 10 Gbps up to about 55 m, Cat 6a 10 Gbps up to 100 m.");

  /* 1.4 Interface issues */
  S("NF-062", ["11:1.4", "20:1.1"], 3, "output", "A port reports collisions on a link that should be full duplex. What does it indicate?",
    ["Excessive traffic that requires QoS", "A duplex mismatch with the far end", "A spanning-tree loop", "A native VLAN mismatch"], [1],
    ["QoS does not cause collisions.", "Late collisions and runts on a supposedly full-duplex link usually mean one side is half duplex.", "Loops cause MAC flapping and high CPU, not collisions.", "A native VLAN mismatch produces CDP/STP warnings, not collisions."],
    "On a full-duplex link no collisions should occur. Late collisions, runts and CRC errors point to a duplex mismatch; make both ends auto or identical.",
    { exhibit: "SW1# show interfaces gi0/3\n  Half-duplex, 100Mb/s\n  12 late collision, 340 runts, 211 CRC" });
  S("NF-063", ["11:1.4"], 2, "output", "What does the status 'GigabitEthernet0/1 is down, line protocol is down' normally point to?",
    ["A problem at the physical layer such as a cable or a shut down far end", "A trunk allowed-VLAN list that omits the native VLAN of the link", "An incorrect default gateway configured on the connected host", "A native VLAN mismatch between the two ends of a trunk link"], [0],
    ["down/down indicates no physical link was detected.", "A trunk allowed-list that omits the native VLAN does not take the physical link down.", "The host's gateway is irrelevant to link state.", "A native VLAN mismatch does not bring a link down."],
    "Interpret the pair: down/down = layer 1; up/down = layer 2 issue (encapsulation, keepalive); administratively down = shutdown command; up/up = operational.");
  S("NF-064", ["11:1.4"], 3, "scenario", "SW1 Fa0/1 is hard-coded to 100 Mbps full duplex. SW2 Fa0/1 is set to auto. What is the most likely result?",
    ["Both ends negotiate 100 Mbps full duplex automatically without errors", "SW2 detects 100 Mbps but falls back to half duplex, creating a duplex mismatch", "The link will not come up at all until both sides are changed", "SW1 changes itself to half duplex to match what SW2 reports"], [1],
    ["Auto-negotiation fails when the partner does not advertise.", "With no negotiation from the fixed side, the auto side senses the speed but defaults to half duplex.", "The link usually comes up, but with errors.", "A hard-coded port does not change by itself."],
    "Hard-coding one side and leaving the other on auto produces a classic duplex mismatch. Configure both sides the same way.");
  S("NF-065", ["11:1.4"], 2, "output", "Which interface counter increments when frames shorter than the 64-byte Ethernet minimum are received?",
    ["Giants", "Runts", "CRC", "Overruns"], [1],
    ["Giants are frames above the maximum size.", "Runts are frames below 64 bytes, often caused by collisions.", "CRC counts frames failing the frame check sequence.", "Overruns count frames the interface could not buffer."],
    "Runts and late collisions point to duplex problems or faulty cabling. Giants may indicate misconfigured MTU or jumbo frames.");
  S("NF-066", ["11:1.4", "20:1.1"], 2, "troubleshooting", "A newly installed fiber link shows link light off on both switches. Each transceiver reports normal Tx power. What should the technician check first?",
    ["The VLAN configuration and allowed list on the trunk", "Whether the transmit and receive strands are crossed or swapped", "The OSPF cost configured on both of the interfaces", "The STP root bridge and the priority of each switch"], [1],
    ["VLANs are irrelevant until the link is up.", "Fiber needs Tx on one end connected to Rx on the other; polarity errors keep the link down.", "OSPF cannot run without a link.", "STP cannot influence the physical link light."],
    "For fiber issues: check polarity (Tx to Rx), connector cleanliness, matching optics and fiber type, and signal levels with 'show interfaces transceiver'.");
  S("NF-067", ["11:1.4"], 1, "output", "An interface shows 'GigabitEthernet0/5 is administratively down'. Which command fixes this?",
    ["no shutdown", "shutdown", "switchport mode access", "speed auto"], [0],
    ["'no shutdown' enables the interface.", "'shutdown' is what put it in that state.", "The mode does not change the admin state.", "Speed does not clear shutdown."],
    "Administratively down means an operator issued 'shutdown'. Enable it with 'no shutdown' in interface configuration mode.");

  /* 1.5 TCP and UDP */
  order({ id: "NF-068", domain: D, obj: ["11:1.5"], difficulty: 1, format: "concept", q: "Arrange the TCP three-way handshake in the correct order.",
    items: ["Client sends SYN", "Server replies SYN-ACK", "Client sends ACK", "Data transfer begins"],
    explanation: "TCP establishes a connection with SYN, SYN-ACK and ACK. Sequence numbers are synchronized in both directions, then data flows reliably." });
  M("NF-069", ["11:1.5"], 2, "concept", "Which TWO features are provided by TCP but not by UDP?",
    ["Sequence numbers with acknowledgements", "Source and destination port numbers", "Flow control through a window size", "A 16-bit checksum", "Multiplexing of applications"], [0, 2],
    ["TCP numbers bytes and acknowledges them.", "Both protocols use ports.", "TCP uses windowing to control the sender rate.", "Both protocols have a checksum.", "Both multiplex applications using ports."],
    "TCP adds reliability, ordering and flow control; UDP is a thin, connectionless datagram service.");
  M("NF-070", ["11:1.5"], 1, "concept", "Which TWO applications commonly rely on UDP?",
    ["Voice over IP media streams", "Secure shell sessions", "DNS queries", "File transfer with FTP", "Telnet sessions to a router"], [0, 2],
    ["Real-time media tolerates loss but not delay.", "SSH uses TCP.", "Most DNS queries are small UDP requests.", "FTP uses TCP.", "Telnet uses TCP port 23."],
    "UDP is used when low overhead or timeliness matters more than reliability: voice, video, DNS, DHCP, TFTP, SNMP, syslog.");
  match({ id: "NF-071", domain: D, obj: ["11:1.5"], difficulty: 1, format: "concept", q: "Match each term with its description.",
    left: ["UDP", "TCP", "TCP window size", "TCP sequence number"],
    right: ["Connectionless service with an 8-byte header", "Reliable, connection-oriented byte stream", "How much unacknowledged data the sender may transmit", "Lets the receiver order bytes and detect missing segments", "Translates names to addresses"], answer: [0, 1, 2, 3],
    explanation: "TCP provides reliability through sequence numbers, acknowledgements and windowing; UDP is a minimal, connectionless datagram service." });
  S("NF-072", ["11:1.5"], 2, "scenario", "A TCP receiver advertises a window size of 0. What should the sender do?",
    ["Retransmit all of the outstanding data immediately at full speed", "Stop sending data until the window opens again", "Switch the session to UDP so no window is needed any more", "Reset the connection and open a new session from the start"], [1],
    ["Retransmitting would not help; the receiver has no buffer space.", "A zero window tells the sender to pause until the receiver advertises more space.", "TCP cannot change into UDP.", "The connection stays valid."],
    "Flow control keeps a fast sender from overwhelming a slow receiver. The window size field in each ACK tells the sender how many bytes may be outstanding.");
  S("NF-073", ["11:1.5"], 2, "concept", "Which TCP flag is used to close a connection gracefully?",
    ["SYN", "FIN", "PSH", "URG"], [1],
    ["SYN opens a connection.", "FIN signals that the sender has no more data; each side closes its half.", "PSH asks for immediate delivery to the application.", "URG marks urgent data."],
    "A graceful close uses FIN/ACK in each direction. RST aborts a connection immediately.");

  /* 1.7 Private addressing */
  S("NF-074", ["11:1.7"], 1, "concept", "Which statement about RFC 1918 addresses is true?",
    ["They are routable on the public Internet", "They must be translated with NAT to reach the Internet", "They are reserved for IPv6 only", "They are assigned by ICANN to each organization"], [1],
    ["Providers filter private ranges on the Internet.", "Private hosts need NAT or a proxy to access public destinations.", "RFC 1918 defines IPv4 private space.", "Anyone can use them internally without registration."],
    "Private IPv4 ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. They conserve public addresses when combined with NAT.");
  fill({ id: "NF-075", domain: D, obj: ["11:1.7"], difficulty: 2, format: "concept", prompt: "Last address:",
    q: "Enter the last address of the private block 172.16.0.0/12.", answer: ["172.31.255.255"],
    explanation: "A /12 mask spans 16 values of the second octet, 16-31, so the block ends at 172.31.255.255." });
  M("NF-076", ["11:1.7"], 2, "concept", "Which TWO of these addresses are never forwarded by Internet routers because they are loopback or link-local?",
    ["127.0.0.1", "8.8.8.8", "169.254.10.10", "1.1.1.1", "203.0.114.5"], [0, 2],
    ["127.0.0.0/8 is the loopback range and stays inside the host.", "8.8.8.8 is a public address.", "169.254.0.0/16 is link-local and valid on one segment only.", "1.1.1.1 is a public address.", "203.0.114.5 is public (the documentation block is 203.0.113.0/24)."],
    "Besides RFC 1918, other special ranges exist: loopback 127.0.0.0/8, link-local 169.254.0.0/16 and documentation blocks such as 203.0.113.0/24. None of them is routed across the Internet. Note that 203.0.114.5 lies outside that block and is an ordinary public address.");

  /* 1.10 Client OS verification */
  match({ id: "NF-077", domain: D, obj: ["11:1.10", "20:1.6"], difficulty: 1, format: "concept", q: "Match each OS command with the information it shows.",
    left: ["ipconfig /all", "ip addr", "ifconfig", "nslookup"],
    right: ["Windows adapter details including DNS, DHCP server and lease", "Linux interface IP addresses (iproute2)", "macOS interface address configuration", "DNS name resolution results", "Routes on a Cisco router"], answer: [0, 1, 2, 3],
    explanation: "Know the client tools: 'ipconfig /all' (Windows), 'ip addr' and 'ip route' (Linux), 'ifconfig' (macOS and older Linux) and 'nslookup' or 'dig' for DNS." });
  S("NF-078", ["11:1.10", "20:1.6"], 2, "output", "A Windows PC cannot reach any remote network, although it pings local hosts. What is wrong in the output?",
    ["The subnet mask should be 255.255.0.0", "The default gateway is outside the host's subnet", "DHCP is enabled", "The DNS server is not private"], [1],
    ["A /24 mask is valid here.", "The gateway 192.168.5.1 is not in 192.168.4.0/24, so it is not reachable on-link.", "DHCP being on is not a problem.", "DNS location does not affect gateway reachability."],
    "A default gateway must be in the same subnet as the host. Fix the gateway or the host's address.",
    { exhibit: "C:\\> ipconfig /all\n   IPv4 Address. . . . : 192.168.4.20\n   Subnet Mask . . . . : 255.255.255.0\n   Default Gateway . . : 192.168.5.1\n   DNS Servers . . . . : 192.168.4.2" });
  S("NF-079", ["11:1.10", "20:1.6"], 1, "troubleshooting", "A user can ping 8.8.8.8 but not www.example.com. What should be investigated?",
    ["The default gateway address configured on the PC", "DNS settings or server reachability", "The subnet mask configured on the PC interface", "The speed and duplex setting of the switch port"], [1],
    ["Pinging an external IP shows the gateway works.", "Name failures with working IP connectivity point to DNS.", "The mask is clearly good since off-subnet traffic works.", "Speed would not selectively break names."],
    "Separate IP connectivity from name resolution: test by IP first, then by name. Use nslookup or dig to examine the DNS server.");
  fill({ id: "NF-080", domain: D, obj: ["11:1.10", "20:1.6"], difficulty: 1, format: "config", prompt: "$",
    q: "Enter the modern Linux command (iproute2) that displays the IP addresses configured on all interfaces.", answer: ["ip addr", "ip a", "ip address", "ip addr show", "ip address show"],
    explanation: "'ip addr' replaces the deprecated ifconfig on most Linux distributions. 'ip route' shows the routing table including the default gateway." });

  /* 1.11 Wireless principles */
  S("NF-081", ["11:1.11", "20:1.5"], 1, "concept", "Which set contains only non-overlapping 2.4 GHz channels in North America?",
    ["1, 6, 11", "1, 5, 9", "2, 7, 12", "3, 6, 9"], [0],
    ["1, 6 and 11 are spaced far enough apart to avoid overlap.", "Spacing of four channels still overlaps.", "Five-channel spacing overlaps in practice, and 12 is restricted.", "Three-channel spacing overlaps heavily."],
    "2.4 GHz channels are 22 MHz wide and spaced 5 MHz apart, so only 1, 6 and 11 fit without overlap. 5 GHz has many more.");
  S("NF-082", ["11:1.11", "20:1.5"], 2, "concept", "Compared with 2.4 GHz, what is a characteristic of the 5 GHz band?",
    ["Longer range and better wall penetration", "More non-overlapping channels and less interference", "Support only for legacy 802.11b clients", "Use by microwave ovens and Bluetooth"], [1],
    ["Higher frequencies attenuate faster, so range is shorter.", "5 GHz offers many more channels and is generally less crowded.", "802.11b is 2.4 GHz only.", "Microwaves and Bluetooth sit in 2.4 GHz."],
    "5 GHz trades range for capacity. Many designs use 5 GHz for performance and keep 2.4 GHz for legacy devices.");
  S("NF-083", ["11:1.11"], 2, "concept", "Which term identifies the MAC address of a specific AP radio that broadcasts an SSID?",
    ["SSID", "BSSID", "ESSID name tag", "Channel ID"], [1],
    ["SSID is the network name.", "The BSSID is the MAC address of the AP's radio for that BSS.", "ESS refers to multiple APs sharing an SSID, not a MAC.", "A channel is a frequency."],
    "SSID names the WLAN; BSSID identifies one AP radio; an ESS is a group of APs sharing the same SSID that allows roaming.");
  S("NF-084", ["11:1.11", "20:1.5"], 2, "scenario", "An office wants each employee to authenticate with their own credentials rather than one shared Wi-Fi password. Which WLAN security mode is appropriate?",
    ["WPA2-Personal (PSK)", "Open authentication with a captive portal only", "WPA2-Enterprise with 802.1X and RADIUS", "WEP with a long key"], [2],
    ["PSK shares one key among everyone.", "Open networks have no encryption.", "Enterprise mode authenticates individual users against a RADIUS server.", "WEP is broken."],
    "WPA2/WPA3-Enterprise uses 802.1X/EAP with a RADIUS server, providing per-user authentication and unique encryption keys.");
  S("NF-085", ["11:1.11", "20:1.5"], 2, "troubleshooting", "Users in a break room lose their 2.4 GHz connections for a few minutes around noon every day. Which cause is most likely?",
    ["Microwave ovens interfering in the 2.4 GHz band", "An STP root change that occurs at the same time every day", "A DHCP pool exhaustion that clears itself after a few minutes", "An expired IOS license on the wireless controller"], [0],
    ["Microwaves emit noise near 2.45 GHz and disturb Wi-Fi.", "STP would affect the whole wired network.", "Pool exhaustion would persist, not occur at set times.", "Licensing is unrelated."],
    "Interference sources in 2.4 GHz include microwave ovens, Bluetooth and cordless phones. Moving clients to 5 GHz is the usual remedy.");
  S("NF-086", ["11:1.11"], 1, "concept", "Which received signal strength is the strongest?",
    ["-85 dBm", "-70 dBm", "-65 dBm", "-90 dBm"], [2],
    ["-85 dBm is weak.", "-70 dBm is fair.", "Values closer to zero are stronger: -65 dBm is the best of these.", "-90 dBm is near the noise floor."],
    "dBm is logarithmic. Around -67 dBm or better is the common target for voice and video; below -80 dBm connections become unreliable.");
  S("NF-087", ["11:1.11", "20:1.5"], 3, "concept", "Two neighboring APs are configured on the same channel. What problem may result?",
    ["The access points will not boot until one channel is changed", "Co-channel contention that reduces throughput for clients of both APs", "Clients lose their IP address and must be rebooted", "The WLC can no longer manage either of the two APs"], [1],
    ["Channel choice does not stop an AP from booting.", "APs and clients on one channel share airtime and wait for each other.", "Addressing is independent of channels.", "The WLC reaches APs over the wired network."],
    "Co-channel interference is shared airtime. Good designs reuse channels only at a distance and adjust power levels.");

  /* 1.12 Virtualization */
  S("NF-088", ["11:1.12", "20:1.2"], 2, "concept", "What is the main difference between a container and a virtual machine?",
    ["Containers include a full guest operating system kernel", "Containers share the host kernel and are lighter than VMs", "VMs cannot run on a hypervisor", "Containers need dedicated hardware"], [1],
    ["VMs, not containers, carry a full guest OS.", "Containers isolate processes while sharing the host kernel, so they start faster and use fewer resources.", "VMs run on hypervisors by definition.", "Containers run on ordinary hosts."],
    "VMs virtualize hardware; containers virtualize the operating system. Containers suit microservices, while VMs provide stronger isolation.");
  S("NF-089", ["11:1.12", "20:1.2"], 1, "concept", "Which is a benefit of server virtualization?",
    ["It consolidates several workloads onto fewer physical servers", "It removes the need for networking", "It guarantees zero downtime", "It increases the number of required switch ports per workload"], [0],
    ["Consolidation improves utilization and reduces power and space.", "Virtual machines still need networking.", "Virtualization helps availability but guarantees nothing.", "Fewer physical hosts typically require fewer ports."],
    "Virtualization improves hardware utilization, speeds up provisioning and enables features such as snapshots and live migration.");
  S("NF-090", ["11:1.12", "20:1.2"], 2, "scenario", "Two VMs in the same VLAN reside on the same hypervisor host. How does traffic between them typically travel?",
    ["Through the virtual switch inside the host without leaving it", "Out to the physical switch and back through the same port", "Through the default gateway only", "Via a console cable"], [0],
    ["A vSwitch forwards frames between its virtual ports locally.", "Local traffic does not need to leave the host.", "Same-VLAN traffic is switched, not routed.", "Consoles are not used for data."],
    "Virtual switches inside the hypervisor provide Layer 2 forwarding between VMs and uplinks to the physical network.");
  S("NF-091", ["11:1.12"], 3, "config", "After you assign an existing interface that already has an IP address to a VRF with 'ip vrf forwarding RED', what happens?",
    ["Nothing changes, and the address stays on the interface", "The interface IP address is removed and must be configured again", "The interface is shut down permanently by the router", "All routes of the VRF are copied to the global routing table"], [1],
    ["The address is affected.", "IOS removes the address when the VRF changes and warns that it was removed.", "The interface stays administratively enabled.", "VRFs keep routing tables separate."],
    "Assign the VRF first, then configure the IP address. Verify with 'show ip vrf' and 'show ip route vrf RED'.");
  S("NF-092", ["11:1.12", "20:1.2"], 1, "concept", "Which of these is typically a Type 2 (hosted) hypervisor?",
    ["VMware ESXi on bare metal", "Oracle VirtualBox on a Windows laptop", "Xen running on bare metal", "Hyper-V role on a bare-metal server"], [1],
    ["ESXi runs directly on hardware.", "VirtualBox runs as an application on a host operating system.", "Xen runs directly on the hardware as a Type 1 hypervisor.", "Hyper-V runs beneath the management OS."],
    "Type 2 hypervisors run on top of a desktop or server OS and are common for labs and testing.");

  /* 1.13 Switching concepts */
  S("NF-093", ["11:1.13"], 1, "concept", "How does a switch learn MAC addresses?",
    ["From the source MAC address of incoming frames", "From the destination MAC of outgoing frames", "From ARP replies only", "From the DHCP server"], [0],
    ["The switch records the source MAC against the ingress port.", "Destination addresses are looked up, not learned.", "ARP is a host protocol, not the switch's learning source.", "DHCP does not provide MAC tables."],
    "Switches build the MAC table dynamically by noting the source address and port of each frame.");
  fill({ id: "NF-094", domain: D, obj: ["11:1.13"], difficulty: 1, format: "concept", prompt: "Seconds:",
    q: "What is the default MAC address aging time on a Cisco switch, in seconds?", answer: ["300"],
    explanation: "Dynamic MAC entries age out after 300 seconds (5 minutes) of inactivity by default. 'mac address-table aging-time' changes it." });
  S("NF-095", ["11:1.13"], 2, "concept", "A switch receives a frame whose destination MAC address is FFFF.FFFF.FFFF. What does it do?",
    ["Drops it as an invalid frame because the address is not unicast", "Floods it out all ports in the VLAN except the ingress port", "Sends it only to the router port of the VLAN", "Learns the destination address and sends the frame to one port"], [1],
    ["Broadcasts are valid frames.", "Broadcast frames are flooded within the VLAN.", "Only Layer 3 devices forward between VLANs.", "A broadcast is never a source address."],
    "Broadcasts and unknown unicasts are flooded; known unicasts go to a single port; multicasts are flooded unless IGMP snooping limits them.");
  S("NF-096", ["11:1.13", "11:2.5"], 3, "troubleshooting", "The MAC table shows the same MAC address alternating between Gi0/1 and Gi0/2 every few seconds, and CPU use is high. What does this indicate?",
    ["Normal host roaming", "A Layer 2 loop", "Port security working", "A DHCP conflict"], [1],
    ["Roaming does not repeat constantly on wired ports.", "Frames of one MAC arriving on two ports in turn is the sign of a loop.", "Port security would shut or restrict the port.", "DHCP conflicts concern IP addresses."],
    "MAC flapping signals a loop or duplicate path. Check spanning tree, redundant links without STP, and misconfigured EtherChannels.");
  S("NF-097", ["11:1.13"], 2, "concept", "Which switching method forwards a frame only after receiving the whole frame and verifying the FCS?",
    ["Cut-through", "Store-and-forward", "Fragment-free", "Flooding"], [1],
    ["Cut-through forwards after reading the destination address.", "Store-and-forward checks the CRC before forwarding and drops bad frames.", "Fragment-free reads the first 64 bytes.", "Flooding is a forwarding action, not a method."],
    "Store-and-forward adds latency but avoids propagating errors; cut-through is faster but may forward corrupted frames.");
  S("NF-098", ["11:1.13", "11:5.7"], 3, "scenario", "An attacker floods a switch with frames using thousands of random source MAC addresses. What is the likely effect on the switch?",
    ["The switch reboots because the table cannot hold more entries", "The MAC table fills and unknown traffic floods like a hub", "All VLANs are deleted from the VLAN database", "STP converges faster because the topology is simpler"], [1],
    ["Flooding the table does not reboot it.", "A full CAM table forces the switch to flood unknown unicasts, exposing traffic.", "VLAN databases remain.", "STP is unaffected."],
    "This is a MAC flooding (CAM overflow) attack. Port security with a MAC limit on access ports mitigates it.");
})();
