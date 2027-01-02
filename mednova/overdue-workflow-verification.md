# MedNova — Overdue worklist demonstration and stale-decision analysis

**2027-01-02 · AI-assisted self-initiated BA exercise · Synthetic data only.** This is a verification and requirements increment on v1.2, not a change to appointment processing, a real clinical workflow, or production UAT.

## 1. What a reviewer can actually run

The normal CLI seed creates future slots, so the new overdue endpoint initially returns an empty list. To demonstrate the five-minute boundary, a separate local HTTP fixture replaces only its own ephemeral seed timestamps and injects a fixed queue clock. It binds to a random loopback port, exercises the real existing API, and stops its server and in-memory database on exit. No actual patient data or external services.

```bash
cd mednova/prototype
python -m unittest -v
python demo_overdue_workflow.py
```

Python 3.12.16, source baseline [b2e67ec](https://github.com/zikohasanov/it-business-analysis-portfolio/commit/b2e67ec0a1393f712c317555667553af67b9f714): 26/26 existing tests passed locally on 2027-01-02. The new walkthrough was run twice and returned identical normalized output: **9 successful checks and one observed gap**. These are separate scenario checks, not nine additional unit tests. The five-minute policy is illustrative, not a clinical standard. Audit timestamps still use wall time; the printed reference is aliased for reproducibility.

```text
Synthetic queue clock: 2027-01-01, UTC; S1 09:00, S2 10:00, S3 11:00.
PASS: W01 booking S1 -> HTTP 201, BOOKED
PASS: W02 09:04:59 -> HTTP 200, []
PASS: W03 09:05:00 -> one S1 candidate, late_seconds=300, minimal fields
      Response (reference alias): [{"clinic": "North Demo Clinic", "id": "A", "late_seconds": 300, "slot_id": "S1", "start_at": "2027-01-01T09:00:00+00:00"}]
PASS: W04 member or missing actor -> HTTP 403
PASS: W05 repeated reads leave status, audit and reservation unchanged
PASS: W06 direct BOOKED -> NO_SHOW rejected (HTTP 409)
PASS: W07 reschedule to 10:00 -> queue empty; S1 released
KNOWN GAP G01: stale S1 review -> HTTP 200, future S2 becomes REVIEW; proposed conflict gate is NOT implemented.
PASS: W08 occupied reschedule during REVIEW -> HTTP 409, original booking and history unchanged
PASS: W09 authorized cancellation from REVIEW -> HTTP 200, S1 released, reason logged
Walkthrough complete: 9 checks passed. G01 is a separate observed gap, not a pass.
```

## 2. Traceability and observed result

| Check | Requirement / earlier acceptance | Observed v1.2 result |
|---|---|---|
| W01 | FR-02/03 | Unique booking confirmation, 201 |
| W02/03 | FR-07, LR-01, LAT-01/02 (eligibility only) | Exactly five minutes overdue, not sooner |
| W04 | FR-09, LR-06 | Demo member and missing actor both denied |
| W05 | FR-07/10, LR-03, LAT-04 (read-only part) | No duplicate row, mutation, audit event, or slot release |
| W06 | FR-07 | Direct BOOKED to NO_SHOW blocked |
| W07 | FR-05/07, LR-04 | Current slot governs eligibility after reschedule |
| W08 | FR-05, LAT-06 | Occupied reschedule from REVIEW rejected; original slot/status/history intact |
| W09 | FR-04/10, LAT-07 | Authorized cancellation from REVIEW, slot released, reason logged |
| G01 | FR-07/10, LAT-08 related risk | **FAIL against proposed stale-decision requirement**; not fixed |

W08 and W09 add previously missing direct REVIEW-context execution evidence, without certifying the entire stakeholder policy. Existing unit-test count is unchanged. Real authentication, clinic boundaries, timing rules, contact history, reminders and multi-process load remain open.

## 3. Why the stale decision matters

Staff sees booking A for S1 (09:00) in an overdue list at 09:05. Meanwhile, A reschedules to S2 (10:00). A fresh list correctly returns no candidate, but an action from the earlier screen is still accepted for the same reference: current booking S2 becomes REVIEW even though its start is in the future. The old API ignores the extra `expected_slot_id` sent by the illustrative stale client. This field is **not** part of the current contract.

Potential business impact (not measured): staff could spend time following up the wrong appointment, confuse patients or later apply an inappropriate no-show decision. This is a P1 proposed release gate for overdue-review actions. A valid state transition is not sufficient when the observation used to make the decision is obsolete.

```mermaid
sequenceDiagram
 participant R as Receptionist
 participant A as Appointment API
 participant P as Patient
 R->>A: GET /staff/overdue
 A-->>R: A, S1, overdue
 P->>A: Reschedule A to S2
 A-->>P: 200, BOOKED at S2
 R->>A: Open review from old S1 list
 Note over A: Current demo accepts stale request (G01)
 A-->>R: 200, REVIEW at S2
 Note over R,A: Proposed contract rejects stale action, returns conflict, refreshes list
```

## 4. Proposed contract (not implemented)

Keep the worklist read-only. Expose a monotonically increasing appointment revision token with the candidate; increment it on every successful status change or reschedule. A dedicated overdue-review action (e.g. `POST /appointments/{id}/overdue-review`) requires the token from the observed snapshot and a reason. Treat this as a distinct workflow from any independently authorized manual review for a different reason.

Within one transaction, authorize the caller for the current clinic and compare the expected revision with the latest booking. Check that it is still BOOKED and at or beyond the grace boundary using server UTC. Compare-and-update the current record atomically, increment revision and write the accepted transition audit in the same transaction. Do not rely solely on the slot ID: S1 → S2 → S1 can return to the same visible slot with a changed revision.

| Current condition | Proposed response | Result |
|---|---|---|
| Authorized, revision matches, BOOKED, at least five minutes late | 200 | REVIEW, one revision increment and one transition audit |
| Missing/malformed revision or missing reason | 400 | No appointment mutation |
| Unauthorized clinic/actor | 403 or agreed non-disclosing response | No mutation or sensitive data |
| Unknown reference | 404, subject to approved disclosure policy | No mutation |
| Revision changed, no longer BOOKED, or no longer overdue | 409 | Keep latest state, no transition audit, refresh worklist |
| Retry same decision after success | 409 stale revision | No duplicate audit; refresh/reconcile |

UI message: “This appointment changed while you were viewing it. Refresh the list before acting.” Do not silently retry the mutation. A rejected action may be captured in a separate operational log, but must not imply a successful appointment transition.

## 5. Draft acceptance conditions for the next change

| ID | Given / when | Expected | State |
|---|---|---|---|
| SD-01 | Staff sees an overdue BOOKED item, unchanged revision, sends valid review | 200, REVIEW, one audit, increment revision | Proposed |
| SD-02 | Staff reads S1; member reschedules to future S2; staff sends old revision | 409, S2 remains BOOKED, no new transition audit | G01 reproduced; fix pending |
| SD-03 | Booking returns S1 → S2 → S1 before old action | 409 even if slot ID matches; revision changed | Proposed |
| SD-04 | Two staff actors submit the same revision | One success; other conflicts; one transition event | Proposed |
| SD-05 | Check-in happens before review action | 409, CHECKED_IN preserved | Proposed |
| SD-06 | Missing token/reason or unauthorized actor | 400 / agreed authorization denial, no state transition | Proposed |
| SD-07 | Current revision valid but not late enough | 409, BOOKED remains | Proposed |
| SD-08 | Retry after timeout when first action succeeded | Read latest state; no second transition/audit | Proposed |

**Stakeholder decisions:** registration and clinical operations should approve grace boundaries, manual exception handling, outcome for late arrival, and contact-attempt records. Product owner owns conflict UX and rollout; engineering verifies atomicity and QA executes SD-01..08, with real access controls before any release. None of these proposed tests has been executed against the proposed endpoint because it does not exist yet.

**Interview takeaway:** A read-only list can be correct while a later decision is incorrect. Use a reproducible scenario to expose a gap, write an explicit requirement and acceptance criteria, and avoid treating green regression tests as complete business readiness.
