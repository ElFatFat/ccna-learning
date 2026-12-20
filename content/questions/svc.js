/* Domain 4 (v1.1): IP Services. Includes v2.0-only items (DNS records, SFTP/SCP; domain "20:4"). Original questions. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:4";

  single({ id: "SVC-001", domain: D, obj: ["11:4.1", "20:4.3"], difficulty: 2, format: "scenario",
    q: "PC 192.168.1.10 reaches the Internet through a router that translates its source address to 203.0.113.2. How is 203.0.113.2 described in NAT terminology?",
    options: ["Inside local", "Outside global", "Inside global", "Outside local"], answer: [2],
    why: ["Inside local is the private address configured on the host (192.168.1.10).", "Outside global is the address of the remote destination as seen on the Internet.", "Inside global is the public address that represents an inside host to the outside world.", "Outside local is how the outside host appears to the inside network, which usually matches outside global."],
    explanation: "NAT uses four terms: inside local (real inside address), inside global (translated inside address), outside global (real outside address) and outside local (outside address as seen by the inside).", related: ["n:nat"] });

  single({ id: "SVC-002", domain: D, obj: ["11:4.1", "20:4.3"], difficulty: 2, format: "output",
    exhibit: "R1# show ip nat translations\nPro Inside global      Inside local       Outside local      Outside global\ntcp 203.0.113.2:1025   192.168.1.10:49152 198.51.100.7:443   198.51.100.7:443\ntcp 203.0.113.2:1026   192.168.1.11:50311 198.51.100.7:443   198.51.100.7:443",
    q: "Which type of NAT produces this translation table?",
    options: ["Static NAT", "Dynamic NAT with a pool", "Port address translation (overload)", "NAT64"], answer: [2],
    why: ["Static NAT maps one inside address to one fixed global address, without port rewriting.", "Dynamic NAT uses a distinct global address for each inside host.", "Two inside hosts share one inside global address and are distinguished by port numbers: this is PAT.", "NAT64 translates between IPv6 and IPv4 and would show IPv6 addresses."],
    explanation: "With PAT (NAT overload) many inside local addresses are mapped to one inside global address, tracked by unique source port numbers.", related: ["g:PAT"] });

  single({ id: "SVC-003", domain: D, obj: ["11:4.1", "20:4.3", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show running-config\naccess-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface GigabitEthernet0/1 overload\ninterface GigabitEthernet0/0\n ip address 192.168.1.1 255.255.255.0\n ip nat inside\ninterface GigabitEthernet0/1\n ip address 203.0.113.2 255.255.255.252\n\nR1# show ip nat statistics\nTotal active translations: 0 (0 static, 0 dynamic; 0 extended)\nOutside interfaces:\nInside interfaces:\n  GigabitEthernet0/0\nHits: 0  Misses: 14",
    q: "No translations are created for LAN traffic. What is missing?",
    options: ["The ACL must deny the inside network", "'ip nat outside' on GigabitEthernet0/1", "A static default route to 192.168.1.1", "A NAT pool with at least two addresses"], answer: [1],
    why: ["The ACL must permit the addresses to translate, which it already does.", "The statistics show no outside interface; the router cannot decide that a packet crosses from inside to outside without it.", "A default route would point out toward the ISP, not to the inside address.", "PAT with the interface address needs no pool."],
    explanation: "NAT needs inside and outside interface designations, a matching ACL or pool, and a translation rule. The empty 'Outside interfaces:' list in the statistics is the clue.", related: ["l:ts-nat"] });

  fill({ id: "SVC-004", domain: D, obj: ["11:4.1", "20:4.3"], difficulty: 2, format: "config", prompt: "R1(config)#",
    q: "Enter the command that statically maps the inside host 192.168.1.10 to the inside global address 203.0.113.10.",
    answer: ["ip nat inside source static 192.168.1.10 203.0.113.10"],
    explanation: "Static NAT creates a permanent one-to-one mapping so an internal server can be reached from outside. It still requires 'ip nat inside' and 'ip nat outside' on the interfaces." });

  fill({ id: "SVC-005", domain: D, obj: ["11:4.2"], difficulty: 1, format: "config", prompt: "R1(config)#",
    q: "Enter the command that makes the router synchronize its clock with the NTP server at 10.0.0.5.",
    answer: ["ntp server 10.0.0.5"],
    explanation: "'ntp server <address>' configures the device as an NTP client of that server. Verify with 'show ntp status' and 'show ntp associations'. Accurate time is essential for correlating syslog messages.", related: ["g:NTP"] });

  single({ id: "SVC-006", domain: D, obj: ["11:4.2"], difficulty: 2, format: "scenario",
    q: "A router has two NTP servers configured: one at stratum 2 and one at stratum 4. Assuming both are reachable, which does the router prefer, and what does stratum represent?",
    options: ["The stratum 4 server, because a higher stratum is more accurate", "The stratum 2 server, because stratum is the distance from the reference clock", "The one with the lowest IP address, because stratum is only a label", "Both are used equally"], answer: [1],
    why: ["A higher stratum means farther from the authoritative source, hence less preferred.", "Stratum 0 is the reference clock, stratum 1 is directly attached, and each hop adds 1; lower is better.", "NTP selection considers stratum, delay and dispersion, not IP address ordering.", "NTP selects the best source rather than averaging all servers evenly."],
    explanation: "A device synchronized to a stratum-N server becomes stratum N+1. A stratum value of 16 means unsynchronized.", related: ["g:NTP"] });

  order({ id: "SVC-007", domain: D, obj: ["11:4.3", "20:1.7"], difficulty: 1, format: "concept",
    q: "Arrange the DHCP exchange for a client obtaining an address in the correct order.",
    items: ["Discover", "Offer", "Request", "Acknowledge"],
    explanation: "DORA: the client broadcasts a Discover, a server answers with an Offer, the client broadcasts a Request for the chosen offer and the server confirms with an Acknowledgment.", related: ["g:DHCP"] });

  single({ id: "SVC-008", domain: D, obj: ["11:4.6", "11:4.3", "20:1.7"], difficulty: 2, format: "config",
    exhibit: "Clients in VLAN 10 (192.168.10.0/24, gateway R1 Gi0/0.10)\nDHCP server: 10.9.9.9 (different subnet, reachable via R1)",
    q: "Clients in VLAN 10 do not obtain addresses. Which configuration on R1 resolves this?",
    options: ["ip dhcp excluded-address 10.9.9.9 on R1", "ip helper-address 10.9.9.9 on interface Gi0/0.10", "ip dhcp pool VLAN10 on the switch", "ip address dhcp on interface Gi0/0.10"], answer: [1],
    why: ["Exclusions reserve addresses inside a pool; they do not relay requests.", "The relay agent forwards DHCP broadcasts as unicast to the server and uses the client-facing interface as giaddr.", "The switch is not the DHCP server or relay in this design.", "'ip address dhcp' makes the router itself a DHCP client."],
    explanation: "DHCP discover messages are broadcasts and routers do not forward broadcasts. The 'ip helper-address' command on the client-facing interface turns them into unicast packets to the server.", related: ["l:lab-dhcp-relay"] });

  single({ id: "SVC-009", domain: D, obj: ["11:4.6", "20:1.7", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show running-config | section dhcp\nip dhcp excluded-address 192.168.10.1 192.168.10.254\nip dhcp pool LAN10\n network 192.168.10.0 255.255.255.0\n default-router 192.168.10.1\n\nPC1> ipconfig\n  IPv4 Address: 169.254.31.7",
    q: "PC1 shows an APIPA address. What is the most likely cause?",
    options: ["The DHCP pool is missing a DNS server, which blocks all leases", "The excluded address range covers every address in the pool", "The default router must be excluded separately from the pool", "APIPA indicates that DHCP snooping is enabled"], answer: [1],
    why: ["A missing DNS option does not prevent address assignment.", "With .1 through .254 excluded, no address is left to lease, so the server cannot offer one.", "The default router is already excluded; that is not the problem.", "DHCP snooping does not generate APIPA addresses; it filters server messages."],
    explanation: "169.254.0.0/16 addresses are self-assigned when a DHCP exchange fails. Check the pool, exclusions and relay path using 'show ip dhcp pool' and 'show ip dhcp binding'." });

  match({ id: "SVC-010", domain: "11:4", obj: ["20:4.4", "11:4.3"], difficulty: 2, format: "concept",
    q: "Match each DNS record type with its purpose.",
    left: ["A", "AAAA", "CNAME", "MX", "PTR"],
    right: ["Maps a name to an IPv4 address", "Maps a name to an IPv6 address", "Defines an alias that points to another name", "Identifies the mail servers for a domain", "Maps an IP address back to a name (reverse lookup)", "Lists the authoritative name servers"],
    answer: [0, 1, 2, 3, 4],
    explanation: "A and AAAA records provide forward resolution for IPv4 and IPv6, CNAME creates an alias, MX points mail to mail servers (with priorities), PTR provides reverse lookups and NS identifies the authoritative servers for a zone.", related: ["g:DNS"] });

  single({ id: "SVC-011", domain: "20:4", obj: ["20:4.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "C:\\> nslookup www.example.com\n  Name: www.example.com   Address: 203.0.113.80\n\nC:\\> nslookup -type=MX example.com\n  *** No mail exchanger (MX) records found for example.com\n\nUsers can browse the site, but e-mail sent to user@example.com is rejected as undeliverable.",
    q: "What should the DNS administrator do?",
    options: ["Create a PTR record for the web server address 203.0.113.80", "Add an MX record for example.com pointing to the mail server", "Replace the A record with a CNAME record for www.example.com", "Add an NS record for www.example.com on the name server"], answer: [1],
    why: ["PTR records support reverse lookups, not mail routing.", "Mail servers look up MX records to know where to deliver mail for the domain; none exists.", "The web lookup works already, so changing the A record would break it.", "NS records delegate zones; they are unrelated to mail delivery."],
    explanation: "Web and mail resolution use different record types. The A record resolves www to an address, but mail delivery depends on MX records for the domain." });

  single({ id: "SVC-012", domain: D, obj: ["11:4.4", "20:5.4"], difficulty: 1, format: "concept",
    q: "Which SNMP message type is sent by a managed device to the manager without being polled, for example when an interface goes down?",
    options: ["GetRequest", "SetRequest", "GetNextRequest", "Trap"], answer: [3],
    why: ["GetRequest is sent by the manager to read a value.", "SetRequest is sent by the manager to change a value.", "GetNextRequest is a manager request used to walk the MIB.", "A trap is an unsolicited notification from the agent (an inform is the acknowledged variant)."],
    explanation: "The manager polls agents with Get/GetNext/Set (UDP 161), while agents send traps or informs to the manager on UDP 162.", related: ["g:SNMP"] });

  single({ id: "SVC-013", domain: D, obj: ["11:4.4", "20:5.4"], difficulty: 2, format: "concept",
    q: "Which SNMPv3 security level provides both authentication and encryption of messages?",
    options: ["noAuthNoPriv", "authNoPriv", "community string with read-write access", "authPriv"], answer: [3],
    why: ["It offers neither authentication nor encryption.", "It authenticates messages but sends them in clear text.", "Community strings (v1/v2c) are sent in clear text and provide no real security.", "authPriv combines authentication (for example SHA) and privacy (for example AES)."],
    explanation: "SNMPv3 introduced users, authentication and encryption. SNMPv1 and v2c rely on community strings that travel unencrypted." });

  multi({ id: "SVC-014", domain: D, obj: ["11:4.5", "20:5.6"], difficulty: 2, format: "scenario",
    exhibit: "R1(config)# logging host 10.0.0.9\nR1(config)# logging trap warnings\n\nMessages generated on R1:\n  %LINK-3-UPDOWN: Interface Gi0/1, changed state to down\n  %LINEPROTO-5-UPDOWN: Line protocol on Interface Gi0/1, changed state to down\n  %SYS-5-CONFIG_I: Configured from console by admin\n  %OSPF-4-ERRRCV: Received invalid packet: mismatch area ID",
    q: "Which TWO messages are sent to the syslog server?",
    options: ["%LINK-3-UPDOWN", "%LINEPROTO-5-UPDOWN", "%SYS-5-CONFIG_I", "%OSPF-4-ERRRCV", "None, because logging trap needs a numeric level"], answer: [0, 3],
    why: ["Severity 3 (errors) is lower than or equal to the level 4 (warnings).", "Severity 5 is more verbose than warnings and is filtered out.", "Severity 5 (notifications) is not sent either.", "Severity 4 (warnings) matches the configured level.", "The level can be given by name or number."],
    explanation: "A logging level sends that severity and every more severe level (lower numbers). 'warnings' (4) includes 0-4. Severity 0 emergencies, 1 alerts, 2 critical, 3 errors, 4 warnings, 5 notifications, 6 informational, 7 debugging.", related: ["g:Syslog"] });

  single({ id: "SVC-015", domain: D, obj: ["11:4.5", "20:5.6"], difficulty: 1, format: "output",
    exhibit: "*Mar  1 00:05:12.123: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to down",
    q: "In this syslog message, what does the number 5 represent?",
    options: ["The interface number", "The facility code", "The severity level (notifications)", "The number of occurrences"], answer: [2],
    why: ["The interface is named in the text (GigabitEthernet0/1).", "The facility is LINEPROTO, the first field.", "The format is %FACILITY-SEVERITY-MNEMONIC: severity 5 is 'notifications'.", "Syslog messages do not count occurrences in the header."],
    explanation: "Message structure: %FACILITY-SEVERITY-MNEMONIC: description. Here the facility is LINEPROTO, severity 5, mnemonic UPDOWN." });

  match({ id: "SVC-016", domain: D, obj: ["11:4.7"], difficulty: 2, format: "concept",
    q: "Match each QoS mechanism with its function.",
    left: ["Classification", "Marking", "Queuing", "Policing", "Shaping"],
    right: ["Identifying which traffic belongs to which class", "Setting a DSCP or CoS value in the packet or frame", "Choosing which packets are sent first during congestion", "Dropping or re-marking traffic that exceeds a rate", "Buffering excess traffic to smooth it to a rate", "Encrypting traffic of a class"],
    answer: [0, 1, 2, 3, 4],
    explanation: "Policing enforces a rate by dropping or re-marking, while shaping delays excess packets in a buffer. Both limit traffic but only shaping adds delay instead of loss.", related: ["n:qos"] });

  single({ id: "SVC-017", domain: D, obj: ["11:4.7"], difficulty: 2, format: "scenario",
    q: "A service provider sells a 50 Mbps rate on a 1 Gbps physical link. The customer router wants to avoid drops by smoothing bursts to 50 Mbps before sending. Which QoS tool should it use?",
    options: ["Policing with a drop action", "Classification only", "Shaping", "Marking with DSCP EF"], answer: [2],
    why: ["Policing drops excess traffic immediately, causing loss and retransmissions.", "Classification identifies traffic but does not limit rate.", "Shaping queues excess packets and releases them at the configured rate, avoiding drops by the provider's policer.", "Marking changes priority bits and does not limit throughput."],
    explanation: "Shaping is typically applied outbound toward a provider that polices ingress traffic at the contracted rate." });

  order({ id: "SVC-018", domain: D, obj: ["11:4.8", "11:5.3"], difficulty: 2, format: "config",
    q: "Arrange these configuration steps for enabling SSH on a router in a logical working order.",
    items: ["hostname R1 and ip domain-name lab.local", "username admin secret <password>, then crypto key generate rsa modulus 2048", "line vty 0 15: login local and transport input ssh"],
    explanation: "Key generation needs a hostname and domain name to form the key name. The local user and the keys must exist before the VTY lines use 'login local' and are restricted to SSH.", related: ["n:device-access-aaa"] });

  single({ id: "SVC-019", domain: D, obj: ["11:4.8", "20:2.4"], difficulty: 3, format: "troubleshooting",
    exhibit: "R1# show running-config | section line vty\nline vty 0 4\n login local\n transport input telnet\n\nR1# show ip ssh\nSSH Enabled - version 2.0\n\nadmin@pc:~$ ssh admin@10.0.0.1\nssh: connect to host 10.0.0.1 port 22: Connection refused",
    q: "SSH is enabled globally, but the connection is refused. Why?",
    options: ["The RSA key length is too short", "The VTY lines accept only Telnet", "The local user lacks privilege level 15", "SSH requires the vty lines to be 0 15"], answer: [1],
    why: ["A short key would produce a different error, and SSH shows enabled in version 2.0.", "'transport input telnet' blocks every other protocol, including SSH.", "Privilege level affects what the user can do after logging in, not whether the connection is accepted.", "Any VTY range works if the lines match the sessions in use."],
    explanation: "Set 'transport input ssh' (or 'ssh telnet' while migrating). Always verify the VTY transport restrictions when remote access fails.", related: ["g:SSH"] });

  single({ id: "SVC-020", domain: D, obj: ["11:4.9"], difficulty: 1, format: "concept",
    q: "Which protocol is connectionless, uses UDP port 69 and offers no authentication, and is often used in labs to copy IOS images and configuration files?",
    options: ["FTP", "SCP", "TFTP", "SFTP"], answer: [2],
    why: ["FTP uses TCP ports 20/21 and supports authentication.", "SCP runs over SSH on TCP port 22.", "TFTP is simple, runs over UDP/69 and has no authentication or encryption.", "SFTP is a subsystem of SSH on TCP 22."],
    explanation: "TFTP is simple and lightweight but insecure. FTP adds authentication but sends credentials in clear text. SCP and SFTP provide encrypted transfer over SSH.", related: ["g:UDP"] });

  multi({ id: "SVC-021", domain: "11:4", obj: ["20:4.2", "11:4.9"], difficulty: 2, format: "concept",
    q: "A security policy forbids transferring device configurations in clear text. Which TWO methods satisfy the policy?",
    options: ["SCP", "TFTP", "SFTP", "FTP with a username and password", "HTTP"], answer: [0, 2],
    why: ["SCP encrypts both authentication and data using SSH.", "TFTP has no encryption.", "SFTP is the SSH File Transfer Protocol and also encrypts everything.", "FTP sends credentials and data in clear text.", "HTTP is unencrypted; HTTPS would be needed."],
    explanation: "Secure transfers on IOS XE use SCP or SFTP, for example 'copy running-config scp://admin@10.0.0.9/r1.cfg'. They rely on SSH being configured on the device.", related: ["n:device-access-aaa"] });
})();
