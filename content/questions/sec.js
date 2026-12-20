/* Domain 5 (v1.1): Security Fundamentals. Includes v2.0-only items (storm control, RA guard; domain "20:4"). Original questions. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:5";

  match({ id: "SEC-001", domain: D, obj: ["11:5.1"], difficulty: 1, format: "concept",
    q: "Match each security term with its definition.",
    left: ["Threat", "Vulnerability", "Exploit", "Mitigation"],
    right: ["A potential danger that could harm an asset", "A weakness that can be abused", "A technique or code that takes advantage of a weakness", "An action that reduces risk or impact", "A record of user activity"],
    answer: [0, 1, 2, 3],
    explanation: "A threat actor uses an exploit against a vulnerability to compromise an asset; mitigation techniques such as patching, segmentation and filtering reduce the likelihood or impact." });

  single({ id: "SEC-002", domain: D, obj: ["11:5.2"], difficulty: 1, format: "scenario",
    q: "Employees keep receiving e-mails that impersonate the IT help desk and ask for their passwords. Which security program element most directly reduces the success of this attack?",
    options: ["A stronger firewall policy at the Internet edge", "User awareness and training", "Network segmentation of the server farm", "A longer password-aging interval"], answer: [1],
    why: ["Firewalls cannot judge whether a user is willing to reveal a password in a legitimate-looking e-mail.", "Training users to recognize phishing and report it addresses the human weakness being exploited.", "Segmentation limits damage after compromise but does not stop the credential theft.", "Changing the aging interval does not help if users hand passwords to an attacker."],
    explanation: "Security programs combine technical controls with user awareness, training and physical access control. Phishing targets people, so awareness is the most direct countermeasure." });

  multi({ id: "SEC-003", domain: D, obj: ["11:5.2"], difficulty: 1, format: "concept",
    q: "Which TWO measures are examples of physical access control for network equipment?",
    options: ["Badge readers on the wiring closet door", "Disabling Telnet on the VTY lines of every device", "Locked equipment cabinets with logged key access", "Enabling DHCP snooping on all access switches", "Configuring an SNMPv3 user with authentication and privacy"], answer: [0, 2],
    why: ["Badge readers restrict and record who enters the room.", "That is a logical (device) control, not a physical one.", "Locked cabinets and access logs restrict hands-on access to hardware.", "DHCP snooping is a Layer 2 security feature.", "SNMPv3 users control management access logically."],
    explanation: "Physical controls prevent hands-on access such as console cabling or power cycling: locks, badges, cameras and secure racks." });

  single({ id: "SEC-004", domain: D, obj: ["11:5.3", "11:5.4"], difficulty: 2, format: "config",
    q: "Which configuration stores the privileged EXEC password as a hash rather than in a reversible form?",
    options: ["enable password Cisco123", "service password-encryption", "line console 0 / password Cisco123", "enable secret Cisco123"], answer: [3],
    why: ["'enable password' stores the password in clear text unless encryption is added.", "This only applies weak reversible type 7 encoding to existing plain passwords and does not hash.", "Line passwords are plain text unless service password-encryption is used.", "'enable secret' stores a salted hash, which cannot be reversed and overrides 'enable password'."],
    explanation: "Use 'enable secret' (type 8 = PBKDF2-SHA-256 or type 9 = scrypt on current IOS XE) and 'username <name> algorithm-type scrypt secret <pw>' for local users.", related: ["n:device-access-aaa"] });

  single({ id: "SEC-005", domain: D, obj: ["11:5.3", "11:5.4"], difficulty: 2, format: "output",
    exhibit: "R1# show running-config | include password|secret\nservice password-encryption\nenable secret 9 $9$ZsmP6...\nline vty 0 4\n password 7 0822455D0A16",
    q: "What can be concluded about the VTY line password in this output?",
    options: ["It is protected by a strong, non-reversible hash", "It uses type 7 encoding, which is easily reversible and should not be relied on", "It is stored as clear text because the line password was not encrypted", "It is an MD5 hash, so it cannot be reversed by tools"], answer: [1],
    why: ["Type 7 is obfuscation, not a one-way hash.", "Type 7 can be decoded with freely available tools; use local users with secrets or AAA instead.", "The output shows an encoded string, so it is not clear text.", "MD5 hashes are type 5; type 7 is reversible Vigenere-style encoding."],
    explanation: "'service password-encryption' hides passwords from casual viewing only. Enable secret types 5, 8 and 9 use one-way hashing (9 is scrypt)." });

  single({ id: "SEC-006", domain: D, obj: ["11:5.4"], difficulty: 1, format: "concept",
    q: "Which authentication combination is an example of multifactor authentication?",
    options: ["A password combined with a four-digit PIN", "A password and a one-time code from a hardware token", "Two different passwords entered one after the other", "A username combined with a long, complex password"], answer: [1],
    why: ["Both are knowledge factors, so it is still single-factor.", "A password (something you know) plus a token code (something you have) uses two distinct factors.", "Two passwords are still the same factor.", "Username plus password is single-factor authentication."],
    explanation: "Factors are something you know, have or are (biometrics). MFA requires at least two different categories. Certificates and biometrics are alternatives to passwords.", related: ["g:MFA"] });

  multi({ id: "SEC-007", domain: D, obj: ["11:5.4"], difficulty: 1, format: "concept",
    q: "Which TWO practices strengthen a password security policy?",
    options: ["Enforcing minimum length and complexity", "Reusing the same password on all network devices", "Enabling multifactor authentication for administrators", "Storing passwords on a shared spreadsheet", "Allowing blank passwords on the console"], answer: [0, 2],
    why: ["Length and complexity make guessing and cracking harder.", "Reuse allows one compromise to affect all devices.", "A second factor protects accounts when passwords are stolen.", "A shared spreadsheet creates an easily compromised store.", "Blank passwords allow unauthenticated access."],
    explanation: "Policy elements include management (storage, rotation after compromise), complexity and alternatives to passwords such as MFA, certificates and biometrics." });

  single({ id: "SEC-008", domain: D, obj: ["11:5.5", "20:4.5"], difficulty: 2, format: "concept",
    q: "Which IPsec protocol provides confidentiality (encryption) of the payload?",
    options: ["Authentication Header (AH)", "Encapsulating Security Payload (ESP)", "Internet Key Exchange (IKE) only", "Generic Routing Encapsulation (GRE)"], answer: [1],
    why: ["AH provides integrity and authentication but no encryption.", "ESP (IP protocol 50) provides encryption, and optionally integrity and authentication.", "IKE negotiates keys and security associations but does not itself encrypt user data.", "GRE is a tunneling protocol without encryption."],
    explanation: "IPsec uses IKE to negotiate security associations, and AH (protocol 51) and/or ESP (protocol 50) to protect traffic. ESP is the one used when confidentiality is needed.", related: ["g:IPsec"] });

  single({ id: "SEC-009", domain: "11:5", obj: ["20:4.5", "11:5.5"], difficulty: 2, format: "scenario",
    q: "Two branch routers must protect all traffic between their LANs across the Internet. Which IPsec mode is normally used?",
    options: ["Transport mode, which encrypts only the payload and keeps the original IP header", "Tunnel mode, which encapsulates the entire original packet in a new IP header", "AH mode, which hides the payload", "Promiscuous mode"], answer: [1],
    why: ["Transport mode suits host-to-host communication where endpoints are the IPsec peers.", "In site-to-site VPNs the gateways are the peers, so the whole original packet is protected and wrapped in a new header.", "AH does not hide the payload and is not a mode.", "That is not an IPsec mode."],
    explanation: "Site-to-site VPNs between gateways use tunnel mode, hiding the internal addresses. Transport mode keeps the original header and is used for host-to-host (including GRE over IPsec scenarios).", related: ["g:VPN"] });

  single({ id: "SEC-010", domain: D, obj: ["11:5.5"], difficulty: 1, format: "scenario",
    q: "A remote employee connects from a hotel using VPN client software on a laptop to reach resources in headquarters. Which VPN type is this?",
    options: ["Site-to-site VPN", "Remote-access VPN", "MPLS VPN", "Point-to-point leased line"], answer: [1],
    why: ["Site-to-site connects entire networks gateway to gateway.", "A client connects an individual user to the corporate network over the Internet.", "MPLS VPNs are service provider offerings, not user client VPNs.", "A leased line is a dedicated physical circuit."],
    explanation: "Remote-access VPNs are user-to-site and typically use a client (for example SSL/TLS or IPsec based), while site-to-site VPNs are permanent gateway-to-gateway tunnels." });

  single({ id: "SEC-011", domain: D, obj: ["11:5.6", "20:4.6"], difficulty: 2, format: "concept",
    q: "Where should a standard IPv4 ACL normally be placed, and why?",
    options: ["As close to the source as possible, because it matches destination addresses", "As close to the destination as possible, because it only matches source addresses", "On the console line, because it matches management traffic", "Always inbound on the WAN interface"], answer: [1],
    why: ["Standard ACLs do not match destination addresses.", "A standard ACL checks only the source, so placing it near the source would block that source from everything; near the destination limits the impact.", "Console lines do not use ACLs.", "Placement depends on the policy and not always on the WAN."],
    explanation: "Rule of thumb: extended ACLs near the source (drop unwanted traffic early) and standard ACLs near the destination.", related: ["n:acl"] });

  single({ id: "SEC-012", domain: D, obj: ["11:5.6", "11:3.4", "20:4.6"], difficulty: 2, format: "concept",
    q: "Which wildcard mask matches all addresses in the network 10.1.4.0/22?",
    options: ["0.0.0.255", "0.0.1.255", "0.0.7.255", "0.0.3.255"], answer: [3],
    why: ["It covers only a /24 (10.1.4.0-10.1.4.255).", "It covers a /23 (10.1.4.0-10.1.5.255).", "It covers a /21, which is too large.", "A /22 mask is 255.255.252.0, so the wildcard is 0.0.3.255, covering 10.1.4.0-10.1.7.255."],
    explanation: "A wildcard mask is the inverse of the subnet mask: 255.255.255.255 minus 255.255.252.0 = 0.0.3.255." });

  single({ id: "SEC-013", domain: D, obj: ["11:5.6", "20:4.6"], difficulty: 2, format: "output",
    exhibit: "R1# show ip access-lists FILTER\nExtended IP access list FILTER\n    10 deny ip 192.168.1.0 0.0.0.255 any\n    20 permit tcp host 192.168.1.50 any eq 80\n    30 permit ip any any",
    q: "What happens to a TCP packet from 192.168.1.50 to a web server (port 80) that enters an interface where FILTER is applied?",
    options: ["It is permitted by sequence 20", "It is permitted by sequence 30", "It is denied by sequence 10", "It is denied by the implicit deny at the end"], answer: [2],
    why: ["Sequence 20 would match, but ACLs stop at the first matching entry, and sequence 10 matches first.", "Sequence 30 is never reached for this packet.", "192.168.1.50 belongs to 192.168.1.0/24, so the first match denies the packet.", "The implicit deny is reached only if nothing matches; the last entry here permits everything."],
    explanation: "ACL entries are processed in order and stop at the first match. Specific entries must precede general ones; here sequence 20 can never match anything.", related: ["n:acl"] });

  fill({ id: "SEC-014", domain: D, obj: ["11:5.6", "20:4.6"], difficulty: 3, format: "config", prompt: "R1(config-ext-nacl)#",
    q: "Inside a named extended ACL, enter the entry that permits TCP traffic from the subnet 10.1.1.0/24 to the host 10.2.2.10 on port 443 (use the numeric port).",
    answer: ["permit tcp 10.1.1.0 0.0.0.255 host 10.2.2.10 eq 443", "permit tcp 10.1.1.0 0.0.0.255 10.2.2.10 0.0.0.0 eq 443", "10 permit tcp 10.1.1.0 0.0.0.255 host 10.2.2.10 eq 443", "10 permit tcp 10.1.1.0 0.0.0.255 10.2.2.10 0.0.0.0 eq 443"],
    explanation: "Extended ACL syntax: permit|deny protocol source wildcard destination wildcard [operator port]. 'host x' is shorthand for x 0.0.0.0.", related: ["l:lab-acl"] });

  single({ id: "SEC-015", domain: D, obj: ["11:5.6", "20:4.6"], difficulty: 2, format: "troubleshooting",
    exhibit: "R1# show running-config\nip access-list extended BLOCK-GUEST\n deny ip 192.168.20.0 0.0.0.255 192.168.50.0 0.0.0.255\ninterface GigabitEthernet0/1\n ip address 192.168.20.1 255.255.255.0\n ip access-group BLOCK-GUEST in",
    q: "After applying BLOCK-GUEST, guests can no longer reach the Internet or any other network. What is the cause?",
    options: ["ACLs that are applied inbound always block all of the traffic", "The ACL ends with an implicit deny and has no permit statement", "The deny statement uses the wrong wildcard mask for the subnet", "ACLs cannot be applied to an interface used for guests"], answer: [1],
    why: ["Inbound ACLs filter only what they match.", "Every ACL ends with an invisible 'deny ip any any'; without a final 'permit ip any any' all other traffic is dropped.", "The wildcard 0.0.0.255 matches the /24 as intended.", "ACLs can be applied to any routed interface."],
    explanation: "Add 'permit ip any any' as the last entry when the goal is to block only specific traffic.", related: ["l:lab-acl"] });

  single({ id: "SEC-016", domain: D, obj: ["11:5.6", "11:4.8"], difficulty: 2, format: "config",
    q: "A standard ACL 10 permits only the management station. Which configuration applies it to remote login sessions on the VTY lines?",
    options: ["interface vlan 1 / ip access-group 10 in", "line vty 0 4 / ip access-group 10 in", "line vty 0 4 / access-class 10 in", "line console 0 / access-class 10 in"], answer: [2],
    why: ["That filters traffic passing through the SVI, not management sessions to the device.", "'ip access-group' is an interface command and is not accepted under line configuration.", "'access-class' applies an ACL to VTY (inbound) sessions.", "The console is physical and not accessed through an IP-based session."],
    explanation: "Use 'access-class <acl> in' under line vty to restrict who may open Telnet or SSH sessions, combined with 'transport input ssh'." });

  match({ id: "SEC-017", domain: D, obj: ["11:5.7", "20:4.7"], difficulty: 2, format: "concept",
    q: "Match each port security term with its behavior.",
    left: ["Violation mode protect", "Violation mode restrict", "Violation mode shutdown", "Sticky MAC addresses"],
    right: ["Drops violating frames silently, with no log message and no counter", "Drops violating frames, generates log messages and increments the violation counter", "Places the port in err-disabled state", "Learned dynamically and saved into the running configuration", "Prevents the port from becoming a trunk"],
    answer: [0, 1, 2, 3],
    explanation: "Shutdown is the default violation mode. After an err-disable the port must be recovered with 'shutdown' then 'no shutdown' (or errdisable recovery).", related: ["n:l2-security"] });

  single({ id: "SEC-018", domain: D, obj: ["11:5.7", "20:4.7", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "SW1# show port-security interface fa0/2\nPort Security              : Enabled\nPort Status                : Secure-shutdown\nViolation Mode             : Shutdown\nMaximum MAC Addresses      : 1\nSecurity Violation Count   : 1\n\nSW1# show interfaces fa0/2\nFastEthernet0/2 is down, line protocol is down (err-disabled)",
    q: "After removing the unauthorized device, how is the port returned to service?",
    options: ["Enter 'shutdown' and then 'no shutdown' on the interface", "Reload the switch to clear the violation count", "Change the violation mode to protect while the port is err-disabled", "Disable spanning tree on the port"], answer: [0],
    why: ["Bouncing the interface clears the err-disabled state (provided the cause is gone).", "A reload is unnecessary and disruptive.", "Changing the mode does not recover an already err-disabled port.", "STP is not involved in this state."],
    explanation: "An err-disabled port needs a manual bounce, or automatic recovery with 'errdisable recovery cause psecure-violation'. Fix the cause first or the port will disable again." });

  single({ id: "SEC-019", domain: D, obj: ["11:5.7", "20:4.7"], difficulty: 2, format: "topology",
    exhibit: "[DHCP server] --- Gi0/24 [ SW1 ] --- Fa0/1 (PC1)\n                              --- Fa0/2 (PC2)\n                              --- Fa0/3 (employee-owned wireless router)\nDHCP snooping is enabled for VLAN 10.",
    q: "Which port must be configured as a trusted port?",
    options: ["Fa0/1", "Fa0/2", "Fa0/3", "Gi0/24"], answer: [3],
    why: ["It connects a client and must stay untrusted.", "It connects a client and must stay untrusted.", "An untrusted device might offer DHCP service, so this port must stay untrusted.", "The port toward the legitimate DHCP server must be trusted so server messages are accepted."],
    explanation: "DHCP snooping drops DHCP server messages (Offer, Ack) arriving on untrusted ports. Only ports leading to authorized DHCP servers or uplinks toward them should be trusted.", related: ["g:DHCP snooping"] });

  single({ id: "SEC-020", domain: D, obj: ["11:5.7", "20:4.7"], difficulty: 2, format: "concept",
    q: "What does Dynamic ARP Inspection (DAI) use to validate ARP packets on untrusted ports?",
    options: ["The MAC address table", "The DHCP snooping binding table", "The spanning-tree topology table", "The CDP neighbor table"], answer: [1],
    why: ["The MAC table maps MAC addresses to ports, not IP-to-MAC bindings.", "DAI compares the sender IP/MAC in ARP packets with learned or static bindings from DHCP snooping.", "The STP table contains port roles.", "CDP tables hold neighbor information and are unrelated to ARP validation."],
    explanation: "DAI stops ARP spoofing (man-in-the-middle). Trust uplinks and ports with static IP devices need ARP ACLs or static bindings.", related: ["g:DAI"] });

  single({ id: "SEC-021", domain: "20:4", obj: ["20:4.7"], difficulty: 2, format: "config",
    q: "Which command limits broadcast traffic on a switch port to 5 percent of the port bandwidth?",
    options: ["switchport port-security maximum 5", "storm-control broadcast level 5", "ip dhcp snooping limit rate 5", "spanning-tree bpduguard enable"], answer: [1],
    why: ["That limits the number of secure MAC addresses to 5.", "Storm control sets a threshold for broadcast, multicast or unicast traffic as a percentage of bandwidth.", "That limits DHCP packets per second for snooping.", "BPDU guard protects against unexpected BPDUs."],
    explanation: "Storm control prevents a broadcast storm on one port from degrading the whole VLAN; when the rising threshold is exceeded the port blocks that traffic type until the rate falls back below the falling threshold, or, with 'storm-control action shutdown', the port is err-disabled.", related: ["n:l2-security"] });

  single({ id: "SEC-022", domain: "20:4", obj: ["20:4.7"], difficulty: 2, format: "scenario",
    q: "A user plugs in a laptop with Internet sharing enabled, and nearby IPv6 hosts start receiving router advertisements from it, redirecting their default gateway. Which Layer 2 feature blocks such rogue advertisements on access ports?",
    options: ["Dynamic ARP Inspection", "RA Guard", "BPDU guard", "Port security with maximum 1"], answer: [1],
    why: ["DAI protects against forged IPv4 ARP, not IPv6 neighbor discovery messages.", "RA Guard drops router advertisement packets arriving on ports not designated as router-facing.", "BPDU guard handles spanning-tree BPDUs.", "Port security limits MAC addresses and does not inspect ICMPv6 content."],
    explanation: "In IPv6, rogue RAs can hijack routing or perform man-in-the-middle attacks. RA Guard is the IPv6 counterpart of DHCP snooping's rogue-server protection.", related: ["g:NDP"] });

  match({ id: "SEC-023", domain: D, obj: ["11:5.8", "20:4.1"], difficulty: 1, format: "concept",
    q: "Match each AAA function with its role.",
    left: ["Authentication", "Authorization", "Accounting"],
    right: ["Verifies who the user is", "Determines which actions the user may perform", "Records what the user did and when", "Encrypts user traffic end to end"],
    answer: [0, 1, 2],
    explanation: "AAA separates identity (authentication), permissions (authorization) and audit trail (accounting).", related: ["g:AAA"] });

  multi({ id: "SEC-024", domain: D, obj: ["11:5.8", "11:2.8", "20:4.1"], difficulty: 2, format: "concept",
    q: "Which TWO statements correctly compare TACACS+ and RADIUS?",
    options: ["TACACS+ uses TCP port 49 and encrypts the entire payload", "RADIUS encrypts only the password in the access request", "TACACS+ combines authentication and authorization into one packet", "RADIUS separates authentication, authorization and accounting into independent processes", "RADIUS is a Cisco-proprietary protocol"], answer: [0, 1],
    why: ["TACACS+ runs over TCP/49 and encrypts the full body.", "RADIUS encrypts only the password field, not the full packet.", "It is RADIUS that combines authentication and authorization.", "It is TACACS+ that separates the three functions, enabling per-command authorization.", "RADIUS is an open standard (IETF RFCs)."],
    explanation: "TACACS+ is usually chosen for device administration with command authorization, while RADIUS is common for network access (802.1X, VPN, Wi-Fi).", related: ["g:TACACS+", "g:RADIUS"] });

  single({ id: "SEC-025", domain: "20:4", obj: ["20:4.1"], difficulty: 3, format: "scenario",
    exhibit: "aaa new-model\naaa authentication login default group tacacs+ local\nusername admin secret S3cret!",
    q: "A user logs in to the router. What happens if the TACACS+ server cannot be reached because of a network failure?",
    options: ["Login is denied until the server returns", "The router falls back to the local username database", "The router allows any user without authentication", "The router uses the enable password only"], answer: [1],
    why: ["A fallback method is configured, so access is not blocked by the outage.", "The method list is tried in order; local is used when the TACACS+ server does not respond.", "The router never grants access without authentication under this method list.", "'login' authentication uses the local user list, not the enable password."],
    explanation: "Fallback happens only if the server is unreachable. If the server responds with a reject, the login fails and local is not tried. Always configure a local fallback for management access.", related: ["n:device-access-aaa"] });

  single({ id: "SEC-026", domain: D, obj: ["11:5.9", "20:1.5"], difficulty: 2, format: "concept",
    q: "Which wireless security protocol replaces the PSK handshake with Simultaneous Authentication of Equals (SAE) and requires Protected Management Frames?",
    options: ["WEP", "WPA with TKIP", "WPA2-PSK with AES", "WPA3"], answer: [3],
    why: ["WEP is obsolete and trivially broken.", "WPA with TKIP is a legacy transitional protocol.", "WPA2-PSK uses AES-CCMP but still a 4-way handshake vulnerable to offline dictionary attacks.", "WPA3-Personal uses SAE and mandates PMF; WPA3-Enterprise strengthens 802.1X."],
    explanation: "WPA3 improves resistance to offline password guessing and provides forward secrecy. WPA2 remains common and is the baseline for the GUI-based exam tasks." });

  single({ id: "SEC-027", domain: D, obj: ["11:5.10", "11:2.9"], difficulty: 2, format: "concept",
    q: "In a WLC GUI, which Layer 2 security settings create a WLAN that uses WPA2 with a pre-shared key?",
    options: ["Layer 2 Security: WPA+WPA2 with WPA2 Policy and AES, Auth Key Mgmt: PSK, passphrase entered", "Layer 2 Security: None, Layer 3 Security: Web Policy with a splash page and passthrough", "Layer 2 Security: WPA+WPA2, Auth Key Mgmt: 802.1X with a RADIUS server and no passphrase", "Layer 2 Security: Static WEP with a 104-bit key and open authentication"], answer: [0],
    why: ["The correct combination: WPA2 policy with AES, PSK key management and a passphrase.", "That configures an open WLAN with a web-auth portal.", "802.1X (enterprise) requires a RADIUS server, not a PSK.", "WEP is obsolete and not WPA2."],
    explanation: "WPA2-Personal in the GUI: choose WPA+WPA2, enable WPA2 policy with AES, set Auth Key Management to PSK and enter the ASCII passphrase. Choosing 802.1X changes it to WPA2-Enterprise.", related: ["n:wireless"] });

  single({ id: "SEC-028", domain: D, obj: ["11:5.1", "11:5.7", "20:4.7"], difficulty: 3, format: "scenario",
    q: "An attacker repeatedly sends DHCP Discover messages with spoofed MAC addresses until the DHCP pool is exhausted. Which pair of controls best mitigates this attack at the access layer?",
    options: ["NAT and PAT on the edge router and its uplinks", "DHCP snooping with rate limiting and port security", "Root guard and loop guard on the trunk ports", "Private VLANs configured only on the switch uplinks"], answer: [1],
    why: ["NAT does not protect DHCP servers.", "Port security limits MAC addresses per port and snooping rate limits DHCP packets, constraining starvation attempts.", "Those are spanning-tree protections.", "Private VLANs on uplinks do not stop client-side flooding."],
    explanation: "DHCP starvation exhausts the lease pool, often as a precursor to a rogue DHCP server. DHCP snooping validates DHCP messages and rate limiting, and port security caps the number of MAC addresses per port." });
})();
