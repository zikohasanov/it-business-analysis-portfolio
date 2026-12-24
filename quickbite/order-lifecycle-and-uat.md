# QuickBite — order lifecycle & acceptance test design

**Version:** 1.1 draft · 24 Dec 2026 · AI-assisted self-initiated BA portfolio exercise.
**Baseline:** [Project overview](README.md), [BRD and requirements](requirements.md), original Project Overview v1.0 (12 Dec 2026).
No actual restaurant operations were observed. All new rules are proposed for a hypothetical Product Owner's review; no implementation, client approval, or executed UAT is claimed.

## 1. Process analysis

**AS-IS hypothesis, not a measured workflow:** Customer contacts restaurant to ask about menu and availability, agrees order by phone/message, staff writes order, kitchen prepares it, courier collects it, customer contacts restaurant for progress or cancellation, manager reconciles a manual record. Validate this with interviews before baselining. The problem is missing lifecycle visibility and inconsistent exception handling, not proof every restaurant works manually.

```mermaid
flowchart LR
    A([Customer requests meal]) --> B[Staff checks menu and availability]
    B --> C{Available?}
    C -- No --> D[Offer alternative or decline]
    C -- Yes --> E[Record order manually]
    E --> F[Prepare meal]
    F --> G[Courier collects]
    G --> H([Deliver])
    E -. Progress/cancellation request .-> I[Manual calls/messages]
    I -. Unclear outcome .-> J[Staff reconciles manually]
    H --> J
```

**TO-BE proposal:** System validates cart and creates one order reference; payment readiness is checked before restaurant dispatch; restaurant decides; kitchen and courier record milestones; customer sees confirmed status; cancellation request is a parallel case with an auditable outcome. The following process diagram is a Mermaid flowchart, not formal BPMN. BPMN 2.0 swimlanes and gateways are planned as the next artifact.

```mermaid
flowchart TD
    A([Checkout]) --> B{Cart valid?}
    B -- No --> C[Display correction]
    C --> A
    B -- Yes --> D[Create one order REF]
    D --> E{Payment readiness?}
    E -- No --> F[Await retry or expire]
    F --> G([Payment failed or expired])
    E -- Yes --> H[Restaurant decision pending]
    H --> I{Restaurant response}
    I -- Reject --> J[Reject and settle payment if needed]
    I -- Timeout --> K[Expire and settle payment if needed]
    I -- Accept --> L[Accepted]
    L --> M[Preparing]
    M --> N[Ready for pickup]
    N --> O[Assigned courier records pickup]
    O --> P[Delivered]
    P --> Q([Complete])
    L -. Cancellation request .-> R[Record and decide case]
    M -. Cancellation request .-> R
    N -. Cancellation request .-> R
    H -. Cancellation request .-> R
    R --> S{Approved and order still eligible?}
    S -- Yes --> T[Cancel atomically; void/refund separately]
    S -- No --> U[Record denied; keep current order state]
    O -. Delivery exception .-> V[Manual resolution and audit]
```

## 2. Proposed status model

Separate **order**, **payment**, and **cancellation case** state. An order can be cancelled while its refund is pending; never display "refunded" until a confirmed provider result. The initial reference is assigned at order creation; customer sees payment pending for online checkout. Payment readiness predicate = successful online authorization/capture (timing TBD D-02) or validated cash-on-delivery selection. D-03/D-04/D-05 require approval. Never assume the five-minute response KPI is the timeout rule.

