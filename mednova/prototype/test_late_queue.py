"""Tests of a proposed read-only five-minute overdue review queue."""
from datetime import datetime, timedelta, timezone
from threading import Thread
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import json
import unittest

from mednova import AppointmentStore, Forbidden, Conflict, ThreadingHTTPServer, make_handler

BASE = datetime(2027, 1, 1, 9, tzinfo=timezone.utc)
STAFF = "demo-staff"
MEMBER = "demo-member-a"


class OverdueQueueTests(unittest.TestCase):
    def setUp(self):
        self.now = BASE
        self.store = AppointmentStore(clock=lambda: self.now)
        self.store.seed()
        for index in range(1, 5):
            self.set_start(f"S{index}", BASE + timedelta(hours=index - 1))

    def tearDown(self):
        self.store.conn.close()

    def set_start(self, slot, timestamp):
        with self.store.transaction():
            self.store.conn.execute("UPDATE slots SET start_at=? WHERE id=?",
                                    (timestamp.isoformat(), slot))

    def book(self, slot="S1"):
        return self.store.book(slot, MEMBER)["id"]

    def test_before_threshold(self):
        self.book()
        self.now = BASE + timedelta(minutes=4, seconds=59, microseconds=999999)
        self.assertEqual(self.store.overdue_queue(STAFF), [])

    def test_exact_boundary(self):
        ref = self.book()
        self.now = BASE + timedelta(minutes=5)
        items = self.store.overdue_queue(STAFF)
        self.assertEqual(items, [{"id": ref, "slot_id": "S1",
                                 "clinic": "North Demo Clinic",
                                 "start_at": BASE.isoformat(), "late_seconds": 300}])

    def test_future_not_eligible(self):
        self.book("S2")
        self.now = BASE + timedelta(minutes=30)
        self.assertEqual(self.store.overdue_queue(STAFF), [])

    def test_repeated_reads_no_side_effect(self):
        ref = self.book()
        self.now += timedelta(minutes=6)
        before = self.store.history(ref, STAFF)
        first = self.store.overdue_queue(STAFF)
        self.assertEqual(self.store.overdue_queue(STAFF), first)
        self.assertEqual(len(first), 1)
        self.assertEqual(self.store.get(ref, STAFF)["status"], "BOOKED")
        self.assertEqual(self.store.history(ref, STAFF), before)
        self.assertNotIn("S1", [s["id"] for s in self.store.available()])

    def test_review_and_no_show_excluded(self):
        a = self.book("S1")
        b = self.book("S2")
        self.store.transition(a, "REVIEW", STAFF, "review requested")
        self.store.transition(b, "REVIEW", STAFF, "review requested")
        self.store.transition(b, "NO_SHOW", STAFF, "manual decision")
        self.now = BASE + timedelta(hours=3)
        self.assertEqual(self.store.overdue_queue(STAFF), [])

    def test_checked_in_completed_cancelled_excluded(self):
        a, b, c = (self.book(slot) for slot in ("S1", "S2", "S3"))
        self.store.transition(a, "CHECKED_IN", STAFF)
        self.store.transition(b, "CHECKED_IN", STAFF)
        self.store.transition(b, "COMPLETED", STAFF)
        self.store.transition(c, "CANCELLED", MEMBER, "cancel request")
        self.now = BASE + timedelta(hours=4)
        self.assertEqual(self.store.overdue_queue(STAFF), [])

    def test_reschedule_uses_current_slot(self):
        ref = self.book()
        self.now = BASE + timedelta(minutes=10)
        self.assertEqual(self.store.overdue_queue(STAFF)[0]["id"], ref)
        self.store.reschedule(ref, "S2", MEMBER)
        self.assertEqual(self.store.overdue_queue(STAFF), [])
        self.now = BASE + timedelta(hours=1, minutes=5)
        self.assertEqual(self.store.overdue_queue(STAFF)[0]["slot_id"], "S2")

    def test_failed_reschedule_preserves_candidate(self):
        a = self.book()
        self.book("S2")
        self.now = BASE + timedelta(minutes=6)
        with self.assertRaises(Conflict):
            self.store.reschedule(a, "S2", MEMBER)
        self.assertEqual(self.store.overdue_queue(STAFF)[0]["slot_id"], "S1")

    def test_timezone_equivalent_instants(self):
        az = timezone(timedelta(hours=4))
        self.set_start("S1", BASE.astimezone(az))
        self.book()
        self.now = (BASE + timedelta(minutes=5)).astimezone(az)
        self.assertEqual(self.store.overdue_queue(STAFF)[0]["late_seconds"], 300)
        self.assertEqual(self.store.overdue_queue(STAFF)[0]["start_at"], BASE.isoformat())

    def test_order_oldest_first(self):
        a, b = self.book("S2"), self.book("S1")
        self.now = BASE + timedelta(hours=2)
        items = self.store.overdue_queue(STAFF)
        self.assertEqual([item["id"] for item in items], [b, a])
        self.assertTrue(all("member_id" not in item for item in items))

    def test_naive_clock_rejected(self):
        self.book()
        self.now = BASE.replace(tzinfo=None)
        with self.assertRaises(ValueError):
            self.store.overdue_queue(STAFF)

    def test_member_denied(self):
        self.book()
        with self.assertRaises(Forbidden):
            self.store.overdue_queue(MEMBER)

    def test_http_staff_queue_and_denial(self):
        ref = self.book()
        self.now = BASE + timedelta(minutes=5)
        with ThreadingHTTPServer(("127.0.0.1", 0), make_handler(self.store)) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            url = f"http://127.0.0.1:{server.server_port}/staff/overdue"
            try:
                with urlopen(Request(url, headers={"X-Demo-Actor": STAFF}), timeout=3) as response:
                    self.assertEqual(response.status, 200)
                    self.assertEqual(json.load(response)[0]["id"], ref)
                for actor in [MEMBER, None]:
                    with self.assertRaises(HTTPError) as failure:
                        urlopen(Request(url, headers={"X-Demo-Actor": actor} if actor else {}), timeout=3)
                    self.assertEqual(failure.exception.code, 403)
                    failure.exception.close()
            finally:
                server.shutdown()
                thread.join()


if __name__ == "__main__":
    unittest.main(verbosity=2)
