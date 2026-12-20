/* Domain 2 (v1.1): Network Access. Includes a few v2.0-only items (domain "20:2"). Original questions. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:2";

  fill({ id: "NA-001", domain: D, obj: ["11:2.1", "20:2.2"], difficulty: 1, format: "config", prompt: "SW1(config-if)#",
    q: "Interface FastEthernet0/3 is already set to access mode. Enter the command that places it in VLAN 20.",
    answer: ["switchport access vlan 20"],
    explanation: "'switchport access vlan <id>' assigns a static access port to a VLAN. 'switchport mode access' makes the port an access port; without a VLAN assignment the port stays in VLAN 1.", related: ["n:vlans-trunks"] });

  multi({ id: "NA-002", domain: D, obj: ["11:2.1", "20:2.2"], difficulty: 2, format: "concept",
    q: "An access port connects an IP phone with a PC attached to the phone's second port. The port has 'switchport access vlan 10' and 'switchport voice vlan 150'. Which TWO statements are correct?",
    options: ["The phone sends its voice traffic tagged with VLAN 150", "PC traffic is forwarded untagged and belongs to VLAN 10", "The port must be configured as a trunk for voice to work", "The PC's traffic is tagged with VLAN 150 by the switch", "The access VLAN and the voice VLAN must have the same ID"], answer: [0, 1],
    why: ["The switch tells the phone (via CDP/LLDP-MED) to tag voice frames with VLAN 150.", "Frames from the PC arrive untagged and are placed in the access VLAN, 10.", "A voice VLAN works on an access port; the port is not a normal trunk.", "The PC's frames are untagged; only the phone tags its own traffic.", "Voice and data VLANs are distinct on purpose so traffic can be separated and prioritized."],
    explanation: "Cisco's voice VLAN feature gives an access port a second, tagged VLAN for the phone while PC traffic remains untagged in the access (data) VLAN. This separates voice and data without a full trunk.", related: ["n:vlans-trunks"] });

  single({ id: "NA-003", domain: D, obj: ["11:2.1", "11:2.2"], difficulty: 1, format: "scenario",
    q: "Hosts in VLAN 10 on SW1 cannot communicate with hosts in VLAN 10 on SW2. The access ports on each switch are correct, but the link between the switches is configured as an access port in VLAN 1 on both ends. What is required?",
    options: ["Convert the inter-switch link to an 802.1Q trunk that allows VLAN 10", "Move all hosts into VLAN 1 so that they share a single broadcast domain", "Configure an SVI for VLAN 10 with an IP address on each switch", "Enable PortFast on the inter-switch ports to speed up forwarding"], answer: [0],
    why: ["A trunk carries multiple VLANs between switches, extending VLAN 10 across both devices.", "That removes segmentation rather than solving the VLAN extension problem.", "SVIs provide Layer 3 interfaces but do not carry VLAN 10 frames across the link.", "PortFast speeds forwarding on edge ports and is not appropriate for switch links."],
    explanation: "An access link carries only one VLAN, untagged. To extend several VLANs between switches, the link must be an 802.1Q trunk with the required VLANs allowed." });

  single({ id: "NA-004", domain: D, obj: ["11:2.1", "20:2.1", "20:2.4"], difficulty: 2, format: "output",
    exhibit: "R1# show ip interface brief\nInterface            IP-Address     OK? Method Status                Protocol\nGigabitEthernet0/0   unassigned     YES unset  administratively down down\nGigabitEthernet0/0.10 192.168.10.1  YES manual administratively down down\nGigabitEthernet0/0.20 192.168.20.1  YES manual administratively down down",
    q: "A router-on-a-stick configuration is complete, but both subinterfaces are down. What must be done?",
    options: ["Add an IP address to Gi0/0", "Apply 'no shutdown' to the physical interface Gi0/0", "Change the encapsulation to ISL", "Configure 'switchport mode trunk' on the router"], answer: [1],
    why: ["The physical interface normally has no IP address when it is split into subinterfaces.", "Subinterfaces inherit the state of the parent; enabling Gi0/0 brings all of them up.", "Modern Cisco switches and routers use 802.1Q; ISL is legacy and unsupported on most platforms.", "'switchport' commands apply to switch ports, not routed router interfaces."],
    explanation: "The status 'administratively down' on the subinterfaces results from the parent interface being shut down. Subinterfaces cannot be brought up independently of their parent.", related: ["l:lab-vlan-roas"] });

  single({ id: "NA-005", domain: D, obj: ["11:2.1"], difficulty: 1, format: "concept",
    q: "On a Cisco switch with default settings, to which VLAN do all access ports belong, and can this VLAN be deleted?",
    options: ["VLAN 99, and it can be deleted", "VLAN 1, and it cannot be deleted", "VLAN 0, and it cannot be deleted", "VLAN 1002, and it can be deleted"], answer: [1],
    why: ["VLAN 99 is a commonly used management VLAN but is not a default.", "VLAN 1 is the default VLAN; it exists on every switch and cannot be deleted or renamed.", "VLAN 0 is reserved and not a usable VLAN.", "VLANs 1002-1005 are legacy FDDI/Token Ring VLANs that also cannot be deleted, but they are not the default."],
    explanation: "All ports start in VLAN 1, the default VLAN, which cannot be deleted. Security best practice is to move user ports to other VLANs and avoid VLAN 1 for management traffic." });

  single({ id: "NA-006", domain: D, obj: ["11:2.2", "20:2.4"], difficulty: 2, format: "troubleshooting",
    exhibit: "SW1# show interfaces trunk\nPort   Mode  Encapsulation  Status    Native vlan\nGi0/1  on    802.1q         trunking  1\n\nPort   Vlans allowed on trunk\nGi0/1  10,30\n\nPort   Vlans allowed and active in management domain\nGi0/1  10,30\n\nPort   Vlans in spanning tree forwarding state and not pruned\nGi0/1  10,30",
    q: "Hosts in VLAN 20 on SW1 cannot reach hosts in VLAN 20 on SW2. VLAN 20 exists on both switches. What is the cause?",
    options: ["The native VLAN is not set to 20", "VLAN 20 is not in the trunk's allowed VLAN list", "The trunk mode must be dynamic desirable", "STP has blocked VLAN 20 on Gi0/1 because of PortFast"], answer: [1],
    why: ["The native VLAN carries untagged frames only; VLAN 20 can be tagged normally.", "Only VLANs 10 and 30 are allowed, so frames in VLAN 20 are not sent over the trunk.", "Static trunk mode 'on' already works; DTP desirable is not needed.", "PortFast does not block VLANs, and the output shows no STP state for VLAN 20."],
    explanation: "The allowed list on a trunk filters VLANs. Fix with 'switchport trunk allowed vlan add 20' (not without 'add', which would replace the list).", related: ["n:vlans-trunks"] });

  multi({ id: "NA-007", domain: D, obj: ["11:2.2"], difficulty: 2, format: "output",
    exhibit: "%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (1), with SW2 GigabitEthernet0/1 (99).",
    q: "SW1 logs the message shown. Which TWO statements are correct?",
    options: ["Untagged frames may be placed in the wrong VLAN on the receiving switch", "Both ends of the trunk must use the same native VLAN", "The trunk will renegotiate itself as an access port after the mismatch", "All tagged traffic on the trunk is dropped until the mismatch is fixed", "DTP converts the link into an EtherChannel to repair the mismatch"], answer: [0, 1],
    why: ["SW1 sends untagged frames for VLAN 1, which SW2 treats as VLAN 99.", "Matching native VLANs ensure untagged frames stay in the same VLAN end to end.", "Trunk mode is unaffected by a native VLAN mismatch.", "Tagged frames of non-native VLANs continue to pass.", "DTP negotiates trunking only; EtherChannel needs LACP/PAgP."],
    explanation: "A native VLAN mismatch does not bring the trunk down, but untagged traffic leaks between VLANs (a security and troubleshooting issue) and spanning tree may flag inconsistencies. Configure 'switchport trunk native vlan' identically on both sides.", related: ["g:Trunk"] });

  single({ id: "NA-008", domain: D, obj: ["11:2.2"], difficulty: 2, format: "config",
    exhibit: "SW1(config-if)# switchport mode dynamic auto\nSW2(config-if)# switchport mode dynamic auto",
    q: "Both ends of an inter-switch link are set as shown. What is the operational mode of the link?",
    options: ["802.1Q trunk", "Access", "EtherChannel", "Shutdown (err-disabled)"], answer: [1],
    why: ["Dynamic auto waits to be asked to trunk; both ends waiting means no trunk forms.", "Two 'auto' ports never initiate DTP negotiation, so both fall back to access mode.", "EtherChannel requires channel-group commands and LACP/PAgP.", "No violation occurs; the ports simply remain access ports."],
    explanation: "DTP outcomes: trunk with 'on'/'desirable' on at least one side (desirable+desirable, desirable+auto, on+anything-dynamic). auto+auto stays access. Best practice is to configure trunks statically and disable negotiation with 'switchport nonegotiate'." });

  single({ id: "NA-009", domain: D, obj: ["11:2.2"], difficulty: 1, format: "concept",
    q: "How large is the 802.1Q tag that a trunk inserts into the Ethernet frame, and which field identifies the VLAN?",
    options: ["2 bytes, 6-bit VLAN field", "4 bytes, 12-bit VLAN ID", "8 bytes, 16-bit VLAN ID", "4 bytes, 6-bit VLAN field"], answer: [1],
    why: ["The tag is larger than 2 bytes and the VLAN ID is 12 bits.", "The 4-byte tag contains a 16-bit TPID, 3-bit priority, 1-bit DEI and a 12-bit VLAN ID (4094 usable VLANs).", "The 802.1Q tag is only 4 bytes; Cisco's legacy ISL used a much larger 30-byte encapsulation.", "The VLAN ID field is 12 bits, not 6."],
    explanation: "The 802.1Q header adds 4 bytes: TPID 0x8100, priority code point, drop eligible indicator and the 12-bit VLAN ID. The frame check sequence is recalculated." });

  single({ id: "NA-010", domain: D, obj: ["11:2.3", "20:2.3"], difficulty: 1, format: "concept",
    q: "Which statement about LLDP on a Cisco IOS switch is correct?",
    options: ["It is enabled by default on all interfaces of the switch", "It must be enabled globally with 'lldp run' before it works", "It only discovers other Cisco devices on the segment", "It exchanges information over TCP port 22"], answer: [1],
    why: ["CDP is on by default; LLDP is off by default on Cisco IOS.", "'lldp run' enables LLDP globally; interface transmit/receive then default to on.", "LLDP is the IEEE 802.1AB standard and works across vendors.", "LLDP is a Layer 2 protocol and not carried over TCP."],
    explanation: "LLDP is the vendor-neutral discovery protocol. Cisco devices typically run CDP by default, so mixed-vendor environments enable LLDP explicitly.", related: ["g:LLDP", "g:CDP"] });

  fill({ id: "NA-011", domain: D, obj: ["11:2.3", "20:2.3"], difficulty: 2, format: "output", prompt: "SW1#",
    q: "Enter the command that displays CDP neighbor details, including each neighbor's management IP address and IOS version.",
    answer: ["show cdp neighbors detail", "show cdp neighbor detail", "show cdp entry *", "sh cdp nei detail", "show cdp ne detail"],
    explanation: "'show cdp neighbors' gives a summary (device ID, local port, platform, remote port). The 'detail' keyword adds IP address, software version and native VLAN information, which is useful for validating documentation." });

  multi({ id: "NA-012", domain: D, obj: ["11:2.3", "20:2.3"], difficulty: 2, format: "scenario",
    q: "A switch must be checked against the cabling documentation, but the neighbor is a non-Cisco switch that does not support CDP. Which TWO commands can verify the neighbor, provided LLDP is enabled on both devices?",
    options: ["show lldp neighbors", "show cdp neighbors", "show lldp neighbors detail", "show spanning-tree summary", "show ip route connected"], answer: [0, 2],
    why: ["Lists LLDP neighbors with local port and remote port ID.", "CDP is Cisco-proprietary and will not list a non-Cisco device.", "Shows the neighbor's management address, capabilities and system description.", "STP summary shows tree counts, not physical neighbors.", "The routing table displays networks, not Layer 2 adjacency."],
    explanation: "Use LLDP in multivendor networks. Run 'lldp run' on Cisco IOS. Comparing actual neighbor and port IDs with the documentation shows cabling or patching errors.", related: ["g:LLDP"] });

  single({ id: "NA-013", domain: D, obj: ["11:2.4", "20:2.1"], difficulty: 2, format: "concept",
    q: "Which pairing of modes results in an operational EtherChannel?",
    options: ["LACP passive on both ends", "PAgP desirable on one end and LACP active on the other", "LACP active on one end and LACP passive on the other", "PAgP auto on both ends"], answer: [2],
    why: ["Two passive LACP ends wait for each other and never start negotiation.", "PAgP and LACP are different protocols and do not interoperate.", "Active initiates LACP and passive responds, so the bundle forms.", "Two auto PAgP ends never send PAgP packets first."],
    explanation: "At least one side must initiate (active or desirable), and both sides must use the same protocol. A static 'on' only pairs with another static 'on'.", related: ["n:etherchannel"] });

  single({ id: "NA-014", domain: D, obj: ["11:2.4", "20:2.1", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "SW1# show etherchannel summary\nGroup  Port-channel  Protocol    Ports\n1      Po1(SU)       LACP        Fa0/1(P)  Fa0/2(s)\n\nSW1# show running-config interface fa0/1\n switchport mode trunk\n channel-group 1 mode active\nSW1# show running-config interface fa0/2\n switchport mode trunk\n switchport trunk allowed vlan 10\n channel-group 1 mode active",
    q: "Fa0/2 shows as suspended (s) while Fa0/1 is bundled. What is the most likely reason?",
    options: ["Fa0/2 is set to LACP passive mode, which prevents it from bundling", "Fa0/2 has a trunk allowed VLAN list that differs from Fa0/1 and the port-channel", "The port-channel was created as a Layer 3 interface with no switchport", "Spanning tree has blocked Fa0/2 as an alternate port of the bundle"], answer: [1],
    why: ["The output shows Fa0/2 is configured 'active', same as Fa0/1.", "Member interfaces must have identical Layer 2 settings; the differing allowed VLAN list suspends Fa0/2.", "A Layer 3 port-channel would show RU flags and members would not be trunks.", "STP treats the bundle as one link, so it does not block individual members."],
    explanation: "EtherChannel members must match in speed, duplex, switchport mode, VLAN lists and native VLAN. A member that differs from the first bound port is suspended ('s').", related: ["l:lab-etherchannel"] });

  fill({ id: "NA-015", domain: D, obj: ["11:2.4", "20:2.1"], difficulty: 2, format: "config", prompt: "SW1(config-if-range)#",
    q: "Interfaces Gi0/1 and Gi0/2 are selected. Enter the command that adds them to port-channel 1 and actively negotiates LACP.",
    answer: ["channel-group 1 mode active"],
    explanation: "'channel-group <number> mode active' creates the bundle and starts LACP negotiation. The logical interface is then configured with 'interface port-channel 1'.", related: ["g:LACP"] });

  multi({ id: "NA-016", domain: D, obj: ["11:2.4"], difficulty: 2, format: "concept",
    q: "Which TWO conditions must be met by the physical interfaces that will join the same EtherChannel?",
    options: ["Identical speed and duplex", "Identical trunk mode, allowed VLANs and native VLAN", "Identical IP addresses on every member", "Connection to the same line card or module", "The same STP priority configured on each member"], answer: [0, 1],
    why: ["Mismatched speed or duplex prevents bundling.", "Layer 2 members must have the same switchport characteristics.", "Members do not carry their own IP address; the port-channel does at Layer 3.", "Members can be on different modules on platforms that support it (for example in a stack).", "STP port priority is not a requirement for bundling."],
    explanation: "The switch compares the configuration of each candidate port with the first port bundled. Mismatches in speed, duplex or switchport settings cause the member to be suspended or rejected.", related: ["n:etherchannel"] });

  single({ id: "NA-017", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 2, format: "output",
    exhibit: "VLAN 1 bridge IDs (priority / MAC):\n  SW1  32769  0001.AAAA.0001\n  SW2  32769  0000.BBBB.0002\n  SW3  24577  0002.CCCC.0003\n  SW4  28673  0000.0000.0001",
    q: "Which switch becomes the root bridge for VLAN 1?",
    options: ["SW1", "SW2", "SW4", "SW3"], answer: [3],
    why: ["SW1's priority 32769 is higher than the others.", "SW2 has the lowest MAC among the default-priority switches, but its priority is still higher than SW3's.", "SW4's priority 28673 is higher than SW3's 24577, so it loses despite its low MAC.", "SW3 has the lowest priority value (24577 = 24576 + VLAN 1), so it wins before the MAC is considered."],
    explanation: "The root bridge has the lowest bridge ID: priority first (including the extended system ID, here the VLAN number), then the lowest MAC address as tie-breaker.", related: ["g:STP"] });

  single({ id: "NA-018", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 3, format: "scenario",
    exhibit: "Root Bridge: SW1\nSW3 has two paths to SW1:\n  Path A: direct link SW3-SW1, FastEthernet (100 Mbps)\n  Path B: SW3-SW2 GigabitEthernet, then SW2-SW1 GigabitEthernet\nSTP uses the classic 802.1D (short) path-cost values: 1 Gbps = 4, 100 Mbps = 19.",
    q: "Which port becomes the root port on SW3?",
    options: ["The port toward SW1 (Path A) with cost 19", "The port toward SW2 (Path B) with cost 8", "Both ports, because the costs are within one hop", "The port toward SW2, because it has the higher speed on the first link only"], answer: [1],
    why: ["Path A costs 19, which is higher than Path B.", "Path B costs 4 + 4 = 8, lower than 19, so the port toward SW2 is the root port.", "A switch has exactly one root port per VLAN.", "STP adds up the cost of all links to the root, not just the first one."],
    explanation: "Root path cost is the cumulative cost of every link on the path to the root: 1 Gbps = 4, 100 Mbps = 19. The lowest total wins, even though the path has more hops.", related: ["n:stp"] });

  match({ id: "NA-019", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 1, format: "concept",
    q: "Match each Rapid PVST+ port state or role with its behavior.",
    left: ["Forwarding", "Learning", "Discarding", "Alternate port"],
    right: ["Sends and receives user data and BPDUs", "Populates the MAC table but does not forward user frames", "Does not forward frames and does not learn MAC addresses", "Provides a backup path to the root through a different switch", "Elected to forward traffic for a segment"],
    answer: [0, 1, 2, 3],
    explanation: "RSTP has three states (discarding, learning, forwarding) and roles root, designated, alternate and backup. An alternate port is in discarding state and takes over quickly if the root port fails.", related: ["g:RSTP"] });

  single({ id: "NA-020", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 2, format: "scenario",
    q: "An access port has PortFast and BPDU guard enabled. A user connects an unmanaged switch that sends BPDUs. What happens?",
    options: ["The port is placed in err-disabled state", "The port transitions through listening and learning", "The BPDUs are silently ignored", "The port becomes the root port"], answer: [0],
    why: ["BPDU guard shuts the port down (err-disable) to protect the topology.", "PortFast skips those states; the BPDU guard reaction happens instead.", "BPDU filter ignores BPDUs; BPDU guard reacts to them.", "Root election is unaffected because the port is disabled."],
    explanation: "BPDU guard assumes an edge port should never receive BPDUs. When one arrives, the port is immediately err-disabled and must be re-enabled manually or by errdisable recovery.", related: ["g:BPDU", "g:PortFast"] });

  single({ id: "NA-021", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 1, format: "concept",
    q: "What is the purpose of the PortFast feature?",
    options: ["Bundle several ports into a single logical link", "Move an edge port to forwarding without waiting for STP convergence", "Prevent a port from ever becoming the root port of a VLAN", "Block a port when it stops receiving BPDUs from its neighbor"], answer: [1],
    why: ["That describes EtherChannel.", "PortFast lets ports that connect to end devices forward immediately, avoiding DHCP timeouts at startup.", "That is root guard.", "That describes loop guard."],
    explanation: "PortFast should only be used on access ports connected to hosts, and is normally combined with BPDU guard to protect against accidental switch connections." });

  single({ id: "NA-022", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 3, format: "scenario",
    q: "A fiber link between two switches becomes unidirectional: one switch stops receiving BPDUs but the link remains up. Which feature prevents the blocking port on that switch from moving to forwarding and creating a loop?",
    options: ["Root guard", "BPDU filter", "Loop guard", "PortFast"], answer: [2],
    why: ["Root guard blocks superior BPDUs on designated ports; it does not react to missing BPDUs.", "BPDU filter suppresses BPDUs, which would make the problem worse.", "Loop guard puts a port in loop-inconsistent state if BPDUs stop arriving, instead of letting it become designated.", "PortFast is for edge ports and would increase loop risk here."],
    explanation: "Without BPDUs an alternate port assumes the root path has failed and starts forwarding, causing a loop. Loop guard keeps it blocked (loop-inconsistent) until BPDUs return.", related: ["n:stp"] });

  fill({ id: "NA-023", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 1, format: "config", prompt: "SW1(config)#",
    q: "Enter the global configuration command that enables Rapid PVST+.",
    answer: ["spanning-tree mode rapid-pvst"],
    explanation: "Cisco's implementation of 802.1w per VLAN is enabled with 'spanning-tree mode rapid-pvst'. Older Catalyst switches default to PVST+ (802.1D per VLAN), while current Catalyst 9000 switches default to Rapid PVST+; the command is still required on the older platforms." });

  single({ id: "NA-024", domain: D, obj: ["11:2.5", "20:2.5"], difficulty: 2, format: "config",
    q: "Which command configures a switch so that it becomes the root bridge for VLAN 10 by automatically lowering its priority below the current root?",
    options: ["spanning-tree vlan 10 priority 40000", "spanning-tree vlan 10 root secondary", "spanning-tree vlan 10 root primary", "spanning-tree priority 0 vlan 10"], answer: [2],
    why: ["40000 is not a multiple of 4096 and is rejected.", "'root secondary' sets 28672, which is a backup role.", "The macro sets priority to 24576, or lower if needed, to make this switch root for the VLAN.", "That is not valid IOS syntax."],
    explanation: "Priorities are multiples of 4096 because 12 bits of the priority field carry the VLAN ID (extended system ID). 'root primary' picks a suitable value automatically.", related: ["n:stp"] });

  single({ id: "NA-025", domain: D, obj: ["11:2.5"], difficulty: 2, format: "output",
    exhibit: "SW2# show spanning-tree vlan 20\nVLAN0020\n  Spanning tree enabled protocol rstp\n  Root ID    Priority    24596\n             Address     0011.2233.4455\n  Bridge ID  Priority    32788  (priority 32768 sys-id-ext 20)",
    q: "What do the numbers 32788 and 24596 tell you about the bridge priorities?",
    options: ["Priority is the configured value plus the VLAN ID; the root was configured with 24576", "Priority 32788 is the default value used for VLAN 1 on every switch", "The root bridge's priority was set manually to 24596 on the root switch", "The VLAN ID is subtracted from the configured priority to form the value"], answer: [0],
    why: ["32768 + 20 = 32788 and 24576 + 20 = 24596: the extended system ID adds the VLAN number.", "For VLAN 1 the default would be 32769.", "The configured value is 24576; 24596 includes VLAN 20.", "The VLAN ID is added, not subtracted."],
    explanation: "The bridge priority field is 4 bits of priority plus a 12-bit extended system ID equal to the VLAN ID, so the printed value is the configured priority + VLAN." });

  single({ id: "NA-026", domain: D, obj: ["11:2.6"], difficulty: 2, format: "scenario",
    q: "A branch AP is managed by a WLC in the main office. If the WAN link fails, users at the branch should still be able to associate and have their traffic switched locally. Which AP mode supports this?",
    options: ["Local", "FlexConnect", "Monitor", "Bridge"], answer: [1],
    why: ["Local mode tunnels all client traffic to the WLC and depends on the connection.", "FlexConnect allows local switching and local authentication during a WAN outage.", "Monitor mode does not serve clients; it scans for rogue devices.", "Bridge mode builds wireless links between sites or buildings."],
    explanation: "FlexConnect is designed for remote sites where the AP-to-WLC connection may be slow or fail; it can switch client traffic locally and continue operating in standalone mode." });

  single({ id: "NA-027", domain: D, obj: ["11:2.6"], difficulty: 2, format: "concept",
    q: "An engineer wants to capture 802.11 frames and send them to a protocol analyzer on a PC. Which AP mode is intended for this purpose?",
    options: ["FlexConnect", "Local", "Sniffer", "Bridge"], answer: [2],
    why: ["FlexConnect is for remote-site operation.", "Local mode serves clients on its radios.", "Sniffer mode captures wireless traffic and forwards it to a host running an analyzer such as Wireshark.", "Bridge mode connects wired segments wirelessly."],
    explanation: "Common AP modes: local (default), FlexConnect, monitor (rogue/IDS scanning), sniffer (packet capture), bridge/mesh, and SE-Connect (spectrum analysis)." });

  single({ id: "NA-028", domain: D, obj: ["11:2.7"], difficulty: 2, format: "topology",
    exhibit: "[AP-1 local mode] --- Gi1/0/5 [ SW1 ] Gi1/0/24 === port-channel === [ WLC ]\nVLAN 100: AP management    VLANs 10, 20: WLAN client networks (terminated on the WLC)",
    q: "How should the switch ports toward the lightweight AP and toward the WLC be configured?",
    options: ["AP port: trunk allowing VLANs 10 and 20; WLC ports: access in VLAN 100", "AP port: access in VLAN 100; WLC ports: trunk (LAG) carrying VLANs 10, 20 and 100", "Both the AP port and the WLC ports: access ports in VLAN 1", "AP port: EtherChannel to the switch; WLC port: access port in VLAN 10"], answer: [1],
    why: ["This reverses the roles; a local-mode AP needs only its management VLAN.", "A local-mode AP tunnels client traffic to the WLC via CAPWAP, so it needs only an access port in the AP VLAN; the WLC trunk carries the client VLANs.", "VLAN 1 would not separate the client networks.", "APs do not use EtherChannel and the WLC needs the client VLANs, not only VLAN 10."],
    explanation: "Because client traffic is encapsulated in CAPWAP, the AP port carries only the AP management VLAN (access port). The WLC terminates client VLANs, so its switch-facing LAG is a trunk. FlexConnect APs with local switching, however, need trunk ports.", related: ["g:LAG"] });

  multi({ id: "NA-029", domain: D, obj: ["11:2.8"], difficulty: 1, format: "concept",
    q: "Which TWO protocols provide encrypted management access to a network device?",
    options: ["SSH", "Telnet", "HTTPS", "HTTP", "TFTP"], answer: [0, 2],
    why: ["SSH encrypts the CLI session.", "Telnet sends data, including passwords, in clear text.", "HTTPS secures web-based management with TLS.", "HTTP is not encrypted.", "TFTP has no encryption or authentication."],
    explanation: "Use SSH for CLI and HTTPS for GUI access, disable Telnet and HTTP, and protect the console physically. Management can also be centralized with TACACS+/RADIUS or a cloud platform." });

  single({ id: "NA-030", domain: D, obj: ["11:2.9", "11:5.10"], difficulty: 2, format: "concept",
    q: "In the WLC GUI, which QoS profile should be assigned to a WLAN carrying background traffic such as bulk file transfers and print jobs?",
    options: ["Platinum", "Gold", "Silver", "Bronze"], answer: [3],
    why: ["Platinum is intended for voice.", "Gold is intended for video.", "Silver is the default for best-effort traffic.", "Bronze provides the lowest priority and is meant for background traffic."],
    explanation: "WLC QoS profiles: Platinum (voice), Gold (video), Silver (best effort, default), Bronze (background). They cap the QoS markings clients can use on that WLAN." });

  single({ id: "NA-031", domain: "20:2", obj: ["20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# ping 10.2.2.2\n!!!!!   (success, R1 to the remote server)\nPC1 (192.168.1.50) ping 10.2.2.2 -> Request timed out\nR1 g0/0: 192.168.1.1/24 (LAN)   R1 g0/1: 10.0.0.1/30 (to R2)   R2 has no route to 192.168.1.0/24",
    q: "Which test best isolates the cause of the failure without involving PC1?",
    options: ["A standard ping from R1 to 192.168.1.50 on the local LAN", "An extended ping from R1 to 10.2.2.2 with the source set to 192.168.1.1", "A traceroute from R2 to 10.0.0.1 across the point-to-point link", "show interfaces g0/1 on R1 to check counters and status"], answer: [1],
    why: ["That tests the local LAN only, which is not the reported symptom.", "Sourcing the ping from the LAN address emulates PC1; failing would show that the remote side has no return route to 192.168.1.0/24.", "That tests the point-to-point link, which already works.", "Interface counters do not test return routing."],
    explanation: "A standard ping uses the outgoing interface address (10.0.0.1), which R2 knows. An extended ping with the LAN source reproduces the host's path and reveals missing return routes.", related: [] });

  single({ id: "NA-032", domain: "20:2", obj: ["20:2.4"], difficulty: 2, format: "output",
    exhibit: "Packet capture on PC1 (filter: arp):\n1  Who has 192.168.10.1? Tell 192.168.10.50\n2  Who has 192.168.10.1? Tell 192.168.10.50\n3  Who has 192.168.10.1? Tell 192.168.10.50\n(no ARP replies seen)",
    q: "What does this capture indicate?",
    options: ["DNS resolution is failing because the resolver is unreachable", "The default gateway is not answering at Layer 2 (wrong VLAN, cable, or gateway down)", "TCP windowing is misconfigured on the server side of the connection", "A DHCP server is issuing duplicate addresses to hosts"], answer: [1],
    why: ["DNS would show UDP/53 packets, not ARP requests.", "Repeated unanswered ARP requests mean the gateway MAC cannot be resolved: check VLAN assignment, trunk, interface status or gateway.", "Windowing concerns established TCP flows, not ARP.", "Duplicate addresses would show gratuitous ARP conflicts, not unanswered requests."],
    explanation: "Hosts must resolve the gateway's MAC address to send off-subnet traffic. If no reply arrives, the problem is at Layer 1/2 or the gateway interface itself, before routing even matters." });

  single({ id: "NA-033", domain: "20:2", obj: ["20:2.2"], difficulty: 2, format: "scenario",
    q: "A hypervisor host with one NIC runs VMs that belong to VLANs 10 and 20. How should the connected switch port be configured?",
    options: ["Access port in VLAN 10", "802.1Q trunk allowing VLANs 10 and 20", "Access port with a voice VLAN of 20", "Routed port with ip routing"], answer: [1],
    why: ["An access port carries one VLAN, so VMs in VLAN 20 would be isolated.", "The virtual switch tags traffic per VM, so the port must trunk the VLANs it needs.", "A voice VLAN is for IP phones and is not meant for VM traffic.", "A routed port would not carry multiple Layer 2 VLANs."],
    explanation: "Virtualized hosts typically attach to the switch with a trunk. The hypervisor's virtual switch maps port groups to VLAN IDs, so allowed VLANs should be restricted to those needed.", dc: "In datacenters this is usually a LACP bundle to two leaf switches, with VLANs mapped into VXLAN segments by the fabric." });
})();
