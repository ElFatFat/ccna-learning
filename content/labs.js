/* Practical labs (Packet Tracer-compatible unless stated). kind: "config" | "troubleshooting".
 * pt = Packet Tracer feature/limitation notes. Verify device model names against your Packet Tracer version. */
(function () {
  const L = window.CCNA.labs;
  L.push(
  { id: "lab-vlan-roas", kind: "config", level: 1, obj: ["11:2.1", "11:2.2", "11:1.13", "20:2.1", "20:2.2"],
    title: "VLANs, trunk and router-on-a-stick",
    objective: "Segment two departments into VLANs on one switch, build an 802.1Q trunk to a router and enable inter-VLAN routing with subinterfaces.",
    topology: `PC-A (VLAN 10) --Fa0/1--[ SW1 ]--Gi0/1 =====trunk===== Gi0/0--[ R1 ]
PC-B (VLAN 20) --Fa0/2--[ SW1 ]

VLAN 10 SALES  192.168.10.0/24  gw .1     VLAN 20 ENG  192.168.20.0/24  gw .1
VLAN 99 MGMT/native  192.168.99.0/24  (R1 .1, SW1 .2)`,
    devices: ["1 x Switch 2960-24TT (SW1)", "1 x Router ISR4331 or 2911 (R1)", "2 x PC (PC-A 192.168.10.10/24, PC-B 192.168.20.10/24, gateways .1)"],
    initial: null,
    tasks: ["On SW1 create VLANs 10 (SALES), 20 (ENG) and 99 (MGMT).", "Assign Fa0/1 to VLAN 10 and Fa0/2 to VLAN 20 as static access ports.", "Configure Gi0/1 on SW1 as an 802.1Q trunk, allow only VLANs 10,20,99 and set native VLAN 99.", "On R1 create subinterfaces Gi0/0.10, .20 and .99 (native) with the .1 gateway addresses.", "Give SW1 a management SVI 192.168.99.2/24 and default gateway 192.168.99.1.", "Test PC-A to PC-B and PC to R1."],
    expected: ["PC-A and PC-B reach each other through R1 (first ping may time out while ARP resolves).", "show interfaces trunk lists VLANs 10,20,99 forwarding with native VLAN 99 on both sides.", "R1 routing table shows three connected networks."],
    verify: ["SW1# show vlan brief", "SW1# show interfaces trunk", "SW1# show interfaces g0/1 switchport", "R1# show ip interface brief", "R1# show ip route", "PC-A> ping 192.168.20.10"],
    solution: `SW1:
vlan 10
 name SALES
vlan 20
 name ENG
vlan 99
 name MGMT
interface fa0/1
 switchport mode access
 switchport access vlan 10
interface fa0/2
 switchport mode access
 switchport access vlan 20
interface g0/1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,99
interface vlan 99
 ip address 192.168.99.2 255.255.255.0
 no shutdown
ip default-gateway 192.168.99.1

R1:
interface g0/0
 no shutdown
interface g0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
interface g0/0.99
 encapsulation dot1Q 99 native
 ip address 192.168.99.1 255.255.255.0`,
    explanation: "Each subinterface is the default gateway of one VLAN; the physical interface only needs 'no shutdown'. The native VLAN is untagged, so both ends must agree, and the router needs 'native' on the matching subinterface. The switch is a Layer 2 device: its own management address uses an SVI and 'ip default-gateway'.",
    mistakes: ["Forgetting 'no shutdown' on the physical router interface (subinterfaces stay down).", "Native VLAN mismatch (log message %CDP-4-NATIVE_VLAN_MISMATCH).", "Allowed VLAN list omitting a VLAN (traffic silently dropped).", "Access port left in VLAN 1 or in dynamic mode.", "Wrong dot1Q ID on a subinterface (the number after the dot is only a label; the encapsulation ID matters)."],
    pt: "Fully supported with 2960 and ISR/2911 routers. On a 2960 'switchport trunk encapsulation' does not exist (dot1Q only).",
    dc: "Router-on-a-stick concentrates all inter-VLAN traffic on one link. Datacenters route at the leaf (SVIs/anycast gateway) so east-west traffic never hairpins through a single router." },

  { id: "lab-etherchannel", kind: "config", level: 2, obj: ["11:2.4", "11:2.2", "20:2.1"],
    title: "LACP EtherChannel between two switches",
    objective: "Bundle two links into a Layer 2 LACP port-channel carrying VLANs 10 and 20 and verify load-sharing and STP behaviour.",
    topology: `[ SW1 ] Fa0/23-24 ======= Fa0/23-24 [ SW2 ]   -> Port-channel 1 (802.1Q trunk)
PC1 (VLAN 10) on SW1 Fa0/1      PC2 (VLAN 10) on SW2 Fa0/1`,
    devices: ["2 x Switch 2960-24TT", "2 x PC", "2 x straight-through/crossover cables (auto-MDIX not guaranteed in PT: use crossover between switches)"],
    initial: "Both switches: VLANs 10 and 20 created, Fa0/1 in VLAN 10, default STP.",
    tasks: ["Configure Fa0/23-24 on both switches as trunks and put them into channel-group 1 using LACP (active on SW1, passive on SW2).", "Configure Port-channel 1 as an 802.1Q trunk allowing VLANs 10,20.", "Verify the bundle state and that STP sees one logical link.", "Shut down one member and confirm PC1 still reaches PC2.", "Change SW2 to 'on' and observe that the bundle fails; restore passive."],
    expected: ["show etherchannel summary: Po1(SU) with LACP protocol, Fa0/23(P) Fa0/24(P).", "show spanning-tree vlan 10 lists Po1 only, not the physical ports.", "Ping continues when one member link is shut down."],
    verify: ["SW1# show etherchannel summary", "SW1# show etherchannel port-channel", "SW1# show interfaces trunk", "SW1# show spanning-tree vlan 10"],
    solution: `SW1:
interface range fa0/23 - 24
 switchport mode trunk
 channel-group 1 mode active
interface port-channel 1
 switchport mode trunk
 switchport trunk allowed vlan 10,20

SW2:
interface range fa0/23 - 24
 switchport mode trunk
 channel-group 1 mode passive
interface port-channel 1
 switchport mode trunk
 switchport trunk allowed vlan 10,20`,
    explanation: "LACP needs at least one active side: active+active and active+passive form a bundle, passive+passive never does. Member ports must match in speed, duplex and trunk settings; once bundled, configuration is applied through the port-channel interface. Spanning tree treats the bundle as one link, so no member is blocked.",
    mistakes: ["Both ends passive.", "Mixing protocols: LACP on one end, PAgP (desirable/auto) or 'on' on the other.", "Different trunk allowed VLANs or native VLAN on members/port-channels (suspends the bundle).", "Configuring members after bundling with different speed/duplex.", "Expecting per-packet load balancing (it is per flow, hash-based)."],
    pt: "Packet Tracer 2960 supports channel-group modes on/auto/desirable/active/passive in recent versions; if 'active' is rejected in your version, use PAgP (desirable/auto) and note the difference. Load-balancing behaviour is simplified.",
    dc: "Datacenter servers typically bundle links to two different switches (vPC/MLAG) so that a whole switch can fail without losing connectivity." },

  { id: "lab-rpvst", kind: "config", level: 2, obj: ["11:2.5", "20:2.5"],
    title: "Rapid PVST+ root placement and edge protection",
    objective: "Control the spanning-tree topology: choose the root bridge per VLAN, protect edge ports and read port roles and states.",
    topology: `        [ SW1 ] ---- Fa0/1 ---- Fa0/1 ---- [ SW2 ]
           \\                                  /
          Fa0/2                            Fa0/2
             \\                              /
              Fa0/1 ----- [ SW3 ] ----- Fa0/2
                       PC on Fa0/10 (VLAN 10)`,
    devices: ["3 x Switch 2960-24TT in a triangle (all links trunk)", "1 x PC"],
    initial: "Default configuration, VLAN 10 created on all switches, trunks between switches.",
    tasks: ["Enable Rapid PVST+ on all switches.", "Make SW1 the root for VLAN 10 and SW2 the secondary root; make SW2 root for VLAN 20.", "Enable PortFast and BPDU guard on SW3 Fa0/10.", "Identify root port, designated and alternate ports on SW3 for VLAN 10.", "Record which link is blocking (alternate) and predict it before verifying."],
    expected: ["SW1: 'This bridge is the root' for VLAN 10.", "SW3 has one root port toward SW1 and one alternate port in discarding/BLK state toward SW2 (typical result).", "Plugging a switch into Fa0/10 puts the port in err-disabled."],
    verify: ["SW3# show spanning-tree vlan 10", "SW1# show spanning-tree root", "SW3# show spanning-tree interface fa0/10 detail", "SW3# show interfaces status err-disabled"],
    solution: `All switches:
spanning-tree mode rapid-pvst

SW1:
spanning-tree vlan 10 root primary
spanning-tree vlan 20 root secondary
SW2:
spanning-tree vlan 10 root secondary
spanning-tree vlan 20 root primary

SW3:
interface fa0/10
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
 spanning-tree bpduguard enable`,
    explanation: "'root primary' lowers the priority to 24576 (or 4096 below the current root) and 'root secondary' to 28672. The non-root switch picks its root port by lowest root path cost, so SW3 uses the direct link to SW1 (cost 19). The link SW3-SW2 becomes alternate. BPDU guard turns an unexpected switch on an edge port into an err-disable event.",
    mistakes: ["Leaving the mode at PVST+ on one switch (slower convergence, interoperates but loses RSTP benefits).", "Enabling PortFast on trunk ports.", "Relying on MAC address tie-break instead of explicit priority.", "Forgetting that priorities must be multiples of 4096 (plus the VLAN ID in the bridge ID)."],
    pt: "Rapid PVST+, PortFast and BPDU guard are supported on the 2960 model. Root guard and loop guard availability varies; check with '?'.",
    dc: "Datacenter fabrics minimize reliance on STP (routed leaf-spine). Where Layer 2 persists, BPDU guard on server ports is still standard practice." },

  { id: "lab-ospf-dr", kind: "config", level: 2, obj: ["11:3.4", "20:3.3"],
    title: "Single-area OSPFv2 on a broadcast segment (DR/BDR, router ID)",
    objective: "Build OSPF area 0 between three routers sharing an Ethernet segment, control the DR/BDR election and set router IDs.",
    topology: `R1 Gi0/0 10.0.0.1/24 --\\
R2 Gi0/0 10.0.0.2/24 ---[ SW ]   (shared 10.0.0.0/24, OSPF area 0)
R3 Gi0/0 10.0.0.3/24 --/
Loopbacks: R1 1.1.1.1/32  R2 2.2.2.2/32  R3 3.3.3.3/32   (also advertised in area 0)`,
    devices: ["3 x Router ISR4331/2911", "1 x Switch 2960"],
    initial: "Addresses configured, interfaces up.",
    tasks: ["Enable OSPF process 1 on all routers and advertise the LAN and loopback networks into area 0.", "Set router IDs 1.1.1.1, 2.2.2.2, 3.3.3.3 explicitly.", "Make R1 the DR (priority 200), R2 the BDR (priority 100) and R3 never eligible (priority 0).", "Because the neighbors are already up, force a re-election and verify.", "Check the OSPF cost of Gi0/0 with show ip ospf interface and compare it with the cost of a loopback (1)."],
    expected: ["show ip ospf neighbor on R3: R1 shows DR, R2 BDR, both in FULL state.", "Each router learns the other two loopbacks as O routes with AD 110.", "R3 stays at DROTHER."],
    verify: ["R1# show ip ospf neighbor", "R1# show ip ospf interface g0/0", "R1# show ip protocols", "R3# show ip route ospf", "R3# ping 1.1.1.1"],
    solution: `R1:
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.255 area 0
 network 1.1.1.1 0.0.0.0 area 0
interface g0/0
 ip ospf priority 200
(R2: router-id 2.2.2.2, priority 100; R3: router-id 3.3.3.3, priority 0)

On every router (election is not preemptive):
clear ip ospf process     (answer yes)`,
    explanation: "On a broadcast segment routers elect a DR and BDR; the election uses the highest priority, then the highest router ID, and is not preemptive, which is why the process must be restarted to apply new priorities. DROTHERs become Full only with the DR and BDR and stay in 2-WAY with each other. Router ID comes from 'router-id', else the highest loopback, else the highest active interface IP.",
    mistakes: ["Wildcard written as a subnet mask (255.255.255.0).", "Expecting the new priority to take effect without clearing the process.", "Hello/dead or area mismatch (neighbor stays in INIT or does not appear).", "Duplicate router IDs.", "Changing router-id and not restarting the process (the old ID remains in use)."],
    pt: "OSPFv2 behaves correctly in Packet Tracer including DR/BDR election. 'clear ip ospf process' is supported.",
    dc: "A multi-access DR election is rarely used in fabrics: links are point-to-point (ip ospf network point-to-point) or routing uses eBGP." },

  { id: "lab-static-floating", kind: "config", level: 2, obj: ["11:3.3", "11:3.1", "11:3.2", "20:3.1", "20:3.2"],
    title: "Static, default, host and floating static routes",
    objective: "Use all four static route types, compare administrative distances and predict the forwarding decision with longest prefix match.",
    topology: `192.168.1.0/24 -- [ R1 ] Gi0/0 ==== 10.0.12.0/30 (primary) ==== Gi0/0 [ R2 ] -- 192.168.2.0/24
                  [ R1 ] Gi0/1 ==== 10.0.21.0/30 (backup)  ==== Gi0/1 [ R2 ]
R1: .1 on each link; R2: .2.   R2 Loopback0 8.8.8.8/32 ("ISP").`,
    devices: ["2 x Router ISR4331/2911 with two GigabitEthernet ports each", "1 PC per LAN (optional)"],
    initial: "Interfaces addressed and up; no routing configured.",
    tasks: ["R1: network route to 192.168.2.0/24 via 10.0.12.2.", "R1: floating static route to 192.168.2.0/24 via 10.0.21.2 with AD 200.", "R2: equivalent primary and floating routes back to 192.168.1.0/24.", "R1: default route to 10.0.12.2 so 8.8.8.8 is reachable.", "R1: host route to 192.168.2.100/32 via the backup link 10.0.21.2 and prove with traceroute that this host uses the backup link even though the primary is up.", "Shut R1 Gi0/0 and verify failover to the backup link for the whole /24."],
    expected: ["Initially only the primary network route appears in the routing table; the floating route is hidden.", "show ip route 192.168.2.100 shows the /32 via 10.0.21.2.", "After shutting Gi0/0 the floating route appears as S [200/0]."],
    verify: ["R1# show ip route static", "R1# show ip route 192.168.2.100", "R1# traceroute 192.168.2.100", "R1# ping 8.8.8.8", "R1# show ip route | include 192.168.2"],
    solution: `R1:
ip route 192.168.2.0 255.255.255.0 10.0.12.2
ip route 192.168.2.0 255.255.255.0 10.0.21.2 200
ip route 0.0.0.0 0.0.0.0 10.0.12.2
ip route 192.168.2.100 255.255.255.255 10.0.21.2
R2:
ip route 192.168.1.0 255.255.255.0 10.0.12.1
ip route 192.168.1.0 255.255.255.0 10.0.21.1 200
interface loopback0
 ip address 8.8.8.8 255.255.255.255`,
    explanation: "A router first applies longest prefix match: the /32 host route beats the /24 regardless of AD. AD only breaks ties between routes of equal prefix length from different sources: the static route with AD 1 is installed and the AD-200 floating route waits. A floating route activates only when the primary route leaves the table, which happens here because the interface goes down.",
    mistakes: ["Giving the floating route an AD lower than the primary (it would be preferred or load-share).", "Forgetting the return route on the other router.", "Floating route with next hop reachable via another path: the primary stays in the table even when the real path is broken (no tracking).", "Default route written as 0.0.0.0 255.255.255.255."],
    pt: "Static routing is fully supported; 'ip sla' tracking for static routes is not available in all Packet Tracer versions, so failover is tested with interface shutdown.",
    dc: "In fabrics, BFD and ECMP replace manually floated static routes for failover." },

  { id: "lab-ipv6", kind: "config", level: 2, obj: ["11:1.8", "11:1.9", "11:3.3", "20:1.4", "20:3.2", "20:3.3"],
    title: "IPv6 addressing: EUI-64, link-local, static and default routes",
    objective: "Deploy dual-purpose IPv6 addressing, use modified EUI-64 and SLAAC for hosts and route between two LANs.",
    topology: `PC1 -- [ R1 ] Gi0/0 2001:db8:1:1::/64 ... R1 Gi0/1 2001:db8:12::1/64 ===== 2001:db8:12::2/64 Gi0/1 [ R2 ] Gi0/0 2001:db8:2:1::/64 -- PC2`,
    devices: ["2 x Router ISR4331/2911", "2 x PC (IPv6 automatic configuration)"],
    initial: null,
    tasks: ["Enable IPv6 routing on both routers.", "R1 Gi0/0: 2001:db8:1:1::/64 using EUI-64; R2 Gi0/0: 2001:db8:2:1::/64 using EUI-64.", "Configure 2001:db8:12::1/64 and ::2/64 on the link and assign fixed link-locals FE80::1 and FE80::2.", "Add IPv6 static routes so that each LAN reaches the other; on R2 use a default route.", "Enable SLAAC on PCs and check they receive an address from the RA prefix.", "Calculate by hand the EUI-64 interface ID for MAC 0060.2F11.2233."],
    expected: ["PC1 pings PC2's IPv6 address.", "show ipv6 interface brief displays two addresses per interface (link-local and global).", "Manual calculation: 0260:2FFF:FE11:2233."],
    verify: ["R1# show ipv6 interface brief", "R1# show ipv6 route", "R1# show ipv6 neighbors", "PC1> ipv6config", "PC1> ping <PC2 IPv6 address>"],
    solution: `R1:
ipv6 unicast-routing
interface g0/0
 ipv6 address 2001:db8:1:1::/64 eui-64
 ipv6 address fe80::1 link-local
 no shutdown
interface g0/1
 ipv6 address 2001:db8:12::1/64
 ipv6 address fe80::1 link-local
 no shutdown
ipv6 route 2001:db8:2:1::/64 2001:db8:12::2

R2:
ipv6 unicast-routing
interface g0/1
 ipv6 address 2001:db8:12::2/64
 ipv6 address fe80::2 link-local
 no shutdown
interface g0/0
 ipv6 address 2001:db8:2:1::/64 eui-64
 no shutdown
ipv6 route ::/0 2001:db8:12::1`,
    explanation: "Modified EUI-64: split the MAC, insert FFFE in the middle, then invert the universal/local bit (bit 7 of the first byte): 00 → 02. Without 'ipv6 unicast-routing' the router neither forwards IPv6 nor sends router advertisements, so hosts cannot use SLAAC. For a static route with a global next hop the recursive lookup succeeds; with a link-local next hop the exit interface must be specified.",
    mistakes: ["Forgetting ipv6 unicast-routing.", "Link-local next hop without interface (ipv6 route ... fe80::2 g0/1 is required).", "Using prefixes longer/shorter than /64 for SLAAC LANs.", "Duplicate link-local addresses on the same link."],
    pt: "IPv6 static routing, EUI-64, SLAAC and ping are supported. DHCPv6 stateful features and some ipv6 commands may be limited depending on version.",
    dc: "Many datacenter underlays use only link-local or unnumbered interfaces (RFC 5549) and push addressing into the overlay." },

  { id: "lab-dhcp-relay", kind: "config", level: 2, obj: ["11:4.3", "11:4.6", "20:1.7"],
    title: "DHCP server on a router with relay agent",
    objective: "Provide addresses to a LAN whose DHCP server is on a different subnet by using ip helper-address.",
    topology: `PC1, PC2 -- [ SW ] -- Gi0/0 [ R1 ] Gi0/1 10.0.0.1/30 ===== 10.0.0.2/30 Gi0/1 [ R2 ]
LAN 192.168.10.0/24 (gateway R1 .1)           R2 = DHCP server`,
    devices: ["2 x Router", "1 x Switch", "2 x PC (DHCP)"],
    initial: "Interfaces addressed. R1 has default route to R2; R2 has route to 192.168.10.0/24 via 10.0.0.1.",
    tasks: ["On R2 exclude 192.168.10.1-192.168.10.20 and create pool LAN10 (network 192.168.10.0/24, default gateway 192.168.10.1, DNS 10.0.0.53).", "On R1 configure ip helper-address 10.0.0.2 on Gi0/0.", "Set PCs to DHCP and confirm leases.", "Remove the helper and observe the failure (APIPA 169.254.x.x)."],
    expected: ["PCs receive 192.168.10.21 and .22 with gateway and DNS.", "R2 'show ip dhcp binding' lists MAC-to-IP leases."],
    verify: ["R2# show ip dhcp binding", "R2# show ip dhcp pool", "R1# show running-config interface g0/0", "PC1> ipconfig /all"],
    solution: `R2:
ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool LAN10
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 10.0.0.53
R1:
interface g0/0
 ip helper-address 10.0.0.2`,
    explanation: "DHCP Discover is a broadcast that routers do not forward. The relay agent converts it to unicast to the server and inserts its own interface address in the giaddr field; the server uses giaddr to select the matching pool (192.168.10.0/24) and replies to the relay. The server also needs a route back to the client subnet.",
    mistakes: ["Helper-address on the wrong interface (must be on the client-facing interface).", "No return route on the server.", "Pool not matching the giaddr subnet.", "Forgetting to exclude the gateway address (duplicate IP)."],
    pt: "Router-based DHCP server and ip helper-address are supported. A Server-PT DHCP service can be used as an alternative.",
    dc: "Datacenters often use DHCP relay with Option 82 or API-driven provisioning for bare metal (PXE/ZTP)." },

  { id: "lab-nat-pat", kind: "config", level: 2, obj: ["11:4.1", "20:4.3"],
    title: "PAT (overload) and static NAT",
    objective: "Translate a private LAN to one public address with PAT and publish an internal server with static NAT.",
    topology: `PCs, Server 192.168.1.10 -- [ SW ] -- Gi0/0 192.168.1.1/24 [ R1 ] Gi0/1 203.0.113.2/29 ==== 203.0.113.1/29 [ ISP ] Lo0 198.51.100.1/32
Static NAT: 192.168.1.10 <-> 203.0.113.3`,
    devices: ["2 x Router (R1, ISP)", "1 x Switch", "PCs and 1 Server-PT"],
    initial: "Addresses configured. ISP has no route to 192.168.1.0/24 (realistic).",
    tasks: ["R1: default route to 203.0.113.1.", "Mark Gi0/0 as inside and Gi0/1 as outside.", "ACL 1 permits 192.168.1.0/24; configure PAT using the Gi0/1 address.", "Configure static NAT for the server to 203.0.113.3.", "Ping 198.51.100.1 from a PC and examine the translation table; check the statistics."],
    expected: ["Pings from PCs succeed, translations show inside global 203.0.113.2 with different ports.", "The server is reachable at 203.0.113.3 from the ISP.", "show ip nat statistics shows hits."],
    verify: ["R1# show ip nat translations", "R1# show ip nat statistics", "R1# show access-lists 1", "ISP# ping 203.0.113.3", "R1# debug ip nat (use briefly)"],
    solution: `R1:
ip route 0.0.0.0 0.0.0.0 203.0.113.1
access-list 1 permit 192.168.1.0 0.0.0.255
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
ip nat inside source list 1 interface g0/1 overload
ip nat inside source static 192.168.1.10 203.0.113.3`,
    explanation: "Inside local = real private host address; inside global = what the outside sees. With PAT many inside locals map to one inside global, distinguished by translated source port. The ISP cannot route to private addresses, which is why translation is required for return traffic.",
    mistakes: ["inside/outside not defined on interfaces.", "ACL wildcard wrong (permits too little or too much), or the ACL missing the 'permit'.", "'overload' keyword forgotten (only one host gets translated when using a single address).", "No default route to the ISP.", "Static NAT address not in a subnet/ARP-reachable on the outside link (use an address in 203.0.113.0/29)."],
    pt: "NAT, PAT and static NAT are supported on routers. The ISP loopback is used to avoid needing a real Internet.",
    dc: "At scale, NAT is usually done on dedicated firewalls/gateways; IPv6 and overlay addressing reduce NAT needs." },

  { id: "lab-acl", kind: "config", level: 2, obj: ["11:5.6", "20:4.6"],
    title: "Standard, extended and named ACLs",
    objective: "Filter traffic between Users, Guests and a server segment and secure VTY access with an ACL.",
    topology: `Users 192.168.10.0/24 -- Gi0/0 [ R1 ] Gi0/2 -- Servers 192.168.50.0/24 (Web server 192.168.50.10)
Guests 192.168.20.0/24 -- Gi0/1 [ R1 ]`,
    devices: ["1 x Router with 3 interfaces (or router + switch with subinterfaces)", "PCs and 1 Server-PT with HTTP enabled"],
    initial: "Addressing and connected routing in place (all hosts can ping each other).",
    tasks: ["Guests must not reach the Servers subnet at all, but may reach the Users subnet and everything else (named ACL GUEST-IN, inbound on Gi0/1).", "Users may reach only TCP 80/443 on 192.168.50.10 and may ping the server subnet; everything else to the Servers subnet is denied (named ACL USERS-IN, inbound on Gi0/0); other traffic is permitted.", "Only host 192.168.10.5 may use SSH/Telnet to the router: standard ACL 10 on VTY lines.", "Insert an additional entry in USERS-IN with sequence number 5 allowing DNS (udp 53) to 192.168.50.53.", "Check the hit counters."],
    expected: ["Guest browser to the web server fails; Users browser succeeds.", "show access-lists displays match counters on the correct lines.", "VTY access from other hosts is refused."],
    verify: ["R1# show access-lists", "R1# show ip interface g0/0 | include access list", "R1# show running-config | section line vty"],
    solution: `ip access-list extended GUEST-IN
 deny ip 192.168.20.0 0.0.0.255 192.168.50.0 0.0.0.255
 permit ip any any
interface g0/1
 ip access-group GUEST-IN in

ip access-list extended USERS-IN
 permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq 80
 permit tcp 192.168.10.0 0.0.0.255 host 192.168.50.10 eq 443
 permit icmp 192.168.10.0 0.0.0.255 192.168.50.0 0.0.0.255
 deny ip 192.168.10.0 0.0.0.255 192.168.50.0 0.0.0.255
 permit ip any any
interface g0/0
 ip access-group USERS-IN in

ip access-list extended USERS-IN
 5 permit udp 192.168.10.0 0.0.0.255 host 192.168.50.53 eq 53

access-list 10 permit host 192.168.10.5
line vty 0 4
 access-class 10 in
 transport input ssh`,
    explanation: "Extended ACLs are placed near the source so unwanted traffic is dropped early; entries are evaluated in order and the first match wins, so specific permits precede the broad deny. The implicit 'deny any' makes the explicit 'permit ip any any' necessary when the intent is to filter only some traffic. VTY access uses access-class, not access-group.",
    mistakes: ["Broad deny placed before the specific permit.", "Applied in the wrong direction or on the wrong interface.", "Using a subnet mask instead of a wildcard mask.", "Assuming the router's own traffic is filtered by an outbound ACL.", "Forgetting that ACL changes in a named list appended at the end unless a sequence number is given."],
    pt: "Standard, extended and named ACLs with sequence numbers and access-class are supported.",
    dc: "Datacenters often enforce policy with microsegmentation/security groups instead of router ACLs, but the matching logic is the same." },

  { id: "lab-secure-access", kind: "config", level: 2, obj: ["11:5.7", "11:4.8", "11:5.3", "20:4.7", "20:4.1"],
    title: "Securing an access switch: SSH, port security, BPDU guard, DHCP snooping",
    objective: "Harden a Layer 2 access switch: encrypted management, MAC limits, and protection against rogue DHCP servers.",
    topology: `PC1 -- Fa0/1 [ SW1 ] Fa0/24 -- uplink to R1 / DHCP server (trusted)
PC2 -- Fa0/2 [ SW1 ]   Rogue DHCP server on Fa0/3 (test)`,
    devices: ["1 x Switch 2960", "1 x Router acting as DHCP server (or Server-PT)", "2 x PC, 1 extra router/server as rogue DHCP"],
    initial: "VLAN 10 in use on Fa0/1-3; switch has IP 192.168.10.2/24 in VLAN 10 (SVI).",
    tasks: ["Configure SSH only: hostname SW1, domain lab.local, RSA 2048, SSH v2, local user, vty login local.", "Port security on Fa0/1: maximum 2 MACs, sticky, violation restrict; on Fa0/2: maximum 1, violation shutdown.", "PortFast + BPDU guard on all access ports.", "Enable DHCP snooping for VLAN 10; trust Fa0/24 only; rate-limit Fa0/1-3 to 10 pps.", "Test: connect the rogue DHCP server to Fa0/3 and confirm clients do not get its offers; add a second MAC to Fa0/2 and observe the err-disabled port; recover."],
    expected: ["show ip ssh reports SSH v2; Telnet refused.", "show port-security interface shows violation counters and err-disable on Fa0/2.", "show ip dhcp snooping binding lists leases learned on untrusted ports."],
    verify: ["SW1# show ip ssh", "SW1# show port-security", "SW1# show port-security interface fa0/2", "SW1# show ip dhcp snooping", "SW1# show ip dhcp snooping binding", "SW1# show interfaces status err-disabled"],
    solution: `hostname SW1
ip domain-name lab.local
crypto key generate rsa modulus 2048
ip ssh version 2
username admin secret Str0ng!Pass
line vty 0 15
 login local
 transport input ssh
interface fa0/1
 switchport mode access
 switchport access vlan 10
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation restrict
interface fa0/2
 switchport mode access
 switchport access vlan 10
 switchport port-security
 switchport port-security maximum 1
interface range fa0/1 - 3
 spanning-tree portfast
 spanning-tree bpduguard enable
 ip dhcp snooping limit rate 10
ip dhcp snooping
ip dhcp snooping vlan 10
interface fa0/24
 ip dhcp snooping trust
Recovery: interface fa0/2 / shutdown / no shutdown   (or errdisable recovery cause psecure-violation)`,
    explanation: "SSH requires a hostname, domain name and RSA keys before it will start. Port security with violation shutdown err-disables the port; restrict only drops and logs. DHCP snooping classifies ports: server messages (Offer/Ack) are dropped on untrusted ports, protecting clients from rogue servers and building a binding table that Dynamic ARP Inspection can reuse.",
    mistakes: ["Port security on a port in dynamic/trunk mode (must be static access).", "Forgetting to trust the uplink toward the real DHCP server (clients cannot get addresses).", "Enabling DHCP snooping globally but not for the VLAN.", "No 'transport input ssh' (Telnet still enabled).", "Option 82 insertion issues when a snooping switch relays to a router DHCP server (ip dhcp snooping information option / trust on the router)."],
    pt: "SSH, port security, PortFast and BPDU guard work in Packet Tracer. DHCP snooping and DAI support on the 2960 depend on the Packet Tracer version and are partial: if the command is rejected, use real IOS, CML or EVE-NG and treat this part as theory.",
    dc: "Server-facing ports in a datacenter use the same ideas (storm control, DHCP snooping/RA guard where DHCP is used) but are managed through templates." },

  { id: "lab-hsrp", kind: "config", level: 3, obj: ["11:3.5", "20:3.4"],
    title: "HSRP gateway redundancy",
    objective: "Provide a redundant default gateway with HSRP and verify failover and preemption.",
    topology: `PC (192.168.1.100/24, gw 192.168.1.254) -- [ SW ] -- R1 Gi0/0 192.168.1.2/24 (Active)
                                       \\-- R2 Gi0/0 192.168.1.3/24 (Standby)    virtual IP 192.168.1.254`,
    devices: ["2 x Router", "1 x Switch", "1 x PC"],
    initial: "Addresses configured; both routers reach the same upstream network.",
    tasks: ["Configure HSRP group 1 virtual IP 192.168.1.254 on both routers.", "Make R1 the active router (priority 110) with preempt.", "Verify the PC pings the virtual IP and ARP resolves to the HSRP virtual MAC.", "Shut Gi0/0 on R1: confirm R2 becomes active and the ping continues.", "Bring R1 back: confirm R1 retakes the active role because of preempt."],
    expected: ["show standby brief: R1 Active, R2 Standby.", "Virtual MAC 0000.0C07.AC01 for group 1 (HSRPv1).", "Few lost pings during failover."],
    verify: ["R1# show standby brief", "R2# show standby", "PC> arp -a"],
    solution: `R1:
interface g0/0
 ip address 192.168.1.2 255.255.255.0
 standby 1 ip 192.168.1.254
 standby 1 priority 110
 standby 1 preempt
R2:
interface g0/0
 ip address 192.168.1.3 255.255.255.0
 standby 1 ip 192.168.1.254
 standby 1 preempt`,
    explanation: "Hosts keep one default gateway (the virtual IP) while routers elect the active forwarder by highest priority (default 100), tie-break highest interface IP. Preemption is off by default in HSRP, so without 'preempt' a recovered higher-priority router does not take back the role. VRRP behaves similarly but preemption is on by default and the roles are called master/backup.",
    mistakes: ["Different group numbers or virtual IPs on the two routers.", "Hosts configured with a real router IP as gateway.", "Forgetting preempt and then expecting R1 to retake active.", "Missing tracking: an upstream failure leaves the active router without a path unless the priority decrements (standby 1 track)."],
    pt: "HSRP is supported on routers and multilayer switches in Packet Tracer. VRRP is not available in Packet Tracer; study its behaviour theoretically.",
    dc: "Fabrics typically use distributed anycast gateways instead of an FHRP pair." },

  // ---------- troubleshooting ----------
  { id: "ts-inter-vlan", kind: "troubleshooting", level: 2, obj: ["11:2.1", "11:2.2", "20:2.1", "20:1.6", "20:2.4"],
    title: "Troubleshoot: VLAN 20 users cannot reach the gateway",
    objective: "Find and fix four faults on a router-on-a-stick network where VLAN 20 hosts have no connectivity.",
    topology: `PC-A (VLAN 10) Fa0/1, PC-B (VLAN 20) Fa0/2 on SW1;  SW1 Gi0/1 = trunk to R1 Gi0/0
VLAN 10 192.168.10.0/24, VLAN 20 192.168.20.0/24, gateways .1 on R1`,
    devices: ["1 x Switch", "1 x Router", "2 x PC"],
    initial: `SW1:
vlan 10
vlan 20
interface fa0/1
 switchport mode access
 switchport access vlan 10
interface fa0/2
 switchport mode access
 switchport access vlan 2
interface g0/1
 switchport mode trunk
 switchport trunk allowed vlan 10
 switchport trunk native vlan 99
R1:
interface g0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1Q 200
 ip address 192.168.20.1 255.255.255.0
(interface g0/0 : shutdown state not shown — check it)`,
    tasks: ["List symptoms using show vlan brief, show interfaces trunk, show ip interface brief and ping tests.", "Identify every fault (there are four, plus one to check on the physical interface).", "Fix each fault and re-test until PC-A and PC-B can ping each other.", "Write down the command that revealed each fault."],
    expected: ["Both PCs reach their gateway and each other.", "show interfaces trunk shows VLANs 10 and 20 in the forwarding list.", "No native VLAN mismatch messages."],
    verify: ["SW1# show vlan brief", "SW1# show interfaces trunk", "R1# show ip interface brief", "R1# show running-config | section g0/0", "PC-B> ping 192.168.20.1"],
    solution: `Faults and fixes:
1) Fa0/2 is in VLAN 2 (nonexistent) -> switchport access vlan 20     (show vlan brief)
2) Trunk allows only VLAN 10 -> switchport trunk allowed vlan add 20  (show interfaces trunk)
3) Native VLAN 99 on SW1 vs native 1 on R1 -> make both 99 (switchport/ encapsulation dot1Q 99 native) or both default   (CDP native VLAN mismatch log)
4) R1 g0/0.20 uses dot1Q 200 -> encapsulation dot1Q 20               (show running-config)
5) Check: R1 g0/0 'no shutdown' (subinterfaces are down if the parent is down)  (show ip interface brief)`,
    explanation: "Work bottom-up: physical/parent interface, VLAN membership, trunk contents, subinterface tagging, IP addressing. A VLAN assigned to a port that does not exist is created automatically on some platforms but shows as inactive/missing on others, always verify with show vlan brief.",
    mistakes: ["Fixing only the first fault found and stopping.", "Assuming the subinterface name number is the VLAN ID.", "Ignoring log messages (native VLAN mismatch).", "Not verifying the parent interface state."],
    pt: "Reproducible in Packet Tracer. Some versions auto-create VLAN 2 when an access port is assigned to it.", dc: null },

  { id: "ts-ospf-neighbor", kind: "troubleshooting", level: 3, obj: ["11:3.4", "20:3.3", "20:2.4"],
    title: "Troubleshoot: OSPF neighbors do not form",
    objective: "Diagnose why two routers on a shared segment never reach FULL and why a LAN is missing from the routing table.",
    topology: `R1 Gi0/0 10.0.0.1/24 ----- 10.0.0.2/24 Gi0/0 R2        R1 Gi0/1 192.168.1.1/24 (LAN1)   R2 Gi0/1 192.168.2.1/24 (LAN2)`,
    devices: ["2 x Router", "Switch or direct cable"],
    initial: `R1:
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.255 area 0
 network 192.168.1.0 0.0.0.255 area 0
interface g0/0
 ip ospf hello-interval 5
R2:
router ospf 1
 router-id 2.2.2.2
 network 10.0.0.0 0.0.0.255 area 1
 network 192.168.2.0 0.0.0.255 area 0
 passive-interface g0/0`,
    tasks: ["Run show ip ospf neighbor on both routers and explain the output.", "Use show ip ospf interface g0/0 and show ip protocols to find each mismatch.", "Fix all faults so that both LANs are reachable.", "Explain why the neighbor can be absent entirely, or stuck in INIT or 2-WAY, in different mismatch scenarios."],
    expected: ["Neighbor in FULL state (point-to-point/broadcast as appropriate).", "R1 learns 192.168.2.0/24 and R2 learns 192.168.1.0/24 as O routes."],
    verify: ["R1# show ip ospf neighbor", "R1# show ip ospf interface g0/0", "R2# show ip protocols", "R1# debug ip ospf adj (briefly)"],
    solution: `Faults and fixes:
1) Area mismatch on 10.0.0.0/24 (area 0 vs area 1) -> R2: network 10.0.0.0 0.0.0.255 area 0
2) Hello interval 5 on R1 (R2 uses 10; dead timers 20 vs 40) -> R1: no ip ospf hello-interval (or set both identical)
3) passive-interface g0/0 on R2 prevents hellos -> R2: no passive-interface g0/0 (only LAN interfaces should be passive)
Verify: show ip ospf neighbor shows FULL; show ip route ospf lists the remote LAN.`,
    explanation: "Routers only become neighbors when area ID, hello/dead timers, subnet/mask, authentication and stub flags match. A passive interface sends no hellos, so no adjacency forms there. When a neighbor does not appear at all, look at passive-interface, missing network statements, ACLs or Layer 1/2 problems; EXSTART/EXCHANGE loops usually point to an MTU mismatch.",
    mistakes: ["Fixing the area but leaving passive-interface.", "Using mismatched hello/dead timers.", "Wrong wildcard mask so the interface is not enabled.", "Duplicate router IDs."],
    pt: "Reproducible in Packet Tracer; the 'debug ip ospf adj' output is simplified.", dc: null },

  { id: "ts-nat", kind: "troubleshooting", level: 2, obj: ["11:4.1", "20:4.3", "20:2.4"],
    title: "Troubleshoot: PAT configured but Internet unreachable",
    objective: "Find why inside hosts cannot reach the ISP although a PAT rule exists.",
    topology: `LAN 192.168.1.0/24 -- Gi0/0 [ R1 ] Gi0/1 203.0.113.2/30 ---- 203.0.113.1/30 [ ISP ] Lo0 198.51.100.1/32`,
    devices: ["R1, ISP routers", "PC"],
    initial: `R1:
access-list 1 permit 192.168.0.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
interface g0/0
 ip address 192.168.1.1 255.255.255.0
 ip nat inside
interface g0/1
 ip address 203.0.113.2 255.255.255.252`,
    tasks: ["Ping 198.51.100.1 from the PC and from R1 to isolate the failing segment.", "Check show ip nat translations and show ip nat statistics.", "Find all faults and fix them.", "Confirm translations appear for the PC."],
    expected: ["PC pings 198.51.100.1.", "show ip nat translations shows icmp translations from 192.168.1.x to 203.0.113.2."],
    verify: ["R1# show ip nat statistics", "R1# show ip nat translations", "R1# show access-lists", "R1# show ip route"],
    solution: `Faults and fixes:
1) Gi0/1 not marked outside -> interface g0/1 / ip nat outside      (show ip nat statistics: Outside interfaces: none)
2) ACL 1 wildcard matches 192.168.0.x not 192.168.1.x -> no access-list 1 / access-list 1 permit 192.168.1.0 0.0.0.255   (show access-lists: no hits)
3) No default route -> ip route 0.0.0.0 0.0.0.0 203.0.113.1
4) Check interface g0/1 for 'no shutdown'.`,
    explanation: "NAT needs three things: correctly identified inside/outside interfaces, an ACL (or pool) that matches the inside local addresses, and a route so packets leave the router. The statistics output and the ACL hit counters point directly at the faulty element.",
    mistakes: ["Matching 192.168.0.0 instead of 192.168.1.0 because of a misread wildcard.", "Using the pool's address range on the inside.", "Not clearing stale translations after changes (clear ip nat translation *)."],
    pt: "Reproducible in Packet Tracer.", dc: null }
  );
})();
