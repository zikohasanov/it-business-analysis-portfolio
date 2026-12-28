# QuickBite — food ordering and delivery

**Version:** 1.1 draft | **Type:** AI-assisted self-initiated IT Business Analysis case study | **Context:** Baku, Azerbaijan

## Business problem

Customers struggle to understand order progress and cancellation outcomes; restaurants need a clear way to accept or reject orders and coordinate preparation; delivery handoffs need visible status; management needs basic order and sales reporting. These are case-study assumptions, not verified operational findings.

## Product goal

Design a mobile ordering experience that coordinates the customer, restaurant, courier, and administrator around a clearly defined order lifecycle. The initial pilot should prioritize status transparency and predictable exception handling, not a feature-heavy marketplace.

## Stakeholders

| Role | Primary needs | Responsibility |
|---|---|---|
| Customer | Browse, order, understand status, request cancellation | Confirm order and delivery details |
| Restaurant operator | Accept/reject, prepare, hand off | Keep restaurant-side status current |
| Courier | Collect and deliver, update milestones | Report pickup and delivery |
| Administrator | Order and sales visibility | Review operational reports |
| Product owner (hypothetical) | Prioritization and business decisions | Validate rules and pilot measures |

## MVP scope

- Restaurant and menu browsing, cart, checkout and order creation.
- Online payment option and cash on delivery; provider and payment rules remain open.
- Order tracking by status, restaurant acceptance/rejection, preparation and courier delivery updates.
- Customer cancellation requests with a visible outcome; authorization and refund rules are open.
- Administrator order and sales reports.

Out of scope: native iOS and Android implementation decisions, live GPS and routing, automated dispatch, POS/ERP, promotions, subscriptions, multinational rollout, operational fleet contracts.

## Proposed pilot metrics — not approved

| Metric | Definition | Proposed target |
|---|---|---|
| Order completion rate | Completed checkout / checkout starts | 90% |
| Trackable orders | Orders with customer-visible status history / completed orders | 95% |
| Restaurant response time | Median time from submitted to accept/reject | ≤ 5 minutes |
| Cancellation case traceability | Requests with recorded outcomes / all cancellation requests | ≥95% |
| Sales report completeness | Required period, count, and sales total displayed | 100% |

No baseline data exists for this fictional case. Before treating these targets as commitments, define population, calculation rules, pilot period, and approval owner.

## Deliverables

- [BRD and requirement traceability draft](requirements.md)
- [Proposed order lifecycle, process flows and 24 acceptance tests](order-lifecycle-and-uat.md)
- [BPMN 2.0 AS-IS, TO-BE and cancellation swimlanes + decision table](process/README.md) (v1.2 proposed, non-executable; static validation only). Open policy decisions and formal UAT remain pending.

- [Source-based API contract, proposed data model and 8 traceable gaps](data-api-contract.md) (v1.3; current vs. target behavior, no new UAT).

## Runnable code

[Open the Python browser prototype and setup instructions](prototype/README.md). The local in-memory simulation demonstrates role-based order progression, payment readiness and settlement, cancellation handling, audit history and reporting. Fifteen executable tests passed locally, including loopback HTTP requests. This demonstrates selected requirements; it is not a deployed service, full production implementation, real payment integration or completed UAT.
