"""Synthetic, reproducible MedNova HTTP acceptance walkthrough, not clinical UAT.

Run: python demo_overdue_workflow.py
This fixture uses a fixed queue clock and in-memory data. The normal CLI/API
and application logic are unchanged. Audit timestamps still use wall time.
"""
from datetime import datetime, timedelta, timezone
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen
import json

from mednova import AppointmentStore, ThreadingHTTPServer, make_handler

BASE = datetime(2027, 1, 1, 9, tzinfo=timezone.utc)
STAFF = "demo-staff"
MEMBER = "demo-member-a"
OTHER = "demo-member-b"


def run():
    now = BASE + timedelta(minutes=4, seconds=59)
    store = AppointmentStore(clock=lambda: now)
    store.seed()
    # Explicitly replace future demo seed times in this ephemeral fixture only.
    with store.transaction():
        for i in range(1, 5):
            start = BASE + timedelta(hours=i - 1)
            store.conn.execute("UPDATE slots SET start_at=? WHERE id=?",
                               (start.isoformat(), f"S{i}"))

    try:
        with ThreadingHTTPServer(("127.0.0.1", 0), make_handler(store)) as server:
            worker = Thread(target=server.serve_forever, daemon=True)
            worker.start()
            base_url = f"http://127.0.0.1:{server.server_port}"

            def req(path, actor=None, body=None):
                headers = {"X-Demo-Actor": actor} if actor else {}
                if body is not None:
                    headers["Content-Type"] = "application/json"
                request = Request(base_url + path, headers=headers,
                                  data=json.dumps(body).encode() if body is not None else None)
                try:
                    with urlopen(request, timeout=3) as response:
                        return response.status, json.load(response)
                except HTTPError as exc:
                    with exc:
                        return exc.code, json.load(exc)

            def check(condition, label):
                if not condition:
                    raise AssertionError(label)
                print("PASS:", label)

            try:
                print("Synthetic queue clock: 2027-01-01, UTC; S1 09:00, S2 10:00, S3 11:00.")
                status, a = req("/appointments", MEMBER, {"slot_id": "S1"})
                check(status == 201 and a["status"] == "BOOKED", "W01 booking S1 -> HTTP 201, BOOKED")
                path = "/appointments/" + a["id"]
                check(req("/staff/overdue", STAFF) == (200, []),
                      "W02 09:04:59 -> HTTP 200, []")
                now = BASE + timedelta(minutes=5)
                status, items = req("/staff/overdue", STAFF)
                expected = [{"id": a["id"], "slot_id": "S1", "clinic": "North Demo Clinic",
                             "start_at": BASE.isoformat(), "late_seconds": 300}]
                check(status == 200 and items == expected,
                      "W03 09:05:00 -> one S1 candidate, late_seconds=300, minimal fields")
                # Print an alias rather than a random reference for repeatable evidence.
                print("      Response (reference alias):", json.dumps([{**items[0], "id": "A"}], sort_keys=True))
                check(req("/staff/overdue", MEMBER)[0] == 403 and req("/staff/overdue")[0] == 403,
                      "W04 member or missing actor -> HTTP 403")
                history = req(path + "/history", STAFF)
                check(req("/staff/overdue", STAFF) == (200, items)
                      and req(path + "/history", STAFF) == history
                      and req(path, STAFF)[1]["status"] == "BOOKED"
                      and "S1" not in [s["id"] for s in req("/slots")[1]],
                      "W05 repeated reads leave status, audit and reservation unchanged")
                check(req(path + "/status", STAFF, {"status": "NO_SHOW", "reason": "demo"})[0] == 409,
                      "W06 direct BOOKED -> NO_SHOW rejected (HTTP 409)")
                status, moved = req(path + "/reschedule", MEMBER, {"slot_id": "S2"})
                check(status == 200 and moved["slot_id"] == "S2"
                      and moved["status"] == "BOOKED" and req("/staff/overdue", STAFF) == (200, [])
                      and "S1" in [s["id"] for s in req("/slots")[1]],
                      "W07 reschedule to 10:00 -> queue empty; S1 released")

                # Characterization of a KNOWN GAP, not a passing acceptance case:
                # an earlier screen still has S1; the endpoint ignores the extra field.
                status, stale = req(path + "/status", STAFF, {
                    "status": "REVIEW", "reason": "demo stale snapshot",
                    "expected_slot_id": "S1"})
                after = req(path, STAFF)[1]
                if status == 200 and after["status"] == "REVIEW" and after["slot_id"] == "S2":
                    print("KNOWN GAP G01: stale S1 review -> HTTP 200, future S2 becomes REVIEW; proposed conflict gate is NOT implemented.")
                else:
                    print(f"CHANGED BEHAVIOR G01: HTTP {status}, current slot {after['slot_id']}, status {after['status']}; reassess gap.")

                # Separate booking B at the released, now-overdue S1; verify REVIEW context.
                status, b = req("/appointments", OTHER, {"slot_id": "S1"})
                if status != 201:
                    raise AssertionError("Fixture B could not book S1")
                bpath = "/appointments/" + b["id"]
                if req(bpath + "/status", STAFF, {"status": "REVIEW", "reason": "demo follow-up"})[0] != 200:
                    raise AssertionError("Fixture B could not enter REVIEW")
                if req("/appointments", MEMBER, {"slot_id": "S3"})[0] != 201:
                    raise AssertionError("Fixture target slot could not be occupied")
                prior = req(bpath + "/history", STAFF)
                status, _ = req(bpath + "/reschedule", OTHER, {"slot_id": "S3"})
                current = req(bpath, STAFF)[1]
                check(status == 409 and current["slot_id"] == "S1" and current["status"] == "REVIEW"
                      and req(bpath + "/history", STAFF) == prior,
                      "W08 occupied reschedule during REVIEW -> HTTP 409, original booking and history unchanged")
                status, cancelled = req(bpath + "/status", STAFF, {
                    "status": "CANCELLED", "reason": "synthetic patient cancellation request"})
                check(status == 200 and cancelled["status"] == "CANCELLED"
                      and "S1" in [s["id"] for s in req("/slots")[1]]
                      and req(bpath + "/history", STAFF)[1][-1]["reason"] == "synthetic patient cancellation request",
                      "W09 authorized cancellation from REVIEW -> HTTP 200, S1 released, reason logged")
                print("Walkthrough complete: 9 checks passed. G01 is a separate observed gap, not a pass.")
            finally:
                server.shutdown()
                worker.join()
    finally:
        store.conn.close()


if __name__ == "__main__":
    run()

