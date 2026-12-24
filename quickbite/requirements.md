# QuickBite — initial BRD and traceability

**Status:** Draft; recommendations and open decisions are not approved requirements.

## Business requirements

| ID | Business requirement | Rationale |
|---|---|---|
| BR-01 | Customers must be able to browse menus and create valid orders. | Simplify the ordering journey. |
| BR-02 | Restaurants must manage incoming orders and preparation. | Coordinate operations and make progress visible. |
| BR-03 | Customers must see their order's latest confirmed status. | Reduce uncertainty about delivery progress. |
| BR-04 | Cancellation requests must be tracked to a recorded outcome. | Avoid unclear or untraceable cancellations. |
| BR-05 | Administrators must see basic order and sales information. | Support operational decision-making. |

## Initial functional requirements and acceptance criteria

| ID | Requirement | Example acceptance criteria | Parent |
|---|---|---|---|
| FR-01 | Display available restaurants and menu items. | Given an available restaurant, when its menu opens, available items and current prices are shown. | BR-01 |
| FR-02 | Revalidate cart totals and availability before order creation. | Given a cart containing an unavailable item, when the customer confirms, the system blocks submission and identifies the item. | BR-01 |
| FR-03 | Create an order with a unique identifier and initial customer-visible status. | Given valid checkout, when order creation succeeds, the customer sees one unique order reference and the initial status. | BR-01, BR-03 |
| FR-04 | Allow an authorized restaurant operator to accept or reject an assigned order. | Given a pending restaurant decision, when the operator rejects the order, the new outcome and timestamp are recorded and shown to the customer. | BR-02, BR-03 |
| FR-05 | Allow authorized actors to update permitted order milestones. | Given an order assigned to a courier, when pickup is recorded, the customer sees a corresponding confirmed status after the update succeeds. | BR-02, BR-03 |
| FR-06 | Permit customers to submit and track a cancellation request. | Given an eligible order under the agreed cancellation rule, when a request is created, its reference and pending outcome are displayed. | BR-04 |
| FR-07 | Display order count and sales total for a selected reporting period. | Given authorized administrator access and an agreed reporting definition, when a period is selected, totals match the orders included by the definition. | BR-05 |

## Key nonfunctional requirements — proposed

- **NFR-01 — authorization:** Users can access only their own orders or assigned operational records. Verify denied access for each unauthorized role.
- **NFR-02 — auditability:** Record actor, timestamp, order ID, previous status and new status for each permitted transition. Retention is to be decided.
- **NFR-03 — resilience:** A repeated order submission should not result in duplicate confirmed orders. Design and test an idempotency approach before implementation.
- **NFR-04 — privacy:** Store and expose only the data needed by each role. Detailed retention, consent, and deletion rules need validation.

## Open decisions and risks

| ID | Decision needed | Why it matters |
|---|---|---|
| D-01 | Guest checkout vs. account required; permitted delivery areas | Changes customer flow and eligibility. |
| D-02 | Payment provider, capture timing, cash handling, refund policy | Changes order/payment state machine and exception paths. |
| D-03 | Restaurant response timeout and escalation | Defines timeout and cancellation behavior; proposed KPI is not a rule. |
| D-04 | Canonical order status transitions and authorized actors | Prevents conflicting status updates. |
| D-05 | Cancellation cutoff, approver and refund handling | Determines eligibility, user messaging and audit. |
| D-06 | Reporting inclusion rules | Avoids overstating sales if refunds, failures, or cash orders differ. |

## Traceability example

BR-03 → FR-03, FR-04, FR-05 → status acceptance tests; NFR-01/NFR-02 → authorization and audit test cases. Detailed state transition model and test IDs are the next sprint deliverables.

## Review criteria for next sprint

- Every confirmed business rule has a named decision owner.
- Every order state has a trigger, allowed actor, previous state and customer-facing label.
- Rejected, timed-out, duplicated, and cancelled orders have explicit exception paths.
- No provisional KPI is represented as a measured business outcome.
