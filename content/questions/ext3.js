/* Extension pack 3: Network Access (domain 2) - VLANs, trunks, CDP/LLDP, EtherChannel, Rapid PVST+, wireless architectures, management access, WLC GUI. Original content. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:2";
  const S = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: D, obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const M = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => multi({ id, domain: D, obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });

  /* 2.1 VLANs */
  S("NA-038", ["11:2.1"], 1, "concept", "What is the main purpose of a VLAN?",
    ["To separate broadcast domains logically on the same physical switch", "To increase the forwarding speed of every port on the switch", "To encrypt all traffic that passes between two switches", "To replace the need for IP addresses on the hosts"], [0],
    ["VLANs divide a switch into separate Layer 2 broadcast domains.", "VLANs do not change link speed.", "Encryption needs separate features such as MACsec.", "Hosts in VLANs still use IP addressing."],
    "VLANs limit broadcasts, improve security and let you group users by function instead of physical location.");
  S("NA-039", ["11:2.1"], 1, "config", "Which command assigns an interface to VLAN 30 as an untagged access port?",
    ["switchport mode trunk allowed vlan 30", "switchport access vlan 30", "vlan 30 access", "switchport trunk native vlan 30"], [1],
    ["That is not valid and would create a trunk.", "'switchport access vlan 30' places the port in VLAN 30 (after 'switchport mode access').", "'vlan 30' is a global command to create the VLAN.", "That sets the native VLAN of a trunk."],
    "Configure 'switchport mode access' and 'switchport access vlan 30'. If the VLAN does not exist, newer IOS creates it automatically; verify with 'show vlan brief'.");
  S("NA-040", ["11:2.1"], 2, "output", "Which VLAN do all ports belong to on a factory-default Cisco switch?",
    ["VLAN 0", "VLAN 1", "VLAN 99", "VLAN 1002"], [1],
    ["VLAN 0 is not used for normal frames.", "VLAN 1 is the default VLAN and holds all ports initially.", "VLAN 99 is only a common management choice.", "VLAN 1002-1005 are legacy reserved VLANs."],
    "VLAN 1 cannot be deleted or renamed. Best practice is to move users and management traffic to other VLANs.");
  S("NA-041", ["11:2.1"], 2, "scenario", "Which VLAN ID range is the 'normal range' that can be stored in vlan.dat?",
    ["1 to 1005", "1006 to 4094", "0 to 4095", "100 to 999"], [0],
    ["Normal-range VLANs are 1-1005.", "1006-4094 is the extended range.", "VLAN 0 and 4095 are reserved.", "The range is wider than that."],
    "Extended VLANs (1006-4094) have restrictions in VTP versions 1/2 and are stored in the running configuration.");
  S("NA-042", ["11:2.1"], 2, "output", "A PC in VLAN 20 on SW1 cannot talk to another PC in VLAN 20 on SW2, and 'show vlan brief' on SW2 does not list VLAN 20. What is the most likely fix?",
    ["Create VLAN 20 on SW2", "Change the native VLAN on SW1", "Enable CDP on SW2", "Raise the STP priority on SW2"], [0],
    ["A VLAN must exist on every switch that carries it.", "Native VLAN is unrelated here.", "CDP does not carry user data.", "STP priority does not create a VLAN."],
    "Ports assigned to a missing VLAN are inactive and a trunk cannot forward a VLAN that the switch does not know. Use 'vlan 20' in global configuration.");
  S("NA-043", ["11:2.1"], 3, "troubleshooting", "A port is configured with 'switchport access vlan 50'. 'show interfaces status' lists the port in VLAN 50 with the status 'inactive', and 'show vlan brief' has no VLAN 50. Which statement explains this?",
    ["The port has been configured as an 802.1Q trunk", "VLAN 50 was deleted or does not exist on this switch, so the port stays inactive until the VLAN exists", "The port is err-disabled by BPDU guard after a rogue switch appeared", "The switch is a VTP server that deleted the VLAN everywhere"], [1],
    ["Trunks do not use access VLANs.", "Without the VLAN in the database, the port cannot forward traffic.", "BPDU guard would show err-disabled.", "VTP mode does not explain this specific symptom."],
    "Deleting a VLAN does not remove the access-port assignment. The port stays inactive and drops traffic until the VLAN is recreated with 'vlan 50'.");
  S("NA-044", ["11:2.1", "20:2.2"], 2, "config", "How is the voice VLAN configured on an access port that connects an IP phone?",
    ["switchport voice vlan 20", "switchport trunk voice 20", "voice vlan access 20", "switchport access voice 20"], [0],
    ["'switchport voice vlan 20' sends the voice VLAN to the phone.", "That syntax does not exist.", "That syntax does not exist.", "That syntax does not exist."],
    "The phone learns the voice VLAN through CDP or LLDP-MED, tags voice frames and sends PC frames untagged in the access VLAN.");

  /* 2.2 Trunks */
  S("NA-045", ["11:2.2", "20:2.1"], 1, "concept", "Which protocol is the industry standard for VLAN trunking?",
    ["ISL", "IEEE 802.1Q", "VTP", "IEEE 802.1X"], [1],
    ["ISL is Cisco proprietary and obsolete.", "802.1Q inserts a 4-byte tag into the Ethernet frame.", "VTP distributes VLAN data but does not tag frames.", "802.1X is authentication."],
    "802.1Q tagging carries the VLAN ID. Frames of the native VLAN are sent untagged.");
  S("NA-046", ["11:2.2"], 2, "concept", "How are frames of the native VLAN transmitted over an 802.1Q trunk by default?",
    ["Tagged with VLAN 1", "Untagged", "Encrypted", "Dropped"], [1],
    ["Native frames carry no tag.", "Native VLAN traffic crosses the trunk untagged.", "Trunks do not encrypt by default.", "They are forwarded normally."],
    "Both ends must agree on the native VLAN; a mismatch causes CDP/STP warnings and VLAN leakage.");
  S("NA-047", ["11:2.2", "20:2.1"], 3, "troubleshooting", "SW1 reports '%CDP-4-NATIVE_VLAN_MISMATCH' on Gi0/1 connected to SW2. What does it mean?",
    ["The two ends of the trunk use different native VLANs", "The trunk uses ISL encapsulation on only one side", "The VLAN database is out of sync between the two switches", "The port-channel LACP mode is wrong on one of the members"], [0],
    ["The message states that the native VLAN IDs differ on the link.", "ISL mismatches show differently.", "VTP does not generate this message.", "LACP errors appear as EtherChannel messages."],
    "Fix by configuring 'switchport trunk native vlan <id>' identically on both sides. A mismatch can merge traffic of two VLANs.");
  S("NA-048", ["11:2.2"], 2, "config", "Which command restricts a trunk to carry only VLANs 10, 20 and 30?",
    ["switchport trunk allowed vlan 10,20,30", "switchport trunk vlan only 10,20,30", "switchport mode trunk 10 20 30", "vlan allowed 10-30"], [0],
    ["This is the correct command.", "Not a valid command.", "Not a valid command.", "Not a valid command."],
    "Use 'switchport trunk allowed vlan add 40' to extend the list safely; without 'add', the list is replaced.");
  S("NA-049", ["11:2.2"], 3, "scenario", "An engineer enters 'switchport trunk allowed vlan 40' on a trunk that previously carried VLANs 10, 20 and 30. What is the effect?",
    ["VLAN 40 is added to the existing list of allowed VLANs", "The list is replaced, so only VLAN 40 is carried", "The trunk goes down until the command is removed", "All VLANs remain allowed because the command is ignored"], [1],
    ["That requires the 'add' keyword.", "Without 'add', the command overwrites the allowed list.", "The trunk stays up.", "The command narrows the list."],
    "Use 'switchport trunk allowed vlan add 40' to append. This mistake is a classic cause of outages after a change.");
  S("NA-050", ["11:2.2"], 2, "output", "'show interfaces trunk' does not list VLAN 25 under 'VLANs in spanning tree forwarding state and not pruned'. What is a plausible reason?",
    ["VLAN 25 is not in the allowed list or does not exist on the switch", "The port is configured as an access port, not a trunk", "The native VLAN of the trunk is the default VLAN 1", "CDP is disabled on the interface of the trunk"], [0],
    ["A VLAN missing from the allowed list or database is not forwarded.", "The output is for a trunk interface.", "Native VLAN 1 is normal.", "CDP does not control forwarding."],
    "Check the allowed VLAN list, the VLAN database and spanning-tree state when a VLAN fails to cross a trunk.");
  S("NA-051", ["11:2.2"], 2, "config", "Two Cisco switches are connected. On SW1 the port is 'switchport mode dynamic desirable'. Which SW2 mode will NOT form a trunk?",
    ["dynamic auto", "dynamic desirable", "trunk", "access"], [3],
    ["Desirable actively negotiates and auto accepts it.", "Both desirable.", "A static trunk is accepted by desirable.", "An access port does not negotiate a trunk."],
    "DTP: trunk, dynamic desirable and dynamic auto can form trunks (auto/auto does not). Best practice is to set 'switchport mode trunk' and 'switchport nonegotiate'.");

  /* 2.3 CDP / LLDP */
  S("NA-052", ["11:2.3", "20:2.3"], 1, "concept", "Which protocol is vendor neutral and discovers directly connected neighbors at Layer 2?",
    ["CDP", "LLDP", "OSPF", "ARP"], [1],
    ["CDP is Cisco proprietary.", "LLDP is defined by IEEE 802.1AB.", "OSPF is a routing protocol.", "ARP resolves addresses."],
    "CDP and LLDP exchange device ID, platform, port and capabilities with neighbors. LLDP interoperates with non-Cisco devices.");
  S("NA-053", ["11:2.3", "20:2.3"], 2, "output", "A technician must see the neighbor's IP address, IOS version and platform. Which command is best?",
    ["show cdp neighbors", "show cdp neighbors detail", "show lldp", "show interfaces status"], [1],
    ["The summary omits IP and IOS version.", "The detail form lists IP address, platform and software version.", "'show lldp' only shows global status.", "That shows port status."],
    "Use 'show cdp neighbors detail' for full information and 'show lldp neighbors detail' for LLDP.");
  S("NA-054", ["11:2.3"], 2, "config", "Which command enables LLDP globally on a Cisco IOS switch?",
    ["lldp run", "cdp run", "lldp enable", "no lldp"], [0],
    ["'lldp run' enables LLDP globally on IOS.", "'cdp run' controls CDP.", "'lldp enable' is not an IOS command.", "'no lldp' is not valid."],
    "LLDP is disabled globally by default on Catalyst switches. 'lldp run' enables it, and once it is on, every supported interface transmits and receives LLDP by default. 'lldp transmit' and 'lldp receive' are interface commands that are only needed to re-enable a direction disabled with 'no lldp transmit' or 'no lldp receive'.");
  S("NA-055", ["11:2.3", "20:2.3"], 2, "scenario", "Documentation says a switch connects to SW-DIST2 via Gi0/24. 'show cdp neighbors' shows SW-DIST1 on that port. What is the best conclusion?",
    ["The cable is connected to a different switch than documented, so the documentation must be corrected", "CDP is broken because it returned any neighbor at all", "The port speed mismatches between the two switches", "STP is blocking the port so the neighbor name is wrong"], [0],
    ["Live CDP data shows what is actually attached.", "CDP is working since it returned a neighbor.", "Speed does not affect the neighbor's name.", "STP does not change CDP results."],
    "CDP and LLDP verify physical topology against diagrams and help locate miscabled links.");
  S("NA-056", ["11:2.3"], 1, "concept", "How can CDP be disabled on a single interface?",
    ["no cdp enable", "no cdp run", "cdp disable", "shutdown cdp"], [0],
    ["'no cdp enable' in interface mode stops CDP on that port.", "'no cdp run' disables CDP globally.", "Not an IOS command.", "Not an IOS command."],
    "Disable CDP on ports facing untrusted devices or end users to avoid leaking device details; 'no cdp run' disables it for the whole switch.");

  /* 2.4 EtherChannel */
  S("NA-057", ["11:2.4", "20:2.1"], 1, "concept", "What is the main benefit of an EtherChannel?",
    ["Combines several physical links into one logical link for bandwidth and redundancy", "Encrypts all of the traffic that crosses the bundled trunks", "Replaces the need for VLANs on the access switches", "Increases the number of VLANs that a switch can hold"], [0],
    ["Bundling aggregates bandwidth and survives a member failure.", "EtherChannel does not encrypt.", "VLANs are still required.", "VLAN limits are unchanged."],
    "STP treats the port-channel as a single logical link, so all member links can forward at once instead of being blocked as redundant paths.");
  S("NA-058", ["11:2.4", "20:2.1"], 2, "concept", "How many physical links can be active in one LACP port-channel on most Cisco switches?",
    ["2", "4", "8", "16"], [2],
    ["More are supported.", "More are supported.", "Up to 8 active links (LACP can hold 16 with 8 standby).", "16 is the LACP maximum including hot standby."],
    "A bundle can have up to 8 active members. Load is distributed using a hash of addresses or ports, not packet by packet.");
  S("NA-059", ["11:2.4"], 3, "troubleshooting", "A port-channel will not form. 'show etherchannel summary' shows the member ports flagged 'I' (stand-alone) and one with 's' (suspended). Which setting mismatch is typical?",
    ["Different speed, duplex or switchport mode on the member ports", "Different hostnames configured on the two switches", "A different CDP timer configured on each of the switches", "A different login banner on the two switches"], [0],
    ["Members must have identical Layer 1/2 settings.", "Hostnames do not matter.", "CDP timers are independent.", "Banners are cosmetic."],
    "Ports in a bundle need matching speed, duplex, mode (access/trunk), VLAN/native/allowed lists. Mismatch leads to suspended ports.");
  S("NA-060", ["11:2.4"], 2, "config", "Which command creates an LACP bundle that actively negotiates on a member interface?",
    ["channel-group 1 mode active", "channel-group 1 mode on", "channel-group 1 mode desirable", "etherchannel 1 lacp"], [0],
    ["Active starts LACP negotiation.", "'on' is static with no protocol.", "Desirable is PAgP.", "Not an IOS command."],
    "LACP (IEEE 802.3ad) uses active and passive modes; PAgP is Cisco proprietary with desirable/auto.");
  S("NA-061", ["11:2.4"], 3, "scenario", "A Layer 3 EtherChannel should route between two switches using an IP address on the bundle. Which interface is configured with the IP address?",
    ["Each physical member port, with its own separate address", "The Port-channel interface in no switchport mode", "A VLAN interface of VLAN 1 on both switches", "The console port of each switch in the pair"], [1],
    ["Members should not carry their own IP address.", "For L3, configure 'no switchport' and the IP address on the Port-channel interface.", "An SVI is for VLANs.", "Console is out-of-band."],
    "For a routed channel, put members in the channel group (after 'no switchport') and address the Port-channel interface.");

  /* 2.5 Rapid PVST+ */
  S("NA-062", ["11:2.5", "20:2.5"], 1, "concept", "Which port role is the single best path from a non-root switch toward the root bridge?",
    ["Designated port", "Root port", "Alternate port", "Backup port"], [1],
    ["Designated ports forward on each segment away from the root.", "Each non-root switch elects one root port with the lowest path cost to the root.", "Alternate ports are backup paths to the root.", "Backup ports are redundant paths on the same segment."],
    "Roles: root, designated, alternate, backup. Rapid PVST+ states: discarding, learning, forwarding.");
  S("NA-063", ["11:2.5", "20:2.5"], 2, "concept", "What is the default Rapid PVST+ bridge priority of a Cisco switch (before adding the VLAN ID)?",
    ["0", "4096", "32768", "61440"], [2],
    ["0 is the lowest and wins elections.", "4096 is a valid but non-default value.", "The default priority is 32768 plus the VLAN ID.", "61440 is the highest value."],
    "Priority values move in steps of 4096. To force a root, set 'spanning-tree vlan 10 root primary' or priority 4096.");
  S("NA-064", ["11:2.5", "20:2.5"], 2, "config", "Which command forces SW1 to become the root bridge for VLAN 10 by lowering its priority?",
    ["spanning-tree vlan 10 root primary", "spanning-tree vlan 10 priority 65535", "spanning-tree mode root", "switchport root vlan 10"], [0],
    ["'root primary' sets the priority low enough to win.", "65535 is invalid and not a good value.", "Not a command.", "Not a command."],
    "Use 'root primary' and 'root secondary' or set a priority such as 4096 manually.");
  S("NA-065", ["11:2.5", "20:2.5"], 2, "concept", "What does PortFast do on an access port?",
    ["Moves the port immediately to forwarding, skipping listening and learning delays", "Doubles the bandwidth that is available on the port", "Blocks all BPDUs that are received on the port", "Prevents a root bridge election from taking place"], [0],
    ["PortFast avoids STP delays for host ports.", "Bandwidth is unchanged.", "BPDUs may still arrive; BPDU guard reacts to them.", "PortFast does not affect elections."],
    "Use PortFast only on edge ports. Combine with BPDU guard so a rogue switch cannot create loops.");
  S("NA-066", ["11:2.5", "20:2.5"], 2, "scenario", "A user connects an unauthorized switch to a PortFast port. Which feature automatically places the port in err-disabled?",
    ["Root guard", "BPDU guard", "Loop guard", "UplinkFast"], [1],
    ["Root guard blocks superior BPDUs but does not err-disable on any BPDU.", "BPDU guard shuts the port when a BPDU arrives on an edge port.", "Loop guard prevents unidirectional link loops.", "UplinkFast is a legacy convergence tool."],
    "BPDU guard protects the edge. Enable it globally on PortFast ports with 'spanning-tree portfast bpduguard default'.");
  S("NA-067", ["11:2.5", "20:2.5"], 3, "scenario", "Which feature prevents a port from becoming a root port if a switch attached to it advertises a superior BPDU?",
    ["BPDU guard", "PortFast", "Root guard", "EtherChannel"], [2],
    ["BPDU guard acts on edge ports.", "PortFast speeds forwarding.", "Root guard keeps the current root in place by blocking superior BPDUs.", "EtherChannel bundles links."],
    "Root guard is used on designated ports facing switches that must never become root. The port enters root-inconsistent state.");
  S("NA-068", ["11:2.5", "20:2.5"], 3, "scenario", "A fiber link carrying STP can fail in one direction only (unidirectional), and BPDUs stop arriving without the link going down. Which feature helps prevent a loop?",
    ["Loop guard", "Root guard", "PortFast", "VTP pruning"], [0],
    ["Loop guard puts a port in loop-inconsistent state if BPDUs stop.", "Root guard protects the root placement.", "PortFast would risk loops.", "VTP pruning limits VLAN traffic."],
    "Loop guard (or UDLD) protects against unidirectional link failures that would otherwise move a blocked port to forwarding.");
  S("NA-069", ["11:2.5"], 2, "output", "Which Rapid PVST+ state exists in 802.1w that did not exist in classic 802.1D?",
    ["Discarding", "Blocking", "Listening", "Disabled"], [0],
    ["RSTP merges blocking, listening and disabled into discarding.", "Blocking is the 802.1D state.", "Listening is 802.1D.", "Disabled is 802.1D."],
    "RSTP states: discarding, learning, forwarding. It converges in seconds using proposal/agreement instead of timers.");
  S("NA-070", ["11:2.5", "20:2.5"], 3, "output", "Based on the output, what is the status of SW2 for VLAN 10?",
    ["It is the root bridge", "It is not the root; its root port is Gi0/1", "STP is disabled", "It is the root and Gi0/1 is blocked"], [1],
    ["The root ID differs from the bridge ID.", "'Root ID' and 'Bridge ID' differ, and Gi0/1 is shown as Root port.", "The output shows Rapid PVST enabled.", "The root has no root port."],
    "Compare Root ID and Bridge ID in 'show spanning-tree'. If they match, the switch is root.",
    { exhibit: "SW2# show spanning-tree vlan 10\nVLAN0010\n  Spanning tree enabled protocol rstp\n  Root ID    Priority    4106\n             Address     0050.0001.0001\n             Cost        4\n             Port        1 (GigabitEthernet0/1)\n  Bridge ID  Priority    32778\n             Address     0050.0002.0002" });

  /* 2.6-2.7 wireless architectures and infrastructure */
  match({ id: "NA-071", domain: D, obj: ["11:2.6"], difficulty: 2, format: "concept", q: "Match each AP mode with its function.",
    left: ["Local", "FlexConnect", "Monitor", "Sniffer"],
    right: ["Serves clients and tunnels traffic to the WLC", "Can switch client traffic locally at a remote site", "Scans for rogues and interference, does not serve clients", "Captures wireless frames for analysis", "Provides a mesh backhaul"], answer: [0, 1, 2, 3],
    explanation: "Common modes: local (default), FlexConnect (branch), monitor (security scanning), sniffer (packet capture), bridge/mesh and flex+bridge." });
  S("NA-072", ["11:2.6", "11:2.7"], 2, "concept", "Which protocol creates the tunnel between a lightweight AP and the WLC?",
    ["GRE", "CAPWAP", "IPsec", "VXLAN"], [1],
    ["GRE is generic encapsulation.", "CAPWAP carries control and client data between AP and WLC.", "IPsec is a VPN suite.", "VXLAN is a data center overlay."],
    "CAPWAP uses UDP ports 5246 (control) and 5247 (data). The control channel is DTLS-protected.");
  S("NA-073", ["11:2.6"], 2, "concept", "Which architecture runs the WLC function inside a Catalyst switch to avoid a separate appliance?",
    ["Cloud-based, with controller functions hosted by the vendor", "Embedded wireless controller", "Autonomous, where every AP is configured on its own", "Ad hoc, where clients connect to each other directly"], [1],
    ["Cloud-based controllers run in the provider's cloud.", "An embedded controller runs in a switch for small sites.", "Autonomous APs have no controller.", "Ad hoc is peer to peer."],
    "Cisco options: autonomous APs, cloud-based (Meraki), split-MAC with centralized WLC, embedded WLC in a switch, and FlexConnect for remote sites.");
  S("NA-074", ["11:2.7"], 2, "scenario", "A WLC has two uplinks to a distribution switch. How should the WLC be connected so both links are used and either may fail?",
    ["As two separate access ports that sit in two different VLANs", "As a link aggregation group (LAG) connected to a port-channel trunk", "With a rollover cable plugged into the controller console", "With one link left in a spanning-tree blocking state"], [1],
    ["That would split management and client networks incorrectly.", "A WLC LAG bundles ports; the switch uses a matching EtherChannel trunk.", "A rollover cable is for console.", "Blocked links carry no traffic."],
    "WLCs usually connect to the switch through 802.1Q trunk ports carrying the management and client VLANs, often as a LAG. On an AireOS controller the switch port-channel must use 'channel-group <n> mode on', because LACP and PAgP are not supported on the controller.");
  S("NA-075", ["11:2.7"], 2, "scenario", "A lightweight AP in local mode must be connected to the access switch. Which port configuration is typical?",
    ["An access port in the AP management VLAN", "A trunk port that carries all of the VLANs", "A routed port with an IP address of its own", "A port that belongs to an EtherChannel bundle"], [0],
    ["In local mode, client data is tunneled to the WLC, so the AP only needs its management VLAN.", "A trunk is needed for FlexConnect local switching.", "The AP needs a Layer 2 connection to get DHCP.", "APs are not bundled."],
    "A local-mode AP tunnels all client traffic to the WLC in CAPWAP, so the switch port only needs to carry the AP management VLAN as an access port (PoE can be supplied on the same port). A FlexConnect AP with local switching needs an 802.1Q trunk instead.");
  M("NA-076", ["11:2.7"], 3, "concept", "Which TWO services must be reachable for a lightweight AP to join a WLC?",
    ["DHCP (or static address) for AP addressing", "A path to the WLC address through DNS, DHCP option 43 or broadcast discovery", "A RADIUS server for 802.1X users", "A TFTP server for client images", "An SNMP trap receiver"], [0, 1],
    ["The AP needs an IP address first.", "The AP discovers the WLC using DHCP option 43, DNS or other methods.", "RADIUS is for users, not for AP joining.", "Not required.", "Not required."],
    "The AP boots, gets an address, discovers the WLC and then downloads configuration and firmware.");

  /* 2.8 Management access */
  S("NA-077", ["11:2.8"], 1, "concept", "Which management access method is encrypted?",
    ["Telnet", "HTTP", "SSH", "TFTP"], [2],
    ["Telnet sends text in clear.", "HTTP is not encrypted.", "SSH encrypts the session.", "TFTP is unencrypted."],
    "Prefer SSH over Telnet and HTTPS over HTTP for device management, because clear-text protocols expose credentials and configuration to anyone who can capture traffic.");
  S("NA-078", ["11:2.8"], 2, "concept", "A device cannot be reached over the network because of a routing failure. Which access method still works?",
    ["SSH, which still requires IP reachability", "HTTPS, which still requires IP reachability to the device", "Console", "SNMP polling from the management station"], [2],
    ["SSH needs IP reachability.", "HTTPS needs IP reachability.", "The console port is out-of-band, via a direct serial connection.", "SNMP needs IP reachability."],
    "Console access is out-of-band and is used for initial configuration and recovery.");
  S("NA-079", ["11:2.8", "11:5.8"], 2, "concept", "Which statement correctly contrasts TACACS+ with RADIUS?",
    ["TACACS+ uses UDP and encrypts only the password", "TACACS+ uses TCP and encrypts the entire payload", "RADIUS uses TCP and separates AAA", "Both are proprietary to Cisco"], [1],
    ["That describes RADIUS.", "TACACS+ (TCP 49) separates AAA and encrypts the whole body.", "RADIUS uses UDP and combines authentication and authorization.", "RADIUS is an open standard."],
    "Use TACACS+ for device administration with command authorization and RADIUS for network access.");
  S("NA-080", ["11:2.8"], 2, "concept", "What does 'cloud-managed' network management (for example Meraki) typically provide?",
    ["Management of devices through a vendor-hosted dashboard over the Internet", "A console cable alternative for local configuration", "A replacement for the routing protocols in the network", "Automatic removal of all of the VLANs from the switches"], [0],
    ["Devices call home to a cloud dashboard.", "Console is local.", "Routing protocols are still needed.", "VLANs are still configured."],
    "Cloud management centralizes monitoring and configuration across sites without on-premises controllers.");

  /* 2.9 WLC GUI */
  S("NA-081", ["11:2.9", "11:5.10"], 2, "concept", "In the WLC GUI, where do you choose WPA2 with AES and a pre-shared key for a WLAN?",
    ["The WLAN's Layer 2 Security tab", "The Controller > Interfaces page", "The Management > SNMP page", "The Monitor > Clients page"], [0],
    ["Authentication and encryption are set in the Security > Layer 2 settings.", "Interfaces map VLANs and IPs.", "SNMP is for management.", "Monitor shows state only."],
    "WLAN settings are grouped in tabs: General, Security (Layer 2, Layer 3, AAA servers), QoS and Advanced.");
  S("NA-082", ["11:2.9"], 2, "scenario", "A guest WLAN must send client traffic to VLAN 40. What must be configured on the WLAN?",
    ["The interface/interface group mapped to VLAN 40", "A new SSH key for management access", "A new OSPF area for the guest network", "A lower STP priority on the controller port"], [0],
    ["The WLAN is mapped to a dynamic interface that carries the VLAN.", "SSH is irrelevant.", "OSPF is not involved.", "STP is not involved."],
    "On the General tab, select the interface (or interface group) so clients receive addresses from the right VLAN.");
  S("NA-083", ["11:2.9"], 3, "troubleshooting", "Wireless clients associate with a WLAN but receive no IP address. The WLAN is mapped to dynamic interface VLAN 30, and the switch trunk to the WLC allows only VLANs 10 and 20. What is the issue?",
    ["VLAN 30 is not allowed on the switch trunk to the WLC", "The SSID is hidden, so clients cannot see the network", "The QoS profile of the WLAN is set to Bronze", "The AP has been placed in sniffer mode"], [0],
    ["Client traffic cannot reach the DHCP server on that VLAN.", "A hidden SSID would block association.", "QoS does not cause missing DHCP.", "Sniffer mode APs do not serve clients at all."],
    "Verify the VLAN end to end: WLAN interface, WLC port trunk, switch allowed list and DHCP scope.");
  S("NA-084", ["11:2.9"], 2, "concept", "Which WLC QoS profile is intended for background traffic with the lowest priority?",
    ["Platinum", "Gold", "Silver", "Bronze"], [3],
    ["Platinum is for voice.", "Gold is for video.", "Silver is best effort.", "Bronze is background."],
    "The four WLC QoS profiles are Platinum (voice), Gold (video), Silver (best effort) and Bronze (background), from highest to lowest priority.");
})();
