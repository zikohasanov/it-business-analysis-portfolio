# MedNova v1.2 — Staff overdue review queue

**AI-assisted, self-initiated portfolio exercise. Fictional clinics, synthetic data only; no production use or stakeholder approval claimed.**

## Why this increment?
The v1.1 traceability review identified a gap in FR-07: the original staff queue contained all BOOKED, REVIEW and CHECKED_IN appointments, not specifically those five minutes late. A receptionist had to identify the overdue ones manually. This increment tests a proposed clock-based read-only worklist without silently cancelling appointments or moving them to REVIEW.

A BA should distinguish eligibility (a candidate for staff review) from a decision (an authorized change of state). The proposed five-minute grace period is still a business-policy assumption, not a clinical standard.

**User story:** As registration staff, I want to see unreviewed overdue bookings in chronological order so I can prioritize follow-up without automatically releasing a patient's appointment.

**Stakeholders:** registration staff, clinic administrators, clinical operations and the product owner. Validate the grace period, ownership by clinic, what to do with late arrivals and staffing capacity before treating this as a release requirement.

## Scope and decision table

| Status | Time since current slot start | Worklist result | State or slot change |
|---|---|---|---|
| BOOKED | Future or < 5 minutes | Not listed | None |
| BOOKED | ≥ 5 minutes | Listed once in snapshot | None |
| REVIEW | Any | Excluded (already under review) | None |
| CHECKED_IN / COMPLETED / CANCELLED / NO_SHOW | Any | Excluded | None |
| Any | Unauthorized actor | 403 | None |

The read-only worklist is a projection, not a separate persisted task. Subsequent requests re-evaluate the current slot and current status. Use the server clock and UTC instants; no clock supplied by the HTTP caller. Existing staff queue and mutation endpoints are unchanged.

```mermaid
flowchart TD
 A[Staff requests overdue queue] --> B{Demo staff role?}
 B -- No --> C[403]
 B -- Yes --> D[Read current BOOKED rows and slot starts]
 D --> E{Server now >= start + 5 min?}
 E -- No --> F[Exclude]
 E -- Yes --> G[Include minimal worklist fields]
 G --> H[Sort oldest first]
 F --> H
 H --> I[Return snapshot; no state mutation]
 I --> J[Staff validates current appointment before a manual decision]
```

## Local API contract

`GET /staff/overdue`, header `X-Demo-Actor: demo-staff`.

200: JSON array, ordered oldest first with appointment ID as a deterministic tie-breaker. Sample response (synthetic values):

```json
[
  {
    "id": "example-reference",
    "slot_id": "S1",
    "clinic": "North Demo Clinic",
    "start_at": "2027-01-01T09:00:00+00:00",
    "late_seconds": 300
  }
]
```

An empty list means no currently eligible records. No member ID or contact details included. 403 for non-staff or missing demo actor. The timestamp is UTC ISO 8601; lateness is whole elapsed seconds, with exact 5-minute inclusion evaluated before rounding. The existing demo seed creates future appointments, so the live CLI starts with an empty overdue queue; the injected clock and synthetic test fixtures exercise actual past/boundary timestamps.

## Proposed requirements and traceability

| ID | Acceptance criterion | Executable evidence in test_late_queue.py |
|---|---|---|
| LR-01 (FR-07) | BOOKED at 4m59.999999s not listed; at 5m listed; future not listed | before_threshold, exact_boundary, future_not_eligible |
| LR-02 (FR-07) | REVIEW and all non-BOOKED states excluded | review_and_no_show_excluded, checked_in_completed_cancelled_excluded |
| LR-03 (FR-07/10) | A repeat read does not duplicate a row, mutate status/audit, or release a slot | repeated_reads_no_side_effect |
| LR-04 (FR-05/07) | Successful reschedule uses the new slot; failure preserves original eligibility | reschedule_uses_current_slot, failed_reschedule_preserves_candidate |
| LR-05 (FR-07) | Equivalent time-zone offsets produce same result; naive clock rejected | timezone_equivalent_instants, naive_clock_rejected |
| LR-06 (FR-07/09) | Oldest first; member ID omitted; staff-only API, 403 otherwise | order_oldest_first, member_denied, http_staff_queue_and_denial |

These 13 tests extend the original 13 MedNova tests. Python 3.12.16, local run on 2027-01-01: 26/26 passed, including the existing booking concurrency and HTTP workflow and new HTTP authorization/read workflow.

```bash
cd mednova/prototype
python -m unittest -v
```

## Remaining release gates
- FR-07 remains **partial**: read-only queue now implemented, persisted review events, automatic detection/notifications and staff resolution are not. LAT-02/04 describe a persisted review work item in the earlier proposed policy, which this increment deliberately does not implement. LAT-01/03/10 and read-only parts of LAT-02/04 have evidence; LAT-06/07 still require their specific REVIEW-context tests.
- Contact-attempt history/reminders (FR-08/06) remain unimplemented. No automatic no-show. Staff must confirm the latest appointment before deciding; expected state/slot version checks for stale decisions are still a backlog item (LAT-08).
- Forgeable local demo headers are not secure authentication. Cross-clinic authorization, multi-process snapshot consistency, database growth/performance, retention, operational testing and demand validation are pending. No real patient data, claims of reduced no-shows, or UAT.

**Interview takeaway:** Reading an overdue list must not change appointment status. A deterministic boundary test and a locked snapshot give evidence of a concrete requirement while keeping future clinical decisions explicit and reviewable.

## Reproducible review walkthrough (2027-01-02)

[Observed HTTP walkthrough and stale-decision risk](overdue-workflow-verification.md) provides new local evidence for LAT-06/07 and reproduces a stale action after rescheduling. The preceding v1.2 implementation summary remains historical; the proposed revision-token conflict gate is still unimplemented.
