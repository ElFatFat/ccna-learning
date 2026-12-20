/* Domain 6 (v1.1): Automation and Programmability. Includes v2.0 items on AI, management approaches and Ansible (domain "20:5"). Original questions. */
(function () {
  const { single, multi, match, order, fill } = window.CCNA.mk;
  const D = "11:6";

  single({ id: "AUTO-001", domain: D, obj: ["11:6.1", "20:5.3"], difficulty: 1, format: "concept",
    q: "Which benefit is a direct result of automating network configuration changes with tested templates?",
    options: ["Devices no longer need any configuration at all", "Consistent configurations and fewer manual errors across many devices", "Elimination of the need for IP addressing on devices", "Routing protocols are no longer required in the network"], answer: [1],
    why: ["Automation applies configuration; devices still need it.", "Templates and tooling apply the same validated change everywhere, reducing typos and configuration drift.", "Addressing remains fundamental to networking.", "Routing protocols are still needed for reachability."],
    explanation: "Automation improves speed, repeatability, consistency and auditability. It does not remove the need to understand the underlying network.", related: ["n:automation-apis"] });

  single({ id: "AUTO-002", domain: D, obj: ["11:6.2", "20:5.3"], difficulty: 2, format: "concept",
    q: "How does controller-based networking differ from a traditional device-by-device network?",
    options: ["Each device makes all decisions independently in both models", "Policy and configuration are defined centrally on a controller and pushed to devices", "Controller-based networks have no data plane because the controller forwards packets", "Traditional networks use APIs exclusively for all configuration tasks"], answer: [1],
    why: ["In traditional networks each device runs its own control plane; controller-based networks centralize intent.", "A controller offers a single point of policy, visibility and automation, using APIs toward devices.", "The data plane still forwards packets on the devices.", "Traditional management is mostly CLI and SNMP, with APIs being a newer, optional feature."],
    explanation: "A controller (for example Catalyst Center) abstracts the network: administrators describe intent through the northbound API or GUI and the controller configures devices through southbound protocols.", related: ["g:SDN"] });

  match({ id: "AUTO-003", domain: D, obj: ["11:6.3"], difficulty: 2, format: "concept",
    q: "Match each network plane with its function.",
    left: ["Data plane", "Control plane", "Management plane"],
    right: ["Forwards user traffic according to forwarding tables", "Builds routing and forwarding tables using protocols such as OSPF", "Provides device access and configuration through SSH, SNMP and APIs", "Encrypts frames between adjacent switches"],
    answer: [0, 1, 2],
    explanation: "In software-defined networking the control plane is logically centralized in a controller while the data plane stays on the devices; controller-based products such as Catalyst Center centralize management and policy, and the devices still forward traffic themselves. The management plane covers configuration and monitoring access.", related: ["g:SDN"] });

  single({ id: "AUTO-004", domain: D, obj: ["11:6.3", "11:6.5"], difficulty: 2, format: "scenario",
    q: "A Python script sends an HTTPS request to the controller's REST API to create a new VLAN for the whole campus. Which type of API interface is the script using?",
    options: ["Southbound API", "Northbound API", "Eastbound API", "Serial API"], answer: [1],
    why: ["The southbound API is the interface between the controller and the devices.", "Applications and scripts talk to the controller through the northbound API, typically REST.", "East/west APIs connect controllers to each other and are not the standard exam terms for this case.", "'Serial API' is not a recognized SDN API type."],
    explanation: "Northbound APIs expose controller functions to applications; southbound APIs/protocols (NETCONF, RESTCONF, CLI over SSH, SNMP, OpenFlow) let the controller program devices." });

  multi({ id: "AUTO-005", domain: D, obj: ["11:6.3"], difficulty: 2, format: "concept",
    q: "Which TWO are examples of southbound interfaces or protocols between a controller and network devices?",
    options: ["NETCONF", "A REST call from an operations dashboard to the controller", "OpenFlow", "JSON", "A browser session to the controller's GUI"], answer: [0, 2],
    why: ["NETCONF configures devices over SSH using XML data.", "That call enters the controller from above, so it uses the northbound API.", "OpenFlow programs forwarding behavior on switches.", "JSON is a data encoding format, not a protocol.", "GUI sessions are also northbound, between users and the controller."],
    explanation: "Southbound options include CLI over SSH, SNMP, NETCONF, RESTCONF and OpenFlow; the choice depends on what the devices support.", related: ["n:automation-apis"] });

  single({ id: "AUTO-006", domain: D, obj: ["11:6.3"], difficulty: 2, format: "concept",
    q: "In a software-defined access fabric, what is the underlay?",
    options: ["The virtual tunnels that carry tenant traffic between edge nodes", "The physical IP network that provides reachability between the fabric nodes", "The controller's user interface", "The set of virtual machines running on servers"], answer: [1],
    why: ["Those tunnels form the overlay.", "The underlay is the routed physical network (links, addresses, routing) on which the overlay is built.", "A GUI is part of management, not the underlay.", "VMs are workloads and not part of the network underlay."],
    explanation: "Overlay = virtual network built on top (for example VXLAN tunnels), underlay = physical transport, fabric = overlay plus underlay together.", dc: "In datacenters the underlay is typically a routed leaf-spine network (eBGP or OSPF) and the overlay is VXLAN with an EVPN control plane.", related: ["n:dc-vlan-vxlan"] });

  single({ id: "AUTO-007", domain: D, obj: ["11:6.4"], difficulty: 2, format: "scenario",
    q: "A platform analyzes months of interface utilization data and alerts the team that a WAN link will likely saturate in three weeks. Which type of AI capability is this?",
    options: ["Generative AI that drafts text reports", "Predictive AI using machine learning", "A static threshold alarm configured on the router", "Zero-touch provisioning of new devices"], answer: [1],
    why: ["Generative AI creates new content such as text or configuration drafts.", "Learning from historical data to forecast future conditions is predictive analytics.", "A static threshold only reacts when a fixed value is crossed; it does not forecast.", "ZTP automates onboarding of devices and is unrelated to forecasting."],
    explanation: "Predictive AI/ML finds patterns in telemetry to forecast capacity needs, detect anomalies or predict failures; generative AI produces human-readable or code output from prompts.", related: ["n:ai-ops"] });

  single({ id: "AUTO-008", domain: D, obj: ["11:6.4", "20:5.2"], difficulty: 1, format: "concept",
    q: "Which task is a typical use of generative AI in network operations?",
    options: ["Forecasting next month's link utilization from historical counters", "Summarizing a long incident timeline and drafting a post-incident report for review", "Forwarding packets between VLANs", "Blocking malicious packets inline"], answer: [1],
    why: ["Forecasting numeric trends is a predictive ML task.", "Producing readable summaries and drafts from text input is a generative AI use case, with human review.", "Packet forwarding is a data plane function.", "Inline blocking is performed by IPS or firewalls."],
    explanation: "Generative AI is strong at text tasks: summaries, explanations of log messages, configuration drafts. Results must be verified because models can produce incorrect output.", related: ["n:ai-ops"] });

  single({ id: "AUTO-009", domain: D, obj: ["11:6.4", "20:5.2"], difficulty: 3, format: "scenario",
    q: "An engineer wants a generative AI assistant to analyze interface error counters and propose causes. Which prompt is best constructed for a safe, useful answer?",
    options: ["Look at my network problem and tell me everything that might be wrong with it, in as much detail as possible.", "You are a network engineer. Using only the sanitized counters below (names and addresses replaced by placeholders), list the three likely causes of the input errors as a table: Cause, Evidence, Next check. Do not suggest configuration changes.", "Here is our full running-config with passwords and the customer list; tell me what is wrong, in any format you like, and fix it for me.", "Give me the Cisco command for everything that could cause interface errors, with no extra explanation."], answer: [1],
    why: ["The prompt gives no context, data or output requirements.", "It sets a persona, gives clear instructions, limits the data to sanitized content and defines the output format.", "Sharing credentials and customer data violates data classification rules and has no defined output.", "It is vague and provides neither data nor a task."],
    explanation: "Effective prompts contain a persona, specific instructions and constraints, the relevant (appropriately classified and sanitized) data, and an explicit output format. Always review AI answers before acting on them.", related: ["n:ai-ops"] });

  single({ id: "AUTO-010", domain: "20:5", obj: ["20:5.1"], difficulty: 2, format: "concept",
    q: "Which behavior best describes agentic AI in network operations?",
    options: ["A chatbot that only answers one question at a time and never takes any action on its own", "A system that plans multi-step tasks and uses tools (such as telemetry queries or change APIs) toward a goal", "A routing protocol that builds neighbor adjacencies and exchanges prefixes automatically", "A hardware accelerator that speeds up packet forwarding in a router"], answer: [1],
    why: ["That describes a simple question-answering assistant, not an agent.", "Agents decide steps, call tools, observe results and iterate, usually within guardrails.", "Routing protocols are deterministic algorithms and are not AI agents.", "Forwarding ASICs are hardware, unrelated to agentic AI."],
    explanation: "Agentic AI goes beyond generating text: it can investigate an alarm, correlate logs and metrics, propose or execute remediation through connected tools and report back.", related: ["g:Agentic AI"] });

  single({ id: "AUTO-011", domain: "20:5", obj: ["20:5.1", "20:5.3"], difficulty: 3, format: "scenario",
    q: "An AI agent has access to the network controller and proposes shutting an uplink to resolve a suspected loop. Which control is most appropriate before the change is applied in production?",
    options: ["Let the agent execute immediately because it is faster than a human", "Require human approval and use the normal change process with rollback and logging", "Disable logging so the agent is not slowed down", "Give the agent permanent unrestricted administrator rights"], answer: [1],
    why: ["Automatic execution without checks can turn a small problem into an outage.", "Guardrails such as approval, scoped permissions, audit trails and rollback keep AI actions safe and accountable.", "Auditing is essential for AI actions and must stay enabled.", "Least privilege applies to AI agents just as to people."],
    explanation: "Agents should have least-privilege access, produce explainable proposals, and require approval for high-impact actions. Their output must be evaluated like any other recommendation." });

  match({ id: "AUTO-012", domain: D, obj: ["11:6.5"], difficulty: 1, format: "concept",
    q: "Match each HTTP verb with the CRUD operation it normally performs in a REST API.",
    left: ["GET", "POST", "PUT", "DELETE"],
    right: ["Read an existing resource", "Create a new resource", "Replace or update an existing resource", "Remove a resource", "Establish a tunnel"],
    answer: [0, 1, 2, 3],
    explanation: "CRUD maps to POST (create), GET (read), PUT/PATCH (update) and DELETE (delete). PATCH applies a partial update.", related: ["g:CRUD", "g:REST"] });

  single({ id: "AUTO-013", domain: D, obj: ["11:6.5"], difficulty: 2, format: "output",
    exhibit: "GET /api/v1/devices HTTP/1.1\nHost: controller.example.net\n\nHTTP/1.1 401 Unauthorized\n{\"error\":\"missing or invalid token\"}",
    q: "What does this response indicate?",
    options: ["The server failed internally and could not process the call", "The requested resource does not exist at the given URI", "The request lacked valid authentication credentials", "The request was successful and the data is in the body"], answer: [2],
    why: ["Internal server errors are 5xx codes.", "A missing resource returns 404 Not Found.", "401 means authentication is missing or invalid, here the token.", "Success codes are 2xx, such as 200 OK."],
    explanation: "Status classes: 2xx success, 3xx redirection, 4xx client error (401 unauthorized, 403 forbidden, 404 not found), 5xx server error. REST APIs commonly authenticate with basic authentication, tokens or API keys." });

  single({ id: "AUTO-014", domain: D, obj: ["11:6.5"], difficulty: 2, format: "concept",
    q: "Which REST API authentication method sends the username and password, encoded with Base64, in the Authorization header of each request?",
    options: ["Bearer token", "Basic authentication", "OAuth authorization code", "API key in the URL fragment"], answer: [1],
    why: ["Bearer tokens carry an opaque or signed token, not the credentials.", "Basic auth Base64-encodes 'username:password'; it is not encryption and requires HTTPS.", "OAuth uses delegated tokens obtained after an authorization flow.", "API keys are separate identifiers and not username/password pairs."],
    explanation: "Base64 is an encoding, not encryption, so basic authentication must always be carried over HTTPS. Token-based schemes avoid sending credentials with every request." });

  single({ id: "AUTO-015", domain: D, obj: ["11:6.7"], difficulty: 2, format: "output",
    exhibit: "{\n  \"hostname\": \"R1\",\n  \"interfaces\": [\n    {\"name\": \"Gi0/0\", \"enabled\": true,  \"ip\": \"10.0.0.1\"},\n    {\"name\": \"Gi0/1\", \"enabled\": false, \"ip\": null}\n  ]\n}",
    q: "Which statement about this JSON document is correct?",
    options: ["interfaces is an object with two keys", "interfaces is an array containing two objects", "enabled holds a string value", "ip is missing for Gi0/1, which makes the JSON invalid"], answer: [1],
    why: ["Square brackets denote an array, not an object.", "[ ... ] is an array and each element is an object enclosed in { }.", "true and false are Boolean literals and are not quoted.", "null is a valid JSON value representing 'no value'."],
    explanation: "JSON values: objects { }, arrays [ ], strings, numbers, true/false and null. Keys are always quoted strings.", related: ["g:JSON"] });

  single({ id: "AUTO-016", domain: D, obj: ["11:6.7"], difficulty: 2, format: "concept",
    q: "Which snippet is valid JSON?",
    options: ["{'name': 'R1', 'ports': 24}", "{\"name\": \"R1\", \"ports\": 24,}", "{\"name\": \"R1\", \"ports\": 24}", "{name: \"R1\", ports: 24}"], answer: [2],
    why: ["JSON requires double quotes, not single quotes.", "A trailing comma after the last member is not allowed.", "Quoted keys, a quoted string value, a number and no trailing comma make it valid.", "Keys must be quoted strings."],
    explanation: "JSON is stricter than JavaScript object literals: double-quoted keys and strings, no trailing commas and no comments." });

  single({ id: "AUTO-017", domain: D, obj: ["11:6.6", "20:5.5"], difficulty: 2, format: "concept",
    q: "Which statement about Ansible is correct?",
    options: ["It requires an agent installed on every managed device", "It is agentless and uses YAML playbooks pushed from a control node", "It uses a pull model where devices poll a master every 30 minutes", "It can manage only servers, not network devices"], answer: [1],
    why: ["Ansible is agentless; it connects via SSH or device APIs.", "A control node runs playbooks written in YAML against an inventory of hosts.", "Pull-based polling describes tools such as Puppet or Chef agents.", "Ansible has network modules for IOS, NX-OS and many other platforms."],
    explanation: "Ansible's agentless push model is attractive for network devices, which often cannot run agents.", related: ["g:Ansible"] });

  single({ id: "AUTO-018", domain: D, obj: ["11:6.6", "20:5.3"], difficulty: 2, format: "concept",
    q: "Which tool is built around a declarative description of desired infrastructure, tracks a state file, and shows a 'plan' before changes are applied?",
    options: ["Terraform", "Telnet", "SNMP", "Syslog"], answer: [0],
    why: ["Terraform compares the desired configuration with its state and applies the difference.", "Telnet is an unencrypted remote CLI protocol.", "SNMP monitors and, less often, configures devices.", "Syslog collects log messages."],
    explanation: "Terraform is a declarative infrastructure-as-code tool (HCL language, providers, plan/apply). Ansible is typically described as procedural/task-based, although its modules are idempotent.", related: ["g:Terraform", "g:IaC"] });

  match({ id: "AUTO-019", domain: "20:5", obj: ["20:5.3"], difficulty: 2, format: "concept",
    q: "Match each network management approach with its description.",
    left: ["Device-based", "Cloud-based", "Controller-based", "Infrastructure as code"],
    right: ["Each device is configured and monitored individually, for example via CLI", "Management is delivered as a hosted service, with devices managed through a provider dashboard", "A central on-premises or hosted controller applies policy to many devices", "Infrastructure is defined in version-controlled files and applied by tooling", "Management only through the console cable"],
    answer: [0, 1, 2, 3],
    explanation: "These approaches can coexist: for example Meraki is cloud-managed, Catalyst Center is controller-based, and Ansible/Terraform repositories implement infrastructure as code.", related: ["n:ops-mgmt"] });

  single({ id: "AUTO-020", domain: "11:6", obj: ["20:5.5", "11:6.6"], difficulty: 3, format: "output",
    exhibit: "- hosts: switches\n  gather_facts: no\n  tasks:\n    - name: Ensure VLAN 30 exists\n      cisco.ios.ios_vlans:\n        config:\n          - vlan_id: 30\n            name: GUEST\n        state: merged",
    q: "The playbook is run twice in a row against switches that did not have VLAN 30. What is the expected result of the second run?",
    options: ["VLAN 30 is created a second time, which causes an error message", "Ansible reports no change for VLAN 30 because the module is idempotent", "All VLANs are deleted before VLAN 30 is added again", "The playbook must be edited before it can be run again"], answer: [1],
    why: ["The module checks the current state, so no duplicate is created.", "Idempotent modules apply changes only when the actual state differs from the desired state.", "'merged' adds or updates; it does not remove other VLANs.", "Playbooks can be re-run any number of times."],
    explanation: "Idempotency means repeated runs converge on the same state without side effects. The first run reports 'changed' and the second reports 'ok'." });

  single({ id: "AUTO-021", domain: "20:5", obj: ["20:5.3"], difficulty: 1, format: "scenario",
    q: "A retail company has 400 small stores without on-site IT staff. It wants to manage switches and access points from one web dashboard, with zero-touch deployment of new sites. Which management approach fits best?",
    options: ["Device-based management through console cables", "Cloud-based management", "Manual configuration over Telnet", "SNMP polling from each store"], answer: [1],
    why: ["Console cables require a technician at each location.", "A hosted platform provides central dashboards and zero-touch onboarding for distributed sites.", "Telnet is insecure and still per-device.", "SNMP only monitors; it does not provide deployment or a central policy."],
    explanation: "Cloud-managed networks (for example Cisco Meraki) fit distributed sites with little local expertise because configuration and monitoring happen over the Internet from a central dashboard." });

  multi({ id: "AUTO-022", domain: "20:5", obj: ["20:5.2"], difficulty: 2, format: "scenario",
    q: "A company allows engineers to use an external generative AI service for troubleshooting. Which TWO items must NOT be included in prompts under a strict data classification policy?",
    options: ["SNMP community strings and local administrator passwords", "A generic question about how OSPF DR election works", "Unmasked customer names and public IP addresses of customer sites", "Interface counters with hostnames replaced by placeholders", "The name of a Cisco command"], answer: [0, 2],
    why: ["Credentials are restricted data and must never be shared with external services.", "A generic conceptual question contains no sensitive information.", "Customer-identifying information is confidential data.", "Sanitized data is acceptable under the policy.", "Command names are public information."],
    explanation: "Prompt design includes data classification: share only what the policy allows, mask or generalize the rest, and prefer approved internal AI services for sensitive data." });
})();
