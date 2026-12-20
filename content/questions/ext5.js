/* Extension pack 5: Security (domain 5), Automation and Programmability (domain 6), AI and operations (v2.0 domain 5). Original content. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const E = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: "11:5", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const EM = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => multi({ id, domain: "11:5", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const A = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: "11:6", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const AM = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => multi({ id, domain: "11:6", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });
  const N = (id, obj, d, fm, q, options, answer, why, explanation, x = {}) => single({ id, domain: "20:5", obj, difficulty: d, format: fm, q, options, answer, why, explanation, ...x });

  /* 5.1 Key security concepts */
  match({ id: "SEC-036", domain: "11:5", obj: ["11:5.1"], difficulty: 1, format: "concept", q: "Match each security term with its meaning.",
    left: ["Vulnerability", "Threat", "Exploit", "Mitigation"],
    right: ["A weakness that could be abused", "A potential danger that can take advantage of a weakness", "A technique or tool that takes advantage of a weakness", "An action that reduces risk or impact", "An audit record of a login"], answer: [0, 1, 2, 3],
    explanation: "A threat actor uses an exploit against a vulnerability. Mitigations such as patching, filtering or segmentation reduce the likelihood or impact." });
  E("SEC-037", ["11:5.1"], 2, "scenario", "Hundreds of compromised hosts send a flood of requests to a web server so that legitimate users cannot connect. Which attack is this?",
    ["Distributed denial of service (DDoS)", "ARP spoofing", "Reconnaissance with a ping sweep", "Password spraying"], [0],
    ["Many sources flooding one target to exhaust resources is DDoS.", "ARP spoofing poisons ARP caches on a LAN.", "A ping sweep only maps live hosts.", "Password spraying guesses common passwords against many accounts."],
    "A DoS attack from a single source becomes DDoS when launched from many systems, often a botnet. Mitigations include rate limiting, scrubbing and anycast distribution.");
  E("SEC-038", ["11:5.1", "11:5.7"], 2, "scenario", "An attacker on the LAN sends forged ARP replies so that traffic for the default gateway goes to the attacker's MAC address. Which attack and mitigation apply?",
    ["MAC flooding of the CAM table; fix with port security", "Man-in-the-middle through ARP spoofing; mitigate with Dynamic ARP Inspection", "VLAN hopping through double tagging; fix with a different native VLAN", "DHCP starvation of the pool; fix with a longer lease time"], [1],
    ["MAC flooding fills the CAM table; it does not redirect the gateway.", "Forged ARP replies create a man-in-the-middle, and DAI validates ARP packets against trusted bindings.", "VLAN hopping crosses VLAN boundaries.", "Starvation exhausts a DHCP pool."],
    "DAI uses the DHCP snooping binding table to drop ARP packets whose IP-to-MAC mapping is not valid.");
  match({ id: "SEC-039", domain: "11:5", obj: ["11:5.1"], difficulty: 2, format: "concept", q: "Match each malware type with its behavior.",
    left: ["Worm", "Virus", "Trojan horse", "Ransomware"],
    right: ["Spreads on its own across networks", "Attaches itself to a host file and runs when it is opened", "Pretends to be legitimate software", "Encrypts data and demands payment", "Sends spam through open relays"], answer: [0, 1, 2, 3],
    explanation: "Worms self-replicate over the network; viruses need a host program; Trojans rely on deception; ransomware holds data hostage." });
  E("SEC-040", ["11:5.1"], 2, "concept", "Which approach describes defense in depth?",
    ["Layering several controls such as firewalls, segmentation, authentication and monitoring", "Relying on one very strong perimeter firewall only", "Using one long shared password for every system everywhere", "Disabling logging on all devices to improve performance"], [0],
    ["Multiple overlapping layers mean a single failure does not expose everything.", "A single control becomes a single point of failure.", "Shared passwords weaken security.", "Logging supports detection."],
    "Defense in depth combines physical, network, host, application and user controls so that attackers must defeat several barriers.");
  E("SEC-041", ["11:5.1"], 2, "concept", "A file hash is compared before and after transfer to confirm the file was not altered. Which security goal does this support?",
    ["Confidentiality", "Integrity", "Availability", "Non-repudiation of the sender only"], [1],
    ["Confidentiality concerns keeping data secret.", "Integrity ensures data has not been modified.", "Availability concerns access to resources.", "A plain hash does not identify the sender."],
    "The CIA triad is confidentiality (encryption), integrity (hashing and signatures) and availability (redundancy and DoS protection).");

  /* 5.2 Security program elements */
  E("SEC-042", ["11:5.2"], 1, "concept", "Which activity is part of a user awareness program?",
    ["Periodic phishing simulations and short reminders about secure behavior", "Configuring an extended ACL on the edge router", "Installing a new firewall at the Internet edge", "Replacing a failed switch in the wiring closet"], [0],
    ["Awareness aims to change everyday user behavior.", "ACLs are technical controls.", "Firewalls are technical controls.", "Hardware replacement is operations."],
    "Programs combine awareness (reminders), training (role-specific skills) and education (deeper knowledge).");
  E("SEC-043", ["11:5.2"], 1, "concept", "Which of these is a physical access control?",
    ["A badge reader on the wiring closet door", "A strong enable secret on every network device", "An extended ACL applied on the WAN interface", "A long WPA3 passphrase on the office WLAN"], [0],
    ["Badge readers control who can enter the room.", "A secret protects the CLI, not the room.", "ACLs filter traffic.", "A passphrase protects Wi-Fi."],
    "Physical controls include locks, badges, cameras, mantraps and equipment cages; they protect devices from tampering and theft.");
  E("SEC-044", ["11:5.2"], 2, "scenario", "Employees often hold the data-center door for visitors without checking badges. Which control best addresses this tailgating risk?",
    ["A mantrap or turnstile combined with user awareness", "A longer idle timeout on the VTY lines", "A larger MAC address table on the access switch", "More DNS servers for the users of the building"], [0],
    ["Physical barriers and training reduce tailgating.", "Timeouts relate to idle sessions.", "MAC table size is unrelated.", "DNS capacity is unrelated."],
    "Tailgating is a social-engineering risk; combine barriers (mantrap), detection (cameras) and training.");

  /* 5.3 Local passwords */
  E("SEC-045", ["11:5.3"], 1, "config", "What is the difference between 'enable password' and 'enable secret'?",
    ["The secret is stored hashed, and it takes precedence if both are set", "They are identical, because both are stored the same way", "The password command is stronger and takes precedence", "Enable secret works only on switches, not on routers"], [0],
    ["Secret uses a hashing algorithm; the password is stored as clear text or weakly encoded.", "They differ in storage and priority.", "The password is weaker.", "Both device types support it."],
    "Use 'enable secret' (type 8 or 9 where supported). If both commands exist, only the secret is used.");
  E("SEC-046", ["11:5.3"], 2, "concept", "What does 'service password-encryption' do?",
    ["Applies weak, reversible type 7 encoding to passwords in the configuration", "Creates unbreakable hashes for every password in the configuration", "Encrypts all of the user traffic on the VTY lines", "Disables Telnet access on the VTY lines"], [0],
    ["Type 7 can be decoded easily; it only prevents casual shoulder-surfing.", "The encoding is not strong.", "It does not encrypt traffic.", "It does not change protocols."],
    "Prefer secrets (hashed) for enable and users: 'username admin secret <pw>'. Type 7 strings can be reversed with freely available tools, so they must not be treated as real protection for stored credentials.");
  fill({ id: "SEC-047", domain: "11:5", obj: ["11:5.3"], difficulty: 1, format: "config", prompt: "R1(config-line)#",
    q: "On line console 0 with a password already set, enter the command that makes the router ask for it at login.", answer: ["login"],
    explanation: "A line password is not requested unless 'login' is configured. With 'login local' the router checks local usernames instead." });
  E("SEC-048", ["11:5.3"], 2, "config", "Which configuration requires a local username and password for VTY logins?",
    ["username admin secret Cisco123 and, under line vty 0 15, login local", "enable secret admin applied under the VTY lines", "username admin configured on the console line only", "line vty 0 15 with the command no login"], [0],
    ["The local user database plus 'login local' enforces user credentials.", "Enable secrets are not VTY logins.", "Console configuration does not affect VTY.", "'no login' would allow access without a password."],
    "Add 'transport input ssh' and 'exec-timeout' for stronger remote access. Local users give individual accountability, and 'login local' makes the VTY lines check them instead of one shared line password.");
  E("SEC-049", ["11:5.3", "11:5.4"], 2, "config", "Which command enforces a minimum password length of 10 characters for newly created passwords on a Cisco router?",
    ["security passwords min-length 10", "password length 10", "login min 10", "service password-length 10"], [0],
    ["This global command sets the minimum length.", "Not an IOS command.", "Not an IOS command.", "Not an IOS command."],
    "Combine length rules with lockout settings such as 'login block-for' to slow brute-force attempts.");
  E("SEC-050", ["11:5.3"], 2, "config", "What does 'exec-timeout 5 0' configured on a VTY line do?",
    ["Logs out an idle session after 5 minutes", "Limits the session to 5 seconds", "Allows 5 simultaneous users", "Blocks all logins for 5 minutes"], [0],
    ["The first value is minutes and the second seconds of inactivity.", "It is not a total time limit.", "Session count is not controlled this way.", "That is 'login block-for'."],
    "Idle timeouts reduce the risk of an unattended open session. The first number is minutes and the second is seconds; 'exec-timeout 0 0' disables the timeout entirely, which is risky on production devices.");

  /* 5.4 Password policy */
  E("SEC-051", ["11:5.4"], 2, "concept", "Which pair of credentials qualifies as multi-factor authentication?",
    ["A password and a code from a hardware token", "A password and a PIN number that the user knows", "Two different passwords that the user remembers", "A username and the email address of the same user"], [0],
    ["Knowledge plus possession are two different factors.", "Both are knowledge factors.", "Both are knowledge factors.", "Identifiers are not secret factors."],
    "Factors: something you know, something you have, something you are. MFA needs at least two different categories.");
  E("SEC-052", ["11:5.4"], 2, "concept", "Which password policy is most effective against brute-force attacks?",
    ["Long passphrases combined with account lockout and MFA", "Short but complex passwords reused everywhere", "Passwords written on notes", "Default vendor passwords"], [0],
    ["Length, throttling and a second factor all raise the cost of attacks.", "Reuse spreads one compromise to every system.", "Notes are easily found.", "Defaults are publicly known."],
    "Modern guidance favors length and uniqueness, screening against breached passwords, and MFA over frequent forced changes.");
  match({ id: "SEC-053", domain: "11:5", obj: ["11:5.4"], difficulty: 2, format: "concept", q: "Match each authentication factor with an example.",
    left: ["Something you know", "Something you have", "Something you are", "Certificate-based credential"],
    right: ["A passphrase", "A smart card", "A fingerprint", "A signed public key identifying a device or user", "A network cable"], answer: [0, 1, 2, 3],
    explanation: "A certificate is a form of possession (something you have) that binds an identity to a public key; it is used by 802.1X, VPNs and TLS. Biometrics and tokens add factors beyond passwords." });

  /* 5.5 VPN */
  E("SEC-054", ["11:5.5", "20:4.5"], 2, "scenario", "A traveling employee needs secure access to the corporate network from a laptop on hotel Wi-Fi. Which VPN type fits?",
    ["Remote-access VPN", "Site-to-site VPN between two routers", "A GRE tunnel without encryption", "A static route"], [0],
    ["Remote access VPNs connect individual users to the network.", "Site-to-site links join networks, not single laptops.", "GRE offers no confidentiality.", "A route is not a VPN."],
    "Remote access uses client software or a browser (SSL/TLS) or IPsec; site-to-site tunnels are configured between gateways.");
  E("SEC-055", ["11:5.5", "20:4.5"], 3, "concept", "Which IPsec protocol provides confidentiality by encrypting the payload?",
    ["AH", "ESP", "GRE", "ICMP"], [1],
    ["AH authenticates but does not encrypt.", "ESP (IP protocol 50) provides encryption, integrity and authentication.", "GRE is a tunneling protocol without encryption.", "ICMP is a control protocol."],
    "IKE negotiates keys (UDP 500, 4500 with NAT-T). ESP is used in nearly all real IPsec deployments.");
  E("SEC-056", ["11:5.5", "20:4.5"], 3, "concept", "What is the purpose of IKE Phase 1 in an IPsec VPN?",
    ["Establish a secure management channel between the peers that protects phase 2 negotiation", "Encrypt the user traffic directly between the hosts", "Assign IP addresses to the hosts behind each peer", "Run the dynamic routing protocol between the sites"], [0],
    ["Phase 1 authenticates the peers and builds the ISAKMP/IKE security association.", "User data is protected by the phase 2 IPsec SAs.", "DHCP or a mode config assigns addresses.", "Routing is separate."],
    "Phase 1 creates the IKE SA; phase 2 creates IPsec SAs that carry the user traffic.");
  E("SEC-057", ["11:5.5", "20:4.5"], 2, "concept", "A GRE tunnel is configured between two routers without any other feature. What is true?",
    ["Traffic is encapsulated but not encrypted", "Traffic is encrypted with AES", "Traffic is authenticated with certificates", "The tunnel hides the payload from the Internet"], [0],
    ["GRE only encapsulates and can carry multicast and routing protocols.", "GRE has no built-in encryption.", "GRE has no authentication.", "The payload is visible."],
    "Combine GRE with IPsec when encrypted tunnels must carry routing protocols. GRE adds multicast and routing-protocol support but no confidentiality, so it is usually wrapped inside IPsec when the path is untrusted.");

  /* 5.6 ACLs */
  E("SEC-058", ["11:5.6", "20:4.6"], 2, "concept", "Where should a standard ACL and an extended ACL typically be placed?",
    ["Standard close to the destination; extended close to the source", "Both close to the destination", "Standard close to the source; extended close to the destination", "Both on the core switch only"], [0],
    ["Standard ACLs match only source addresses, so placing them near the source could block too much.", "Extended ACLs near the source save bandwidth.", "That is the reverse.", "Placement depends on the policy."],
    "Extended ACLs match protocols and ports, so they can safely be applied early in the path.");
  E("SEC-059", ["11:5.6", "20:4.6"], 2, "config", "Which command applies extended ACL 101 to filter packets entering interface Gi0/0?",
    ["ip access-group 101 in", "access-class 101 in", "ip access-list 101 apply in", "ip filter 101 in"], [0],
    ["'ip access-group' attaches an ACL to an interface.", "'access-class' is used on VTY lines.", "Not an IOS command.", "Not an IOS command."],
    "Verify with 'show ip interface Gi0/0' and 'show access-lists'. One ACL may be applied per interface, per protocol and per direction, so check the existing assignment before adding a new one.");
  E("SEC-060", ["11:5.6", "20:4.6"], 2, "troubleshooting", "After applying an ACL that denies one host, all other traffic stops. What is missing?",
    ["A final 'permit ip any any' entry, because of the implicit deny", "A dynamic routing protocol on the interface", "A higher administrative distance on the static routes", "A different native VLAN on the trunk"], [0],
    ["Every ACL ends with an implicit deny any.", "Routing is not the issue.", "AD is unrelated.", "VLANs are unrelated."],
    "Add 'permit ip any any' (or specific permits) after the deny statements. Because the final implicit deny is invisible in the configuration, many outages come from forgetting an explicit permit at the end.");
  E("SEC-061", ["11:5.6", "20:4.6"], 3, "config", "How can a new entry be inserted before line 20 in an existing named extended ACL?",
    ["Enter the entry with a lower sequence number, such as 15", "Delete the whole ACL and re-enter every entry in order", "Use only the 'ip access-list resequence' command", "It cannot be done in named ACLs, only in numbered ones"], [0],
    ["Sequence numbers decide the position in named ACLs.", "Not necessary for named ACLs.", "Resequencing renumbers but does not add entries.", "Named ACLs support insertion."],
    "Numbered ACLs also support sequence numbers on modern IOS when edited in 'ip access-list' mode.");
  E("SEC-062", ["11:5.6", "20:4.6"], 2, "config", "Which command restricts VTY access to hosts permitted by ACL 10?",
    ["access-class 10 in", "ip access-group 10 in", "access-list 10 vty", "ip vty-filter 10"], [0],
    ["'access-class' under line vty applies the ACL to remote logins.", "That is for interfaces.", "Invalid syntax.", "Invalid syntax."],
    "Use a standard ACL listing management stations and apply it under 'line vty 0 15'.");
  E("SEC-063", ["11:5.6", "20:4.6"], 2, "concept", "Which number ranges identify standard and extended numbered IPv4 ACLs?",
    ["Standard 1-99 and 1300-1999; extended 100-199 and 2000-2699", "Standard 100-199 and extended 1-99", "Standard 200-299 and extended 300-399", "Both standard and extended use 1-99"], [0],
    ["These are the IOS ranges.", "These are reversed.", "These ranges are not ACLs.", "Extended ACLs use different ranges."],
    "Named ACLs avoid number limits and are easier to edit. Standard and extended lists use different numbers, but both can be written as named ACLs with 'ip access-list standard|extended NAME'.");
  E("SEC-064", ["11:5.6", "20:4.6"], 3, "output", "The ACL is applied inbound, but no ACE shows a match counter even though the targeted traffic flows. What is a likely mistake?",
    ["The ACL is applied to the wrong interface or direction", "The ACL has too many entries for the interface", "The VLAN of the interface is the native VLAN", "The ACL uses a name instead of a number"], [0],
    ["Traffic that never passes the filtered interface or direction does not match.", "The size is not a problem here.", "Native VLAN is unrelated.", "Names are fine."],
    "Check 'show ip interface' for the applied direction and 'show access-lists' for counters.",
    { exhibit: "R1# show access-lists BLOCK-WEB\nExtended IP access list BLOCK-WEB\n    10 deny tcp 192.168.10.0 0.0.0.255 any eq 80\n    20 permit ip any any" });

  /* 5.7 Layer 2 security */
  E("SEC-065", ["11:5.7", "20:4.7"], 2, "concept", "In DHCP snooping, which ports should be configured as trusted?",
    ["Ports toward the legitimate DHCP server or uplinks", "All of the access ports of the switch", "Ports that are connected to end users", "Only the ports that are currently unused"], [0],
    ["Server-facing and uplink ports may send DHCP offers.", "End-user ports should not send offers.", "End-user ports must remain untrusted.", "Unused ports should be shut down."],
    "Untrusted ports drop DHCP server messages, preventing rogue servers. The binding table feeds DAI and IP Source Guard.");
  E("SEC-066", ["11:5.7", "20:4.7"], 3, "concept", "What does Dynamic ARP Inspection (DAI) use to validate ARP packets?",
    ["The DHCP snooping binding table or static ARP ACLs", "The routing table of the switch", "The CDP neighbor table of the switch", "The spanning-tree topology of the VLAN"], [0],
    ["Bindings map IP addresses to MACs and ports.", "The routing table is not used.", "CDP is not used.", "STP is not used."],
    "Enable DAI per VLAN and trust uplinks. For hosts with static IPs, add ARP ACLs. Without a binding entry (for example for a static-IP server), legitimate ARP packets are dropped unless an ARP ACL or trust setting allows them.");
  E("SEC-067", ["11:5.7", "20:4.7"], 2, "config", "Which command makes a switch port learn MAC addresses dynamically and save them in the running configuration for port security?",
    ["switchport port-security mac-address sticky", "switchport port-security aging static", "switchport mac learn", "port-security save"], [0],
    ["Sticky MAC addresses are learned and added to the running configuration.", "Aging controls expiry.", "Not an IOS command.", "Not an IOS command."],
    "Save the configuration so sticky addresses survive a reload. Sticky addresses appear as 'sticky' lines under the interface; if the configuration is not saved with 'copy running-config startup-config', they are relearned after a reboot.");
  E("SEC-068", ["11:5.7", "20:4.7"], 3, "output", "Based on the output, what happens when a second device connects?",
    ["The port is err-disabled because the maximum of 1 address is exceeded", "The device is allowed and learns a second MAC address", "Frames are dropped silently while the port stays up", "The port is moved to a different VLAN"], [0],
    ["Maximum is 1 and the violation mode is shutdown.", "The second MAC exceeds the limit.", "Silent drops describe protect mode.", "Port security does not change VLANs."],
    "'show port-security interface' reveals the mode, maximum and violation counters.",
    { exhibit: "SW1# show port-security interface Fa0/5\nPort Security              : Enabled\nPort Status                : Secure-up\nViolation Mode             : Shutdown\nMaximum MAC Addresses      : 1\nTotal MAC Addresses        : 1" });
  E("SEC-069", ["11:5.7", "20:4.7"], 3, "scenario", "Which measures help prevent VLAN hopping through switch spoofing?",
    ["Set access ports statically and disable DTP, and shut down unused ports", "Enable DTP desirable mode on every port", "Use VLAN 1 for every user and the native VLAN", "Increase the MAC address aging time on all switches"], [0],
    ["Static modes and 'switchport nonegotiate' prevent unwanted trunks.", "DTP desirable invites trunk negotiation.", "Using VLAN 1 widely is poor practice.", "MAC aging is unrelated."],
    "Also use an unused native VLAN to counter double tagging. Switch spoofing relies on DTP negotiation, while double tagging relies on the native VLAN, so both measures are needed to close the two techniques.");
  E("SEC-070", ["11:5.7", "20:4.7"], 2, "scenario", "An attacker requests all addresses of a DHCP pool using many fake MAC addresses. Which feature limits this?",
    ["DHCP snooping with rate limiting, and port security", "Root guard on the access ports", "EtherChannel between the access switches", "CDP on every access port"], [0],
    ["Snooping limits DHCP message rates on untrusted ports, and port security limits MACs.", "Root guard protects STP roots.", "EtherChannel aggregates links.", "CDP is discovery."],
    "This is DHCP starvation. Pair it with snooping to stop rogue servers as well. Starvation often precedes a rogue DHCP server attack, so snooping trust settings and limits on MAC addresses per port work together.");

  /* 5.8 AAA */
  match({ id: "SEC-071", domain: "11:5", obj: ["11:5.8"], difficulty: 1, format: "concept", q: "Match each AAA component with its function.",
    left: ["Authentication", "Authorization", "Accounting"],
    right: ["Verifies who the user is", "Determines what the user may do", "Records what the user did", "Encrypts the user's traffic"], answer: [0, 1, 2],
    explanation: "AAA controls access (authentication), permissions (authorization) and an audit trail (accounting)." });
  E("SEC-072", ["11:5.8", "11:2.8"], 3, "config", "What does 'aaa authentication login default group tacacs+ local' do?",
    ["Tries the TACACS+ servers first and falls back to local users if they are unreachable", "Uses the local database first and TACACS+ only as a second method", "Allows access without any authentication at all", "Applies only to the console line of the device"], [0],
    ["Methods are tried in order; local is the backup.", "That is the reverse order.", "Authentication is required.", "'default' applies to all lines without named lists."],
    "Always keep a local fallback so administrators are not locked out when the AAA server fails.");

  /* 5.9 Wireless security */
  E("SEC-073", ["11:5.9", "20:1.5"], 2, "concept", "Which feature is mandatory in WPA3 and protects deauthentication and disassociation frames?",
    ["Protected Management Frames (PMF)", "TKIP", "WEP keys", "MAC filtering"], [0],
    ["PMF (802.11w) is required by WPA3.", "TKIP is deprecated.", "WEP is obsolete.", "MAC filtering is not a protection of frames."],
    "PMF mitigates spoofed deauthentication attacks. Without PMF, an attacker can forge unprotected deauthentication frames to knock clients off the network; with PMF the frames are authenticated.");
  E("SEC-074", ["11:5.9", "20:1.5"], 2, "concept", "Which description fits WPA2-Personal?",
    ["A shared passphrase with AES-CCMP encryption", "Per-user authentication with 802.1X and RADIUS", "No encryption of the wireless frames at all", "RC4 encryption with a 40-bit key"], [0],
    ["Personal mode uses a pre-shared key.", "That is Enterprise mode.", "That is open.", "That describes WEP."],
    "Choose Enterprise mode when individual accountability and revocation are required.");
  E("SEC-075", ["11:5.9", "20:1.5"], 3, "scenario", "A WLAN must remain compatible with both older WPA2-only clients and newer WPA3 clients during a migration. What should be configured?",
    ["WPA3 transition mode (WPA2 and WPA3 together)", "WEP with a long static key", "Open authentication with no encryption", "WPA3 192-bit mode only, with no WPA2 support"], [0],
    ["Transition mode allows both client types.", "WEP is insecure.", "Open provides no protection.", "That excludes WPA2 clients."],
    "After clients are upgraded, switch to WPA3-only to gain full protection. Transition mode keeps WPA2 clients working but also allows downgrade attacks, so it should be temporary rather than a permanent setting.");

  /* 5.10 WLAN GUI */
  E("SEC-076", ["11:5.10", "11:2.9"], 2, "concept", "What is the allowed length of a WPA2-PSK ASCII passphrase?",
    ["8 to 63 characters", "1 to 7 characters", "64 to 128 characters", "Exactly 16 characters"], [0],
    ["The passphrase is 8-63 ASCII characters (or 64 hex digits).", "Too short to be allowed.", "Too long for an ASCII passphrase.", "There is no fixed length."],
    "A short or common passphrase makes WPA2-PSK vulnerable to offline attacks. An attacker who captures the four-way handshake can test guesses offline, so a long random passphrase matters, and WPA3-Personal removes that weakness.");
  E("SEC-077", ["11:5.10", "11:2.9"], 2, "troubleshooting", "All clients fail to join a WPA2-PSK WLAN after the passphrase was changed on the controller only. What is the cause?",
    ["Clients still use the old pre-shared key", "The AP radio is in monitor mode", "The VLAN is native", "The SSID is too long"], [0],
    ["Authentication fails when the key differs.", "That would affect the AP, not the key.", "VLANs do not cause authentication failures.", "SSIDs may be up to 32 characters."],
    "Update the key on the clients (or distribute it) after changing it on the WLAN. Rotating a shared key means touching every client, which is one reason larger organizations move to WPA2/WPA3-Enterprise with per-user credentials.");

  /* ---------- 6.x Automation ---------- */
  A("AUTO-029", ["11:6.1"], 2, "scenario", "Different engineers configured 300 switches by hand, and the settings now differ. Which term describes this situation?",
    ["Configuration drift", "Route summarization", "Load balancing", "Port aggregation"], [0],
    ["Unmanaged differences accumulate over time.", "Summarization combines routes.", "Load balancing shares traffic.", "Aggregation bundles links."],
    "Automation with templates and a source of truth reduces drift and makes changes repeatable.");
  A("AUTO-030", ["11:6.1"], 2, "concept", "Which statement best describes how automation changes the role of a network engineer?",
    ["It shifts effort from typing commands to designing, testing and reviewing automated changes", "It removes the need to understand networking fundamentals", "It eliminates change approval and review processes", "It works only for wireless networks and not for wired ones"], [0],
    ["Engineers define intent and validate outcomes.", "Knowledge remains essential.", "Controls remain necessary.", "Automation applies to all domains."],
    "Version control, testing and peer review for automation code become part of operations.");
  match({ id: "AUTO-031", domain: "11:6", obj: ["11:6.2"], difficulty: 2, format: "concept", q: "Match each statement with traditional networking or controller-based networking.",
    left: ["Each device is configured and troubleshot individually through its own CLI", "A central controller programs many devices from one policy", "A simulator used to practice configurations offline"],
    right: ["Traditional networking", "Controller-based networking", "Cisco Packet Tracer", "Packet capture"], answer: [0, 1, 2],
    explanation: "Controller-based networking centralizes management and policy, improving consistency and visibility." });
  A("AUTO-032", ["11:6.2", "11:6.3"], 2, "concept", "Which Cisco product is a controller for campus networks that provides automation and assurance through a GUI and REST APIs?",
    ["Cisco Catalyst Center (formerly DNA Center)", "Cisco Packet Tracer, a network simulation tool", "Cisco IOS XE command line on each device", "Cisco Webex for meetings and collaboration"], [0],
    ["Catalyst Center manages devices, policy and analytics.", "Packet Tracer is a simulator.", "The CLI is per device.", "Webex is collaboration."],
    "It communicates southbound with devices via CLI, SNMP and NETCONF and exposes northbound REST APIs.");
  match({ id: "AUTO-033", domain: "11:6", obj: ["11:6.3"], difficulty: 2, format: "concept", q: "Match each plane with its role.",
    left: ["Data plane", "Control plane", "Management plane"],
    right: ["Forwards packets and frames", "Builds routing and forwarding information (for example OSPF)", "Handles configuration and monitoring (SSH, SNMP)", "Encrypts user traffic"], answer: [0, 1, 2],
    explanation: "In software-defined networking the control plane is logically centralized in a controller while the data plane stays on the devices. Controller-based products such as Catalyst Center centralize management and policy, and the devices still forward traffic themselves." });
  A("AUTO-034", ["11:6.3"], 2, "concept", "In SDN, which interface lets applications talk to the controller?",
    ["Northbound API", "Southbound API", "Console port", "Spanning tree"], [0],
    ["Northbound APIs (often REST) serve applications and operators.", "Southbound APIs connect the controller to devices.", "A console is local access.", "STP is a Layer 2 protocol."],
    "Examples of southbound protocols: NETCONF, RESTCONF, OpenFlow, SNMP and CLI. Northbound APIs face applications and orchestration tools (usually REST), while southbound interfaces face the managed network devices.");
  A("AUTO-035", ["11:6.3"], 3, "concept", "In a fabric architecture, what is the relationship between overlay and underlay?",
    ["The overlay tunnels traffic over a routed IP underlay", "The underlay encrypts all of the overlay traffic", "The overlay replaces all of the physical links", "They are the same thing with two different names"], [0],
    ["Overlay encapsulations such as VXLAN ride on top of the underlay IP network.", "Encryption is separate.", "Physical links remain required.", "They are different layers."],
    "The underlay provides IP reachability; the overlay provides virtual networks and segmentation.");
  A("AUTO-036", ["11:6.3"], 3, "concept", "Which element of a campus fabric is the device that connects users and endpoints to the fabric?",
    ["Edge node", "Border node", "Control plane node", "Policy server"], [0],
    ["Edge nodes attach endpoints.", "Border nodes connect the fabric to external networks.", "Control plane nodes track endpoint locations.", "Policy servers define policies."],
    "SD-Access uses VXLAN for the data plane, LISP for the control plane and security group tags for policy.");
  A("AUTO-037", ["11:6.4"], 2, "concept", "Which statement correctly distinguishes generative AI from predictive AI in network operations?",
    ["Generative AI creates content such as summaries or configurations; predictive AI forecasts events from historical data", "Generative AI is used only to forecast failures", "Predictive AI is used only to write text", "They are identical and differ only in their names"], [0],
    ["Generative models produce new content; predictive models estimate outcomes.", "Forecasting is predictive.", "Writing is generative.", "They differ."],
    "Predictive analytics can anticipate capacity or failure issues; generative AI can draft configs, summaries and answers.");
  A("AUTO-038", ["11:6.4"], 2, "scenario", "A tool learns the normal traffic pattern of branch routers and alerts when behavior deviates. Which technique is this?",
    ["Machine learning based anomaly detection", "Static ACL filtering with fixed permit and deny rules", "Manual SNMP polling by an operator only", "A spanning-tree root bridge election"], [0],
    ["ML learns baselines from data and flags deviations.", "ACLs use fixed rules.", "Polling collects data but does not learn.", "STP is a Layer 2 protocol."],
    "Always validate AI findings; false positives and training data quality matter. Baselines depend on the quality of the training data, so alerts should be reviewed by an engineer before any automatic remediation is trusted.");
  match({ id: "AUTO-039", domain: "11:6", obj: ["11:6.5"], difficulty: 1, format: "concept", q: "Match each HTTP method with the CRUD operation it usually performs in a REST API.",
    left: ["GET", "POST", "PUT", "DELETE"],
    right: ["Read a resource", "Create a resource", "Replace or update a resource", "Remove a resource", "Authenticate a user"], answer: [0, 1, 2, 3],
    explanation: "CRUD maps to POST (create), GET (read), PUT/PATCH (update) and DELETE (delete). PUT usually replaces a whole resource, PATCH changes part of it, and GET must never modify data, which makes it safe to repeat." });
  match({ id: "AUTO-040", domain: "11:6", obj: ["11:6.5"], difficulty: 2, format: "concept", q: "Match each HTTP status code with its meaning.",
    left: ["200", "201", "401", "404"],
    right: ["OK", "Created", "Unauthorized (credentials missing or invalid)", "Not found", "Internal server error"], answer: [0, 1, 2, 3],
    explanation: "2xx success, 4xx client errors, 5xx server errors. 403 means authenticated but forbidden." });
  A("AUTO-041", ["11:6.5"], 2, "concept", "Which REST authentication method sends a time-limited token in the Authorization header after an initial login?",
    ["Bearer token", "Community string", "Console password", "WEP key"], [0],
    ["Token-based authentication avoids resending credentials on every call.", "Community strings are SNMP.", "Console passwords are local.", "WEP is Wi-Fi."],
    "Other methods: basic authentication (username and password encoded in Base64) and API keys.");
  A("AUTO-042", ["11:6.5"], 2, "output", "What does this request do?",
    ["Creates a new VLAN resource on the device", "Reads the list of existing VLANs from the device", "Deletes VLAN 50 from the device configuration", "Logs out the user and ends the API session"], [0],
    ["POST sends data to create a resource.", "Reading uses GET.", "Deleting uses DELETE.", "Logout is a separate call."],
    "The URI identifies the resource, the method defines the action and the JSON body carries the data.",
    { exhibit: "POST /restconf/data/Cisco-IOS-XE-native:native/vlan HTTP/1.1\nContent-Type: application/yang-data+json\n\n{ \"Cisco-IOS-XE-vlan:vlan-list\": { \"id\": 50, \"name\": \"GUEST\" } }" });
  A("AUTO-043", ["11:6.5", "11:6.7"], 2, "concept", "Which data encoding formats are commonly used by network APIs?",
    ["JSON, XML and YAML", "HTML, CSS and JPEG", "PDF, DOC and MP3", "ISO and ZIP"], [0],
    ["These are structured data formats.", "Those are presentation and media formats.", "Those are document and media formats.", "Those are archive formats."],
    "JSON is the most common for REST; XML is used by NETCONF; YAML is popular in Ansible files.");
  A("AUTO-044", ["11:6.5"], 2, "concept", "In the URL https://dnac.example.com/api/v1/network-device?hostname=R1, which part is the query parameter?",
    ["hostname=R1", "dnac.example.com", "/api/v1", "https"], [0],
    ["After the question mark come filters.", "That is the host.", "That is part of the path.", "That is the scheme."],
    "A URI has a scheme, host, path and optional query string. The query string starts after the question mark and carries key=value filters separated by ampersands, while the path identifies the resource itself.");
  A("AUTO-045", ["11:6.6"], 2, "concept", "Which statement describes Ansible?",
    ["Agentless tool that pushes tasks defined in YAML playbooks over SSH or APIs", "Agent-based tool that requires software on every device and pulls configuration", "A routing protocol", "A syslog server"], [0],
    ["Ansible needs no agent on network devices.", "That describes Puppet and Chef.", "Ansible is not a protocol.", "Ansible is not a log server."],
    "Ansible is idempotent: running a playbook again does not change a device that already matches the desired state.");
  A("AUTO-046", ["11:6.6", "20:5.3"], 3, "concept", "Which description fits Terraform?",
    ["A declarative infrastructure-as-code tool that tracks resource state", "A command-line parser for syslog messages", "A wireless survey and heat-mapping tool", "A dynamic routing protocol for large networks"], [0],
    ["Terraform plans changes by comparing desired and actual state.", "Not a parser.", "Not a survey tool.", "Not a protocol."],
    "Terraform provisions infrastructure (clouds, networks); Ansible typically configures systems and devices.");
  match({ id: "AUTO-047", domain: "11:6", obj: ["11:6.6"], difficulty: 3, format: "concept", q: "Match each tool with its typical model. (Puppet and Chef are outside the current blueprint and are shown only for contrast.)",
    left: ["Ansible", "Puppet", "Chef", "Terraform"],
    right: ["Agentless push using YAML", "Agent-based pull using manifests", "Agent-based pull using recipes", "Declarative provisioning using state", "Packet capture"], answer: [0, 1, 2, 3],
    explanation: "Ansible pushes tasks from a control node without agents; Puppet and Chef typically run an agent that pulls its configuration from a server; Terraform declares the desired end state and tracks it in a state file. Only Ansible and Terraform are named in the exam topics." });
  A("AUTO-048", ["11:6.6"], 2, "output", "What does this playbook task do?",
    ["Runs 'show version' on the devices in the 'routers' group", "Configures OSPF on each of the routers", "Reboots all of the routers in the group", "Deletes the startup configuration of the routers"], [0],
    ["The ios_command module sends the listed commands.", "No OSPF commands are present.", "No reload command is listed.", "No erase command is listed."],
    "Playbooks list plays, hosts and tasks in YAML; indentation matters. Each task calls a module, here ios_command, and the output can be registered and displayed in a later task for review.",
    { exhibit: "- name: Collect version\n  hosts: routers\n  gather_facts: no\n  tasks:\n    - cisco.ios.ios_command:\n        commands:\n          - show version" });
  A("AUTO-049", ["11:6.7"], 2, "output", "Which expression returns the value 'GigabitEthernet0/1' from this JSON?",
    ["data['interfaces'][1]['name']", "data['interfaces']['name'][1]", "data['name'][1]", "data[1]['interfaces']"], [0],
    ["The array index selects the second object, then the key is read.", "The array holds the objects, not the name.", "No top-level 'name'.", "The structure is wrong."],
    "Combine keys for objects and indexes (starting from 0) for arrays. Index 0 would return the first interface, so the second element needs index 1; mixing up the order of keys and indexes gives errors or empty results.",
    { exhibit: "{\"interfaces\": [\n  {\"name\": \"GigabitEthernet0/0\", \"ip\": \"10.0.0.1\"},\n  {\"name\": \"GigabitEthernet0/1\", \"ip\": \"10.0.1.1\"}\n]}" });
  A("AUTO-050", ["11:6.7"], 1, "concept", "Which JSON structure uses square brackets?",
    ["Array", "Object", "String", "Boolean"], [0],
    ["Arrays are ordered lists.", "Objects use braces.", "Strings use quotes.", "Booleans are true or false."],
    "JSON values: object, array, string, number, boolean and null. Objects are written with braces and key-value pairs, and arrays with square brackets holding an ordered list of values.");
  A("AUTO-051", ["11:6.7"], 2, "concept", "Which line is valid JSON?",
    ["{\"vlan\": 10, \"name\": \"USERS\"}", "{vlan: 10, name: 'USERS'}", "{\"vlan\" = 10}", "vlan: 10"], [0],
    ["Keys and strings use double quotes with a colon.", "Keys must be quoted and strings use double quotes.", "'=' is not valid.", "That is YAML-like."],
    "A linter or 'python -m json.tool' helps find syntax errors quickly. JSON requires double-quoted keys and strings, colons between keys and values, and commas between items, with no trailing comma.");
  A("AUTO-052", ["11:6.7", "11:6.6"], 2, "concept", "How does YAML differ from JSON?",
    ["YAML uses indentation and is often more human-readable; JSON uses braces and quotes", "YAML cannot represent lists, only single values", "JSON cannot be parsed by programs", "They are identical in syntax and in appearance"], [0],
    ["Indentation defines structure in YAML.", "YAML supports lists with dashes.", "JSON is widely parsed.", "They differ in syntax."],
    "YAML is a superset of JSON for most purposes, popular in Ansible and Kubernetes.");

  /* ---------- v2.0 domain 5: AI and operations ---------- */
  N("AUTO-053", ["20:5.1"], 2, "concept", "What distinguishes an agentic AI system from a simple chat assistant?",
    ["It can plan multi-step goals and call tools to take actions", "It only answers one question and then stops working", "It cannot use any external data or tools", "It runs only offline with no network access"], [0],
    ["Agents combine reasoning with tool use.", "A chat assistant may do that.", "Agents often use external tools and data.", "Agents commonly use online services."],
    "In network operations, agents may gather telemetry, propose fixes and, with approval, apply changes.");
  N("AUTO-054", ["20:5.1"], 3, "scenario", "An AI agent proposes a configuration change to a core router. Which control should be in place before applying it?",
    ["Human review or approval, plus a rollback plan and logging", "No review at all, in order to save time", "Disabling logging so the change is not recorded", "Using shared admin credentials for the agent"], [0],
    ["Impactful changes need oversight and traceability.", "Skipping review raises risk.", "Logs are needed for audit.", "Shared credentials hide accountability."],
    "Treat agent output as a proposal; validate in a lab or with a dry run and keep the ability to revert.");
  N("AUTO-055", ["20:5.2"], 2, "concept", "Which element makes a prompt for a generative AI tool more reliable when analyzing device logs?",
    ["Stating the role, the task, the data and the desired output format", "Using a single vague word as the whole prompt", "Adding several unrelated questions to the prompt", "Omitting the data and letting the model guess"], [0],
    ["Clear instructions improve results.", "Vague prompts give vague answers.", "Unrelated content distracts the model.", "Without data the model must guess."],
    "Good prompts specify persona, context, constraints and format (such as a table or JSON).");
  N("AUTO-056", ["20:5.2", "20:5.1"], 3, "scenario", "Before pasting a router configuration into a public AI service, what should the engineer do?",
    ["Remove or mask passwords, keys, community strings and sensitive addresses", "Add more secrets so that the model has more context", "Disable the corporate VPN before sending it", "Send the full configuration unchanged to save time"], [0],
    ["Data classification and masking protect secrets.", "More secrets increase exposure.", "VPN is unrelated.", "Unchanged data may leak credentials."],
    "Follow company policy on which data may be shared with external services, or use an approved internal service.");
  N("AUTO-057", ["20:5.3"], 2, "concept", "Which management approach stores device configurations as code in version control and applies them with automation?",
    ["Infrastructure as code", "Device-by-device CLI", "Console-only management", "Manual documentation"], [0],
    ["IaC gives repeatability, review and rollback.", "CLI changes are manual.", "Console access is local.", "Documentation does not apply changes."],
    "Other approaches: device-based, cloud-based dashboards and controller-based management.");
  N("AUTO-058", ["20:5.3"], 2, "concept", "A multi-site company manages thousands of access points and switches from a vendor-hosted web dashboard. Which approach is this?",
    ["Cloud-based management", "Console management", "Device-based management", "Packet capture"], [0],
    ["The platform is hosted in the cloud.", "Console is local.", "Device-based means managing each unit directly.", "Capture is a diagnostic."],
    "Cloud management reduces on-premises infrastructure but depends on Internet reachability to the platform.");
  N("AUTO-059", ["20:5.4", "20:5.6"], 2, "concept", "Which pair of tools lets an engineer both poll metrics and receive event messages from network devices?",
    ["SNMP polling and syslog", "FTP and TFTP", "ARP and RARP", "DHCP and DNS"], [0],
    ["SNMP collects data; syslog records events.", "These transfer files.", "These resolve addresses.", "These provide addressing and names."],
    "Monitoring combines periodic polling, event notifications and log analysis. SNMP polling provides trends such as utilization, while syslog and traps report discrete events such as link changes or authentication failures.");
  N("AUTO-060", ["20:5.5"], 3, "scenario", "Why is Ansible useful when a new NTP server address must be applied to 200 routers?",
    ["One playbook applies the same task to all hosts consistently and can be rerun safely", "It needs a separate agent to be installed on every router", "It replaces the need for NTP on the routers", "It encrypts all NTP traffic automatically"], [0],
    ["Inventory plus tasks scale across many devices and idempotency prevents duplicates.", "Ansible is agentless for network devices.", "NTP is still needed.", "Ansible does not change NTP encryption."],
    "Define the router group in the inventory, create a playbook with the ntp task and verify with a check mode.");
  N("AUTO-061", ["20:5.6"], 2, "output", "Which severity name does this log message carry?",
    ["Warning", "Notification", "Error", "Debugging"], [0],
    ["Severity 4 is warnings.", "Severity 5 is notifications.", "Severity 3 is errors.", "Severity 7 is debugging."],
    "The middle number in %FACILITY-SEVERITY-MNEMONIC is the severity level. Here the facility is PM (port manager), the severity is 4 (warnings) and the mnemonic ERR_DISABLE describes the event.",
    { exhibit: "*Mar 1 00:10:11.321: %PM-4-ERR_DISABLE: bpduguard error detected on Gi0/7, putting Gi0/7 in err-disable state" });
})();
