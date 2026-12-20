PROJECT: PROFESSIONAL CCNA TRAINING PLATFORM
1. Mission

Build a professional-grade, interactive CCNA training application designed to prepare candidates for the Cisco CCNA 200-301 certification.

The objective is to create a comprehensive, technically accurate and scalable learning environment, not simply a collection of multiple-choice questions.

The application must support:

Learning and understanding networking concepts.
Practicing examination-style questions.
Troubleshooting realistic network scenarios.
Performing practical Cisco configuration exercises.
Identifying weaknesses and tracking progress.
Preparing for both the current and upcoming CCNA examination syllabus.

The final deliverable must be a functional, polished and self-contained application.

2. CRITICAL: RESOURCE AND TOKEN MANAGEMENT

Efficiency is a priority.

You must NOT interpret this project as authorization to consume unlimited tokens, spawn numerous agents or perform extensive parallel research.

Follow these rules strictly:

Use one primary agent.
Do not spawn subagents by default.
Maximum of TWO subagents, and only when a clearly defined task benefits from independent expertise.
Never spawn agents simply to increase the volume of generated content.
Avoid redundant research and repeated verification.
Do not independently research information that can be established from an authoritative source already consulted.
Do not regenerate files or content unnecessarily.
Avoid excessive explanations of your internal process.
Prioritize implementation over lengthy planning.
Do not attempt to generate hundreds of questions in one operation.

Use a phased, incremental approach.

Maintain a concise project status document containing:

Completed tasks.
Remaining tasks.
Important technical decisions.
Known limitations.
Next priorities.

Before undertaking any particularly expensive operation, assess whether it materially improves the final result.

If context or token limitations become relevant, preserve the project state and prioritize completing a functional application over expanding the content volume.

3. OFFICIAL EXAMINATION REFERENCES

Use authoritative sources whenever possible.

Prioritize:

Official Cisco CCNA examination topics.
Official Cisco documentation.
Cisco configuration guides.
Cisco Networking Academy resources.
Official documentation from relevant networking vendors when useful for comparisons.

Verify the current examination syllabus and any officially announced future changes.

Distinguish clearly between:

Currently applicable examination objectives.
Officially announced future objectives.
Unconfirmed or speculative developments.

Never present an anticipated examination change as an officially confirmed fact.

Create a mapping between examination objectives and the application's learning content.

Avoid examination dumps and copyrighted question banks. All practice questions must be original.

4. EXAMINATION CONTENT

Cover all relevant CCNA examination domains, including:

Network Fundamentals.
Network Access.
IP Connectivity.
IP Services.
Security Fundamentals.
Automation and Programmability.

Include the relevant theoretical and practical knowledge required by the applicable syllabus.

Every question must have:

A unique identifier.
An associated examination domain.
One or more associated examination objectives.
A difficulty level.
A question type.
The correct answer.
A detailed technical explanation.
An explanation of why the other answers are incorrect, where applicable.

Questions must be technically accurate and consistent with Cisco terminology.

5. QUESTION BANK AND QUALITY

Quality is more important than artificially inflating the number of questions.

Build the application to support a large question bank, but generate it incrementally.

Initial target:

150 high-quality questions.
Coverage of every examination domain.
Multiple difficulty levels.
A balanced distribution of question types.

The architecture must allow expansion to 500+ questions without redesigning the application.

Avoid repetitive questions that merely change IP addresses, device names or superficial details.

Multiple-choice requirements

Pay particular attention to the following:

Randomize the position of correct answers.
Avoid systematically placing the correct answer in position B.
Keep answer lengths reasonably balanced.
Avoid giving away the correct answer through excessive technical detail.
Ensure distractors are plausible.
Avoid ambiguous questions.
Avoid patterns that allow candidates to guess answers without understanding the subject.
Vary the number of correct answers when the question format permits it.

Use a mixture of:

