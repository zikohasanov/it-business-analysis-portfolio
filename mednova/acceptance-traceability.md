# MedNova — Requirements Traceability & Acceptance Readiness (v1.1)

**AI-assisted, self-initiated portfolio case · fictional three-clinic network · synthetic data only**

This increment connects the existing requirements to evidence and separates implemented prototype behavior from proposed business policy. It is not a new feature release, real clinical workflow, production UAT, or security certification.

## 1. Verification baseline

Reviewed [case requirements](README.md), [prototype contract](prototype/README.md), [implementation](prototype/mednova.py) (blob `640b5996ae2b6a07844476dc0ba376f9167e8887`) and [test suite](prototype/test_mednova.py) (blob `b770cc23e17b731c86ecd4cc797c4c48e9940be5`). On 2026-12-29, the two source files were retrieved from GitHub and run together with Python 3.12.16 using `python -m unittest -v`: **13/13 tests passed**, including the HTTP workflow and two-thread duplicate-booking check. The sources were not modified. No real patients, production load or user acceptance were tested.

## 2. Requirements traceability matrix (RTM)

**Demonstrated** means selected acceptance behavior is supported by the current local implementation and test evidence; **Partial** means important parts still lack evidence; **Not implemented** means the demo does not provide the required capability. These labels do not indicate release approval.

| Requirement | Observable evidence (exact unit test suffix, unless noted) | Readiness | Gap / next verification |
|---|---|---|---|
| FR-01 Availability | `filter_availability`, `concurrent_booking_only_one_succeeds`, `reschedule_success_releases_source`; GET /slots | Partial | Explicit inactive-slot, clinician and combined-filter tests; real capacity/overlap and time-zone policy. |
| FR-02 One booking per available slot | `concurrent_booking_only_one_succeeds`, `invalid_slot`, HTTP conflict 409 | Demonstrated | Cross-process and realistic load tests before deployment. Existing single SQLite store serializes transactions. |
| FR-03 Unique confirmation | `booking_unique_reference`; HTTP POST 201 | Demonstrated | Retry/idempotency behavior and user-facing confirmation delivery are undefined. |
| FR-04 Authorized cancellation | `cancel_frees_slot_and_logs_reason`, `reason_required`, `terminal_transition_blocked` | Demonstrated | End-user cancellation timing and genuine authorization remain open. |
| FR-05 Atomic reschedule | `reschedule_failed_preserves_original`, `reschedule_success_releases_source`; HTTP reschedule 200 | Demonstrated | Test two concurrent reschedules and cross-clinic policy. |
| FR-06 Reminders | No scheduler, delivery provider, or failure state | Not implemented | Configure reminder timing, consent, delivery states and retry rules. |
| FR-07 Overdue staff review | `staff_only_transition_and_queue`; staff may manually enter REVIEW | Partial | No clock-based five-minute trigger; staff queue includes all BOOKED/REVIEW/CHECKED_IN, not only overdue appointments. |
| FR-08 Contact attempts | Transition reasons are logged, but no dedicated contact-attempt entity or workflow | Not implemented | Define attempt/outcome fields, follow-up and authorized actor. |
| FR-09 Role restriction | `member_cannot_read_other_member`, `staff_only_transition_and_queue`; HTTP 403 | Partial | Forgeable demo header is not authentication; granular clinic permission, mutation denial and real identity/access tests required. |
| FR-10 Appointment history | `history_records_actor_and_states`, `cancel_frees_slot_and_logs_reason`, `reschedule_failed_preserves_original`; HTTP history 200 | Demonstrated | Validate full transition coverage, immutable archival policy and retention in production. |

Coverage classification: **5 demonstrated / 3 partial / 2 not implemented**, at the requirement level. All 13 *existing* automated tests passed; this does not mean all ten requirements are finished. Local checks do not constitute UAT.

## 3. Proposed five-minute late policy for stakeholder approval

Purpose: allow staff to handle lateness consistently without silently canceling an appointment or double-booking a slot. Registration staff, clinical operations, clinic administrators and product owner must approve details before implementation.

- Start is the recorded appointment timestamp; compare using a trusted server clock and unambiguous UTC instants. Display local time to staff and patients.
- At exactly five minutes after start, an appointment still BOOKED becomes eligible for review; proposed rule is **greater than or equal to** 5:00 minutes. Review is not cancellation.
- Do not flag CHECKED_IN, COMPLETED, CANCELLED or NO_SHOW. Preserve manual review if an appointment is already REVIEW.
- A staff member records contact attempt (timestamp, authorized actor, channel, outcome, optional non-sensitive note). Outcomes: reached and arriving, reschedule requested, cancellation requested, no answer. Specific contact channel, maximum attempts, cut-off and data retention are undecided.
- No answer does not automatically imply no-show; staff applies the approved no-show decision, with logged reason. Any late arrival/check-in must be reconciled before final no-show. Cancellation releases the slot; no-show retains its historical occupancy in the current demo. Whether future capacity should be reallocated is a product decision.
- Both check-in and reschedule must recheck current state atomically. A failed reschedule retains the existing appointment, without an audit entry pretending it succeeded. Two staff decisions cannot each apply to the same stale state.

