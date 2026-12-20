/* Extension pack 1: gap-filling questions (thin objectives, topology/output/troubleshooting formats, difficulty 3). Original content. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;

  /* ---------- Fundamentals ---------- */
  single({ id: "NF-032", domain: "11:1", obj: ["11:1.7"], difficulty: 2, format: "scenario",
    q: "A new branch will use internal-only addressing behind a NAT router. Which address can be assigned to a branch host because it belongs to a private (RFC 1918) block?",
    options: ["172.32.14.8", "100.64.12.1", "172.20.8.9", "192.169.10.5"], answer: [2],
    why: ["172.16.0.0/12 ends at 172.31.255.255, so 172.32.x.x is public address space.", "100.64.0.0/10 is shared (carrier-grade NAT) space defined separately from RFC 1918 and is not a private block for ordinary enterprise use.", "172.20.8.9 lies inside 172.16.0.0/12 (172.16.0.0 to 172.31.255.255), one of the three RFC 1918 blocks.", "Only 192.168.0.0/16 is private; 192.169.x.x is publicly routable space."],
    explanation: "RFC 1918 reserves 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. Private addresses are not routed on the Internet, so they require NAT to reach it. A common trap is the 172.16/12 boundary: the second octet runs only from 16 to 31.", related: ["g:NAT"] });

  single({ id: "NF-033", domain: "11:1", obj: ["11:1.10", "20:1.6"], difficulty: 2, format: "output",
    exhibit: "C:\\> ipconfig\n\nEthernet adapter Ethernet:\n   Connection-specific DNS Suffix  . :\n   Autoconfiguration IPv4 Address. . : 169.254.88.17\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :",
    q: "A user reports no network access. The output above is from their PC, which is set to obtain its address automatically. What does it indicate?",
    options: ["The host received a lease from DHCP with a 255.255.0.0 subnet mask", "The host failed to get a DHCP lease and assigned itself a link-local address", "The host is using a statically configured address in a private range", "The default gateway was removed by an extended ACL"], answer: [1],
    why: ["A lease from DHCP would come with a matching subnet mask and a gateway, not a 169.254.0.0/16 address.", "A 169.254.0.0/16 address with a /16 mask and no gateway is the automatic private (link-local) address chosen when no DHCP offer arrives.", "169.254.0.0/16 is not an RFC 1918 block, and a static address would normally include a gateway.", "ACLs filter forwarded packets; they do not remove a host's gateway setting."],
    explanation: "When a client set for DHCP gets no reply, Windows and macOS fall back to 169.254.x.x (APIPA). Next steps: check the cable and VLAN, then confirm the DHCP server or relay (ip helper-address) is reachable from that VLAN.", related: ["g:DHCP"] });

  single({ id: "NF-034", domain: "11:1", obj: ["11:1.10", "20:1.6"], difficulty: 2, format: "output",
    exhibit: "user@pc:~$ ip -4 addr show eth0\n    inet 192.168.10.25/24 brd 192.168.10.255 scope global eth0\n\nuser@pc:~$ ip route\n192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.25\n\nuser@pc:~$ ping -c1 192.168.10.1\n1 packets transmitted, 1 received\nuser@pc:~$ ping -c1 8.8.8.8\nconnect: Network is unreachable",
    q: "A Linux host reaches its own subnet but nothing beyond. Based on the output, what is missing?",
    options: ["A default route (default gateway) in the routing table", "A broadcast address for the interface", "A DNS server entry in the resolver configuration", "A /24 mask on the interface"], answer: [0],
    why: ["The routing table has only the connected /24; without a 'default via <gateway>' line, off-subnet destinations are 'Network is unreachable'.", "The broadcast address 192.168.10.255 is shown and correct.", "A missing DNS entry would let ping to 8.8.8.8 work by IP address and fail only for names.", "The interface already shows /24 and the local ping succeeded."],
    explanation: "'Network is unreachable' on a literal IP means the host has no route at all to that destination. The fix is to add or obtain a default gateway, for example 'ip route add default via 192.168.10.1'. A name-resolution problem would show a different message.", related: ["g:DNS"] });

  single({ id: "NF-035", domain: "11:1", obj: ["11:1.12"], difficulty: 2, format: "scenario",
    q: "A provider edge router must serve two customers whose private networks both use 10.1.1.0/24. Each customer must keep its own routing table on the same physical router. Which feature provides this?",
    options: ["A pair of access ACLs applied to one routing table", "Dynamic NAT overload with a single inside pool", "VRF instances, one per customer", "Two VLANs trunked to the router"], answer: [2],
    why: ["ACLs filter packets but do not create separate routing tables, and the overlapping prefixes would still collide.", "NAT can translate addresses, but the router would still hold one global routing table.", "A VRF is a virtual routing and forwarding instance: independent routing tables on one device, so overlapping prefixes can coexist.", "VLANs separate Layer 2 domains; they do not separate Layer 3 routing tables by themselves."],
    explanation: "VRFs virtualize the Layer 3 control and data plane. Each interface is assigned to a VRF, which gets its own routing table and can reuse the same address space as another VRF.", related: ["n:network-components"] });

  single({ id: "NF-036", domain: "11:1", obj: ["11:1.13"], difficulty: 2, format: "output",
    exhibit: "SW1# show mac address-table dynamic\nVlan  Mac Address       Type     Ports\n  10  aaaa.aaaa.0001    DYNAMIC  Fa0/1\n  10  aaaa.aaaa.0002    DYNAMIC  Fa0/2\n  10  aaaa.aaaa.0003    DYNAMIC  Fa0/3\n  20  aaaa.aaaa.0010    DYNAMIC  Fa0/10\n\nFa0/1-Fa0/3 are access ports in VLAN 10. Fa0/10 is an access port in VLAN 20. No other ports are members of VLAN 10.",
    q: "A frame arrives on Fa0/1 in VLAN 10 with destination MAC aaaa.aaaa.0009. What does SW1 do?",
    options: ["Drops the frame because the MAC address is unknown", "Sends it out Fa0/2, Fa0/3 and Fa0/10", "Sends the frame back out Fa0/1 and learns the destination", "Floods it out Fa0/2 and Fa0/3, but not Fa0/1 or Fa0/10"], answer: [3],
    why: ["Switches never drop a frame only because its destination is unknown; they flood it.", "Fa0/10 is in VLAN 20, and flooding is limited to the frame's VLAN.", "A switch never forwards a frame out the port it arrived on, and it learns source addresses, not destinations.", "An unknown unicast is flooded out every port in the same VLAN except the ingress port: here Fa0/2 and Fa0/3."],
    explanation: "Switch behaviour: learn the source MAC on the ingress port, then look up the destination. Hit means forward on that port, miss means flood within the VLAN. The reply from the real owner of the address then teaches the switch its location.", related: ["g:MAC"] });

  single({ id: "NF-037", domain: "20:1", obj: ["20:1.2"], difficulty: 2, format: "concept",
    q: "A datacenter server runs a hypervisor installed directly on the hardware, with no general-purpose operating system underneath, and hosts several virtual machines. How is this hypervisor classified?",
    options: ["Type 2 (hosted), because it manages guest operating systems", "A container engine, because each guest isolates its own processes", "A Type 1 (bare-metal) hypervisor", "A virtual switch, because it connects VMs together"], answer: [2],
    why: ["A Type 2 hypervisor runs as an application on top of a host operating system, which is not the case here.", "Containers share the host kernel; VMs under a hypervisor each run their own operating system.", "Type 1 hypervisors run directly on the hardware and usually give better performance and isolation for server workloads.", "A virtual switch is a component inside a hypervisor, not the hypervisor itself."],
    explanation: "Type 1 (bare-metal) hypervisors such as ESXi and KVM-based platforms run on the hardware. Type 2 hypervisors run on a desktop OS and suit labs. Containers are lighter because they share the host kernel instead of booting a full guest OS.", related: ["n:network-components"] });

  single({ id: "NF-038", domain: "20:1", obj: ["20:1.6", "20:1.5"], difficulty: 2, format: "troubleshooting",
    q: "After a WLAN was changed to WPA3-Personal only (no transition mode), a user's older laptop can see the SSID but cannot join. New phones connect fine. What is the most likely cause?",
    options: ["The laptop's 2.4 GHz radio is on an overlapping channel", "The AP is using the wrong SSID broadcast setting", "The laptop's wireless adapter or driver does not support WPA3 (SAE)", "The DHCP lease time on the WLAN VLAN is too long"], answer: [2],
    why: ["Channel overlap would reduce throughput for everyone nearby, and the phones associate normally.", "The laptop sees the SSID, so it is being broadcast.", "A client that lacks WPA3 support cannot complete the SAE exchange; enabling WPA2/WPA3 transition mode or updating the driver resolves it.", "DHCP is used only after association succeeds, so it cannot block the join."],
    explanation: "When only some clients fail to associate, compare their security capabilities with the WLAN parameters. Transition mode lets WPA2 and WPA3 clients coexist while the older devices are replaced.", related: ["g:WPA3"] });

  single({ id: "NF-039", domain: "11:1", obj: ["11:1.6", "20:1.3"], difficulty: 3, format: "scenario",
    q: "From 192.168.50.0/24 you must create subnets for 100, 50 and 20 hosts using the smallest suitable mask for each. Which set of prefix lengths meets the requirement and fits inside the /24?",
    options: ["/26, /26 and /27", "/25, /27 and /27", "/24, /25 and /26", "/25, /26 and /27"], answer: [3],
    why: ["A /26 has 62 usable addresses, too few for 100 hosts.", "A /27 has 30 usable addresses, too few for the 50-host network.", "These masks need 256 + 128 + 64 addresses, which exceeds one /24 and wastes space.", "/25 gives 126 usable (100 needed), /26 gives 62 (50 needed), /27 gives 30 (20 needed): 128 + 64 + 32 = 224 addresses, inside the /24."],
    explanation: "VLSM: size each subnet to its need (usable = 2^host bits - 2), then allocate the largest first so subnets stay aligned: 192.168.50.0/25, 192.168.50.128/26, 192.168.50.192/27.", related: ["g:VLSM"] });

  fill({ id: "NF-040", domain: "11:1", obj: ["11:1.6"], difficulty: 3, format: "concept", prompt: "Network address:",
    q: "A host is configured with 10.4.77.130/21. Enter the network address of its subnet.",
    answer: ["10.4.72.0", "10.4.72.0/21"],
    explanation: "A /21 mask is 255.255.248.0, so the block size in the third octet is 8. 77 falls in the block 72-79, giving network 10.4.72.0 and broadcast 10.4.79.255." });

  single({ id: "NF-041", domain: "11:1", obj: ["11:1.8", "20:1.4"], difficulty: 2, format: "troubleshooting",
    exhibit: "R1# show ipv6 interface brief GigabitEthernet0/0\nGigabitEthernet0/0  [up/up]\n    FE80::1\n    2001:DB8:A:1::1\n\nHost configuration:\n  IPv6 address:    2001:DB8:A:1::25/64\n  Default gateway: 2001:DB8:A:2::1",
    q: "The host can reach other devices in 2001:DB8:A:1::/64 but not any remote network. What is wrong?",
    options: ["The /64 prefix length should be /48 on the host", "The default gateway is not in the host's on-link prefix", "R1 needs an EUI-64 address on its interface", "IPv6 hosts cannot use a global unicast gateway address"], answer: [1],
    why: ["/64 is the normal subnet size for a LAN and is required for SLAAC.", "The gateway 2001:DB8:A:2::1 belongs to a different /64 than the host, so it is not reachable on-link. It should be 2001:DB8:A:1::1 or FE80::1.", "R1's address works as it is; the address format is not the issue.", "A global unicast gateway is valid as long as it is on the same link."],
    explanation: "A default gateway, like in IPv4, must be reachable on the local link. Using the router's link-local address (FE80::1) is also valid and is what router advertisements provide.", related: ["g:SLAAC"] });

  /* ---------- Network Access ---------- */
  single({ id: "NA-034", domain: "11:2", obj: ["11:2.7", "20:2.2"], difficulty: 3, format: "topology",
    exhibit: "[WLC] ==trunk== [SW1] --Gi1/0/5-- [AP in FlexConnect mode]\n\nAP management VLAN: 99\nWLAN Corp  -> VLAN 10, locally switched at the AP\nWLAN Guest -> VLAN 20, locally switched at the AP",
    q: "How should SW1 interface Gi1/0/5 be configured so both locally switched WLANs and AP management work?",
    options: ["An access port in VLAN 99, as for a local-mode AP", "An access port in VLAN 10 so users reach the corporate network", "A trunk with native VLAN 10, allowing only VLANs 10 and 20", "A trunk with native VLAN 99, allowing VLANs 10, 20 and 99"], answer: [3],
    why: ["An access port carries one VLAN and suits a local-mode AP, which tunnels all client traffic to the WLC. FlexConnect with local switching needs several VLANs.", "An access port in VLAN 10 cannot carry guest traffic or management on VLAN 99.", "With VLAN 99 excluded and the native VLAN set to 10, the AP cannot reach the WLC for management.", "A trunk lets the AP place client traffic directly into VLANs 10 and 20, while untagged VLAN 99 carries its own CAPWAP management traffic."],
    explanation: "Local-mode APs tunnel everything to the WLC over CAPWAP and use an access port. FlexConnect APs that switch client traffic locally need an 802.1Q trunk, with the native VLAN matching the AP's management VLAN.", related: ["g:CAPWAP"] });

  single({ id: "NA-035", domain: "11:2", obj: ["11:2.9"], difficulty: 2, format: "scenario",
    q: "While creating a WLAN for wireless IP phones in the WLC GUI, you want voice frames to receive the highest wireless priority. Which QoS profile do you select for the WLAN?",
    options: ["Bronze", "Silver", "Gold", "Platinum"], answer: [3],
    why: ["Bronze is intended for background traffic with the lowest priority.", "Silver is the default best-effort profile for normal data.", "Gold is meant for video traffic, one step below voice.", "Platinum is the voice profile and gives the highest priority."],
    explanation: "The WLC QoS profiles are Platinum (voice), Gold (video), Silver (best effort) and Bronze (background). The profile sets the maximum priority applied to the WLAN's wireless traffic.", related: ["g:WLC"] });

  single({ id: "NA-036", domain: "11:2", obj: ["11:2.9", "11:5.10"], difficulty: 2, format: "troubleshooting",
    exhibit: "WLANs > WLAN ID 3\n  Profile Name : Corp-PSK\n  SSID         : Corp-PSK\n  Status       : Disabled\n  Interface    : vlan10\n  Security     : [WPA2][Auth(PSK)]\n  Broadcast SSID: Enabled",
    q: "Users cannot see the Corp-PSK network at all, although the security and VLAN settings look correct. Which setting should be changed first?",
    options: ["Set the WLAN status to Enabled", "Change the security policy to WPA3", "Move the interface to the management VLAN", "Disable SSID broadcast"], answer: [0],
    why: ["A disabled WLAN is not advertised by the APs. Enabling it publishes the SSID.", "The security mode would affect association, not whether the SSID is visible.", "Placing client traffic in the management VLAN is incorrect and unrelated to visibility.", "Disabling broadcast would hide the SSID further."],
    explanation: "In the WLC GUI a new WLAN is created in the Disabled state until you tick Enabled. When an SSID does not appear, check status first, then AP group or WLAN mapping, then radio settings.", related: ["g:SSID"] });

  single({ id: "NA-037", domain: "20:2", obj: ["20:2.2"], difficulty: 2, format: "config",
    q: "A switch port connects an IP phone with a PC plugged into the phone. PC traffic must stay in VLAN 10 and phone traffic in VLAN 20, and the phone should receive PoE. Which configuration is correct?",
    options: ["switchport mode access; switchport access vlan 20; switchport voice vlan 10; power inline never", "switchport mode trunk; switchport trunk native vlan 20; power inline auto", "switchport mode access; switchport access vlan 10; switchport voice vlan 20; power inline auto", "switchport mode access; switchport access vlan 10; power inline consumption 20"], answer: [2],
    why: ["The VLANs are swapped and 'power inline never' disables PoE, so the phone would not power up.", "A full trunk with native VLAN 20 puts untagged PC traffic into the voice VLAN and is not the intended edge-port design.", "The access VLAN carries the untagged PC traffic, the voice VLAN is tagged by the phone, and 'power inline auto' supplies power.", "There is no voice VLAN, and 'power inline consumption' only sets a power budget; it does not enable a voice VLAN."],
    explanation: "Edge ports for phones use access mode plus a voice VLAN. The phone learns the voice VLAN via CDP or LLDP-MED, tags its own frames, and passes the PC's frames untagged.", related: ["g:PoE"] });

  /* ---------- IP Connectivity ---------- */
  single({ id: "IP-039", domain: "11:3", obj: ["11:3.3", "20:3.2"], difficulty: 3, format: "config",
    exhibit: "R1(config)# ipv6 route 2001:db8:2::/64 fe80::2\n% Interface has to be specified for a link-local nexthop",
    q: "An engineer tries to add an IPv6 static route that must keep using a neighbor's link-local address as the next hop. How should the command be corrected?",
    options: ["Replace the next hop with the neighbor's global address and keep the same command", "Add the keyword 'link-local' after the prefix", "Add the exit interface, for example 'ipv6 route 2001:db8:2::/64 GigabitEthernet0/1 fe80::2'", "Use 'ipv6 route 2001:db8:2::/64 null0'"], answer: [2],
    why: ["A global next hop would be accepted without an interface, but it would not answer how to use the link-local next hop that was asked for.", "No such keyword exists in the command.", "The same link-local address can exist on several interfaces, so the router needs the exit interface to know which link to use.", "A null0 route silently discards traffic to that prefix instead of forwarding it."],
    explanation: "A link-local next hop is only meaningful on a specific link, so IOS requires the interface in the static route (or a fully specified route). Also verify that 'ipv6 unicast-routing' is enabled.", related: ["g:IPv6"] });

  single({ id: "IP-040", domain: "11:3", obj: ["11:3.4", "20:3.3"], difficulty: 3, format: "output",
    exhibit: "R3# show ip ospf neighbor\nNeighbor ID  Pri  State         Dead Time  Address     Interface\n1.1.1.1        1   FULL/DR       00:00:33   10.0.0.1    Gi0/0\n2.2.2.2        1   FULL/BDR      00:00:36   10.0.0.2    Gi0/0\n4.4.4.4        1   2WAY/DROTHER  00:00:39   10.0.0.4    Gi0/0",
    q: "All four routers share one Ethernet segment. Is the 2WAY state with neighbor 4.4.4.4 a problem?",
    options: ["No, routers that are neither DR nor BDR stay in 2WAY with each other", "Yes, the hello and dead timers must be mismatched between the routers", "Yes, the MTU on Gi0/0 differs from the neighbor and must be fixed", "No, 2WAY means that the neighbors are already exchanging LSAs"], answer: [0],
    why: ["On broadcast networks only the DR and BDR form full adjacencies with the other routers, so DROTHER routers remain at 2WAY with each other. This is normal.", "A timer mismatch prevents any adjacency; the neighbor would not be listed at all.", "An MTU mismatch typically sticks in EXSTART/EXCHANGE, not 2WAY.", "LSA exchange takes place in the Exchange/Loading states leading to FULL."],
    explanation: "To limit adjacency counts, OSPF elects a DR and BDR per segment. Other routers (DROTHER) stay in 2WAY with each other and go FULL only with the DR and BDR.", related: ["g:OSPF"] });

  single({ id: "IP-041", domain: "20:3", obj: ["20:3.3"], difficulty: 3, format: "troubleshooting",
    exhibit: "R5(config)# ipv6 unicast-routing\nR5(config)# ipv6 router ospf 1\n%OSPFv3-4-NORTRID: Process 1 could not pick a router-id,\nplease configure manually\nR5(config-rtr)# interface GigabitEthernet0/0\nR5(config-if)# ipv6 address 2001:db8:5::1/64\nR5(config-if)# ipv6 ospf 1 area 0",
    q: "R5 has IPv6 addresses only, and no OSPFv3 neighbors form. What is the fix?",
    options: ["Configure a 32-bit router ID with 'router-id 5.5.5.5' under the OSPFv3 process", "Enable the 'network 2001:db8:5::/64 area 0' statement", "Replace OSPFv3 with OSPFv2 on the interface", "Assign a 128-bit router ID that matches the interface address"], answer: [0],
    why: ["OSPFv3 still uses a 32-bit router ID in dotted decimal form. With no IPv4 interface address to derive it from, it must be set manually.", "OSPFv3 does not use network statements; the process is enabled per interface, as already done.", "OSPFv2 carries IPv4 prefixes only and cannot advertise IPv6 routes.", "The router ID is always 32 bits; a 128-bit value is not valid."],
    explanation: "OSPFv3 reuses the 32-bit router ID. On IPv6-only routers there is no IPv4 address to borrow, so 'router-id x.x.x.x' is mandatory.", related: ["g:OSPF"] });

  single({ id: "IP-042", domain: "11:3", obj: ["11:3.5", "20:3.4"], difficulty: 3, format: "output",
    exhibit: "R2# show standby brief\n                     P indicates configured to preempt.\nInterface  Grp  Pri P State    Active    Standby  Virtual IP\nGi0/0      10   110   Standby  10.1.1.2  local    10.1.1.1\n\nR2(config-if)# standby 10 priority 110",
    q: "R2 is meant to be the primary gateway with priority 110, while R1 (10.1.1.2) has the default priority 100, yet R1 is Active. What explains it?",
    options: ["HSRP always keeps the router with the highest IP address active", "R2 has no preempt configured, so it does not take over from the already active R1", "The virtual IP 10.1.1.1 must be identical to the real address 10.1.1.2 of R1", "R2's priority must be below 100 to become active"], answer: [1],
    why: ["Highest IP address is only the tie-breaker when priorities are equal.", "The P column is empty for R2. Without 'standby 10 preempt', a higher-priority router does not take over from an active router.", "The virtual IP is intentionally different from every real address, so this statement is false.", "Higher priority wins; a priority of 110 is above the default of 100."],
    explanation: "HSRP elects the active router at boot; a later, higher-priority router becomes active only if preempt is enabled. Configure 'standby 10 preempt' (optionally with a delay).", related: ["g:HSRP"] });

  /* ---------- IP Services ---------- */
  single({ id: "SVC-022", domain: "11:4", obj: ["11:4.2"], difficulty: 2, format: "output",
    exhibit: "R1# show ntp associations\n      address        ref clock     st   when   poll reach  delay  offset   disp\n ~10.9.9.1       .INIT.        16      -     64     0   0.000   0.000  15937\n*~10.1.1.1       198.51.100.7   2     23     64   377   1.204  -0.311   0.472\n +~10.1.1.2      198.51.100.7   2     41     64   377   1.331   0.874   0.508\n * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured",
    q: "According to the output, which server is R1 currently synchronized to?",
    options: ["10.1.1.2, because it has the lowest offset", "10.1.1.1, marked with an asterisk as the system peer", "10.9.9.1, because it was configured first", "None, because every entry shows '~'"], answer: [1],
    why: ["10.1.1.2 is a candidate (+), kept as a backup, and the lowest offset does not decide selection by itself.", "The '*' marks the system peer the clock is synchronized to: 10.1.1.1 at stratum 2.", "10.9.9.1 shows stratum 16 and reach 0: it is unreachable and unsynchronized.", "The '~' only means the server was configured manually; it does not describe sync state."],
    explanation: "Read NTP associations by the leading symbol: * is the selected system peer, + a candidate. A stratum of 16 with reach 0 means that server is not usable. Verify with 'show ntp status'.", related: ["g:NTP"] });

  match({ id: "SVC-023", domain: "11:4", obj: ["11:4.5", "20:5.6"], difficulty: 2, format: "concept",
    q: "The message %LINEPROTO-5-UPDOWN: Line protocol on Interface Gi0/1, changed state to down appears in the log. Match each message element with its meaning.",
    left: ["LINEPROTO", "5", "UPDOWN", "%"],
    right: ["Facility: the feature or process that generated the message", "Severity level 5 (notifications)", "Mnemonic that identifies the specific event", "Marks the start of the message identifier", "Timestamp of the event"],
    answer: [0, 1, 2, 3],
    explanation: "An IOS syslog identifier has the form %FACILITY-SEVERITY-MNEMONIC. Severity runs from 0 (emergencies) down to 7 (debugging), and 5 is 'notifications'.", related: ["g:Syslog"] });

  single({ id: "SVC-024", domain: "11:4", obj: ["11:4.4", "20:5.4"], difficulty: 3, format: "scenario",
    q: "A management station must be certain the router's critical event notifications are received, and it can accept retransmissions when no acknowledgement arrives. Which SNMP message type fits?",
    options: ["Trap, because it is sent only once", "Inform, because the manager acknowledges it", "Get-request, because the manager polls the device", "Set-request, because it changes a variable on the agent"], answer: [1],
    why: ["A trap is unsolicited and unacknowledged, so a lost trap is never noticed.", "An inform request is an acknowledged notification. The agent retransmits until the manager replies or retries run out.", "Polling is initiated by the manager and would delay detection of events.", "A set-request writes a value; it is not an event notification."],
    explanation: "Agents report events through traps (fire-and-forget) or informs (acknowledged, v2c/v3). Managers read data with get/getnext/getbulk and change it with set. SNMPv3 adds authentication and encryption.", related: ["g:SNMP"] });

  single({ id: "SVC-025", domain: "11:4", obj: ["11:4.6", "20:1.7"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show running-config\ninterface GigabitEthernet0/0.20\n encapsulation dot1Q 20\n ip address 192.168.20.1 255.255.255.0\n!\ninterface GigabitEthernet0/1\n ip address 10.0.0.1 255.255.255.252\n ip helper-address 10.0.0.2\n\nDHCP server: 10.0.0.2   Clients are in VLAN 20 and show 169.254.x.x",
    q: "Clients in VLAN 20 cannot obtain addresses from the remote DHCP server. What is wrong with the relay configuration?",
    options: ["The server-facing interface must carry the command ip helper-address 192.168.20.1", "The helper-address is on the interface towards the server instead of the client-facing interface", "The subinterface needs the 'ip dhcp excluded-address' command for the router address", "DHCP relay requires 'ip dhcp snooping' to be enabled on the subinterface"], answer: [1],
    why: ["The helper-address always points to the DHCP server, not to the router's own client-side address.", "Relay works on the interface that receives the client broadcast: Gi0/0.20. The command must be moved there.", "Exclusions affect the local pool, not relay behaviour, and R1 is not the server.", "Snooping is a switch security feature and is not required for relay."],
    explanation: "'ip helper-address <server>' belongs on the Layer 3 interface facing the clients. The router converts the broadcast DHCPDISCOVER into a unicast to the server and includes the giaddr so the server selects the correct pool.", related: ["g:DHCP"] });

  single({ id: "SVC-026", domain: "11:4", obj: ["11:4.7"], difficulty: 2, format: "scenario",
    q: "Voice calls over a congested WAN link suffer jitter because large file transfers fill the output queue. Which queuing method guarantees voice packets are always serviced first, with a bandwidth cap?",
    options: ["First-in first-out queuing on the physical interface with no traffic classes", "Low Latency Queuing, a strict-priority queue within CBWFQ", "Tail drop of arriving packets once the output queue has filled completely", "Policing every class of traffic to one common rate with excess discarded"], answer: [1],
    why: ["FIFO treats all packets equally, so voice waits behind bulk data.", "LLQ adds a strict-priority queue to CBWFQ. Voice is dequeued first, and the priority class is policed so it cannot starve other classes.", "Tail drop is what happens when a queue is full; it does not prioritise anything.", "Policing drops excess traffic of every class and does not give voice priority."],
    explanation: "Classify and mark voice (DSCP EF), then place it in the LLQ priority class. Other classes receive bandwidth shares through CBWFQ.", related: ["g:QoS"] });

  single({ id: "SVC-027", domain: "11:4", obj: ["11:4.3", "20:4.4"], difficulty: 2, format: "troubleshooting",
    exhibit: "$ dig A www.example.com +short\n203.0.113.20\n\n$ dig AAAA www.example.com +short\n(no output)",
    q: "IPv4 users reach www.example.com, but IPv6-only users cannot. Based on the output, what is missing?",
    options: ["A PTR record for 203.0.113.20", "An MX record for the domain", "An NS record for the zone", "An AAAA record for www.example.com"], answer: [3],
    why: ["PTR records support reverse lookups and do not affect a forward connection.", "MX records only direct email.", "The zone is answering queries, so its name servers are already working.", "AAAA maps a name to an IPv6 address. Without it, IPv6-only clients get no address to connect to."],
    explanation: "A holds IPv4 addresses, AAAA IPv6 addresses, CNAME an alias, MX mail exchangers, NS delegated servers and PTR reverse mappings. Query the specific type with dig or nslookup -type=...", related: ["g:DNS"] });

  single({ id: "SVC-028", domain: "20:4", obj: ["20:4.4"], difficulty: 2, format: "troubleshooting",
    exhibit: "$ dig MX corp.example +short\n(no output)\n\n$ dig A corp.example +short\n198.51.100.30\n\nSending mail to user@corp.example bounces with: 'no mail host found'",
    q: "The domain resolves normally to a web server, yet mail is rejected. What should the DNS administrator add?",
    options: ["An A record for the SMTP client's name", "A PTR record for 198.51.100.30", "An MX record pointing to the mail server's hostname", "A CNAME from corp.example to the mail server"], answer: [2],
    why: ["The sender's own name is not what the receiving domain's lookup requires.", "PTR affects reverse lookups, which some servers check for spam control, but the error is about a missing mail host for the domain.", "MX records tell senders which hosts accept mail for the domain. The target host also needs an A or AAAA record.", "A CNAME cannot coexist with other records at the zone apex, and it would redirect everything else."],
    explanation: "Mail delivery starts with an MX lookup for the recipient's domain. Without an MX, senders may fall back to the domain's A record (RFC 5321), but many policies and servers refuse that. Add an MX and make sure its target has an A or AAAA record. Always check MX first, then the target's A/AAAA record.", related: ["g:DNS"] });

  single({ id: "SVC-029", domain: "11:4", obj: ["20:4.2", "11:4.9"], difficulty: 3, format: "config",
    exhibit: "R1# show ip ssh\nSSH Enabled - version 2.0\n\nR1# show running-config | include ip scp|aaa\n(no output)\n\nadmin@pc:~$ scp r1.cfg admin@10.0.0.1:running-config\nlost connection",
    q: "SSH access to the router works, but copying a file to it with SCP fails. Which command enables the router side of SCP?",
    options: ["ip ssh version 1", "crypto key zeroize rsa", "ip scp server enable", "transport output scp"], answer: [2],
    why: ["Version 1 is weaker, and SSH already works in version 2.", "Zeroising keys deletes them and would stop SSH.", "The SCP server must be enabled explicitly on IOS XE. It runs on top of SSH and uses the same authentication.", "'transport output' controls outgoing sessions from the line, not an SCP service."],
    explanation: "SCP and SFTP transfers rely on a working SSH server. On IOS XE, 'ip scp server enable' turns on SCP. The user also needs privilege level 15 and, when AAA is used, 'aaa authorization exec' must permit the session. SFTP is a separate SSH-based server and does not need this command.", related: ["n:device-access-aaa"] });

  /* ---------- Security ---------- */
  single({ id: "SEC-029", domain: "11:5", obj: ["11:5.5", "20:4.5"], difficulty: 3, format: "scenario",
    q: "Two branch routers build a site-to-site IPsec VPN across the Internet. The company wants the original packet, including internal source and destination addresses, to be encrypted and hidden. Which settings achieve this?",
    options: ["Transport mode with AH", "Tunnel mode with ESP", "Transport mode with ESP", "Tunnel mode with AH"], answer: [1],
    why: ["Transport mode keeps the original IP header, and AH provides authentication without encryption.", "Tunnel mode encapsulates the entire original packet in a new IP header, and ESP encrypts it. The internal addresses are hidden.", "ESP in transport mode encrypts only the payload and leaves the original IP header visible.", "AH authenticates but does not encrypt, so the inner packet stays readable."],
    explanation: "Site-to-site VPNs between gateways normally use tunnel mode with ESP. Transport mode suits host-to-host traffic. IKE negotiates the keys and security associations.", related: ["g:IPsec"] });

  match({ id: "SEC-030", domain: "11:5", obj: ["11:5.9"], difficulty: 2, format: "concept",
    q: "Match each wireless security standard with its key characteristic.",
    left: ["WPA", "WPA2", "WPA3-Personal", "WPA3-Enterprise (192-bit)"],
    right: ["Interim standard using TKIP with RC4", "AES-CCMP encryption with PSK or 802.1X", "Replaces the PSK exchange with SAE", "Uses GCMP-256 for a higher-strength suite", "Open authentication without encryption"],
    answer: [0, 1, 2, 3],
    explanation: "WPA was a stop-gap for WEP hardware. WPA2 introduced AES-CCMP. WPA3 adds SAE for personal networks (resistant to offline dictionary attacks), mandatory protected management frames, and a 192-bit security mode for enterprise.", related: ["g:WPA3"] });

  single({ id: "SEC-031", domain: "11:5", obj: ["11:5.9", "20:1.5"], difficulty: 2, format: "scenario",
    q: "An attacker captures the association handshake of a small office WLAN and tries to guess the passphrase offline. Which choice best resists this attack?",
    options: ["WPA3-Personal using SAE", "WPA2-Personal with AES and a short passphrase", "WPA with TKIP", "A hidden SSID with MAC filtering"], answer: [0],
    why: ["SAE is a password-authenticated key exchange: a captured exchange gives no material for offline guessing and keys have forward secrecy.", "WPA2-PSK handshakes can be attacked offline, so strength depends entirely on passphrase length.", "TKIP is deprecated and weaker than AES.", "Hiding the SSID and filtering MACs are trivially bypassed and do not protect the key."],
    explanation: "WPA3-Personal replaces the WPA2 PSK handshake with SAE (Dragonfly). Each guess requires an online interaction with the AP, which can be rate limited.", related: ["g:WPA3"] });

  order({ id: "SEC-032", domain: "11:5", obj: ["11:5.10", "11:2.9"], difficulty: 2, format: "config",
    q: "Arrange these WLC GUI steps for creating a WPA2-PSK WLAN in a sensible order.",
    items: ["Create the WLAN and enter the profile name and SSID", "Select WPA2 with AES and PSK key management on the Security tab", "Enter the pre-shared key passphrase", "Return to the General tab, select the VLAN interface and set Status to Enabled"],
    explanation: "Create the WLAN first, then define Layer 2 security and key, then choose the dynamic interface and enable the WLAN so clients never see a half-configured SSID.", related: ["g:WLC"] });

  single({ id: "SEC-033", domain: "11:5", obj: ["11:5.8", "11:2.8"], difficulty: 2, format: "scenario",
    q: "Security wants every command typed by network administrators to be authorized by a central server, with each action logged. Which protocol is best suited?",
    options: ["RADIUS, because it combines authentication and authorization in one packet", "SNMPv2c, because it supports community strings", "Local usernames with privilege levels on each device", "TACACS+, because it separates AAA and supports per-command authorization"], answer: [3],
    why: ["RADIUS combines authentication and authorization and has limited support for command-level control.", "SNMP is a monitoring protocol, not an AAA protocol.", "Local accounts are not central and are difficult to audit at scale.", "TACACS+ (TCP 49) separates authentication, authorization and accounting and encrypts the whole payload, which makes per-command control practical."],
    explanation: "Use TACACS+ for device administration and RADIUS mainly for network access (802.1X, VPN, wireless). Accounting records give an audit trail of who ran what.", related: ["g:TACACS+"] });

  single({ id: "SEC-034", domain: "20:4", obj: ["20:4.7"], difficulty: 2, format: "config",
    exhibit: "interface GigabitEthernet1/0/7\n switchport mode access\n storm-control broadcast level 10.00\n storm-control action shutdown",
    q: "A faulty NIC starts flooding broadcasts so they exceed 10% of the port's bandwidth. What happens on this port?",
    options: ["The port is put in the err-disabled state", "Only the excess broadcast frames are dropped and the port stays up", "The switch sends a trap and continues forwarding", "The port moves to a different VLAN"], answer: [0],
    why: ["With 'action shutdown', exceeding the threshold err-disables the port until it is recovered.", "Dropping excess frames is the default 'filter' action, but this configuration changed it to shutdown.", "'action trap' sends a message, which is not what is configured.", "Storm control never reassigns VLANs."],
    explanation: "Storm control limits broadcast, multicast or unknown-unicast traffic. The default action is to filter; 'shutdown' disables the port and needs 'shutdown/no shutdown' or errdisable recovery.", related: ["n:l2-security"] });

  single({ id: "SEC-035", domain: "20:4", obj: ["20:4.7"], difficulty: 2, format: "scenario",
    q: "On a campus IPv6 network, some clients use a rogue laptop as their default gateway because it sent unsolicited router advertisements. Which Layer 2 feature stops this on access ports?",
    options: ["Dynamic ARP Inspection", "BPDU guard", "Port security with sticky MAC addresses", "IPv6 RA guard"], answer: [3],
    why: ["DAI checks ARP, which IPv6 does not use for resolution.", "BPDU guard prevents rogue switches by blocking spanning-tree BPDUs.", "Port security limits how many or which MAC addresses can use a port, not router advertisements.", "RA guard drops router advertisement messages arriving on untrusted ports, allowing only the legitimate router's port to send RAs."],
    explanation: "IPv6 hosts accept RAs from any device. Enable RA guard on host-facing ports and keep router-facing uplinks as trusted.", related: ["g:SLAAC"] });

  /* ---------- Automation ---------- */
  multi({ id: "AUTO-023", domain: "11:6", obj: ["11:6.1"], difficulty: 1, format: "concept",
    q: "Which TWO are benefits of automating network management?",
    options: ["Consistent configurations across many devices", "Elimination of change control and approvals", "Faster roll-out and fewer manual errors", "A guarantee that outages cannot occur", "No need to understand the network design"], answer: [0, 2],
    why: ["Templates and playbooks apply the same intended configuration everywhere and reduce drift.", "Automation still needs approvals and testing, and can spread a bad change faster.", "Repeatable tasks run quickly and avoid typing mistakes.", "Automation lowers some risks but guarantees nothing.", "Engineers must still design the network and review what is automated."],
    explanation: "Automation brings speed, consistency and repeatability. It also needs sound processes: version control, testing and rollback, because errors can propagate quickly.", related: ["n:automation-apis"] });

  single({ id: "AUTO-024", domain: "11:6", obj: ["11:6.7"], difficulty: 2, format: "troubleshooting",
    exhibit: "{\n  \"device\": \"SW1\",\n  \"vlans\": [10, 20, 30,],\n  \"mgmt\": {\"ip\": \"10.0.0.5\"}\n}",
    q: "A script rejects this payload as invalid JSON. What is the syntax error?",
    options: ["The 'mgmt' object must be written as an array", "Numbers inside arrays must be written as strings", "A trailing comma follows the last element of the 'vlans' array", "Key names may not contain lower-case letters"], answer: [2],
    why: ["Objects in curly braces are valid and often nested.", "Arrays can hold numbers, strings, Booleans, objects and nulls.", "JSON forbids a comma after the final element; [10, 20, 30] is valid.", "Keys are strings and may use any characters in double quotes."],
    explanation: "Common JSON mistakes: trailing commas, single quotes instead of double quotes, unquoted keys and comments. A linter or a parser error message points to the offending position.", related: ["g:JSON"] });

  single({ id: "AUTO-025", domain: "11:6", obj: ["11:6.5"], difficulty: 2, format: "troubleshooting",
    q: "A script that was working yesterday now gets HTTP 401 from a REST API on every GET request to the correct URL. Which action is most likely to fix it?",
    options: ["Change the HTTP verb from GET to POST and keep the same headers", "Obtain a new access token and send it again in the Authorization header", "Convert the request body from JSON to XML and resend the same call", "Wait a few minutes, since 401 means the server is temporarily overloaded"], answer: [1],
    why: ["The verb is correct for reading data, and POST would create resources.", "401 means the request lacks valid credentials, commonly an expired or missing token. Authenticating again resolves it.", "A GET has no body, and the encoding is not the cause.", "Overload is signalled by 5xx codes such as 503."],
    explanation: "HTTP status classes: 2xx success, 3xx redirect, 4xx client error (401 unauthenticated, 403 forbidden, 404 not found), 5xx server error.", related: ["g:REST"] });

  single({ id: "AUTO-026", domain: "20:5", obj: ["20:5.1"], difficulty: 3, format: "scenario",
    q: "A team wants an AI agent to diagnose WAN issues and apply fixes on its own. Which design is the most appropriate for production?",
    options: ["Give the agent full administrator credentials so it never waits for a human", "Limit it to a read-only role, then add narrowly scoped write actions that need approval", "Let the agent learn from changes without logging them", "Disable human review once it has been right several times"], answer: [1],
    why: ["Unrestricted privileges multiply the damage from a wrong or manipulated decision.", "Least privilege with human approval for impactful changes keeps the agent useful while limiting blast radius.", "Missing logs prevent audit and incident analysis.", "Past accuracy does not guarantee safety for new situations."],
    explanation: "Agentic AI plans and acts toward a goal through tools. In operations it needs guardrails: scoped credentials, approvals, full audit logging and rollback.", related: ["n:ai-ops"] });

  single({ id: "AUTO-027", domain: "20:5", obj: ["20:5.2"], difficulty: 3, format: "scenario",
    q: "An engineer wants a generative AI service to summarize router syslog files for an incident report. Policy forbids sharing credentials or customer addresses with external tools. Which prompt is best?",
    options: ["\"Summarize this log: <entire raw log including passwords and IPs>\"", "\"Fix my network and tell me what to type.\"", "\"Act as a network analyst. From this log, where usernames and IPs are replaced with placeholders, list events by severity in a table with likely cause.\"", "\"Write the incident report for me and send it to the customer automatically.\""], answer: [2],
    why: ["It sends sensitive data to the service, violating policy.", "It is vague: there is no data, context, role or desired format.", "It sets a persona, instruction and output format, and it works on sanitized data.", "It requests an unreviewed external action and gives no source data."],
    explanation: "Good prompts define role, task, context, format and constraints, and respect data classification by masking sensitive data first. Always review the output before acting on it.", related: ["n:ai-ops"] });

  single({ id: "AUTO-028", domain: "11:6", obj: ["11:6.2", "11:6.3"], difficulty: 2, format: "scenario",
    q: "A company must apply a new QoS and segmentation policy consistently to 400 access switches. Which statement describes why a controller-based network suits this better than a traditional one?",
    options: ["Each switch decides its own policy independently by using only its local control plane", "The policy is defined once on the controller, which pushes it to all devices through southbound interfaces", "The controller replaces the data plane of every switch and forwards all of the packets itself", "Administrators must connect to the CLI of each switch one at a time to apply the policy"], answer: [1],
    why: ["That is how traditional distributed management works, requiring per-device configuration.", "Intent is set centrally and the controller programs devices southbound (NETCONF, RESTCONF, CLI), while operators use its northbound API or GUI.", "Devices still forward traffic in their own data plane. The controller handles control and management.", "Per-device CLI is the traditional method that controllers aim to remove."],
    explanation: "Controller-based networking centralizes management and policy, giving visibility and consistency. Northbound APIs expose services to applications, and southbound APIs talk to devices.", related: ["n:automation-apis"] });
})();
