/* Data for the two quick term tools (js/terms.js).
 * shortDefs: one line per glossary entry, grouped so that wrong answers come from the same subject. A definition must not contain its own term.
 * levels and layerTerms: which level of the model a term belongs to. Terms that textbooks place on different layers (ARP, TLS, BGP, NAT...) are left out on purpose. */
(function () {
  const C = window.CCNA, D = (C.shortDefs = {});
  const add = (group, o) => Object.entries(o).forEach(([k, text]) => (D[k] = { group, text }));
  add("routing", {
    "AD": "Trust value that decides between routes to the same prefix learned from different sources",
    "Metric": "Value that decides between paths learned from the same routing protocol",
    "OSPF": "Link-state interior routing protocol that uses cost and areas",
    "DR": "Router elected on a multi-access segment so that the others need fewer adjacencies",
    "BDR": "Router that takes over when the main elected router of the segment fails",
    "VRF": "Several independent routing tables on one router",
    "FHRP": "Family of protocols that give hosts a redundant default gateway",
    "HSRP": "Cisco gateway redundancy with one active and one standby router",
    "VRRP": "Open-standard gateway redundancy with a master and backup routers",
    "GLBP": "Cisco gateway redundancy that also shares traffic between several routers",
  });
  add("addressing", {
    "ARP": "Finds the MAC address that belongs to a known IPv4 address",
    "CIDR": "Classless prefixes (/n) that replace address classes and allow route summarization",
    "VLSM": "Different prefix lengths inside one address block, to fit each subnet's size",
    "EUI-64": "Builds a 64-bit interface ID from a MAC by inserting FFFE and flipping one bit",
    "IPv6": "128-bit network addressing that has no broadcast",
    "NDP": "ICMPv6 messages that discover neighbors and routers and replace ARP",
    "SLAAC": "A host builds its own IPv6 address from a router's advertised prefix",
    "NAT": "Rewrites IP addresses as traffic passes between inside and outside networks",
    "PAT": "Many inside hosts share one public address, told apart by port numbers",
    "DHCP": "Leases an address, mask, gateway and DNS server to hosts automatically",
    "DNS": "Resolves host names to IP addresses",
    "Wildcard mask": "Inverse bit pattern where 0 means must match and 1 means ignore",
  });
  add("switching", {
    "BPDU": "Message that switches exchange to elect a root bridge and detect loops",
    "STP": "Original protocol (802.1D) that blocks redundant Layer 2 paths to prevent loops",
    "RSTP": "Faster loop prevention (802.1w) with alternate and backup port roles",
    "PortFast": "Lets an edge port start forwarding at once, without listening and learning",
    "VLAN": "Logical broadcast domain created on a switch",
    "Trunk": "Link that carries several VLANs by tagging frames",
    "DTP": "Cisco protocol that negotiates whether a link carries multiple VLANs",
    "SVI": "Virtual Layer 3 interface for a VLAN on a switch",
    "EtherChannel": "Cisco feature that joins several physical links into one port-channel",
    "LACP": "IEEE protocol that negotiates a link bundle, with active and passive modes",
    "LAG": "Generic name for a bundle of links, used for example for the ports of a WLC",
    "MAC": "48-bit hardware address that switches learn on each port",
    "CDP": "Cisco-only protocol that shows directly connected neighbors",
    "LLDP": "Vendor-neutral protocol (802.1AB) that shows directly connected neighbors",
    "Duplex": "Whether a link sends and receives at the same time or in turns",
    "CSMA/CD": "Listen, transmit, detect a collision, back off: access method for shared Ethernet",
    "PoE": "Supplies electrical power to devices through the network cable",
  });
  add("wireless", {
    "AP": "Device that bridges wireless clients to the wired network",
    "WLC": "Central device that manages lightweight access points",
    "CAPWAP": "Tunnel between a lightweight access point and its controller",
    "SSID": "Name of a wireless network",
    "WPA3": "Wi-Fi security generation that uses SAE instead of the older key exchange",
  });
  add("security", {
    "AAA": "Checks who you are, decides what you may do and records what you did",
    "RADIUS": "Open access protocol over UDP that encrypts only the password",
    "TACACS+": "Cisco access protocol over TCP 49 that encrypts the whole payload",
    "ACL": "Ordered permit and deny rules, where the first match wins",
    "MFA": "Login that needs two or more kinds of proof, such as a password and a phone code",
    "DAI": "Switch check that drops forged ARP messages by using a binding table",
    "DHCP snooping": "Switch feature that blocks rogue address servers and builds a binding table",
    "IPS": "Inline device that detects attacks in traffic and blocks them",
    "NGFW": "Firewall that recognizes applications and includes intrusion prevention",
    "IPsec": "Suite (ESP, AH, IKE) that protects IP traffic with encryption and integrity",
    "VPN": "Private tunnel across an untrusted network, site to site or for remote users",
  });
  add("services", {
    "CLI": "Text interface where you type commands to configure a device",
    "SSH": "Encrypted remote terminal access on TCP port 22",
    "SNMP": "Lets a manager poll devices for their state and receive traps",
    "Syslog": "Sends event messages to a server with severities from 0 to 7",
    "NTP": "Keeps device clocks synchronized, with a stratum showing distance from the source",
    "QoS": "Classifies, marks and queues traffic so that important flows go first",
    "TCP": "Reliable transport with a three-way handshake and acknowledgments",
    "UDP": "Connectionless transport with low overhead and no delivery guarantee",
    "HTTP": "Request and response protocol of the web, on port 80",
  });
  add("automation", {
    "API": "Defined interface that lets one program use the services of another",
    "REST": "Stateless client-server style that uses web verbs and URIs",
    "CRUD": "The four basic data operations: create, read, update and delete",
    "HTTP verbs": "GET, POST, PUT, PATCH and DELETE",
    "JSON": "Data format with braces, brackets and quoted keys",
    "YAML": "Data format based on indentation, used for Ansible playbooks",
    "IaC": "Managing infrastructure with version-controlled definition files",
    "Ansible": "Agentless configuration tool that pushes changes from playbooks",
    "Terraform": "Declarative provisioning tool that plans changes, then applies them",
    "SDN": "Architecture that moves the control plane into a central controller",
    "Agentic AI": "Systems that plan and carry out several steps with tools to reach a goal",
    "Hypervisor": "Software that creates and runs virtual machines",
  });

  // Top of the model first. fr: the French name of the unit.
  C.levels = [
    { id: "data", unit: "Data", fr: "données", layer: "Application, layers 5 to 7" },
    { id: "segment", unit: "Segment", fr: "segment", layer: "Transport, layer 4" },
    { id: "packet", unit: "Packet", fr: "paquet", layer: "Network, layer 3" },
    { id: "frame", unit: "Frame", fr: "trame", layer: "Data link, layer 2" },
    { id: "bits", unit: "Bits", fr: "bits", layer: "Physical, layer 1" },
  ];
  const T = {
    data: {
      "HTTP": "Applications exchange web requests and responses with it.",
      "DNS": "An application service that resolves names. It is carried by UDP or TCP port 53.",
      "DHCP": "It configures IP addresses, but it is an application service carried by UDP ports 67 and 68.",
      "FTP": "A file transfer application that runs over TCP ports 20 and 21.",
      "TFTP": "A simple file transfer application that runs over UDP port 69.",
      "SSH": "A remote terminal application that runs over TCP port 22.",
      "Telnet": "A remote terminal application that runs over TCP port 23.",
      "SMTP": "A mail application protocol that runs over TCP port 25.",
      "SNMP": "A management application that runs over UDP ports 161 and 162.",
      "NTP": "A time service for applications and devices, carried by UDP port 123.",
      "Syslog": "Log messages are application data, traditionally sent to UDP port 514.",
      "JSON document": "It is content produced and read by applications.",
    },
    segment: {
      "TCP": "A transport protocol. Its unit is the segment.",
      "UDP": "A transport protocol. Its unit is often called a datagram, but it sits at the same level as the segment.",
      "Port number": "Source and destination ports are in the transport header and identify the application.",
      "Three-way handshake": "SYN, SYN-ACK, ACK opens a TCP connection.",
      "Sequence number": "TCP numbers its bytes so that the receiver can put them in order.",
      "Acknowledgment number": "TCP uses it to confirm which bytes have arrived.",
      "Window size": "TCP uses it for flow control between the two hosts.",
      "SYN flag": "A bit in the TCP header that starts a connection.",
      "Retransmission of lost data": "TCP on the hosts resends what was not acknowledged.",
    },
    packet: {
      "Router": "It forwards packets by looking at the destination IP address.",
      "IPv4 address": "The IP header holds the source and destination addresses.",
      "IPv6 address": "The IPv6 header holds the source and destination addresses.",
      "Subnet mask": "It separates the network part and the host part of an IP address.",
      "Default gateway": "The router address a host uses to reach other IP networks.",
      "Routing table": "It lists IP prefixes and the next hop for each one.",
      "ICMP": "It reports errors and answers pings. It is carried directly inside IP.",
      "OSPF": "A routing protocol carried directly in IP, as protocol 89.",
      "TTL": "An IPv4 header field that each router lowers by one.",
      "Hop limit": "The IPv6 header field that replaces TTL.",
      "DSCP": "A quality of service marking in the IP header.",
      "Standard ACL": "It filters on the source IPv4 address only.",
      "SVI": "The Layer 3 interface of a VLAN. It holds an IP address and routes packets.",
    },
    frame: {
      "Layer 2 switch": "It forwards frames by looking at the destination MAC address.",
      "Bridge": "It connects segments and forwards frames by MAC address, like a switch.",
      "MAC address": "The Ethernet header holds the source and destination MAC addresses.",
      "MAC address table": "A switch uses it to choose the exit port for a frame.",
      "VLAN": "It separates a switch into several Layer 2 broadcast domains.",
      "802.1Q tag": "Four bytes added to the Ethernet header to carry the VLAN ID.",
      "Native VLAN": "The VLAN whose frames cross an 802.1Q trunk without a tag.",
      "Spanning Tree (STP)": "It blocks redundant switch paths to stop frames from looping.",
      "BPDU": "The spanning tree message, sent directly in a frame.",
      "CDP": "Cisco neighbor discovery, sent directly in frames without IP.",
      "LLDP": "Standard neighbor discovery, sent directly in frames without IP.",
      "FCS": "The checksum in the Ethernet trailer that detects damaged frames.",
      "EtherType": "An Ethernet header field that names the protocol carried inside.",
      "LACP": "It negotiates an EtherChannel with messages sent directly in frames.",
    },
    bits: {
      "Hub": "It repeats the signal out of all other ports without reading any address.",
      "Repeater": "It regenerates a signal so that it can travel further.",
      "UTP cable": "Copper pairs that carry electrical signals.",
      "Single-mode fiber": "It carries light over long distances through a very thin core.",
      "Multimode fiber": "It carries light over shorter distances through a wider core.",
      "RJ-45 connector": "The plug of a copper Ethernet cable.",
      "SFP transceiver": "It converts between the device's electrical signals and the signals on the fiber or copper link.",
      "Crossover cable": "A copper cable whose transmit and receive pairs are swapped.",
      "Radio frequency": "The waves that carry a Wi-Fi signal through the air.",
      "Attenuation": "The loss of signal strength over distance.",
      "Voltage or light pulses": "The physical signals that represent ones and zeros.",
      "Electromagnetic interference": "Outside noise that disturbs the signal on a copper cable.",
    },
  };
  // Data units: from a layer (or an encapsulation step) to the name of its data, and back ("layer" asks for the layer).
  const unit = (level, why, ...terms) => terms.map((term) => ({ term, level, why, ask: "unit" }));
  C.unitTerms = [
    ...unit("data", "The upper layers simply call it data.", "Application layer", "Layer 7"),
    ...unit("segment", "TCP cuts the data into segments. With UDP, the unit is usually called a datagram.", "Transport layer", "Layer 4", "Data + TCP header"),
    ...unit("packet", "The IP header, with the source and destination IP addresses, makes it a packet.", "Network layer", "Layer 3", "Segment + IP header"),
    ...unit("frame", "The Ethernet header and trailer, with the MAC addresses and the FCS, make it a frame.", "Data link layer", "Layer 2", "Packet + Ethernet header and trailer"),
    ...unit("bits", "The physical layer only sends ones and zeros, as electrical, light or radio signals.", "Physical layer", "Layer 1", "Signals on the cable"),
    ...C.levels.map((l) => ({ term: l.unit, level: l.id, why: "From top to bottom: data, segment, packet, frame, bits.", ask: "layer" })),
  ];
  C.layerTerms = Object.entries(T).flatMap(([level, o]) => Object.entries(o).map(([term, why]) => ({ term, level, why })));
})();
