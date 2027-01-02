# MedNova Healthcare — Appointment Management

**Portfolio case study · AI-assisted · Fictional business scenario · Requirements design + runnable local prototype**

## Business problem

A hypothetical three-clinic network relies on telephone appointment scheduling. Patients cannot easily see availability, simultaneous booking requests can conflict, and missed appointments leave unused capacity. The proposed solution is a single online booking and staff scheduling service.

## Outcomes and scope

| Outcome | Proposed measurement |
|---|---|
| Improve access | Share of appointments booked online |
| Prevent scheduling conflicts | Confirmed overlapping appointments per provider (design target: zero) |
| Reduce wasted capacity | No-show rate and filled appointment slots |
| Improve efficiency | Median time to book an appointment |

Baseline measures and operational targets require discovery. No improvement has yet been measured.

**MVP:** clinic, specialty and clinician search; available slots; booking, cancellation and rescheduling; reminders; staff appointment queue; status history and role-based access. Clinical records, insurance, billing and telemedicine are out of scope.

## Stakeholders

Patients, registration staff, clinicians, clinic administrators and central operations. The BA would validate current workflows and decision rights with registration staff and clinical operations before requirements baselining.

## Proposed process

```mermaid
flowchart TD
  A[Choose clinic and clinician] --> B[View available slots]
  B --> C[Request appointment]
  C --> D{Slot valid and available?}
  D -- No --> B
  D -- Yes --> E[Confirm appointment]
  E --> F[Send reminder]
  F --> G{Patient arrives?}
  G -- Yes --> H[Check in]
  G -- No --> I[Staff reviews overdue appointment]
  I --> J{Contact outcome}
  J -- Reschedule --> B
  J -- Cancel --> K[Release or reconcile slot]
  J -- Pending --> L[Record follow-up decision]
```

This is a proposed flowchart, not an observed process or formal BPMN diagram.

## Core requirements and acceptance tests

| ID | Requirement | Illustrative acceptance condition |
|---|---|---|
| FR-01 | Show availability by clinic and clinician | Selection excludes inactive or unavailable slots. |
| FR-02 | Create one confirmed booking for one available slot | Two concurrent requests cannot both succeed for the same single-capacity slot. |
| FR-03 | Confirm booking with a unique reference | Successful request returns a reference and booking details. |
| FR-04 | Permit authorized cancellation | A successful cancellation records its reason and reconciles availability. |
| FR-05 | Reschedule to an available slot | New slot is reserved and previous one released without losing the booking if reservation fails. |
| FR-06 | Support reminders | A configured reminder is dispatched; delivery failures are tracked. |
| FR-07 | Flag overdue appointments for staff review | Staff see eligible appointments after the agreed grace period. |
| FR-08 | Record contact attempts | Authorized staff can record outcome and timestamp. |
| FR-09 | Restrict access by role | Patients cannot view other patients' records. |
| FR-10 | Maintain appointment change history | Relevant changes have actor, timestamp and old/new status. |

## Design decisions and risks

- **Concurrent booking:** enforce availability transactionally on the server; a UI check alone cannot prevent duplicate reservations.
- **Late/no-show:** staff review is preferable to an irreversible automatic cancellation until grace period and escalation policy are confirmed.
- **Privacy:** collect the minimum booking information and authorize access by role and clinic. No real health or patient information is included here.
- **Reliability:** define reminder retry, downtime fallback, audit retention and recovery with the product owner.

## Status and next steps

The original learning exercise produced a draft BRD/SRS and acceptance criteria. This public summary is deliberately sanitized. It contains no client records or internal source document. Next: validate assumptions, model formal BPMN swimlanes, specify the slot-reservation API and turn acceptance conditions into executable tests. The case study acceptance conditions are not executed against a real clinical system. A separate local synthetic-data prototype and its executable tests are available below.

## Runnable code

[Open the prototype and setup instructions](prototype/README.md). The Python/SQLite demo illustrates booking conflicts, appointment lifecycle and simulated access decisions. Twenty-six local tests passed, including concurrent booking, a local HTTP workflow and 13 new overdue-queue checks. It is not a production healthcare system: data is synthetic and in-memory, authentication is simulated, and reminders and deployment are not implemented.

## Requirements traceability and acceptance readiness

[MedNova v1.1 requirements traceability matrix and five-minute late-review design](acceptance-traceability.md) maps all ten functional requirements to existing test evidence, exposes the unmet reminder and contact workflows, and defines twelve draft acceptance cases for a proposed policy. Existing 13 tests were re-run successfully on 2026-12-29; no new implementation or production UAT is claimed.

## v1.2 read-only overdue queue

[Overdue review queue](overdue-review-queue.md) implements a staff-only, five-minute eligibility snapshot with no automatic cancellation or state mutation. FR-07 remains partial: review events, contact attempts and stale-decision protection are still open. Local verification: 26/26 tests passed on 2027-01-01 (13 original + 13 new).

## Reproducible workflow verification (2027-01-02)

[HTTP walkthrough and stale-decision analysis](overdue-workflow-verification.md) demonstrates the actual queue boundary and REVIEW-context cases through a deterministic synthetic fixture. Nine separate scenario checks passed, and it exposed a stale-review gap after rescheduling. The existing 26 automated tests were rerun and passed; no business logic was changed and the proposed revision-token contract remains unimplemented.
