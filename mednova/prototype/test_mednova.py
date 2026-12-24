"""Executable acceptance tests for the MedNova demo."""
import unittest
from concurrent.futures import ThreadPoolExecutor
from mednova import AppointmentStore, Conflict, Forbidden, NotFound, ThreadingHTTPServer, make_handler
from threading import Thread
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError


class AcceptanceTests(unittest.TestCase):
    def setUp(self):
        self.store = AppointmentStore()
        self.store.seed()

    def tearDown(self):
        self.store.conn.close()

    def test_filter_availability(self):
        slots = self.store.available(clinic="North Demo Clinic")
        self.assertEqual([s["id"] for s in slots], ["S1", "S2"])

    def test_booking_unique_reference(self):
        a = self.store.book("S1", "demo-member-a")
        b = self.store.book("S2", "demo-member-a")
        self.assertNotEqual(a["id"], b["id"])
        self.assertEqual(a["status"], "BOOKED")

    def test_concurrent_booking_only_one_succeeds(self):
        def book(member):
            try:
                self.store.book("S1", member)
                return 201
            except Conflict:
                return 409
        with ThreadPoolExecutor(2) as executor:
            results = list(executor.map(book, ["demo-member-a", "demo-member-b"]))
        self.assertEqual(sorted(results), [201, 409])
        self.assertNotIn("S1", [s["id"] for s in self.store.available()])

    def test_invalid_slot(self):
        with self.assertRaises(NotFound):
            self.store.book("missing", "demo-member-a")

    def test_cancel_frees_slot_and_logs_reason(self):
        a = self.store.book("S1", "demo-member-a")
        self.store.transition(a["id"], "CANCELLED", "demo-member-a", "demo request")
        self.assertIn("S1", [s["id"] for s in self.store.available()])
        self.assertEqual(self.store.history(a["id"], "demo-staff")[-1]["reason"], "demo request")
        self.store.book("S1", "demo-member-b")

    def test_reschedule_failed_preserves_original(self):
        a = self.store.book("S1", "demo-member-a")
        self.store.book("S2", "demo-member-b")
        with self.assertRaises(Conflict):
            self.store.reschedule(a["id"], "S2", "demo-member-a")
        self.assertEqual(self.store.get(a["id"], "demo-member-a")["slot_id"], "S1")
        self.assertEqual(len(self.store.history(a["id"], "demo-member-a")), 1)

    def test_reschedule_success_releases_source(self):
        a = self.store.book("S1", "demo-member-a")
        self.store.reschedule(a["id"], "S2", "demo-member-a")
        free = [s["id"] for s in self.store.available()]
        self.assertIn("S1", free)
        self.assertNotIn("S2", free)

    def test_member_cannot_read_other_member(self):
        a = self.store.book("S1", "demo-member-a")
        with self.assertRaises(Forbidden):
            self.store.get(a["id"], "demo-member-b")
        with self.assertRaises(Forbidden):
            self.store.history(a["id"], "demo-member-b")

    def test_staff_only_transition_and_queue(self):
        a = self.store.book("S1", "demo-member-a")
        with self.assertRaises(Forbidden):
            self.store.transition(a["id"], "REVIEW", "demo-member-a", "late")
        with self.assertRaises(Forbidden):
            self.store.staff_queue("demo-member-a")
        self.store.transition(a["id"], "REVIEW", "demo-staff", "synthetic overdue review")
        self.assertEqual(self.store.staff_queue("demo-staff")[0]["status"], "REVIEW")

    def test_terminal_transition_blocked(self):
        a = self.store.book("S1", "demo-member-a")
        self.store.transition(a["id"], "CHECKED_IN", "demo-staff")
        self.store.transition(a["id"], "COMPLETED", "demo-staff")
        with self.assertRaises(Conflict):
            self.store.transition(a["id"], "CANCELLED", "demo-staff", "invalid")

    def test_reason_required(self):
        a = self.store.book("S1", "demo-member-a")
        with self.assertRaises(ValueError):
            self.store.transition(a["id"], "CANCELLED", "demo-member-a")
        self.assertEqual(self.store.get(a["id"], "demo-member-a")["status"], "BOOKED")

    def test_history_records_actor_and_states(self):
        a = self.store.book("S1", "demo-member-a")
        self.store.transition(a["id"], "CHECKED_IN", "demo-staff")
        last = self.store.history(a["id"], "demo-member-a")[-1]
        self.assertEqual((last["actor"], last["previous"], last["current"]),
                         ("demo-staff", "BOOKED", "CHECKED_IN"))
        self.assertTrue(last["changed_at"])



class HTTPAcceptanceTest(unittest.TestCase):
    def test_json_api_workflow(self):
        store = AppointmentStore()
        store.seed()
        with ThreadingHTTPServer(("127.0.0.1", 0), make_handler(store)) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            base = f"http://127.0.0.1:{server.server_port}"

            def req(path, actor=None, data=None):
                headers = {"X-Demo-Actor": actor} if actor else {}
                payload = json.dumps(data).encode() if data is not None else None
                request = Request(base + path, headers=headers, data=payload)
                try:
                    with urlopen(request, timeout=3) as response:
                        return response.status, json.load(response)
                except HTTPError as exc:
                    return exc.code, json.load(exc)

            try:
                self.assertEqual(req("/slots")[0], 200)
                status, a = req("/appointments", "demo-member-a", {"slot_id": "S1"})
                self.assertEqual(status, 201)
                self.assertEqual(req("/appointments", "demo-member-b", {"slot_id": "S1"})[0], 409)
                path = "/appointments/" + a["id"]
                self.assertEqual(req(path, "demo-member-b")[0], 403)
                self.assertEqual(req(path + "/reschedule", "demo-member-a", {"slot_id": "S2"})[0], 200)
                self.assertEqual(req(path + "/status", "demo-staff", {"status": "CHECKED_IN"})[0], 200)
                self.assertEqual(req(path + "/history", "demo-member-a")[0], 200)
            finally:
                server.shutdown()
                thread.join()
                store.conn.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
