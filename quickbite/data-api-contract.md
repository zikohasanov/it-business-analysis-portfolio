# QuickBite — data model and API contract review

**Version 1.3 · 28 Dec 2026 · AI-assisted personal BA practice.** This is a source-based documentation increment, not a new deployment. It reconciles the existing [BRD](requirements.md), [proposed lifecycle and 24 acceptance tests](order-lifecycle-and-uat.md), [BPMN/decision rules](process/README.md), and the [local Python implementation](prototype/app.py) and [test suite](prototype/test_app.py). No real customer, restaurant, payment or external integration is involved.

## 1. Design boundary

The current prototype stores orders and checkout keys in memory, serves a local JSON API, uses one synthetic restaurant/courier, and exposes simulated actor IDs instead of authentication. The following contract describes **observed source behavior**; the target data model is proposed, not implemented. The existing 15-test suite was previously verified; this review does not claim new test execution or formal UAT.

## 2. Current HTTP API

Base URL: `http://127.0.0.1:8080`. All JSON API routes require `X-Demo-Actor` with one of `customer-1`, `customer-2`, `restaurant-1`, `courier-1`, `admin-1`, `system`. POST bodies are JSON objects up to 8192 bytes; errors use `{"error":"..."}`. The local HTML entry point does not require the header. Never expose this demo server externally.

| Method and path | Valid actor | Success | Business rule/error | Trace |
|---|---|---|---|---|
| GET /api/menu | All demo actors | 200: item map with price_minor, name, available | Invalid actor 403 | FR-01 |
| GET /api/orders | All demo actors; customer sees own | 200: array of full order snapshots | Non-customer demo operations roles can see all synthetic orders, not generalized assignments | FR-03/05, NFR-01 |
| POST /api/checkout | Customer | 201: order snapshot, even identical retry | 400 invalid cart/key/quantity/method; 409 same key different payload; 403 wrong role | FR-02/03, ST-01, AT-02/03/23 |
| POST /api/orders/{ref}/command | Role and state depend on action | 200: latest snapshot | 404 absent or inaccessible order; 403 wrong actor; 409 stale or invalid transition; 400 invalid action/reason | FR-04/05/06, NFR-01/02 |
| GET /api/report | admin-1 | 200: counts, gross delivered value_minor, AZN, definition | 403 otherwise; no period filter or final cash settlement | FR-07 (partial), D-06 |

### Example trace (synthetic; source-derived example, not captured response)

```json
{"key":"case-001","cart":{"burger":2,"tea":1},"method":"cash"}
```

Expected 201 in a fresh demo: `ref=QB-0001`, `status=PENDING_RESTAURANT`, `payment=NOT_REQUIRED_ONLINE`, `total_minor=1950`, `currency=AZN`, `version=1`, and a checkout audit entry. The server computes amounts from the menu, not a client-submitted total. Quantity is integer 1–20; booleans are rejected. Same customer + key + normalized cart/method returns the same current order snapshot; the identical key on another customer is separately scoped. Different payload with a valid reused key returns 409.

```json
{"action":"accept","version":1,"reason":null}
```

Send this command as `restaurant-1` on QB-0001. Expected 200, ACCEPTED, version 2, one new history entry. A stale command with version 1 receives 409. An unauthorized customer receives a non-disclosing 404 when the ref belongs to someone else. For a valid visible order an invalid role receives 403.

### Current command catalogue

| Action | Role | Required prior state/condition | Outcome |
|---|---|---|---|
| payment_ready | system | PENDING_PAYMENT | AUTHORIZED payment + PENDING_RESTAURANT |
| accept / reject | restaurant-1 | PENDING_RESTAURANT (reject requires reason) | ACCEPTED / REJECTED, authorized payment queued for void on rejection |
| prepare / ready | restaurant-1 | ACCEPTED / PREPARING | PREPARING / READY_FOR_PICKUP |
| pickup / deliver | courier-1 | READY_FOR_PICKUP / PICKED_UP | PICKED_UP / DELIVERED |
| expire | system | PENDING_PAYMENT or PENDING_RESTAURANT | EXPIRED; mark authorized payment VOID_PENDING |
| abandon | owning customer | PENDING_PAYMENT | CANCELLED; no late-payment reconciliation implemented |
| request_cancel | owning customer | PENDING_RESTAURANT / ACCEPTED / PREPARING / READY_FOR_PICKUP; brief reason | REQUESTED case; order state unchanged |
| approve_cancel / deny_cancel | admin-1 | active REQUESTED case, reason, current version | APPROVED + CANCELLED only if still eligible; otherwise DENIED, no order-state change |
| confirm_void | system | VOID_PENDING | VOIDED; order state unchanged |

Repeated active cancellation request and repeated payment_ready in the particular successful pending-restaurant state return the saved snapshot before checking version. **Do not generalize this to all commands:** repeat confirm_void currently fails once payment is VOIDED, and there is no persisted provider-event ID. Pickup/reject/expiry automatically denies an active case. All changes are guarded by the in-memory RLock and version; no cross-process or durable atomicity is proven.