| ID | Prior state | Trigger / authorized role | Next state | Guard / customer-facing outcome |
|---|---|---|---|---|
| ST-01 | None | Valid checkout / customer + system | PENDING_PAYMENT or PENDING_RESTAURANT | Revalidate cart, idempotency key, unique REF; cash bypasses pending payment only if permitted |
| ST-02 | PENDING_PAYMENT | Verified readiness / system | PENDING_RESTAURANT | Online payment callback authenticated and deduplicated; show "Sent to restaurant" |
| ST-03 | PENDING_PAYMENT | Retryable payment failure / system | PENDING_PAYMENT | Show failure, permit controlled retry, no restaurant dispatch |
| ST-04 | PENDING_PAYMENT | Configured checkout expiry / system | EXPIRED | Release reservations, reconcile any late payment separately |
| ST-05 | PENDING_RESTAURANT | Accept / assigned restaurant | ACCEPTED | Order still pending and eligible; show confirmation |
| ST-06 | PENDING_RESTAURANT | Reject / assigned restaurant | REJECTED | Record reason and timestamp; initiate settlement if needed |
| ST-07 | PENDING_RESTAURANT | Configured response deadline / system | EXPIRED | Atomic race with accept/reject; release resources and reconcile payment |
| ST-08 | ACCEPTED | Start preparation / assigned restaurant | PREPARING | Authorized restaurant only |
| ST-09 | PREPARING | Mark ready / assigned restaurant | READY_FOR_PICKUP | Preparation complete |
| ST-10 | READY_FOR_PICKUP | Record pickup / assigned courier | PICKED_UP | Courier recorded on order; handover acknowledged |
| ST-11 | PICKED_UP | Record delivered / assigned courier | DELIVERED | Approved delivery proof rule TBD; cash settlement separate |
| ST-12 | PENDING_RESTAURANT, ACCEPTED, PREPARING, READY_FOR_PICKUP | Approve eligible cancellation / system or authorized approver | CANCELLED | Re-evaluate agreed policy and latest state in same transaction; record reason; settle independently |
| ST-13 | PICKED_UP | Operationally failed delivery / authorized operations admin | DELIVERY_EXCEPTION | Reason recorded, no direct cancellation by customer |
| ST-14 | DELIVERY_EXCEPTION | Authorized resolution / operations admin | DELIVERED or CANCELLED | Proposed manual investigation and settlement; resolution reason mandatory, D-07 owner decision |
| ST-15 | PENDING_PAYMENT | Abandon online checkout / customer + system | CANCELLED | No restaurant dispatch; reconcile late payment; proposed pre-dispatch exception |

DELIVERED, CANCELLED, REJECTED and EXPIRED are terminal order states. A late or duplicate event cannot reopen them. Manual corrections must be separate, authorized audit events rather than silently rewriting the state. DELIVERY_EXCEPTION is not terminal. No live GPS, auto-dispatch, promotion or external POS integration in scope.

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : Online checkout
    [*] --> PENDING_RESTAURANT : Valid cash checkout
    PENDING_PAYMENT --> PENDING_RESTAURANT : Verified readiness
    PENDING_PAYMENT --> PENDING_PAYMENT : Retryable failure
    PENDING_PAYMENT --> EXPIRED : Checkout expiry
    PENDING_PAYMENT --> CANCELLED : Abandon
    PENDING_RESTAURANT --> ACCEPTED : Accept
    PENDING_RESTAURANT --> REJECTED : Reject
    PENDING_RESTAURANT --> EXPIRED : Response deadline
    ACCEPTED --> PREPARING
    PREPARING --> READY_FOR_PICKUP
    READY_FOR_PICKUP --> PICKED_UP : Assigned courier
    PICKED_UP --> DELIVERED
    PENDING_RESTAURANT --> CANCELLED : Eligible approval
    ACCEPTED --> CANCELLED : Eligible approval
    PREPARING --> CANCELLED : Eligible approval
    READY_FOR_PICKUP --> CANCELLED : Eligible approval
    PICKED_UP --> DELIVERY_EXCEPTION
    DELIVERY_EXCEPTION --> DELIVERED : Resolve
    DELIVERY_EXCEPTION --> CANCELLED : Resolve
    DELIVERED --> [*]
    CANCELLED --> [*]
    REJECTED --> [*]
    EXPIRED --> [*]