Single-answer questions.
Multiple-answer questions.
Scenario-based questions.
Configuration interpretation.
Troubleshooting.
Output analysis.
Network topology interpretation.

The application should support randomized question order and answer order where appropriate.

6. PRACTICAL CISCO LABS

Practical exercises are essential.

Create realistic labs compatible with Cisco Packet Tracer.

Include exercises involving:

VLANs.
Trunking.
Inter-VLAN routing.
STP.
EtherChannel.
OSPF.
IPv4 and IPv6.
DHCP.
NAT.
ACLs.
SSH.
Port security.
Routing and switching troubleshooting.
Relevant advanced topics from the examination syllabus.

Each lab must include:

Objective.
Network topology.
Device requirements.
Initial configuration, if necessary.
Tasks to complete.
Expected results.
Verification commands.
Complete correction.
Technical explanations.
Common mistakes.

Use realistic Cisco IOS commands.

Do not claim that a configuration works in Packet Tracer without considering its actual feature and device limitations.

Where Packet Tracer cannot reproduce a feature, explain the limitation and provide an appropriate alternative.

7. SIMULATIONS AND EXAMINATION FORMATS

Reproduce the variety of learning and assessment formats relevant to CCNA preparation.

Include:

Traditional MCQs.
Multiple-answer questions.
Network diagrams.
Troubleshooting scenarios.
Configuration exercises.
CLI interpretation.
Matching exercises.
Drag-and-drop-style interactions where technically feasible.
Timed examinations.
Topic-specific examinations.

Where a genuine Packet Tracer environment is required, provide an exercise that the user can reproduce in Packet Tracer rather than pretending to execute a real Cisco device.

8. LEARNING EXPERIENCE

The application must include:

Learning mode
Detailed explanations.
Progressive difficulty.
Immediate feedback.
Links between related concepts.
Examination mode
Timed sessions.
No immediate correction.
Final score.
Domain-based performance breakdown.
Review of incorrect answers.
Practice mode
Selection by domain.
Selection by difficulty.
Selection by question type.
Focus on previously incorrect questions.
Progress tracking
Overall performance.
Performance by domain.
Historical results.
Weakness identification.
Recommendations for revision.
9. SEARCH AND TECHNICAL GLOSSARY

Implement a comprehensive search function.

The search must be able to find:

Questions.
Networking concepts.
Protocols.
Configuration commands.
Glossary entries.
Learning resources.

Create a technical glossary containing:

Acronym.
Full English name.
French translation when relevant.
Technical definition.
Practical example.
Related concepts.

Keep the technical vocabulary aligned with Cisco's English terminology, even if explanatory content is provided in another language.

10. DATACENTER CONTEXT

I work in a large-scale datacenter environment.

When relevant, provide comparisons between CCNA-level concepts and their implementations in enterprise and large-scale datacenter environments.

Examples:

Traditional VLANs versus modern fabric architectures.
STP versus alternative datacenter network designs.
Traditional routing versus BGP-based fabrics.
Campus switching versus datacenter switching.
Traditional network redundancy versus modern high-availability architectures.
Conventional network management versus automation and infrastructure as code.

Important: The CCNA curriculum remains the primary reference.

Datacenter comparisons must be complementary educational material and must not introduce unnecessary complexity into basic examination questions.

Clearly distinguish CCNA examination requirements from advanced datacenter engineering practices.

11. TECHNICAL ARCHITECTURE

Build a maintainable application.

Requirements:

Modular architecture.
Reusable components.
Structured question database.
Separation between application logic and educational content.
Easy addition of questions and labs.
Searchable content.
Persistent progress where supported.
Responsive interface.
Clear navigation.
No unnecessary dependencies.

Do not overengineer the architecture.

Prefer simple, robust and maintainable solutions.

12. VALIDATION AND QUALITY CONTROL

Do not rely on large numbers of agents to validate everything.

Use a combination of:

Automated structural validation.
Duplicate detection.
Answer consistency checks.
Examination objective coverage checks.
Technical plausibility checks.
Targeted independent reviews of difficult or ambiguous questions.