## 3. Proposed persistent data model

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    RESTAURANT ||--o{ ORDER : fulfills
    RESTAURANT ||--o{ MENU_ITEM : owns
    ORDER ||--|{ ORDER_LINE : snapshots
    MENU_ITEM ||--o{ ORDER_LINE : references
    COURIER o|--o{ ORDER : assigned
    ORDER ||--o{ PAYMENT_ATTEMPT : records
    PAYMENT_ATTEMPT ||--o{ PAYMENT_EVENT : receives
    ORDER ||--o{ CANCELLATION_CASE : tracks
    ORDER ||--|{ ORDER_EVENT : audits
    CUSTOMER ||--o{ CHECKOUT_KEY : scopes
    ORDER ||--|| CHECKOUT_KEY : resolves
```

| Entity | Key fields and invariants (proposed) |
|---|---|
| CUSTOMER / RESTAURANT / COURIER | UUID PK; minimal role data, access boundaries defined by identity service; no sensitive personal samples |
| MENU_ITEM | item_id PK; restaurant_id FK; integer price_minor ≥0, currency; availability; updated_at |
| ORDER | order_id PK; unique public_ref; customer_id, restaurant_id, nullable assigned_courier_id FKs; status; version ≥1; created_at UTC; amount_minor; currency |
| ORDER_LINE | (order_id,line_no) PK; item_id FK; snapshot item name, unit_price_minor, positive quantity; subtotal = qty × snapshot price |
| CHECKOUT_KEY | (customer_id,key) unique; normalized request digest, order_id unique FK, created_at and retention policy TBD |
| PAYMENT_ATTEMPT | attempt_id PK; order_id FK; provider_ref unique when present; amount, currency; independent state; timestamps; no card credentials |
| PAYMENT_EVENT | (provider,event_id) unique; attempt_id FK; semantic result, correlation reference, authenticity verified flag; timestamp; conflicting evidence routed to review |
| CANCELLATION_CASE | case_id PK; order_id FK; requester; status, reason_code, policy_version, approver and timestamps; at most one active REQUESTED case per order |
| ORDER_EVENT | (order_id,version) unique; event_id PK; actor_id/role; previous_state, new_state, action, reason_code, timestamp UTC; immutable; no raw payment instrument or contact data |

Order, checkout-key allocation and initial event are one transaction. Allowed commands compare the latest version and atomically commit updated order, relevant cancellation case and event. Settlement request becomes durable outbox work; payment provider callback and its event are deduplicated independently. Retain denied/withdrawn cases rather than overwriting history. Data-retention policies and access scopes need stakeholder decisions; diagram is a proposed logical model, not a database migration.

## 4. Contract gaps and proposed acceptance increment

| ID | Source-based gap | Target / acceptance criterion | Trace |
|---|---|---|---|
| GAP-01 P0 | Demo actor header is not identity; operations roles see all orders | Server derives actor from authenticated identity; test customer, unassigned restaurant and courier read/write isolation without leaking IDs | NFR-01/04, AT-10/16/22 |
| GAP-02 P0 | No real payment provider callbacks, captured-payment support, event dedupe or late success reconciliation | Verify callback authenticity and transaction/amount/currency; persist event ID; contradictory or late success goes to reconciliation; terminal order not reopened | D-02, AT-04/07/19/21/24 |
| GAP-03 P0 | Comment about safe simulated settlement retry is broader than actual confirm_void behavior | Duplicate confirmed settlement returns consistent already-applied result without another history/financial event; document idempotency scope | NFR-03, AT-12/13/21 |
| GAP-04 P0 | Single cancellation object can be replaced by a later request | Prior resolved case remains retrievable; unique active request; withdrawal and role checks | FR-06, AT-13/15 |
| GAP-05 P0 | In-memory order ref and locks reset on restart | Persist identities, idempotency and audit versions; simulate crash/restart and concurrent transactions across workers | NFR-02/03, AT-03/08/14/17 |
| GAP-06 P1 | No delivery exception action, automatic deadlines or approved cutoff policy | Create support-owned exception states and deadlines only after D-03/D-05/D-07 approval; tests for concurrent expiry/pickup | AT-05/08/14/20 |
| GAP-07 P1 | Report is gross delivered value across all orders; not settled revenue | Agree period/timezone and gross-vs-net definition; show void/refund/pending separately; reconcile against fixture data | FR-07, D-06, AT-18 |
| GAP-08 P1 | Retry validation occurs before lookup; future changing availability could reject an already committed checkout retry | Authenticate first, then inspect saved key/digest before new-cart validation; identical committed retry returns saved REF even if menu later changes | FR-02/03, AT-02/03 |

All target behavior is proposed. Test designs are not executed; no production controls are claimed. Production security, retention, observability, service-level targets and actual stakeholder approvals remain out of scope.

## 5. Interview preparation

**Question:** Why put order and payment status on separate entities?  
**Answer:** A commercial order can be cancelled before the payment is voided or refunded. I would model the two lifecycles independently and reconcile verified provider events rather than claim that cancelled means refunded. The demo proves only the in-memory subset; the target design explicitly identifies additional persistence, privacy and callback requirements.

**Question:** How do you prevent two actors from overwriting pickup/cancellation?  
**Answer:** The demo checks the submitted order version under a lock; an older version returns 409. In a persistent target, re-read authorized state/version in a single database transaction, write the event and decision atomically, and dispatch settlement independently through a durable mechanism.

**Deliverable status:** source-to-contract analysis complete; target entity model and eight gap/acceptance proposals prepared. Decision-owner review and actual new acceptance execution remain pending.
