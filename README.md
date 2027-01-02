# IT Business Analysis Portfolio

A collection of AI-assisted, self-initiated case studies exploring requirements engineering, process analysis, product documentation, API contracts, and acceptance testing.

The projects are learning and portfolio exercises, not representations of paid client work or production deployments. Proposed business targets, assumptions, and open decisions are identified explicitly.

## Case studies

| Case | Domain | Documentation | Prototype source and verification |
|---|---|---|---|
| [QuickBite](quickbite/README.md) | Food ordering and delivery | BRD, proposed process flows, order lifecycle and 24 draft acceptance tests | [Python local browser demo](quickbite/prototype/README.md) — 15 executable tests passed |
| [MedNova Healthcare](mednova/README.md) | Healthcare appointment booking | Requirements overview, proposed process and 10 acceptance conditions | [Python/SQLite local booking API and CLI](mednova/prototype/README.md) — 26 executable local tests passed (13 original + 13 overdue queue); [read-only overdue queue](mednova/overdue-review-queue.md); [HTTP walkthrough and stale-decision analysis](mednova/overdue-workflow-verification.md) |
| [RentMate](rentmate/README.md) | Student housing and roommate discovery | React/TypeScript prototype analysis, 8 proposed requirements and backend roadmap | [Sanitized React/TypeScript source](rentmate/prototype/README.md) — Vite production build previously passed; 21 helper tests (7 original, 2 characterization, 12 proposed cost acceptance); [cost decision aid](rentmate/monthly-cost-decision-aid.md) not integrated; browser smoke unverified, backend pending |
| [PayTrace](paytrace/README.md) | Fintech payment exception handling | Functional requirements, state and decision table, process diagram and traceability | [Python simulator](paytrace/README.md) — 31 executable local tests passed (25 original + 6 characterization); [late-evidence risk review](paytrace/late-evidence-review.md); no real financial integration |

## Documentation approach

- Define the business problem, scope, stakeholders, and success measures.
- Capture requirements and business rules with stable IDs.
- Describe current and proposed processes, including exception paths.
- Link requirements to user stories, acceptance criteria, and test cases.
- Record assumptions, risks, decisions, and changes as the project evolves.

The portfolio will grow incrementally, with each update tied to a concrete artifact that can be reviewed and discussed in an interview.

## Start here

The [QuickBite order lifecycle and acceptance test design](quickbite/order-lifecycle-and-uat.md) demonstrates how to turn business requirements into an explicit status model, exception paths, authorization controls and test scenarios. The 24 original acceptance conditions remain design drafts; a separate local prototype has executable tests for selected rules, not completed production UAT. Upcoming: formal BPMN diagrams, decision tables, and an API contract.

For requirements around concurrency and exception handling, see [MedNova](mednova/README.md). For product discovery, prototype analysis and MVP prioritization, see [RentMate](rentmate/README.md). The case studies are publicly readable and do not include personal or confidential source data.

## Running the demonstrations

Each project links to its own code, setup instructions, tests and limitations. All use fictional/synthetic data or browser-local state. None is a live production service; no real payments, patient data or secure account authentication are implied.
