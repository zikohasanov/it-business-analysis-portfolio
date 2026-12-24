# QuickBite | Runnable lifecycle prototype

**AI-assisted portfolio exercise · local browser demo · no real transactions**

QuickBite models a fictional restaurant, customer, courier and operations administrator. The browser UI covers the order lifecycle, exception handling and audit history, with simulated online-payment readiness and cancellation settlement kept separate from the order state.

## Run

Requires Python 3.10+ (standard library only). Download this folder or clone the repository:

    cd quickbite/prototype
    python app.py

Open http://127.0.0.1:8080 in a browser. To choose another local port, run \`python app.py --port 8081\`.

Run automated tests:

    python -m unittest -v

## Demo walkthrough

1. Select customer-1. Add a burger and iced tea, select cash on delivery, then place an order.
2. Switch to restaurant-1: accept, prepare, and mark ready.
3. Switch to courier-1: record pickup, then delivery.
4. Switch back to customer-1 to inspect the confirmed status and history. Switch to customer-2 to see that customer-1's order is absent.
5. Switch to admin-1 and observe gross delivered order value and order counts.
6. Try an online order. It remains PENDING_PAYMENT until system simulates payment readiness. For an eligible cancellation, request it as the customer and decide as admin-1. The payment moves to VOID_PENDING if authorized; system separately confirms the simulated void.
7. Changes use optimistic version checks. A stale action is rejected rather than overwriting a newer outcome.

## Architecture

- \`app.py\`: in-memory service, JSON HTTP API, embedded responsive HTML/JS UI; uses integer minor currency units (AZN) for totals.
- \`test_app.py\`: automated domain and real loopback HTTP tests.
- Simulated actors use the explicit X-Demo-Actor header. This makes role simulation visible for a BA demo; it is **not** authentication.
- Only localhost binding; do not expose this server to other computers. All data is synthetic and disappears when the process restarts.

## Requirements traceability

| Case-study reference | Demonstrated behavior |
|---|---|
| FR-01 / FR-02 | Synthetic menu and availability; server-calculated prices and quantity validation |
| FR-03 / NFR-03 | Unique order reference; identical checkout retry returns the same reference; mismatched retry is rejected |
| FR-04 / FR-05 | Restaurant and courier milestone controls; allowed-state checks; stale updates rejected |
| FR-06 | Separate cancellation case and simulated payment void outcome; approval checks eligibility |
| FR-07 | Administrator-only count and gross delivered value (all simulated orders; no period filter or settled-revenue claim) |
| NFR-01 / NFR-02 | Role/ownership simulation; versioned status and audit entries |
| NFR-03 | Process lock protects concurrent commands and checkout idempotency |

See the [draft BRD](../requirements.md) and [acceptance design](../order-lifecycle-and-uat.md). This prototype validates a subset of the proposed behavior; the original 24 acceptance-test design remains a draft, and **formal UAT has not been executed**.

## Verified tests

15 automated Python tests passed locally, including an HTTP request to the browser entry point, menu and checkout endpoints, customer isolation, concurrent accept/expiry, cancellation and rejection paths, simulated payment transitions, and administrator-only reporting. Embedded browser script passed Node.js syntax checking. Interactive browser rendering has not been manually tested.

## Limitations and next increment

Single synthetic restaurant and courier; no registration, real authentication, database, restaurant integration, payment gateway, payment credentials, notifications, GPS or live operations. System events are explicitly simulated; no automatic deadline scheduler or real provider callbacks. Delivery-exception investigation, captured-payment refund and reconciliation, reporting periods, durable transactions and security controls are future work. The UI creates fresh checkout keys; API behavior demonstrates idempotency for identical retries with the same key. This is not production-ready software, client work, a paid service or a live deployment.