# QuickBite — BPMN process analysis and cancellation decision table

**Version 1.2 draft | 25 December 2026 | AI-assisted personal BA practice.**  
Hypothetical workflow; no measured restaurant observations, approved policy, actual customer data, production deployment or executed formal UAT.

## Process diagrams (editable BPMN 2.0 XML)

| Model | Reviewable source | Vector preview | Purpose |
|---|---|---|---|
| AS-IS | [as-is.bpmn](as-is.bpmn) | [Preview](as-is.svg) | Proposed manual ordering and delivery baseline; validate by stakeholder interviews |
| TO-BE | [to-be.bpmn](to-be.bpmn) | [Preview](to-be.svg) | Happy path, payment readiness/expiry, restaurant rejection/timeout, delivery exceptions |
| Cancellation | [cancellation.bpmn](cancellation.bpmn) | [Preview](cancellation.svg) | Independent cancellation request, result, concurrency guard and settlement |

Open the BPMN source in a BPMN 2.0 diagram modeler; the included SVG review images are generated from the same node/connector geometry. XML models have non-executable processes, swimlanes, start/end events, task types, exclusive gateways, labeled transitions and diagram interchange coordinates. They are discussion artifacts, not deployable workflow engines or a complete asynchronous orchestration. The normal lifecycle and cancellation case share order state/version in the proposed domain model, not sequence-flow tokens. A cancelled order cannot advance after a committed cancellation; each command checks the latest state. Unknown deadlines and cutoff policy remain open (D-02–D-05 and D-07).

### Cancellation decision table — proposed, not approved

Evaluate top to bottom; first applicable branch wins. Ordinary customer cancellation is independent of delivery exception support. An approved cancellation and order transition must commit atomically; any payment operation happens independently and idempotently.

| Rule | Condition at decision time | Case / order outcome | Settlement action | Trace |
|---|---|---|---|---|
| C-01 | Actor does not own order / lacks authority | Reject unauthorized command; no order change | None | FR-06, NFR-01; AT-16 |
| C-02 | Same idempotency key or active request already exists | Return existing case/status | No new settlement | NFR-03; AT-13 |
| C-03 | Request withdrawn before decision | WITHDRAWN; order unchanged | None | FR-06; AT-15 |
| C-04 | PENDING_PAYMENT and customer abandons | CANCELLED; no restaurant dispatch | Reconcile late callback if necessary | ST-15; AT-24 |
| C-05 | PICKED_UP or DELIVERED | Deny ordinary cancellation / support route; unchanged | No automatic action | ST-10/11; AT-14 |
| C-06 | CANCELLED, REJECTED, EXPIRED or DELIVERY_EXCEPTION | No new ordinary cancellation; return existing status or operations review | No duplicate action | ST-12/13/14; AT-17 |
| C-07 | Eligible pre-pickup state but policy/approver denies | DENIED; unchanged | None | D-05; AT-15 |
| C-08 | Approval arrives after pickup/version changed | Re-read inside transaction; deny if newly ineligible, otherwise re-evaluate (no stale write) | None until valid commit | NFR-02, ST-10/12; AT-14 |
| C-09 | Approved + still eligible, COD | APPROVED + CANCELLED; one audit event | No online refund | ST-12; AT-12/23 |
| C-10 | Approved + still eligible, verified authorized-only payment | APPROVED + CANCELLED | VOID_PENDING; VOIDED only on verified callback | ST-12, D-02; AT-12 |
| C-11 | Approved + still eligible, verified captured payment | APPROVED + CANCELLED | REFUND_PENDING; REFUNDED only on verified callback | ST-12, D-02; AT-21 |
| C-12 | Approved + still eligible, payment discrepancy / late success | APPROVED + CANCELLED | RECONCILIATION_REQUIRED; never reopen order | D-02; AT-19/24 |

Settlement callback: deduplicate by provider event and transaction reference; validate amount/currency and authenticity; keep state unchanged on stale events; display actual outcome. Refund failures are visible and escalated; no guaranteed refund unless policy and actual payment result support it.

### Validation and limitations

- Static XML parsed, IDs unique, lane/sequence/node/DI references resolve; every node reachable from start; branches labeled; all non-start/non-end nodes have inbound/outbound flows.
- 53 BPMN nodes, 52 sequence flows, 12 lanes across three models. No full independent BPMN schema validation, modeler import test, workflow execution or real UAT performed.
- [Existing acceptance design](../order-lifecycle-and-uat.md) contains 24 proposed tests. [Local prototype](../prototype/README.md) has 15 previously verified automated tests; not all the business rules in this decision table are implemented. In particular, real payment and refund callbacks, durable transactions, delivery exceptions, authentication and reporting periods remain future scope.
- Next: obtain stakeholder decisions, align data/API contract, then map executable tests to each approved rule.

**Interview talking point:** Explain the difference between a business process (BPMN), state machine, and decision table; the decision table resolves the cancellation/pickup race from the newest committed state, while separate payment status prevents claiming a refund prematurely.
