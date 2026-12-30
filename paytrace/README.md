# PayTrace — Payment Exception Handling
**Version 1.1 | 30 December 2026 | AI-assisted, self-initiated IT Business Analysis portfolio exercise**

A fictional payment-provider simulator, using synthetic data only. No money is moved; there is no payment SDK, integration, real client or production deployment.

## Business problem and objective
A checkout request can time out even after the simulated processor completed a payment. Treating every timeout as failure can cause an unsafe retry. PayTrace demonstrates operation idempotency, merchant/invoice-level retry controls, uncertainty visibility, and an auditable reconciliation workflow.

**Stakeholders:** customer (status visibility), checkout system (request), processor (authoritative synthetic evidence), support agent (review queue), finance reviewer (synthetic daily summary), BA/PO/QA (rules and acceptance tests).

**In scope:** synthetic AZN amount in integer qəpik; identity keys; authoritative simulated results; timeout/unknown status; reconciliation; immutable terminal state and conflicting evidence review; local audit and summary. **Out of scope:** real payments, card data, PII, network/API integration, refunds, settlement, authentication or production PCI/security compliance.

## Running the actual local demo
Python 3.10+ (standard library only). From the repository root:
```sh
cd paytrace
python simulator.py
python -m unittest -v
```
Verified 27 December 2026, Python 3.12.16: **25 executable unit tests passed**, CLI demo ran successfully. This is local verification, not real user acceptance testing (UAT), concurrency or fault-tolerance evidence.

30 December 2026: **31/31 tests passed** (25 original + 6 new characterization tests). [Late evidence and invoice-risk review](late-evidence-review.md) reproduces a conflict after an explicit retry and proposes controls; these controls are not implemented.

## Process: timeout and reconciliation
```mermaid
flowchart TD
    A[Checkout creates payment] --> B{Same operation key?}
    B -- Same payload --> C[Return original reference and current status]
    B -- Conflict --> D[Reject]
    B -- New key --> E{Invoice eligible for new attempt?}
    E -- No: pending/unknown/success or review conflict --> D
    E -- New invoice or explicit retry after failed --> F[PENDING]
    F --> G{Authoritative simulated result?}
    G -- Success --> H[SUCCESS]
    G -- Failed --> I[FAILED]
    G -- Timeout --> J[UNKNOWN; open review case]
    J --> K[Reconcile]
    K -- No final evidence --> J
    K -- Definitive result --> L[Resolve and close timeout case]
    H --> M[Audit and report]
    I --> M
    L --> M
    M --> N{Contradictory later evidence?}
    N -- Yes --> O[Keep status; open conflict review; block new attempts]
```

### State and decision table

| Existing state / evidence | Action | Result |
|---|---|---|
| PENDING + timeout | Mark uncertain | UNKNOWN; case open |
| UNKNOWN + no definitive evidence | Do not guess or retry | UNKNOWN |
| PENDING/UNKNOWN + authoritative definitive result | Resolve | SUCCESS or FAILED; close timeout if present |
| SUCCESS/FAILED + identical final result (new event ID) | Confirm | Preserve state; audit |
| Terminal + opposite final result | Flag contradiction | Preserve state; manual review |
| Same event ID + same payload/source | Replay | Return current state, no new audit row |
| Same event ID + different payload/source | Reject | No mutation |
| Same operation key + equal merchant/invoice/amount/currency | Replay | Original reference, current state |
| New key + same pending, unknown, successful or conflicted invoice | Reject | No extra attempt |
| New key + failed invoice + explicit retry + matching amount/currency + no conflict | Accept | New attempt PENDING |

Design rule: only final failure permits an explicit retry. A contradiction after retry initiation is still possible and requires manual investigation; this prototype does **not** guarantee real-world duplicate-charge prevention.

## Requirements and traceability
| ID | Requirement | Priority | Executable tests |
|---|---|---|---|
| FR-01 | Validate synthetic positive integer amount, AZN and operation key | Must | 10, 11, 12 |
| FR-02 | Idempotent operation and safe invoice-level retry | Must | 01, 03, 15–18, 22, 25 |
| FR-03 | Apply only definitive simulated processor outcomes | Must | 05, 09, 13, 21 |
| FR-04 | Timeout marks UNKNOWN, opens a case, prevents blind retry | Must | 02, 03, 04, 16 |
| FR-05 | Resolve UNKNOWN only with definitive reconciliation evidence | Must | 06, 23, 24 |
| FR-06 | Deduplicate event IDs and reject conflicting duplicates | Must | 07, 08, 14 |
| FR-07 | Preserve terminal outcome and flag contradictory evidence | Must | 05, 09, 25 |
| FR-08 | Append lifecycle audit and display uncertainty | Must | 02, 04–06, 14, 15 |
| FR-09 | Display open cases with age and recommended action | Should | 19 |
| FR-10 | Provide creation-day state counts and minor-unit amounts | Could | 20 |

NFR-01: no network access or actual payment SDK. NFR-02: synthetic identifiers only, no card/personal data. NFR-03: dependency-free reproducible tests using injected clock. NFR-04: explicitly document limitations. All are design constraints, not verified production SLAs.

Proposed success targets: 100% pass for these selected deterministic cases; all timed-out operations visibly flagged; zero silently overwritten conflicting final outcomes. The 25 local tests demonstrate behavior for their fixtures, not real-world financial performance.

### User stories
- Customer: "I want to see uncertain status instead of paying twice." AC01–03, AC16.
- Support analyst: "I want an explainable case and unchanged final history." AC04–06, AC09.
- Reconciliation worker: "I want safe event replay and explicit conflict handling." AC07–08,14.
- QA: "I want reproducible adverse scenarios." AC10–13,15–16 and extended tests 17–25.

The test names correspond to AC01–16; tests 17–25 extend coverage for payload mismatch, successful/pending invoices, case age, summaries, invalid outcomes, invalid retries, reconciliation phase and conflict blocks.

## Data model and interface
Payment (reference, merchant, invoice, key, amount_minor, currency, status, created_at); Observation (event ID in registry, reference, outcome, source); Case (reference, reason, opened/closed time); Audit (sequence, reference, action, previous/current state, evidence, timestamp).
Public Python methods: create, get, timeout, processor_event, reconcile, cases, dashboard, summary, audit. The CLI runs a pre-defined example; there is no HTTP service or login.

## Risk and next iteration
- In-memory sequential state is lost on restart. Implement durable transactional persistence and unique constraints before concurrency tests.
- Real systems require authenticated and verified processor evidence, access control, reconciliation windows, privacy, monitoring, incident recovery and applicable payment compliance. None of this is implemented or asserted.
- [Manual conflict resolution and late contradictory evidence across attempts](late-evidence-review.md): v1.1 characterization and proposed risk-control design; implementation pending.
- No real customer validation has been performed.
- Daily summary is grouped by operation creation day, not a settlement ledger; it includes each attempt separately.

## Interview note
Idempotency and reconciliation solve different problems: the former makes repeating **the same request** safe within this model, while the latter determines the authoritative result when the first attempt is unknown. A new request key alone cannot protect the same invoice. Both identities are required, and uncertain outcomes need review instead of blind retries.
