# PayTrace v1.1 — Late evidence & invoice-risk review
**30 December 2026 · AI-assisted, self-initiated BA practice · synthetic data only**

## 1. Business question
A final FAILED result permits an explicit retry. What if the processor later reports SUCCESS for the failed attempt while the retry is already in progress? This is a separate risk from repeating the same idempotency key. A checkout team needs to preserve evidence, identify the entire invoice as requiring review, and avoid presenting a payment-attempt report as settlement truth.

Stakeholders: customer (clear status), checkout (retry controls), support (triage), payments operations (evidence and verification), finance (invoice-level reporting), BA/QA (acceptance and traceability).

## 2. Current state — reproduced, not corrected
The v1.0 simulator stores attempts, immutable terminal status, review cases, and an append-only in-memory audit. It rejects new attempts for an invoice with a terminal conflict. However, an already-created retry may still receive a definitive processor result. It is important to record this result, not silently discard it. The application does not currently implement invoice-level conflict resolution, processor settlement verification, or durable evidence.

Synthetic example, same merchant and invoice, **25.00 AZN**:
| Step | Attempt A | Attempt B | Observed behavior |
|---|---|---|---|
| 1. Original request, definitive failure | FAILED | — | Retry eligible |
| 2. Explicit retry, different key | FAILED | PENDING | Second attempt created |
| 3. Late SUCCESS observation for A | FAILED (preserved) | PENDING | Terminal conflict case opens on A |
| 4. Definitive SUCCESS for B | FAILED (preserved) | SUCCESS | Case remains open |
| 5. Review creation-day summary | 1 failed / 2500 qəpik | 1 success / 2500 qəpik | Attempt-level count, not verified invoice settlement |

The late contradictory observation is **not** proof that two real charges happened. There is no real processor here. The risk is that a single invoice may have conflicting evidence across attempts and that an analyst may misinterpret the attempt summary. Do not calculate actual cash exposure from this fixture.

```mermaid
flowchart TD
  A[Attempt A: FAILED] --> B[Explicit retry B: PENDING]
  B --> C[Late SUCCESS observation for A]
  C --> D[Preserve terminal A and open conflict case]
  D --> E[Accept authoritative observation for B]
  E --> F[Retain open review and block future new attempts]
  F --> G[Proposed: invoice-level review with evidence and approval]
  G --> H[Proposed: resolve invoice outcome separately from attempt history]
```

## 3. Verification
Existing source was fetched from the public portfolio, unchanged. Python 3.12.16, standard library, local sequential execution on 30 December. **25 original + 6 new characterization tests = 31/31 PASS**. The new tests intentionally reproduce current behavior; a passing test is not evidence that the risk is fully controlled.

| Test | Observed result | Status |
|---|---|---|
| C01 | A's stored FAILED state stays unchanged; B remains PENDING; conflict case opens | PASS |
| C02 | B accepts SUCCESS; conflict remains open | PASS |
| C03 | After B fails, a third attempt is rejected without additional audit/operation | PASS |
| C04 | Summary contains one FAILED and one SUCCESS for the same invoice; conflict is still open | PASS |
| C05 | Replayed late event creates no additional audit row or case | PASS |
| C06 | Matching subsequent evidence does not silently close conflict | PASS |

Run `python -m unittest -v` inside paytrace. See [new tests](test_risk_scenarios.py) and [original simulator](simulator.py).

## 4. Proposed target state / incremental scope
Invoice review is a separate dimension from attempt status. The proposed review entity is keyed by merchant + invoice; attempt state remains PENDING/UNKNOWN/SUCCESS/FAILED. Review state is CLEAR / REVIEW_REQUIRED / RESOLVED; RESOLVED alone must not imply that a new attempt is eligible. Only a supported business decision plus verified evidence determines the disposition; no automatic financial adjustment.

| ID | Proposed requirement | Priority | Owner / rationale |
|---|---|---|---|
| LR-01 | Flag all references for an invoice when contradictory definitive evidence arrives, including an already-issued retry | Must | Operations needs one review unit |
| LR-02 | Preserve original attempt histories and separately record observed outcome, event identity, source and timestamps | Must | Auditability; no destructive overwrite |
| LR-03 | Block new attempts while review required; continue recording authoritative observations for existing attempts | Must | No blind retry, no loss of evidence |
| LR-04 | Reviewer records decision, evidence IDs, reason, actor, time; second reviewer approves financial correction/disposition | Must | Separation of duties; no automated adjustment |
| LR-05 | Separate attempt summary from distinct invoice review metrics; show open conflicts and age prominently | Must | Prevent false interpretation as settlement |
| LR-06 | Persist event and review changes atomically; test concurrent events, restart, replay and evidence authentication | Must before production use | Engineering and security |

**Proposed UI:** a single review queue entry for the invoice with all attempt references and contradictory observations. Customer-facing state: “Payment status under review; no additional payment requested.” Internal dashboard distinguishes attempt outcomes, open invoice reviews and externally reconciled results.

## 5. Draft acceptance criteria (NOT executed)
- AC-LR01 Given A failed, B created, and late successful evidence for A, when evidence recorded, then both attempts are associated with one invoice review, with stored terminal A unchanged.
- AC-LR02 Given an open invoice review, when an authorized definitive result arrives for B, then record B's result and preserve the open review.
- AC-LR03 Given unresolved invoice review, when any new key is submitted, reject new attempt regardless of the latest attempt state.
- AC-LR04 Given evidence for a decision, when a single reviewer proposes settlement disposition, then retain history and require separate authorized approval before applying any correction; rejection keeps case open.
- AC-LR05 Given the synthetic example above, when report generated, then show two attempts, one distinct invoice, one open invoice review, **unknown verified settlement** rather than claiming a duplicate charge.
- AC-LR06 Given concurrent event replay and restart, when durable transaction retries occur, then no duplicate review or lost event and an explainable ordered evidence history. Integration test and security review are required.

These are backlog requirements, not implemented features. Product and finance stakeholders would need to agree decision rules, evidence sources, authorization, retention, reporting timezone and SLA. No actual stakeholder interviews or UAT took place.

## 6. Measurement proposals
- Open conflict invoices = COUNT(DISTINCT merchant, invoice) with unresolved review at snapshot time.
- Review age = snapshot timestamp minus first unresolved conflict time; report buckets ≤15 min / 15–60 min / >60 min, proposed thresholds only.
- Resolution duration = approved closure time minus first open time; measure closed cases separately from current backlog.
- Unsafe new-attempt rejection rate: rejected conflict-invoice requests / all new-attempt requests for conflicted invoices; undefined when denominator zero. Existing audit does not log rejected requests: telemetry is a gap, not a measured KPI.
- Never equate current attempt SUCCESS amount with confirmed settlement; only separately reconciled external evidence can support a financial metric.

## 7. Interview explanation
Idempotency is operation-level; retry eligibility is invoice-level; reconciliation is evidence-level. Even if new retries are blocked, already-issued attempts must be tracked until the entire invoice is reconciled. A passing characterization test proves we can reproduce a risk, not that we eliminated it.

No real money, cards, customers, network connections, settlement, concurrency or production compliance. Original prototype remains unchanged.