```mermaid
flowchart TD
 A[Appointment BOOKED] --> B{At or past start plus 5 min?}
 B -- No --> C[Keep scheduled]
 B -- Yes --> D{Still BOOKED?}
 D -- No --> E[Keep current state]
 D -- Yes --> F[Staff review: REVIEW]
 F --> G[Record contact attempt]
 G --> H{Outcome}
 H -- Arriving --> I[Keep review pending / check-in]
 H -- Reschedule --> J[Atomic attempt: retain original on failure]
 H -- Cancel --> K[Authorized cancellation and release]
 H -- No answer --> L[Follow-up or authorized no-show decision]
 L --> M[Record reason and audit]
```

Proposed workflow only. Current prototype has manual REVIEW, an unfiltered staff queue, reasons and state changes, not timed detection or structured contact attempts.

## 4. Draft acceptance cases (not executed)

| ID | Given / When | Expected result |
|---|---|---|
| LAT-01 | BOOKED, start + 4m59s; evaluate eligibility | Not eligible. |
| LAT-02 | BOOKED, start + exactly 5m; evaluate | Eligible once, review appears; not cancelled. |
| LAT-03 | CHECKED_IN at start + 5m | No overdue flag; state unchanged. |
| LAT-04 | Two eligibility checks on same appointment | One review event, no duplicate work item. |
| LAT-05 | Staff records no answer while REVIEW | Contact history contains actor, time, outcome; status remains REVIEW. |
| LAT-06 | Patient requests new occupied slot while REVIEW | Reschedule fails; original slot/status intact. |
| LAT-07 | Staff manually cancels with valid reason | Status CANCELLED; slot available subject to capacity/time policy. |
| LAT-08 | Simultaneous check-in and stale no-show decision | One consistent outcome; stale decision rejected or reconciled. |
| LAT-09 | Unauthorized actor tries to log contact | Access denied; no contact record or state change. |
| LAT-10 | Same instant in UTC and clinic local time | Eligibility identical. |
| LAT-11 | Service restart or delayed scheduled evaluation | Eligible record discovered once; timestamp preserved. |
| LAT-12 | Reminder delivery fails | Failure visible for staff; no automatic cancellation. |

LAT-06 and LAT-07 extend existing reschedule/cancellation behavior into REVIEW and policy context; prior tests do not execute these new cases. No new implementation or test-count inflation.

## 5. Release gate and backlog

| Priority | Change | Definition of done |
|---|---|---|
| P1 | Confirm late/no-show business rules and contact ownership | Approved decision table, exact boundary, data minimization, conflict path. |
| P1 | Genuine role/clinic authorization | Authenticated principals; least privilege; negative tests across records/clinics. |
| P1 | Timed review and contact attempts | Clock-injectable evaluation, idempotent review, contact history, LAT-01..05, 08..11. |
| P2 | Reminders and reliability | Consent/opt-out, actual channel contract, delivery failure/retry and LAT-12. |
| P2 | Concurrency and recovery | Multi-connection or representative environment; recovery tests, transaction rollback and audit. |
| P2 | Stakeholder UAT | Staff and patient scenarios, approved policy, traceable evidence; never real data in this demo. |

**Interview discussion:** Why is a green test run not the same as completed requirements? FR-07 is the clearest example: manual review works, but the five-minute rule and contact workflow remain to be built. This distinction prevents a BA from promising readiness on the basis of a misleading aggregate pass rate.

## v1.2 follow-up (2027-01-01)

The preceding matrix is the v1.1 historical baseline. [v1.2 overdue review queue](overdue-review-queue.md) implements the read-only portion of FR-07 with 13 additional passing local tests (26/26 total). No state changes or persisted tasks occur during reads. FR-07 remains partial; FR-06/08 are unchanged, and stale-decision and real access-control gates remain open.

## Follow-up verification (2027-01-02)

[Overdue workflow verification](overdue-workflow-verification.md) reran all 26 existing tests and exercised nine separate HTTP checks. W08 and W09 provide direct local evidence for LAT-06 and LAT-07 in REVIEW context; broader timing and operational policy are still unvalidated. G01 reproduces a stale review after reschedule (related to LAT-08); the proposed revision-token conflict gate SD-01..08 is not implemented. No additional unit tests or production UAT claimed.
