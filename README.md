# IT Business Analysis Portfolio

A collection of AI-assisted, self-initiated case studies exploring requirements engineering, process analysis, product documentation, API contracts, and acceptance testing.

The projects are learning and portfolio exercises, not representations of paid client work or production deployments. Proposed business targets, assumptions, and open decisions are identified explicitly.

## Case studies

| Case | Domain | First deliverable | Status |
|---|---|---|---|
| [QuickBite](quickbite/README.md) | Food ordering and delivery | Project overview, BRD, process flows, order lifecycle and 24 proposed acceptance tests | Draft for review |
| [MedNova Healthcare](mednova/README.md) | Healthcare appointment booking | Sanitized requirements overview, proposed process and 10 acceptance conditions | BRD/SRS case study; not implemented |
| [RentMate](rentmate/README.md) | Student housing and roommate discovery | React/TypeScript frontend feature analysis, 8 proposed requirements and backend roadmap | Frontend prototype; backend pending |

## Documentation approach

- Define the business problem, scope, stakeholders, and success measures.
- Capture requirements and business rules with stable IDs.
- Describe current and proposed processes, including exception paths.
- Link requirements to user stories, acceptance criteria, and test cases.
- Record assumptions, risks, decisions, and changes as the project evolves.

The portfolio will grow incrementally, with each update tied to a concrete artifact that can be reviewed and discussed in an interview.

## Start here

The [QuickBite order lifecycle and acceptance test design](quickbite/order-lifecycle-and-uat.md) demonstrates how to turn business requirements into an explicit status model, exception paths, authorization controls and test scenarios. The current release is a design draft, not a tested implementation. Upcoming: formal BPMN diagrams, decision tables, and an API contract.

For requirements around concurrency and exception handling, see [MedNova](mednova/README.md). For product discovery, prototype analysis and MVP prioritization, see [RentMate](rentmate/README.md). The case studies are publicly readable and do not include personal or confidential source data.
