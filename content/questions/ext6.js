/* Extension pack 6: advanced mixed-format questions (multi-answer, topology, exhibit, troubleshooting) across all v1.1 domains. Original content. */
(function () {
  const { single, multi } = window.CCNA.mk;
  const mk = (kind, dom) => (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => kind({ id, domain: dom, obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const F = mk(single, "11:1"), FM = mk(multi, "11:1"), A = mk(single, "11:2"), AM = mk(multi, "11:2");
  const R = mk(single, "11:3"), RM = mk(multi, "11:3"), V = mk(single, "11:4"), VM = mk(multi, "11:4");
  const S = mk(single, "11:5"), SM = mk(multi, "11:5"), T = mk(single, "11:6"), TM = mk(multi, "11:6");

  F("NF-099", ["11:1.13", "11:2.1"], 3, "topology", "How many broadcast domains exist in this design?",
    ["Four, one per switch port in use", "Two, one for VLAN 10 and one for VLAN 20", "One, because there is a single switch", "Three, including the router trunk"], [1],
    ["Switch ports separate collision domains, not broadcast domains.", "Each VLAN is a separate broadcast domain, and the router subinterfaces only route between them.", "A VLAN-capable switch with two VLANs splits the broadcast domain.", "The trunk carries VLANs and is not a domain of its own."],
    "Count broadcast domains by VLANs (and routed interfaces). The router-on-a-stick trunk does not merge VLANs; it only routes between them.",
    { exhibit: "PC1 (VLAN 10) --Fa0/1--+\nPC2 (VLAN 10) --Fa0/2--+-- SW1 --Gi0/24 (802.1Q trunk)-- R1 (Gi0/0.10 and Gi0/0.20)\nPC3 (VLAN 20) --Fa0/3--+" });
  FM("NF-100", ["11:1.9", "20:1.4"], 2, "concept", "Which TWO statements about IPv6 link-local addresses are correct?",
    ["They begin with FE80::/10 and are valid only on the local link", "They must be assigned manually on every interface", "They are used as the destination of Internet-bound traffic", "They are created automatically on IPv6-enabled interfaces", "They are the same on every router in the network"], [0, 3],
    ["Link-local addresses are confined to a single link and are not routed.", "They are generated automatically (EUI-64 or random) without manual input.", "Internet traffic uses global unicast addresses.", "Each interface creates its own link-local address when IPv6 is enabled.", "Each interface normally has a different address."],
    "Neighbor discovery, router advertisements and many routing protocols use link-local addresses as next hops.");
  FM("NF-101", ["11:1.9", "20:1.4"], 2, "concept", "Which TWO statements correctly contrast IPv6 with IPv4?",
    ["IPv6 has no broadcast and uses multicast instead, for example the all-nodes group FF02::1", "IPv6 uses ARP to resolve neighbors on the local link", "Neighbor Discovery Protocol replaces ARP for address resolution in IPv6", "IPv6 headers have a variable size of up to 60 bytes", "IPv6 addresses are 64 bits long"], [0, 2],
    ["There is no broadcast in IPv6; multicast groups such as FF02::1 are used.", "ARP is IPv4-only.", "NDP uses ICMPv6 neighbor solicitation and advertisement messages.", "The IPv6 base header has a fixed length of 40 bytes.", "IPv6 addresses are 128 bits long."],
    "NDP also provides router discovery, duplicate address detection and SLAAC support.");
  AM("NA-085", ["11:2.5", "11:5.7"], 3, "troubleshooting", "Which TWO events can place a switch port into the err-disabled state?",
    ["A BPDU arrives on a PortFast port with BPDU guard enabled", "A port-security violation occurs while the violation mode is shutdown", "A VLAN is added to the allowed list of a trunk", "A neighbor is discovered through LLDP", "A host renews its DHCP lease"], [0, 1],
    ["BPDU guard shuts down edge ports that receive BPDUs.", "Shutdown mode err-disables the port when the MAC limit is exceeded.", "Editing the allowed list does not disable the port.", "LLDP discovery is informational only.", "DHCP lease renewals do not affect port state."],
    "Recover with 'shutdown' followed by 'no shutdown', or enable 'errdisable recovery cause <reason>' after fixing the cause.");
  A("NA-086", ["11:2.5", "20:2.5"], 2, "output", "What is the role of GigabitEthernet0/2 on SW3 according to this output?",
    ["Root port", "Designated port", "Alternate port providing a backup path to the root", "Backup port on a shared segment"], [2],
    ["Gi0/1 is the root port in the output.", "A designated port would show Desg and forward.", "The Altn role with a blocking state is a redundant path to the root bridge.", "Backup ports exist only when two ports connect to the same segment."],
    "If the root port fails, an alternate port moves to forwarding quickly under Rapid PVST+.",
    { exhibit: "SW3# show spanning-tree vlan 10\nInterface   Role Sts Cost  Prio.Nbr Type\nGi0/1       Root FWD 4     128.1    P2p\nGi0/2       Altn BLK 4     128.2    P2p" });
  AM("NA-087", ["11:2.4", "20:2.1"], 2, "output", "Which TWO commands verify the state of an EtherChannel?",
    ["show etherchannel summary", "show interfaces port-channel 1", "show vlan brief", "show ip route connected", "show cdp neighbors"], [0, 1],
    ["The summary lists group flags, protocol and member ports.", "The port-channel interface shows status, bandwidth and load.", "VLAN membership is not the bundle state.", "Routes do not describe the bundle.", "CDP shows neighbors only."],
    "Look for flags such as SU for a working Layer 2 bundle and P for a port bundled in the group.");
  A("NA-088", ["11:2.2", "20:2.1"], 3, "troubleshooting", "SW1 reports its Gi0/1 as a trunk, but VLAN traffic does not cross the link to SW2. Based on the output, what is the likely cause?",
    ["SW2's port operates as an access port, so it is not trunking", "The native VLAN is 1 on both sides", "SW1 allows all VLANs on the trunk", "STP is in forwarding on SW1"], [0],
    ["SW2 shows static access mode and no trunking status, which breaks multi-VLAN transport.", "A matching native VLAN is correct.", "Allowing VLANs is correct.", "Forwarding is the desired state."],
    "Compare 'show interfaces trunk' on both ends and align the mode, encapsulation and allowed VLANs.",
    { exhibit: "SW1# show interfaces gi0/1 switchport\nOperational Mode: trunk\n\nSW2# show interfaces gi0/1 switchport\nAdministrative Mode: static access\nOperational Mode: static access" });
  A("NA-089", ["11:2.1", "11:2.2"], 3, "troubleshooting", "Hosts in VLAN 20 cannot reach their gateway 192.168.20.1 on R1 (router-on-a-stick), while VLAN 10 works. What must be corrected?",
    ["The VLAN ID in the encapsulation command of Gi0/0.20", "A native VLAN on Gi0/0.10", "ip routing on the switch", "A DHCP relay on the physical interface"], [0],
    ["The subinterface is numbered .20 but its tag is 200; only the dot1Q ID decides which VLAN it serves.", "VLAN 10 already works.", "The router performs the routing in this design.", "Relay is for DHCP, not gateway reachability."],
    "The number after the dot is only a label. 'encapsulation dot1Q 20' must match the VLAN tag used on the trunk, and it has to be entered before the IP address.",
    { exhibit: "interface GigabitEthernet0/0.10\n encapsulation dot1Q 10\n ip address 192.168.10.1 255.255.255.0\ninterface GigabitEthernet0/0.20\n encapsulation dot1Q 200\n ip address 192.168.20.1 255.255.255.0" });
  R("IP-078", ["11:3.4", "20:3.3"], 3, "scenario", "On a broadcast segment R1 is the DR. A new router R4 with OSPF priority 255 joins later. What happens?",
    ["R4 immediately replaces R1 as the DR", "R1 stays the DR, because the election is not preemptive", "R1 and R4 share the DR role", "R4 becomes BDR and R1 is removed"], [1],
    ["That would require preemption, which OSPF does not do.", "An existing DR remains until it fails or OSPF is restarted on the segment.", "A segment has one DR.", "The BDR is not replaced this way."],
    "To make R4 the DR after the fact, reset the OSPF process (or set priorities before boot). The DR election is not preemptive.");
  R("IP-074", ["11:3.3", "11:3.1"], 3, "topology", "Hosts behind R1 cannot reach 192.168.30.0/24 behind R3. R1 has the routes shown. Which command fixes this?",
    ["ip route 192.168.30.0 255.255.255.0 10.0.12.2", "ip route 192.168.30.0 255.255.255.0 10.0.23.3", "ip route 10.0.23.0 255.255.255.0 192.168.30.1", "ip route 0.0.0.0 0.0.0.0 192.168.30.1"], [0],
    ["The next hop must be the directly connected neighbor R2.", "10.0.23.3 is not reachable from R1 directly.", "That points at a destination that R1 cannot reach.", "A default route to a remote LAN address is invalid."],
    "A static route needs a next hop on a connected network: from R1 the next hop toward R3 is R2 (10.0.12.2).",
    { exhibit: "[192.168.10.0/24]--R1 --10.0.12.0/30-- R2 --10.0.23.0/30-- R3--[192.168.30.0/24]\nR1: C 192.168.10.0/24, C 10.0.12.0/30 (R1=.1, R2=.2)\nR2: C 10.0.12.0/30, C 10.0.23.0/30 (R2=.2, R3=.3) with routes to both LANs" });
  RM("IP-075", ["11:3.4", "20:3.3"], 2, "output", "Which TWO commands help verify OSPF neighbor adjacency and the timers used on an interface?",
    ["show ip ospf neighbor", "show ip ospf interface", "show ip route static", "show ip protocols | include nat", "show spanning-tree"], [0, 1],
    ["The neighbor table shows states and neighbors.", "The interface output lists network type, hello and dead intervals, DR and BDR.", "That lists static routes.", "NAT is not relevant.", "STP is a Layer 2 protocol."],
    "Use 'show ip ospf' for process details and 'debug ip ospf adj' sparingly while troubleshooting.");
  R("IP-076", ["11:3.1", "11:3.3"], 2, "output", "Users cannot reach the Internet. 'show ip route' on the edge router displays 'Gateway of last resort is not set'. What should the engineer do?",
    ["Configure a default route toward the ISP", "Increase the OSPF reference bandwidth", "Enable CDP on the WAN link", "Lower the STP priority"], [0],
    ["A default route provides a path for unknown destinations.", "Reference bandwidth affects costs, not missing routes.", "CDP does not provide routing.", "STP priority is Layer 2."],
    "Add 'ip route 0.0.0.0 0.0.0.0 <ISP next hop>' or learn a default route dynamically.");
  R("IP-077", ["11:3.5", "20:3.4"], 3, "config", "R1 is configured with 'standby 1 priority 110', 'standby 1 preempt' and 'standby 1 track 1 decrement 20', where track object 1 monitors the line protocol of GigabitEthernet0/1. What happens when Gi0/1 goes down?",
    ["R1's priority drops to 90 and a standby with priority 100 can take over", "R1's priority becomes 130", "The HSRP group is deleted", "R1 shuts down Gi0/0"], [0],
    ["The track decrement lowers priority by 20, from 110 to 90, below the standby's 100.", "Tracking subtracts instead of adding.", "The group stays configured.", "No interface is shut."],
    "Tracking ties first-hop redundancy to uplink health. Preempt must be enabled on the standby for it to take over once priorities change.");
  VM("SVC-068", ["11:4.1", "20:4.3"], 2, "concept", "Which TWO statements correctly describe PAT (NAT overload)?",
    ["Many inside hosts share one public address", "Each translation is identified by the combination of address and port number", "One public address is required for every inside host", "It operates only with static mappings", "It converts TCP traffic into UDP traffic"], [0, 1],
    ["Overload maps several inside local addresses to one inside global address.", "Port numbers distinguish simultaneous sessions.", "That describes one-to-one dynamic or static NAT.", "PAT is typically dynamic.", "Protocols are not converted."],
    "PAT is the standard method for sharing one public IPv4 address among a whole private network.");
  V("SVC-069", ["11:4.3", "20:4.4"], 2, "troubleshooting", "On a router, 'ping 8.8.8.8' succeeds but 'ping www.example.com' returns '% Unrecognized host or address'. What is missing?",
    ["A configured DNS server, for example 'ip name-server 8.8.8.8'", "A default route to the ISP", "A higher MTU on the WAN link", "An NTP server"], [0],
    ["Name resolution needs at least one reachable DNS server.", "The default route works because the IP ping succeeds.", "MTU does not affect name resolution.", "NTP is time synchronization."],
    "Also confirm that 'ip domain-lookup' is enabled (the default) and that the DNS server is reachable, since an unreachable server produces a delay before the error.");
  V("SVC-070", ["11:4.2"], 2, "output", "A client router shows 'Clock is unsynchronized, stratum 16'. Which cause is most plausible?",
    ["It cannot reach, or does not trust, its configured NTP server", "The OSPF process is down", "The VLAN is native", "DNS has no PTR record"], [0],
    ["Stratum 16 means no valid time source is in use.", "OSPF is unrelated to NTP.", "Native VLAN is unrelated.", "PTR records are for reverse lookups."],
    "Check reachability (ping the server), ACLs allowing UDP 123, authentication keys and 'show ntp associations'.",
    { exhibit: "R2# show ntp status\nClock is unsynchronized, stratum 16, no reference clock" });
  VM("SVC-071", ["11:4.7"], 3, "concept", "Which TWO of these are queuing (congestion management) mechanisms?",
    ["Class-based weighted fair queuing (CBWFQ)", "Low latency queuing (LLQ)", "Marking packets with DSCP", "Classifying traffic with an ACL", "Policing to a committed rate"], [0, 1],
    ["CBWFQ guarantees bandwidth for classes.", "LLQ adds a strict-priority queue to CBWFQ.", "Marking only labels packets.", "Classification only identifies traffic.", "Policing limits the rate; it is not a queue."],
    "QoS tool types: classification, marking, queuing, congestion avoidance, policing and shaping.");
  V("SVC-072", ["11:4.5", "20:5.6"], 2, "output", "What does this message tell an administrator?",
    ["A link-layer problem of error severity (3) occurred on interface Gi0/2", "A routine notification of a configuration change", "A debugging message of severity 7", "An emergency affecting the whole system"], [0],
    ["The facility is LINK, the severity is 3 (errors) and the mnemonic is UPDOWN.", "Configuration notices are %SYS-5-CONFIG_I.", "Debugging is level 7.", "Emergencies are level 0."],
    "Parse %FACILITY-SEVERITY-MNEMONIC to judge importance quickly: here LINK is the facility, 3 is the severity (errors) and UPDOWN is the specific event.",
    { exhibit: "%LINK-3-UPDOWN: Interface GigabitEthernet0/2, changed state to down" });
  SM("SEC-078", ["11:5.3", "11:2.8"], 2, "config", "Which TWO measures harden remote administrative access through VTY lines?",
    ["Allow only SSH with 'transport input ssh'", "Restrict management hosts with an ACL applied through 'access-class'", "Configure 'enable password' in clear text", "Enable the HTTP server on every device", "Allow Telnet for easier troubleshooting"], [0, 1],
    ["SSH encrypts the session and blocks Telnet.", "An access-class ACL limits who may connect.", "Clear text credentials are weak.", "HTTP is not encrypted.", "Telnet is clear text."],
    "Combine SSH, ACLs, local or AAA users, idle timeouts and login throttling to build several barriers around the management plane of every device.");
  S("SEC-079", ["11:5.6", "20:4.6"], 3, "topology", "Host 10.1.1.5 must be blocked from the server network 10.2.2.0/24 only. Hosts elsewhere must still reach it. Where is a standard ACL best placed?",
    ["Outbound on R2 Gi0/1 toward the server network", "Inbound on R1 Gi0/0 toward the host", "Inbound on the server switch", "On the console line"], [0],
    ["Standard ACLs match only the source, so placing them close to the destination avoids blocking other destinations.", "Placing it near the source would block the host from reaching everything.", "The switch does not filter routed traffic here.", "Console lines do not filter transit traffic."],
    "Rule of thumb: standard ACL near the destination, extended ACL near the source, so that only the intended traffic is dropped and bandwidth is not wasted.",
    { exhibit: "[10.1.1.0/24]--R1 Gi0/0 ... R1 Gi0/1 --- R2 Gi0/0 ... R2 Gi0/1 --[10.2.2.0/24 servers]" });
  S("SEC-080", ["11:5.7", "20:4.7"], 2, "troubleshooting", "A port is err-disabled by port security, and the unauthorized device was removed. Which action restores the port?",
    ["Enter 'shutdown' and then 'no shutdown' on the interface", "Reload the IOS image", "Change the native VLAN", "Clear the ARP cache"], [0],
    ["Bouncing the interface clears the err-disabled state after the cause is fixed.", "A reload is excessive.", "The native VLAN is unrelated.", "ARP is unrelated."],
    "Or configure 'errdisable recovery cause psecure-violation' and an interval to recover automatically.");
  SM("SEC-081", ["11:5.8"], 2, "concept", "Which TWO items are typical AAA accounting records?",
    ["The times a user logged in and out", "The commands a user entered on a device", "The hashed password of a user", "The ACL entries on an interface", "The user's role definition"], [0, 1],
    ["Session start and stop are recorded.", "Command accounting logs what was typed.", "Credentials are not accounting records.", "ACL entries are configuration.", "Roles belong to authorization."],
    "Accounting supports auditing, billing and forensic analysis after incidents, and it is the third part of AAA after authentication and authorization.");
  S("SEC-082", ["11:5.5", "20:4.5"], 3, "troubleshooting", "An IPsec site-to-site tunnel works between public addresses but fails when one router sits behind a NAT device. Which mechanism helps ESP traffic traverse NAT?",
    ["NAT traversal, which encapsulates ESP in UDP port 4500", "Disabling IKE", "Changing the HTTP port", "Using AH instead of ESP"], [0],
    ["NAT-T wraps ESP in UDP so port-based translation works.", "IKE is required.", "HTTP is unrelated.", "AH breaks under NAT because it authenticates the address fields."],
    "ESP is IP protocol 50 and has no port numbers, so PAT (many-to-one NAT) cannot track ESP flows; NAT-T detects NAT during IKE and encapsulates ESP in UDP port 4500.");
  T("AUTO-062", ["11:6.5"], 2, "output", "What does this REST call do?",
    ["Deletes the VLAN with ID 50", "Creates VLAN 50", "Reads VLAN 50", "Replaces the whole VLAN list"], [0],
    ["DELETE removes the resource identified by the URI.", "Creation uses POST.", "Reading uses GET.", "Replacing a list would use PUT on the collection."],
    "The HTTP method defines the action and the URI the resource, so DELETE on a specific list entry removes only that VLAN and nothing else.",
    { exhibit: "DELETE /restconf/data/Cisco-IOS-XE-native:native/vlan/Cisco-IOS-XE-vlan:vlan-list=50 HTTP/1.1" });
  TM("AUTO-063", ["11:6.2", "11:6.3"], 3, "concept", "Which TWO statements describe an SDN controller?",
    ["It provides a centralized view and management of the network", "It exposes northbound APIs for applications and southbound protocols to devices", "It forwards all user packets itself in its data plane", "It removes the need for any network devices", "It works only with wireless access points"], [0, 1],
    ["Centralization gives global visibility and consistent policy.", "Northbound serves applications; southbound talks to devices.", "Devices still forward packets.", "Devices remain necessary.", "Controllers manage wired and wireless."],
    "In SDN the control plane is logically centralized in a controller, and controller-based products such as Catalyst Center add centralized management and policy, while the data plane stays on the devices.");
  T("AUTO-064", ["11:6.7"], 3, "output", "How many interface objects does this JSON contain, and what is the type of 'speed'?",
    ["Two objects; speed is a number", "One object; speed is a string", "Two objects; speed is a string", "Three objects; speed is a Boolean"], [0],
    ["The array holds two objects, and 1000 without quotes is numeric.", "There are two objects, not one.", "Unquoted values are not strings.", "There are two objects."],
    "Quotes turn a value into a string; numbers and Booleans are written without quotes.",
    { exhibit: "{\"interfaces\":[{\"name\":\"Gi0/0\",\"speed\":1000},{\"name\":\"Gi0/1\",\"speed\":100}]}" });
  TM("AUTO-065", ["11:6.6", "20:5.3"], 2, "concept", "Which TWO are advantages of infrastructure as code?",
    ["Configurations can be version controlled and reviewed", "Deployments are repeatable and consistent", "It removes the need for testing", "It works only on one vendor's hardware", "It prevents every human error"], [0, 1],
    ["Code in a repository gives history and peer review.", "The same code produces the same result.", "Testing remains essential.", "Many tools are multi-vendor.", "Errors can still be coded."],
    "IaC treats network configuration like software: stored, reviewed, tested and deployed through pipelines.");
  T("AUTO-066", ["11:6.4", "20:5.2"], 2, "scenario", "A generative AI assistant suggests an IOS command that does not exist on the platform. Which risk does this show, and what is the correct response?",
    ["Hallucination; verify the output in documentation or a lab before use", "Overheating; replace the AI server", "Latency; increase the bandwidth", "Authorization failure; add AAA"], [0],
    ["Models can produce confident but incorrect content.", "Heat is irrelevant.", "Bandwidth does not cause wrong content.", "AAA does not fix wrong output."],
    "Treat AI output as a draft: validate against vendor documentation and test before applying.");
  T("AUTO-067", ["11:6.4"], 2, "scenario", "A platform analyzes years of interface error counters and warns that a line card is likely to fail next month. Which AI capability is this?",
    ["Predictive analytics", "Generative text writing", "A static ACL", "Spanning tree"], [0],
    ["Predictive models forecast future events from historical data.", "Generative models create content.", "ACLs are static rules.", "STP is a loop-prevention protocol."],
    "Predictive maintenance reduces unplanned outages by acting before failure, but it depends on enough good historical data to train the model.");
  T("AUTO-068", ["11:6.6", "20:5.5"], 2, "output", "Which devices belong to the group [core] in this Ansible inventory?",
    ["R1 and R2", "SW1 and SW2", "R1, R2, SW1 and SW2", "Only SW1"], [0],
    ["The lines below [core] until the next group header belong to it.", "Those are in [access].", "Groups are separate unless nested.", "SW1 is in [access]."],
    "Inventory files define hosts and groups; playbooks target a group with 'hosts: core'.",
    { exhibit: "[core]\nR1 ansible_host=10.0.0.1\nR2 ansible_host=10.0.0.2\n\n[access]\nSW1 ansible_host=10.0.1.1\nSW2 ansible_host=10.0.1.2" });
})();