```

### Payment & reconciliation
Proposed payment statuses: NOT_REQUIRED_ONLINE (cash), PENDING, AUTHORIZED, CAPTURED, FAILED, VOID_PENDING, VOIDED, REFUND_PENDING, REFUNDED, REFUND_FAILED, RECONCILIATION_REQUIRED. Actual provider support, authorization expiry/capture timing, partial refunds, COD collection and compensation policy TBD (D-02). Online callbacks must not trust customer-supplied amounts or mark an order paid from a client screen. On cancellation/rejection/expiry, use an idempotent settlement action; show "refund pending" only after the appropriate transaction is initiated and "refunded" only when verified. A late success after order expiry goes to reconciliation without reopening the order. No new financial operation is performed in this case study.

### Cancellation case (separate record)
Case status: REQUESTED → APPROVED or DENIED (or WITHDRAWN before decision); APPROVED atomically applies order state CANCELLED, or returns DENIED with reason if eligibility changed. One active request per order; duplicate submissions return the existing case. Customer sees status and resolution rather than an ambiguous order-level "cancellation pending." Proposed eligible request window is before pickup; D-05 must define cutoff by stage, approver, refund rules and policy wording. A picked-up or delivered order is not eligible for ordinary cancellation; support may manage a dispute under a separate future process. No promise of an automatic refund.

### Transition controls and data
- Apply authorization and ownership checks server-side; customer sees own order, restaurant sees assigned orders, courier sees assigned delivery, admin sees permitted operational data. Unauthorized actors cannot change order state.
- Store order_id, current_state, version, created_at, restaurant_id, assigned_courier_id (optional until pickup), amount/currency, payment_ref (if applicable), and snapshot of ordered items and price. History records event_id, actor_id/role, previous and next status, UTC timestamp, reason, version, correlation_id; customer-facing labels localize without exposing sensitive audit fields.
- Lock or compare-and-swap state/version in a single transaction; validate allowed transition against latest state; deduplicate external events and retry keys. Persist audit event and transition atomically, update customer view only from committed state. Handle delayed event delivery without overwriting newer state.
- Cancellation case fields: case_id, order_id, requester_id, reason (minimized), timestamps, decision, approver_id, policy version, resolution code; payment reference and separate settlement status, not card credentials.
- Reporting uses agreed timezone, inclusion of delivered orders and settled amounts TBC; cancelled/rejected/expired orders never counted as delivered sales. Do not double count orders or refunds. Payment/refund settlement reports remain separate until D-06 is approved.

## 3. Acceptance test matrix (draft; not executed)
All data synthetic. "Expected" is proposed application behavior, not observed test run. P0 critical/financial/data integrity, P1 core usability; test setup follows decisions D-01–D-07 before formal UAT.

| Test ID | Priority | Trace | Given / action | Expected |
|---|---|---|---|---|
| AT-01 | P1 | FR-01, BR-01 | Available restaurant; open menu | Current available products and prices shown |
| AT-02 | P0 | FR-02, BR-01 | Item became unavailable after cart creation; submit | Reject with item detail; no order/payment dispatch |
| AT-03 | P0 | FR-03, NFR-03, ST-01 | Valid online checkout; identical idempotency key retried | One order REF and PENDING_PAYMENT; no duplicate order |
| AT-04 | P0 | FR-03, ST-02 | Verified matching payment callback; retry same event | Exactly one transition PENDING_RESTAURANT; dispatch once |
| AT-05 | P0 | FR-03, ST-03/04 | Online payment fails; expiry arrives | No restaurant dispatch; order expires when agreed deadline passes |
| AT-06 | P1 | FR-04, ST-05 | Assigned restaurant accepts pending order | ACCEPTED and customer label updated; actor/time in history |
| AT-07 | P0 | FR-04, ST-06 | Authorized rejection; online captured payment | REJECTED; reason saved; separate settlement initiated once |
| AT-08 | P0 | FR-04, ST-07, NFR-02 | Accept and expiry delivered concurrently | Exactly one permitted transition; stale command rejected; history coherent |
| AT-09 | P1 | FR-05, ST-08/09 | Accepted order; assigned restaurant starts/prepares | PREPARING then READY_FOR_PICKUP, timestamps preserved |
| AT-10 | P0 | FR-05, NFR-01, ST-10 | Unassigned courier tries pickup then assigned courier tries | First denied, second transitions once to PICKED_UP |
| AT-11 | P0 | FR-05, ST-11 | Attempt delivery before pickup, then valid delivered event | Illegal transition refused; after pickup only valid assigned-courier update reaches DELIVERED |
| AT-12 | P0 | FR-06, BR-04, ST-12 | Eligible cancellation approval under agreed policy | One CANCELLED transition plus APPROVED case; customer notified of actual settlement status |
| AT-13 | P0 | FR-06, ST-12 | Two identical active cancellation requests | Same case returned; no duplicate refund |
| AT-14 | P0 | FR-06, ST-10/12 | Cancellation approval races assigned courier pickup | Latest eligible state controls; single atomic winner; if pickup wins, case denied with reason |
| AT-15 | P1 | FR-06 | Cancellation denied or withdrawn | Case outcome visible; order state unchanged |
| AT-16 | P0 | NFR-01, FR-03/05 | Different customer or unassigned restaurant reads/updates order | Denied; no private details disclosed or event applied |
| AT-17 | P0 | NFR-02, FR-05 | Valid status update; stale duplicate event | One audit entry for committed change; version remains monotonic; no rollback |
| AT-18 | P0 | FR-07, BR-05, D-06 | Authorized admin selects period with delivered/cancelled/refunded synthetic orders | Count and sales reconcile against approved inclusion policy; no duplicates; pending refunds separately shown |
| AT-19 | P0 | FR-03, ST-04, D-02 | Payment success callback arrives after order expiry | Order remains EXPIRED; verified discrepancy enters reconciliation |
| AT-20 | P0 | FR-05, ST-13/14 | Assigned courier reports failed delivery; ops reviews valid proof | DELIVERY_EXCEPTION then approved documented resolution; no automatic closure |
| AT-21 | P0 | FR-06, D-02 | Provider refund callback fails and then later succeeds | REFUND_FAILED then verified REFUNDED; order remains CANCELLED; exact status shown |
| AT-22 | P0 | NFR-04 | Courier or customer opens history | Only role-appropriate fields visible; no other user's contact, sensitive audit fields, or payment instruments |
| AT-23 | P1 | FR-03, ST-01 | Valid allowed cash checkout | PENDING_RESTAURANT; online payment not required; separate COD record |
| AT-24 | P0 | FR-06, ST-15 | Customer abandons pending online checkout; late success callback | CANCELLED unchanged; settlement/reconciliation appropriate, no dispatch |

## 4. Requirements-to-test traceability

| Requirement | Proposed tests | Coverage |
|---|---|---|
| BR-01 → FR-01 / FR-02 / FR-03 | AT-01–05, 19, 23, 24 | menu, invalid cart, valid/duplicate checkout, payment exception |
| BR-02, BR-03 → FR-04 / FR-05 | AT-06–11, 14, 17, 20 | restaurant/courier transitions, rejection/timeout, concurrent and exception paths |
| BR-04 → FR-06 | AT-12–15, 21, 24 | cancellation and settlement outcome |
| BR-05 → FR-07 | AT-18 | reporting once D-06 resolved |
| NFR-01 | AT-10, 16 | role ownership |
| NFR-02 | AT-08, 17 | concurrency and audit |
| NFR-03 | AT-03, 04, 13 | duplicate handling |
| NFR-04 | AT-22 | role-limited exposure; retention/deletion tests to be defined |

**Review gate:** D-01 delivery area and authentication; D-02 payment lifecycle and reconciliation; D-03 expiry policy; D-04 transition labels and actor authority; D-05 cancellation policy; D-06 reporting definitions; new D-07 failed delivery and operational resolution owner. PO, finance, operations, QA and security stakeholder signoffs are hypothetical and outstanding. Next package: formal AS-IS/TO-BE BPMN swimlane diagrams and reviewable decision table; then define data model/API contract and expand test data once rules are agreed.

**Interview talking point:** "I separated order status, cancellation case and payment state, because cancelling an order does not prove its money was refunded. I designed concurrent-event and idempotency acceptance tests to prevent double updates." Explain draft assumptions and AI assistance transparently rather than claiming actual operational results.
