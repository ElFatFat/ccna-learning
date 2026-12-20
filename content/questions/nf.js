/* Domain 1 (v1.1): Network Fundamentals. Original questions. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:1";

  single({ id: "NF-001", domain: D, obj: ["11:1.1"], difficulty: 1, format: "concept",
    q: "Which network component provides application-aware filtering and inline intrusion prevention at the network edge?",
    options: ["A Layer 3 switch with extended ACLs", "A next-generation firewall (NGFW)", "A wireless LAN controller", "A router performing static NAT"], answer: [1],
    why: ["ACLs match addresses and ports only; they have no application awareness or IPS signatures.", "An NGFW identifies applications and integrates IPS to block threats inline.", "A WLC manages lightweight APs; it is not a security inspection point.", "NAT translates addresses; it does not inspect traffic for threats."],
    explanation: "A next-generation firewall adds application visibility and control, user identity and an integrated intrusion prevention engine to traditional stateful filtering. ACL-based devices only evaluate Layer 3/4 fields.", tags: ["NGFW", "IPS"], related: ["g:NGFW", "g:IPS"] });

  multi({ id: "NF-002", domain: D, obj: ["11:1.1", "11:2.6", "20:2.2"], difficulty: 2, format: "concept",
    q: "A company deploys lightweight access points. Which TWO functions are performed by the wireless LAN controller (WLC) in this architecture?",
    options: ["Central management of AP configuration and radio resource management", "Termination of CAPWAP control and data tunnels from the APs", "Election of the spanning-tree root bridge for the AP VLANs", "Supplying PoE to every AP over the uplink", "Routing between all wired VLANs by default"], answer: [0, 1],
    why: ["The split-MAC architecture centralizes configuration, RRM and policy on the WLC.", "Lightweight APs build CAPWAP tunnels to the WLC for control (and data in central switching).", "Spanning tree is run by switches, not by the WLC.", "PoE comes from the access switch or an injector, not from the controller.", "Wired inter-VLAN routing is a Layer 3 switch/router task."],
    explanation: "In a split-MAC design the AP handles real-time radio functions while the WLC handles management functions such as configuration, RRM, roaming and security policy, communicating through CAPWAP tunnels.", related: ["g:WLC", "g:CAPWAP"] });

  single({ id: "NF-003", domain: D, obj: ["11:1.1"], difficulty: 2, format: "concept",
    q: "A switch must power a ceiling AP that needs up to 30 W at the power sourcing equipment (PSE). Which PoE standard is the minimum that satisfies this?",
    options: ["IEEE 802.3af (Type 1)", "IEEE 802.3at (Type 2, PoE+)", "IEEE 802.3bt Type 4", "IEEE 802.3u"], answer: [1],
    why: ["802.3af provides 15.4 W at the PSE, which is not enough.", "802.3at (PoE+) supplies up to 30 W at the PSE, meeting the requirement with the least capability.", "802.3bt Type 4 delivers up to 90 W at the PSE, more than needed; not the minimum.", "802.3u is Fast Ethernet, unrelated to power delivery."],
    explanation: "802.3af is 15.4 W, 802.3at 30 W, and 802.3bt raises this to 60 W (Type 3) and 90 W (Type 4). The minimum standard that meets 30 W is 802.3at.", related: ["g:PoE"] });

  single({ id: "NF-004", domain: D, obj: ["11:1.2"], difficulty: 2, format: "scenario",
    q: "A medium-sized building has 12 access switches that uplink to two high-end switches. These two switches provide both inter-VLAN routing for the building and the connection to the WAN router. Which topology architecture is this?",
    options: ["Three-tier with separate core and distribution", "Two-tier (collapsed core)", "Spine-leaf", "Full mesh"], answer: [1],
    why: ["A three-tier design has separate distribution and core switches; here one pair does both jobs.", "The distribution and core functions are combined in one layer, which defines a two-tier collapsed-core design.", "Spine-leaf has no access/distribution roles and is mostly used in datacenters.", "A full mesh connects every node to every other node, which is not described."],
    explanation: "When the distribution and core layers are collapsed into one pair of switches, the network is a two-tier (collapsed core) architecture, appropriate for small and medium campus buildings. Three-tier designs separate them for larger campuses.", dc: "Datacenters usually use spine-leaf instead of any campus tier model, giving equal-cost, predictable east-west paths." });

  single({ id: "NF-005", domain: D, obj: ["11:1.2"], difficulty: 2, format: "concept",
    q: "Which statement correctly describes a spine-leaf topology?",
    options: ["Spine switches connect to each other in a ring, and hosts connect to the spines", "Each leaf switch connects to every spine switch, and hosts attach to the leaves", "Leaf switches connect to each other in a full mesh, and spines are used only for management", "Hosts attach to both leaves and spines, and each spine connects to one leaf"], answer: [1],
    why: ["Spines do not form a ring and hosts do not attach to spines.", "This is the defining property: every leaf has an uplink to every spine, so any two leaves are the same distance apart.", "Leaves do not need to connect to each other; spines provide the paths.", "Spines normally connect to all leaves, not to just one."],
    explanation: "In spine-leaf every leaf uplinks to every spine and endpoints connect only to leaves, which gives predictable latency and equal-cost paths for east-west traffic.", dc: "This is the standard layout of modern datacenter fabrics, typically routed (Layer 3) between leaf and spine with ECMP.", related: ["n:dc-stp-vs-fabric"] });

  match({ id: "NF-006", domain: D, obj: ["11:1.2"], difficulty: 1, format: "concept",
    q: "Match each network environment with its description.",
    left: ["WAN", "SOHO", "On-premises data center", "Public cloud"],
    right: ["Infrastructure owned and operated in the organization's own facility", "Provider-hosted resources consumed over the Internet on demand", "Small site usually served by a single multifunction router/switch/AP device", "Links geographically separate sites using service provider circuits", "Switching fabric inside a single rack"],
    answer: [3, 2, 0, 1],
    explanation: "A WAN interconnects remote sites over provider services, a SOHO is a very small site often using an all-in-one device, on-premises means the organization hosts the infrastructure itself, and public cloud resources are owned by a provider and delivered over the Internet.", tags: ["WAN", "SOHO", "cloud"] });

  single({ id: "NF-007", domain: D, obj: ["11:1.3", "20:1.1"], difficulty: 2, format: "scenario",
    q: "Two buildings 2 km apart need a 10 Gbps Ethernet connection. Which cable type should be installed?",
    options: ["Category 6a UTP", "OM3 multimode fiber", "Single-mode fiber", "Category 5e UTP"], answer: [2],
    why: ["Copper Ethernet is limited to 100 m.", "OM3 supports 10GBASE-SR only up to about 300 m.", "Single-mode fiber with 10GBASE-LR optics reaches 10 km, easily covering 2 km.", "Cat 5e is also limited to 100 m and not suited for 10 Gbps over distance."],
    explanation: "Distance drives media selection: UTP is limited to 100 m, multimode fiber to a few hundred meters at 10 Gbps, while single-mode fiber with laser optics supports kilometers.", related: [] });

  single({ id: "NF-008", domain: D, obj: ["11:1.3"], difficulty: 1, format: "concept",
    q: "Auto-MDIX is disabled on two older switches. Which copper cable is required to connect them directly using the same type of ports?",
    options: ["Straight-through", "Crossover", "Rollover", "Coaxial"], answer: [1],
    why: ["Straight-through connects unlike devices (e.g., PC to switch).", "A crossover cable swaps transmit and receive pairs so like devices can connect directly.", "A rollover cable is for console access, not data links.", "Coaxial is not used for Ethernet switch uplinks."],
    explanation: "Like devices (switch-to-switch) need transmit and receive pairs swapped. Auto-MDIX does this automatically on modern ports; without it a crossover cable is needed." });

  single({ id: "NF-009", domain: D, obj: ["11:1.4", "20:1.1"], difficulty: 2, format: "output",
    exhibit: "SW1# show interfaces fastethernet0/5\nFastEthernet0/5 is up, line protocol is up (connected)\n  Half-duplex, 100Mb/s\n  ...\n     0 input errors, 0 CRC\n     63 late collision, 0 deferred\n\nSW2# show interfaces fastethernet0/5   (the neighbor)\n  Full-duplex, 100Mb/s\n     418 input errors, 418 CRC, 120 runt",
    q: "Users on the link between SW1 Fa0/5 and SW2 Fa0/5 report slow performance. Based on the outputs, what is the most likely cause?",
    options: ["A faulty cable that is too long for the speed", "A duplex mismatch between the two ports", "An MTU mismatch on the link", "A spanning-tree loop"], answer: [1],
    why: ["Cable faults would normally show CRC errors on both ends and no late collisions pattern tied to duplex.", "Half duplex on one side and full duplex on the other produces late collisions on the half-duplex end and CRC/runt errors on the full-duplex end.", "MTU mismatches cause giants or drops of large frames, not late collisions.", "A loop shows broadcast storms and MAC flapping, not asymmetric error counters."],
    explanation: "The full-duplex side transmits without sensing the carrier, so frames overlap with the half-duplex side's transmissions: the half-duplex port records late collisions and the full-duplex port records CRC errors and runts. Fix by setting speed and duplex consistently (or auto on both).", related: ["g:CSMA/CD"] });

  fill({ id: "NF-010", domain: D, obj: ["11:1.4"], difficulty: 1, format: "config", prompt: "SW1(config-if)#",
    q: "Interface FastEthernet0/9 shows 'administratively down'. Enter the interface configuration command that brings the interface up.",
    answer: ["no shutdown", "no shut"],
    explanation: "'administratively down' means someone issued 'shutdown' on the interface. The 'no shutdown' command removes it. A different status such as 'down/down' would point to a physical-layer problem instead." });

  single({ id: "NF-011", domain: D, obj: ["11:1.5"], difficulty: 1, format: "concept",
    q: "Which application traffic is best suited to UDP because retransmitting lost data would make it useless?",
    options: ["Real-time voice media streams (RTP)", "Secure remote management sessions (SSH)", "File downloads over HTTPS", "E-mail submission (SMTP)"], answer: [0],
    why: ["Late voice packets are worthless, so low latency matters more than retransmission.", "SSH needs reliable, ordered delivery and uses TCP.", "HTTPS runs over TCP for complete, ordered data.", "SMTP uses TCP for reliable message transfer."],
    explanation: "TCP provides reliability through sequencing, acknowledgments and retransmission at the cost of delay. UDP is connectionless and has less overhead, so delay-sensitive media such as voice is sent over UDP.", related: ["g:TCP", "g:UDP"] });

  order({ id: "NF-012", domain: D, obj: ["11:1.5"], difficulty: 1, format: "concept",
    q: "Arrange the steps of a TCP session start in the correct order.",
    items: ["The client sends a segment with the SYN flag", "The server replies with SYN and ACK flags", "The client sends an ACK", "Application data transfer begins"],
    explanation: "TCP uses a three-way handshake: SYN, SYN-ACK, ACK. Only after the connection is established does the application send data.", related: ["g:TCP"] });

  match({ id: "NF-013", domain: D, obj: ["11:1.5", "11:4.3", "11:4.9"], difficulty: 1, format: "concept",
    q: "Match each service with its well-known transport port.",
    left: ["SSH", "TFTP", "DHCP server", "DNS"],
    right: ["TCP 22", "UDP 69", "UDP 67", "UDP and TCP 53", "TCP 443"],
    answer: [0, 1, 2, 3],
    explanation: "SSH uses TCP/22, TFTP UDP/69, a DHCP server listens on UDP/67 (clients use 68) and DNS uses port 53 over UDP for normal queries and TCP for large responses and zone transfers." });

  single({ id: "NF-014", domain: D, obj: ["11:1.6"], difficulty: 2, format: "scenario",
    q: "A host is configured with 172.16.34.77/27. Which range lists the usable host addresses of its subnet?",
    options: ["172.16.34.64 - 172.16.34.95", "172.16.34.65 - 172.16.34.94", "172.16.34.65 - 172.16.34.95", "172.16.34.33 - 172.16.34.62"], answer: [1],
    why: ["That range includes the network and broadcast addresses, which are not usable.", "A /27 has blocks of 32: the subnet is .64-.95; network .64, broadcast .95, hosts .65-.94.", "It wrongly includes the broadcast address .95.", "That is the usable range of the .32 subnet, not the .64 subnet."],
    explanation: "A /27 mask is 255.255.255.224 (block size 32). 77 falls into the block starting at 64, so the network address is 172.16.34.64 and the broadcast is 172.16.34.95." });

  multi({ id: "NF-015", domain: D, obj: ["11:1.6"], difficulty: 2, format: "scenario",
    q: "Within 10.1.1.0/24 the subnets 10.1.1.0/26 and 10.1.1.64/27 are already allocated. Which TWO new subnets can be allocated without overlapping existing ones?",
    options: ["10.1.1.96/27", "10.1.1.128/25", "10.1.1.64/26", "10.1.1.32/27", "10.1.1.80/28"], answer: [0, 1],
    why: ["10.1.1.96-127 is free (the /27 at .64 ends at .95).", "10.1.1.128-255 is entirely unused.", "10.1.1.64/26 covers .64-.127 and overlaps the allocated /27.", "10.1.1.32/27 lies inside 10.1.1.0/26.", "10.1.1.80/28 lies inside 10.1.1.64/27."],
    explanation: "10.1.1.0/26 uses .0-.63 and 10.1.1.64/27 uses .64-.95. Free space is .96-.127 and .128-.255, so 10.1.1.96/27 and 10.1.1.128/25 fit." });

  single({ id: "NF-016", domain: D, obj: ["11:1.6", "20:1.3"], difficulty: 3, format: "troubleshooting",
    exhibit: "PC1 settings\n  IPv4 address . . . : 192.168.10.130\n  Subnet mask  . . . : 255.255.255.192\n  Default gateway  . : 192.168.10.1\n\nR1# show ip interface brief\nGigabitEthernet0/0   192.168.10.1  YES manual up up",
    q: "PC1 can ping other hosts in its subnet but not hosts on other networks. What is the cause?",
    options: ["The default gateway is outside the PC's subnet", "No DNS server is configured on the PC", "The router interface is administratively down", "The PC address is the subnet broadcast address"], answer: [0],
    why: ["With /26 the PC's subnet is 192.168.10.128-191, and the gateway 192.168.10.1 lies in the .0-.63 subnet, so the PC cannot reach it directly.", "DNS only resolves names; pinging remote hosts by IP would still work if routing were correct.", "The output shows the interface up/up.", "192.168.10.130 is a valid host in the .128/26 subnet; broadcast is .191."],
    explanation: "A host sends off-subnet traffic to its default gateway, which must be inside its own subnet. 192.168.10.130/26 belongs to 192.168.10.128/26, so 192.168.10.1 is unreachable at Layer 2. Either the mask or the gateway/address plan is inconsistent and must be corrected." });

  fill({ id: "NF-017", domain: D, obj: ["11:1.6"], difficulty: 2, format: "concept", prompt: "Broadcast address:",
    q: "A host has the address 192.168.5.100/28. Enter the broadcast address of its subnet.",
    answer: ["192.168.5.111"],
    explanation: "A /28 has a block size of 16. 100 falls in the block 96-111, so the network address is 192.168.5.96 and the broadcast is 192.168.5.111." });

  multi({ id: "NF-018", domain: D, obj: ["11:1.7", "20:1.3"], difficulty: 1, format: "concept",
    q: "Which TWO addresses are private (RFC 1918) IPv4 addresses?",
    options: ["172.32.0.1", "169.254.10.1", "172.31.255.1", "11.0.0.1", "192.168.255.254"], answer: [2, 4],
    why: ["172.32.0.1 is outside 172.16.0.0/12 (172.16-172.31) and is public.", "169.254.0.0/16 is link-local (APIPA), not RFC 1918.", "172.31.255.1 is within 172.16.0.0/12.", "11.0.0.1 is public address space.", "192.168.255.254 is within 192.168.0.0/16."],
    explanation: "RFC 1918 ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. 169.254.0.0/16 is automatically assigned when DHCP fails, which is a common troubleshooting indicator.", related: ["n:ipv4-subnetting"] });

  single({ id: "NF-019", domain: D, obj: ["11:1.8"], difficulty: 2, format: "concept",
    q: "What is the shortest valid representation of the IPv6 address 2001:0DB8:0000:0000:0000:00A0:0000:0001?",
    options: ["2001:db8::a0::1", "2001:db8::a:0:1", "2001:db8::a0:0:1", "2001:db8:0:0:0:a0:0:1"], answer: [2],
    why: ["The :: shorthand may be used only once in an address, so this is invalid.", "Leading zeros may be dropped but 00A0 becomes a0, not a.", "The longest run of zero groups (three) becomes ::, and 00A0 → a0, 0000 → 0, 0001 → 1.", "This is valid but not the shortest; the longest zero run should be compressed."],
    explanation: "Remove leading zeros in each group, then replace the longest consecutive run of all-zero groups with :: (once only). That gives 2001:db8::a0:0:1." });

  match({ id: "NF-020", domain: D, obj: ["11:1.9", "20:1.4"], difficulty: 1, format: "concept",
    q: "Match each IPv6 address with its type.",
    left: ["2001:db8:1::5", "FE80::1", "FD12:3456:789A::1", "FF02::5"],
    right: ["Global unicast", "Link-local unicast", "Unique local unicast", "Multicast (OSPF routers)", "Anycast"],
    answer: [0, 1, 2, 3],
    explanation: "Global unicast starts with 2000::/3, link-local is FE80::/10, unique local is FC00::/7 (FD in practice) and FF00::/8 is multicast; FF02::5 is the all-OSPF-routers group. Anycast addresses come from the unicast space and cannot be identified by prefix alone.", related: ["n:ipv6"] });

  single({ id: "NF-021", domain: D, obj: ["11:1.9", "11:1.8", "20:1.4"], difficulty: 2, format: "config",
    exhibit: "R1(config)# interface g0/0\nR1(config-if)# ipv6 address 2001:db8:acad:1::/64 eui-64\n\ng0/0 MAC address: 0C4D.E9A2.1B30",
    q: "What interface ID will R1 use for the global address on Gi0/0?",
    options: ["0C4D:E9FF:FEA2:1B30", "0E4D:E9FF:FEA2:1B30", "0E4D:E9A2:1B30:FFFE", "0E4D:E9FF:FE30:1BA2"], answer: [1],
    why: ["The FFFE was inserted but the universal/local bit was not inverted.", "Insert FFFE in the middle (0C4D:E9 FF FE A2:1B30) and invert bit 7 of the first byte: 0C → 0E.", "FFFE must be inserted between the two halves of the MAC, not appended.", "The last bytes are reordered incorrectly."],
    explanation: "Modified EUI-64: split the MAC into OUI and device ID, insert FFFE, then flip the U/L bit (0x02) of the first byte. 0C = 00001100 becomes 0E = 00001110, producing 0E4D:E9FF:FEA2:1B30.", related: ["g:EUI-64"] });

  single({ id: "NF-022", domain: D, obj: ["11:1.9"], difficulty: 1, format: "concept",
    q: "Which IPv6 address type is assigned to several devices, with packets delivered to the nearest one according to routing?",
    options: ["Unique local", "Anycast", "Solicited-node multicast", "Link-local"], answer: [1],
    why: ["Unique local addresses are private-style unicast, assigned to one interface.", "Anycast is the same unicast address configured on multiple devices; routing delivers to the topologically closest.", "Solicited-node multicast is used by NDP to find a specific neighbor.", "Link-local addresses are unique per link and used for local communication."],
    explanation: "Anycast is not a separate prefix: the same global unicast address is advertised from multiple locations and the routing system selects the closest. Typical uses are DNS resolvers and CDN services." });

  single({ id: "NF-023", domain: D, obj: ["11:1.8", "20:1.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show ipv6 interface brief\nGigabitEthernet0/0   [up/up]\n    FE80::1\n    2001:DB8:1::1\n\nWindows host (SLAAC enabled):\n  Link-local IPv6 Address: fe80::a1b2:c3d4:e5f6:7788\n  (no global IPv6 address)",
    q: "R1 has a /64 global address on the LAN interface, but hosts using SLAAC never get a global address. Which is the most likely cause?",
    options: ["A stateful DHCPv6 server has not been configured", "'ipv6 unicast-routing' is not enabled on R1", "R1 should use the eui-64 keyword", "The link-local address was configured manually"], answer: [1],
    why: ["SLAAC does not require DHCPv6; the RA carries the prefix.", "Without ipv6 unicast-routing the router does not forward IPv6 or send router advertisements, so hosts never learn the prefix.", "The host builds its own ID; the router's interface ID format does not matter.", "A static link-local address does not stop RAs."],
    explanation: "Router advertisements carry the prefix hosts need for SLAAC and are only sent when IPv6 routing is enabled. This is a classic exam trap: addresses are present, but the router is not acting as an IPv6 router.", related: ["g:SLAAC", "g:NDP"] });

  fill({ id: "NF-024", domain: D, obj: ["11:1.10", "20:1.6"], difficulty: 1, format: "output", prompt: "C:\\>",
    q: "On a Windows PC, enter the command that displays the full IP configuration of every adapter, including the MAC address, DHCP lease information and DNS servers.",
    answer: ["ipconfig /all", "ipconfig/all"],
    explanation: "'ipconfig' alone shows only address, mask and gateway. 'ipconfig /all' adds MAC, DHCP server, lease times and DNS servers. On Linux the equivalent is 'ip addr' (with 'resolvectl' for DNS) and on macOS 'ifconfig' with 'networksetup' for DNS." });

  single({ id: "NF-025", domain: D, obj: ["11:1.11", "20:1.5"], difficulty: 1, format: "concept",
    q: "Which set contains only non-overlapping 20 MHz channels in the 2.4 GHz band (US)?",
    options: ["1, 5, 9", "1, 6, 11", "2, 6, 10", "3, 6, 9"], answer: [1],
    why: ["Channels 1, 5 and 9 are only 20 MHz apart in center frequency, so they overlap.", "Channels 1, 6 and 11 are spaced 25 MHz apart and do not overlap.", "Channels spaced only four apart (20 MHz center spacing) still overlap because each channel is about 22 MHz wide.", "Channels 3, 6 and 9 are only 15 MHz apart and overlap."],
    explanation: "2.4 GHz channels are spaced 5 MHz apart but each 20 MHz transmission is about 22 MHz wide, so only channels spaced five apart (1, 6, 11) are non-overlapping in the US." });

  multi({ id: "NF-026", domain: D, obj: ["11:1.11", "20:1.5"], difficulty: 2, format: "scenario",
    q: "Wi-Fi performance in a 2.4 GHz network drops every time the kitchen is busy. Which TWO sources are common causes of interference in this band?",
    options: ["Microwave ovens", "A fiber uplink between switches", "Bluetooth devices", "Using WPA3 instead of WPA2", "A PoE injector"], answer: [0, 2],
    why: ["Microwave ovens radiate around 2.45 GHz and disrupt channels in this band.", "Fiber carries light, not RF, so it cannot interfere.", "Bluetooth shares the 2.4 GHz ISM band.", "The security mode does not cause RF interference.", "A PoE injector delivers power over cable and does not radiate on 2.4 GHz."],
    explanation: "The 2.4 GHz ISM band is shared with microwave ovens, Bluetooth, cordless phones and neighboring APs. Moving to 5 GHz or 6 GHz avoids most of this interference." });

  single({ id: "NF-027", domain: D, obj: ["11:1.12", "20:1.2"], difficulty: 2, format: "concept",
    q: "How do containers differ from virtual machines?",
    options: ["Containers include a full guest operating system with its own kernel", "Containers share the host operating system kernel, making them lighter than VMs", "Containers require a type 1 hypervisor, while VMs do not", "Containers cannot be isolated from one another"], answer: [1],
    why: ["A full guest OS and kernel is a property of VMs.", "Containers package an application with its dependencies and share the host kernel, so they start faster and use less memory.", "Containers need a container runtime; hypervisors run VMs.", "Containers use kernel namespaces and cgroups for isolation, although weaker than VM isolation."],
    explanation: "A hypervisor virtualizes hardware so each VM runs its own OS. Containers virtualize at the OS level, sharing the kernel, which makes them more efficient but isolates less strongly than VMs.", related: ["g:Hypervisor"] });

  single({ id: "NF-028", domain: D, obj: ["11:1.12"], difficulty: 3, format: "scenario",
    q: "A service provider router must connect two customers that both use 10.0.0.0/8 internally, keeping their traffic completely separate. Which technology provides this on a single router?",
    options: ["Two ACLs on the same interface", "Virtual Routing and Forwarding (VRF)", "Port address translation", "802.1Q native VLAN"], answer: [1],
    why: ["ACLs filter traffic but do not give separate routing tables, so overlapping prefixes would still collide.", "A VRF creates independent routing tables so identical prefixes can coexist per customer.", "PAT changes addresses but does not isolate routing tables on a router.", "The native VLAN is a trunk concept for untagged frames."],
    explanation: "VRFs virtualize the Layer 3 control and forwarding plane: each VRF has its own routing table, interfaces and routing protocol instances, allowing overlapping address space.", related: ["g:VRF"] });

  single({ id: "NF-029", domain: D, obj: ["11:1.13"], difficulty: 1, format: "concept",
    q: "A switch receives a unicast frame whose destination MAC address is not in the MAC address table. What does the switch do?",
    options: ["Drops the frame because the destination address is unknown", "Floods it out all ports in the VLAN except the ingress port", "Sends it only to the default gateway", "Sends an ARP request on behalf of the sender"], answer: [1],
    why: ["Dropping would break communication whenever the table is empty.", "Unknown unicast frames are flooded within the VLAN (except the receiving port) until the destination replies and is learned.", "Switches do not know about gateways at Layer 2.", "ARP is a host function; switches do not generate it for transit traffic."],
    explanation: "Switches learn source MAC addresses per port and forward based on the destination. Unknown unicast, broadcast and multicast frames (without snooping) are flooded in the VLAN." });

  single({ id: "NF-030", domain: D, obj: ["11:1.13"], difficulty: 3, format: "output",
    exhibit: "SW1# show mac address-table dynamic\nVlan  Mac Address       Type     Ports\n  10  0050.7966.6801   DYNAMIC  Fa0/1\n  10  0050.7966.6802   DYNAMIC  Fa0/3\n  10  0050.7966.6803   DYNAMIC  Fa0/3",
    q: "A frame from 0050.7966.6803 to 0050.7966.6802 arrives on Fa0/3 in VLAN 10. What does SW1 do with it?",
    options: ["Forwards it out Fa0/1 only, because that port is listed first in the table", "Floods it out all other ports in VLAN 10 until the destination replies", "Filters (discards) it because the destination is on the ingress port's segment", "Forwards it back out Fa0/3 so that the destination receives it"], answer: [2],
    why: ["Fa0/1 holds a different MAC address.", "The destination is known, so no flooding occurs.", "Both MACs are learned on Fa0/3 (for example behind a hub or downstream switch), so the destination already received the frame and the switch filters it.", "A switch never sends a frame back out its ingress port."],
    explanation: "A switch forwards based on the destination entry. If the destination is reachable via the same port the frame arrived on, forwarding is unnecessary and the frame is filtered.", related: ["n:network-components"] });

  single({ id: "NF-031", domain: D, obj: ["11:1.4", "11:1.3", "20:1.1"], difficulty: 3, format: "troubleshooting",
    exhibit: "SW1# show interfaces te1/0/1\nTenGigabitEthernet1/0/1 is up, line protocol is up (connected)\n  Hardware is Ten Gigabit Ethernet, address is 0011.2233.4401\n  Full-duplex, 10Gb/s, link type is auto, media type is 10GBase-SR\n     1840 input errors, 1840 CRC, 0 runts\n\nSW1# show interfaces te1/0/1 transceiver\n  Rx power: -14.8 dBm (receiver sensitivity -9.9 dBm)\n\nCable plant records: OM3 multimode patch and trunk, total length 450 m",
    q: "A new 10GBASE-SR link shows rising CRC errors and low receive power. What is the most likely cause?",
    options: ["A duplex mismatch with the remote switch on this 10 Gb/s link", "The fiber run exceeds the supported distance for 10GBASE-SR over OM3", "A native VLAN mismatch between the two ends of the link", "The port needs 'speed 1000' configured to match the transceiver type"], answer: [1],
    why: ["The link is full duplex at 10 Gb/s and duplex mismatches produce late collisions, not low optical power.", "10GBASE-SR over OM3 supports roughly 300 m; 450 m attenuates the signal below receiver sensitivity, causing CRC errors.", "Native VLAN mismatches do not generate CRC errors or low optical power.", "Reducing speed would not fix the optical budget and 10GBASE-SR is not a 1 Gb/s medium."],
    explanation: "Optical budget and distance limits apply: multimode 10GBASE-SR reaches about 300 m on OM3 (400 m on OM4). Receive power far below the sensitivity threshold points to excess attenuation, so use shorter cabling, OM4, or switch to 10GBASE-LR over single-mode." });
})();
