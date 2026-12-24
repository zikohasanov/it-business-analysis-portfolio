# MedNova — runnable appointment booking prototype

**AI-assisted personal portfolio exercise · Fictional clinics · Synthetic demo data only**

This dependency-free local Python prototype implements selected scheduling requirements from [the MedNova case study](../README.md). It is not clinical software or a production deployment. It uses four synthetic, single-capacity slots across three fictional clinics.

## Run it

Requires Python 3.10+ and the standard library; no package installation or credentials.

```bash
cd mednova/prototype
python mednova.py
python -m unittest -v
```

The default CLI demo reserves a slot, blocks a conflicting reservation, reschedules the original appointment, shows released slots and prints the audit history. All data is ephemeral.

To start a local JSON API instead:

```bash
python mednova.py --serve --port 8000
```

The API binds to `127.0.0.1` only. Terminate with Ctrl+C. For example:

```bash
curl http://127.0.0.1:8000/slots
curl -X POST http://127.0.0.1:8000/appointments \
  -H 'Content-Type: application/json' \
  -H 'X-Demo-Actor: demo-member-a' \
  -d '{"slot_id":"S1"}'
```

The booking response contains an `id`; replace `REF` below with that identifier.

```bash
curl -X POST http://127.0.0.1:8000/appointments/REF/reschedule \
  -H 'X-Demo-Actor: demo-member-a' \
  -d '{"slot_id":"S2"}'
curl -X POST http://127.0.0.1:8000/appointments/REF/status \
  -H 'X-Demo-Actor: demo-staff' \
  -d '{"status":"CHECKED_IN"}'
curl http://127.0.0.1:8000/appointments/REF/history \
  -H 'X-Demo-Actor: demo-member-a'
```

## Contract

| Verb | Path | Purpose |
|---|---|---|
| GET | /slots?clinic=...&clinician=... | Filter available slots |
| POST | /appointments | Book a slot (slot_id) |
| GET | /appointments/REF | Retrieve own booking or staff view |
| POST | /appointments/REF/reschedule | Reserve a new slot (slot_id), atomically release previous |
| POST | /appointments/REF/status | Apply state transition (status, optional reason) |
| GET | /appointments/REF/history | Audit trail |
| GET | /staff/queue | Staff queue |

Responses: 200/201 success, 400 invalid input, 403 demo-role restriction, 404 missing entity, 409 conflict or invalid status transition.

## Business decisions and traceability

- FR-01: Filter active, unallocated slots by clinic or provider.
- FR-02/03: Unique provider/start constraint on slots; unique non-cancelled appointment index on each slot; transactional booking with generated reference. One reservation wins when two simultaneous threads book the same slot.
- FR-04/05: Cancellation records a reason and reopens the slot. Failed reschedule rolls back entirely instead of losing the original booking.
- FR-07: Staff can manually set REVIEW and make a documented no-show decision. No automated lateness policy.
- FR-09: Demonstrates owner vs staff access decisions with intentionally synthetic actor headers. These are not authentication.
- FR-10: Status and reschedule changes write same-transaction actor, old/new state, reason and timestamp records.

State model:

```mermaid
stateDiagram-v2
  [*] --> BOOKED
  BOOKED --> REVIEW
  REVIEW --> BOOKED: staff return or reschedule
  BOOKED --> CHECKED_IN
  REVIEW --> CHECKED_IN
  BOOKED --> CANCELLED
  REVIEW --> CANCELLED
  REVIEW --> NO_SHOW
  CHECKED_IN --> COMPLETED
```

## Tests and limitations

13 automated tests passed locally, including a concurrent booking test, successful and failed reschedule, access rejection, required reasons, terminal states, audit and a seven-check HTTP workflow. These are prototype tests, not real-user acceptance or security validation.

- `mednova.py`: schema, transactional domain logic, CLI and JSON API.
- `test_mednova.py`: executable unit and HTTP smoke tests.
- In-memory SQLite: data is lost on restart. No real patient names, health information, payment data or contact details.
- Demo actor headers are deliberately forgeable for local testing. Real authentication, granular staff/clinic authorization, transport security and audit retention are unimplemented. Do not host or enter real data.
- Fixed single-capacity, non-overlapping synthetic slots; no real clinician schedules, reminders, automated late detection or verified user interviews. Expiration/timing enforcement and cross-process production load testing remain future work.
