/* Official CCNA 200-301 exam objectives.
 * Sources (Cisco, retrieved 2026-12-20):
 *   v1.1: https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301-CCNA-v1.1.pdf  (current; available through 2 Feb 2027)
 *   v2.0: https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf (published by Cisco; first testing date 3 Feb 2027 per Cisco Press)
 * Objective ids are prefixed with the blueprint: "11:2.5" = v1.1 objective 2.5, "20:2.5" = v2.0 objective 2.5.
 */
window.CCNA = window.CCNA || { questions: [], glossary: [], labs: [], notes: [] };

window.CCNA.blueprints = {
  "11": {
    id: "11", name: "CCNA 200-301 v1.1", status: "Current",
    statusNote: "Current exam. Available through 2 February 2027 (official Cisco statement).",
    domains: [
      { id: "11:1", name: "Network Fundamentals", weight: 20 },
      { id: "11:2", name: "Network Access", weight: 20 },
      { id: "11:3", name: "IP Connectivity", weight: 25 },
      { id: "11:4", name: "IP Services", weight: 10 },
      { id: "11:5", name: "Security Fundamentals", weight: 15 },
      { id: "11:6", name: "Automation and Programmability", weight: 10 }
    ],
    objectives: [
      ["1.1","Explain the role and function of network components (routers, L2/L3 switches, NGFW/IPS, APs, controllers, endpoints, servers, PoE)"],
      ["1.2","Describe characteristics of network topology architectures (two-tier, three-tier, spine-leaf, WAN, SOHO, on-prem and cloud)"],
      ["1.3","Compare physical interface and cabling types (SMF, MMF, copper; shared media and point-to-point)"],
      ["1.4","Identify interface and cable issues (collisions, errors, duplex and/or speed mismatch)"],
      ["1.5","Compare TCP to UDP"],
      ["1.6","Configure and verify IPv4 addressing and subnetting"],
      ["1.7","Describe private IPv4 addressing"],
      ["1.8","Configure and verify IPv6 addressing and prefix"],
      ["1.9","Describe IPv6 address types (unicast, anycast, multicast, modified EUI-64)"],
      ["1.10","Verify IP parameters for client OS (Windows, macOS, Linux)"],
      ["1.11","Describe wireless principles (non-overlapping channels, SSID, RF, encryption)"],
      ["1.12","Explain virtualization fundamentals (server virtualization, containers, VRFs)"],
      ["1.13","Describe switching concepts (MAC learning and aging, frame switching, flooding, MAC address table)"],
      ["2.1","Configure and verify VLANs (normal range) spanning multiple switches (access ports, default VLAN, inter-VLAN connectivity)"],
      ["2.2","Configure and verify interswitch connectivity (trunk ports, 802.1Q, native VLAN)"],
      ["2.3","Configure and verify Layer 2 discovery protocols (CDP and LLDP)"],
      ["2.4","Configure and verify (Layer 2/Layer 3) EtherChannel (LACP)"],
      ["2.5","Interpret basic operations of Rapid PVST+ (root/port names, port states and roles, PortFast, root guard, loop guard, BPDU filter, BPDU guard)"],
      ["2.6","Describe Cisco wireless architectures and AP modes"],
      ["2.7","Describe physical infrastructure connections of WLAN components (AP, WLC, access/trunk ports, LAG)"],
      ["2.8","Describe network device management access (Telnet, SSH, HTTP, HTTPS, console, TACACS+/RADIUS, cloud managed)"],
      ["2.9","Interpret the wireless LAN GUI configuration for client connectivity (WLAN creation, security, QoS profiles, advanced settings)"],
      ["3.1","Interpret the components of a routing table (code, prefix, mask, next hop, AD, metric, gateway of last resort)"],
      ["3.2","Determine how a router makes a forwarding decision by default (longest prefix match, AD, metric)"],
      ["3.3","Configure and verify IPv4 and IPv6 static routing (default, network, host, floating)"],
      ["3.4","Configure and verify single area OSPFv2 (adjacencies, point-to-point, broadcast/DR-BDR, router ID)"],
      ["3.5","Describe the purpose, functions, and concepts of first hop redundancy protocols"],
      ["4.1","Configure and verify inside source NAT using static and pools"],
      ["4.2","Configure and verify NTP in client and server mode"],
      ["4.3","Explain the role of DHCP and DNS within the network"],
      ["4.4","Explain the function of SNMP in network operations"],
      ["4.5","Describe the use of syslog features, including facilities and severity levels"],
      ["4.6","Configure and verify DHCP client and relay"],
      ["4.7","Explain the forwarding per-hop behavior (PHB) for QoS (classification, marking, queuing, congestion, policing, shaping)"],
      ["4.8","Configure network devices for remote access using SSH"],
      ["4.9","Describe the capabilities and functions of TFTP/FTP in the network"],
      ["5.1","Define key security concepts (threats, vulnerabilities, exploits, mitigation techniques)"],
      ["5.2","Describe security program elements (user awareness, training, physical access control)"],
      ["5.3","Configure and verify device access control using local passwords"],
      ["5.4","Describe security password policy elements (management, complexity, MFA, certificates, biometrics)"],
      ["5.5","Describe IPsec remote access and site-to-site VPNs"],
      ["5.6","Configure and verify access control lists"],
      ["5.7","Configure and verify Layer 2 security features (DHCP snooping, DAI, port security)"],
      ["5.8","Compare authentication, authorization, and accounting concepts"],
      ["5.9","Describe wireless security protocols (WPA, WPA2, WPA3)"],
      ["5.10","Configure and verify WLAN within the GUI using WPA2 PSK"],
      ["6.1","Explain how automation impacts network management"],
      ["6.2","Compare traditional networks with controller-based networking"],
      ["6.3","Describe controller-based, software-defined architecture (overlay, underlay, fabric; control/data plane separation; northbound/southbound APIs)"],
      ["6.4","Explain AI (generative and predictive) and machine learning in network operations"],
      ["6.5","Describe characteristics of REST-based APIs (authentication types, CRUD, HTTP verbs, data encoding)"],
      ["6.6","Recognize capabilities of configuration management mechanisms such as Ansible and Terraform"],
      ["6.7","Recognize components of JSON-encoded data"]
    ]
  },
  "20": {
    id: "20", name: "CCNA 200-301 v2.0", status: "Announced",
    statusNote: "Published by Cisco as 'v2.0'; first testing date 3 February 2027 (Cisco Press). Objectives below are Cisco's published text. Weightings are as published. Details may change without notice.",
    domains: [
      { id: "20:1", name: "Network Infrastructure and Connectivity", weight: 25 },
      { id: "20:2", name: "Switching and Network Access", weight: 25 },
      { id: "20:3", name: "IP Routing", weight: 20 },
      { id: "20:4", name: "Network Services and Security", weight: 20 },
      { id: "20:5", name: "AI, and Network Operations and Management", weight: 10 }
    ],
    objectives: [
      ["1.1","Diagnose interface and cable (copper and fiber) issues: collisions, errors, mismatched duplex, speed, distance, interface, signal levels, pin out, cable types"],
      ["1.2","Describe the role and function of hypervisors, virtual machines, and containers"],
      ["1.3","Troubleshoot IPv4 address configuration, assignment, and subnetting (public and private)"],
      ["1.4","Troubleshoot IPv6 address configuration, assignment, and prefix sizing (unicast and modified EUI-64)"],
      ["1.5","Describe wireless principles (band and channel selection, RF characteristics, security protocols, causes of interference)"],
      ["1.6","Troubleshoot wired and wireless client connectivity (IP configuration, reachability, wireless security parameters on Windows, macOS, Linux)"],
      ["1.7","Troubleshoot DHCPv4 client, server, and relay on IOS devices"],
      ["2.1","Configure network infrastructure connectivity (L2/L3 physical interfaces, 802.1Q trunks, LACP port-channel/EtherChannel, SVI)"],
      ["2.2","Configure Layer 2 switch port attributes for edge-host connectivity (VLAN, PoE, port channel, LACP) for desktops, APs, IP phones, virtualized hosts, appliances"],
      ["2.3","Validate the accuracy of network documentation using CDP and LLDP"],
      ["2.4","Troubleshoot basic L2/L3 connectivity and device operations using show commands (incl. show logs), ping, extended ping, traceroute, packet captures"],
      ["2.5","Configure operations of Rapid PVST+ (root/port names, port states and roles, PortFast, root guard, loop guard, BPDU guard)"],
      ["3.1","Interpret a routing table to identify the next hop for a packet (protocol, prefix/mask, AD, metric, default route)"],
      ["3.2","Troubleshoot IPv4 and IPv6 static routing (default, network, host, floating static)"],
      ["3.3","Configure single-area OSPFv2 for IPv4 and OSPFv3 for IPv6 (adjacencies, point-to-point, broadcast DR/BDR, router ID)"],
      ["3.4","Interpret the operational status of FHRPs (HSRP and VRRP)"],
      ["4.1","Configure local usernames and AAA client (TACACS+ and RADIUS) for management"],
      ["4.2","Manage configuration and software files using secure file transfer (SFTP/SCP)"],
      ["4.3","Configure NAT/PAT on IOS XE routers"],
      ["4.4","Diagnose issues with DNS records (A, AAAA, CNAME, MX, NS, PTR)"],
      ["4.5","Describe IPsec remote access and site-to-site VPNs (protocols and transport modes)"],
      ["4.6","Configure IPv4 ACLs (standard, extended, numbered, named)"],
      ["4.7","Configure Layer 2 security features (DHCP snooping, DAI, storm control, RA guard, port security)"],
      ["5.1","Describe the role of agentic AI in network operations"],
      ["5.2","Select a prompt for a generative AI system to support network operations (data classification, output format, persona, instructions)"],
      ["5.3","Describe network management approaches (device-based, cloud-based, controller-based, automation-based, infrastructure as code)"],
      ["5.4","Describe the function of SNMP in network operations"],
      ["5.5","Use configuration management mechanisms such as Ansible to execute commands"],
      ["5.6","Interpret syslog message content, severity levels, and facilities"]
    ]
  }
};

// Question "domain" uses the v1.1 domain ids; the app derives the v2.0 domain from the first "20:" objective.