For important questions, verify that the answer is genuinely correct and that the distractors are defensible.

Do not invent Cisco features, commands or protocol behaviour.

When an answer depends on a specific IOS version or platform, indicate the relevant limitation.

13. IMPLEMENTATION STRATEGY

Work in the following order:

PHASE 1 — Foundation

Verify the official examination objectives.
Define the application architecture.
Create the content structure.
Build the navigation and core interface.

PHASE 2 — Functional application

Implement question rendering.
Implement answer validation.
Implement explanations.
Implement practice and examination modes.
Implement search and glossary.

PHASE 3 — Educational content

Populate the initial 150-question bank.
Add representative practical labs.
Add troubleshooting exercises.
Add datacenter comparisons.

PHASE 4 — Quality assurance

Validate question structure.
Check technical accuracy.
Test application functionality.
Correct navigation and interaction issues.
Identify missing examination objectives.

PHASE 5 — Expansion

Expand the question bank progressively.
Add additional labs.
Improve weak areas identified during validation.

Do not move to massive content generation before the core application works.

14. FINAL EXPECTATIONS

The final result must look and behave like a professional technical certification training platform.

Prioritize:

Technical accuracy.
Examination relevance.
Educational quality.
Functional completeness.
Usability.
Scalability.
Content volume.

Do not confuse quantity with quality.

Do not spend tokens describing what you intend to build when you could spend them building it.

Start by inspecting the available project environment and identifying the existing application structure.

Then implement the project incrementally.

At every stage, preserve existing working functionality and avoid unnecessary rewrites.

The objective is to deliver a genuinely useful CCNA preparation platform, not an impressive-looking prototype.

CLAUDE CODE — ORCHESTRATION AND RESOURCE MANAGEMENT POLICY

You are the principal architect and orchestrator of this project.

Your primary responsibility is to deliver a high-quality CCNA training platform while maintaining strict control over model usage, context consumption and agent delegation.

MODEL HIERARCHY

Main model:

Claude Opus 5.5.
High effort for architectural and technically complex decisions.
Medium effort for routine implementation.

Advisor:

Claude Fable 5.2.
Use only for significant architectural decisions, difficult technical trade-offs and independent project audits.
Never invoke the advisor for routine coding or minor changes.

Subagents:

Sonnet 5.5 for technical implementation, CCNA content and complex validation.
Haiku 5.5 for lightweight research, extraction and classification.
DELEGATION POLICY

Maximum two simultaneously active subagents by default.

Never:

Spawn agents simply to increase output volume.
Create nested agent hierarchies.
Ask several agents to solve the same problem independently without a specific reason.
Delegate tasks that are faster to perform directly.
Allow subagents to create additional subagents.

Every delegation must have:

A clearly defined objective.
A limited scope.
Explicit deliverables.
A defined output format.
RESOURCE OPTIMIZATION

Before spawning an agent, determine whether delegation provides a meaningful benefit.

Prefer:

Small, independent tasks.
Existing project context.
Reusable research.
Incremental implementation.
Automated validation.
Structured content files.

Avoid:

Repeated documentation research.
Excessive architectural discussions.
Generating unnecessary reports.
Rewriting functional code.
Generating large quantities of content before validating the application.
ADVISOR USAGE

Consult the advisor only when:

A major architectural decision is required.
Two technical approaches have significant trade-offs.
A potentially serious design flaw is identified.
An independent review would materially improve quality.

Do not use the advisor as an additional implementation agent.

PROJECT MANAGEMENT

Maintain a concise PROJECT_STATUS.md.

Track:

Completed work.
Remaining work.
Current architecture.
Known issues.
Next priorities.

At the end of each major phase, perform a concise review.

Your objective is maximum delivered quality per unit of token consumption.

Do not optimize for agent count, output length or apparent activity.

Optimize for a functional, accurate and maintainable application.