"""Unit and HTTP integration tests for the synthetic QuickBite prototype."""
import json
from concurrent.futures import ThreadPoolExecutor
from threading import Thread
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from app import QuickBite, Problem, build_server


class LifecycleTests(unittest.TestCase):
    def setUp(self):
        self.q = QuickBite()
        self.payload = {"key": "demo", "cart": {"burger": 2, "tea": 1}, "method": "cash"}
        self.o = self.q.checkout("customer-1", self.payload)

    def act(self, actor, action, reason=None, version=None):
        self.o = self.q.command(self.o["ref"], actor, {"action": action, "version": self.o["version"] if version is None else version, "reason": reason})
        return self.o

    def test_amount_and_status(self):
        self.assertEqual(self.o["total_minor"], 1950)
        self.assertEqual(self.o["status"], "PENDING_RESTAURANT")
        self.assertEqual(self.o["payment"], "NOT_REQUIRED_ONLINE")

    def test_retry_idempotency(self):
        self.assertEqual(self.q.checkout("customer-1", self.payload)["ref"], self.o["ref"])
        self.assertEqual(len(self.q.orders), 1)
        with self.assertRaises(Problem):
            self.q.checkout("customer-1", {**self.payload, "method": "online"})

    def test_invalid_cart(self):
        for cart in ({}, {"pizza": 1}, {"burger": True}, {"burger": 0}, {"burger": 2.5}):
            with self.subTest(cart=cart), self.assertRaises(Problem):
                self.q.checkout("customer-1", {"key": "bad", "cart": cart, "method": "cash"})

    def test_happy_path(self):
        for actor, action in [
            ("restaurant-1", "accept"), ("restaurant-1", "prepare"), ("restaurant-1", "ready"),
            ("courier-1", "pickup"), ("courier-1", "deliver")
        ]:
            self.act(actor, action)
        self.assertEqual(self.o["status"], "DELIVERED")
        self.assertEqual(self.o["version"], 6)
        self.assertEqual(self.q.report("admin-1")["delivered_order_value_minor"], 1950)

    def test_wrong_role(self):
        with self.assertRaises(Problem) as error:
            self.act("courier-1", "accept")
        self.assertEqual(error.exception.status, 403)

    def test_illegal_transition(self):
        with self.assertRaises(Problem) as error:
            self.act("courier-1", "deliver")
        self.assertEqual(error.exception.status, 409)

    def test_customer_isolation(self):
        self.assertEqual(self.q.list_orders("customer-2"), [])
        with self.assertRaises(Problem) as error:
            self.act("customer-2", "request_cancel", "Changed plan")
        self.assertEqual(error.exception.status, 404)

    def test_cancellation_case_and_audit(self):
        self.act("customer-1", "request_cancel", "Changed plan")
        self.assertEqual(self.o["status"], "PENDING_RESTAURANT")
        case = self.o["cancellation"]["ref"]
        self.act("customer-1", "request_cancel", "Changed plan", version=1)
        self.assertEqual(case, self.o["cancellation"]["ref"])
        self.act("admin-1", "approve_cancel", "Eligible")
        self.assertEqual(self.o["status"], "CANCELLED")
        self.assertEqual(self.o["cancellation"]["status"], "APPROVED")
        self.assertEqual(len(self.o["history"]), 3)
        self.assertEqual(self.q.report("admin-1")["delivered_count"], 0)

    def test_online_simulation_settlement(self):
        self.o = self.q.checkout("customer-1", {**self.payload, "key": "online", "method": "online"})
        self.assertEqual(self.o["status"], "PENDING_PAYMENT")
        with self.assertRaises(Problem):
            self.act("restaurant-1", "accept")
        self.act("system", "payment_ready")
        self.act("system", "payment_ready", version=1)
        self.act("restaurant-1", "reject", "Unavailable")
        self.assertEqual(self.o["payment"], "VOID_PENDING")
        self.assertEqual(self.o["status"], "REJECTED")
        self.act("system", "confirm_void")
        self.assertEqual(self.o["payment"], "VOIDED")
        self.assertEqual(self.o["status"], "REJECTED")

    def test_abandon_pending(self):
        self.o = self.q.checkout("customer-1", {**self.payload, "key": "abandon", "method": "online"})
        self.act("customer-1", "abandon")
        self.assertEqual(self.o["status"], "CANCELLED")
        with self.assertRaises(Problem):
            self.act("system", "payment_ready")

    def test_stale_update(self):
        self.act("restaurant-1", "accept")
        with self.assertRaises(Problem):
            self.act("restaurant-1", "prepare", version=1)
        self.assertEqual(self.q.list_orders("customer-1")[0]["status"], "ACCEPTED")

    def test_accept_expire_race(self):
        ref = self.o["ref"]
        def attempt(actor, action):
            try:
                return self.q.command(ref, actor, {"action": action, "version": 1})["status"]
            except Problem as err:
                return err.status
        with ThreadPoolExecutor(max_workers=2) as pool:
            a = pool.submit(attempt, "restaurant-1", "accept")
            b = pool.submit(attempt, "system", "expire")
        results = (a.result(), b.result())
        self.assertIn(409, results)
        self.assertTrue("ACCEPTED" in results or "EXPIRED" in results)
        self.assertEqual(self.q.list_orders("customer-1")[0]["version"], 2)

    def test_pickup_denies_pending_case(self):
        self.act("restaurant-1", "accept")
        self.act("restaurant-1", "prepare")
        self.act("restaurant-1", "ready")
        self.act("customer-1", "request_cancel", "Change")
        self.act("courier-1", "pickup")
        self.assertEqual(self.o["cancellation"]["status"], "DENIED")
        with self.assertRaises(Problem):
            self.act("admin-1", "approve_cancel", "Too late")

    def test_report_requires_admin(self):
        with self.assertRaises(Problem):
            self.q.report("customer-1")


class HTTPTests(unittest.TestCase):
    def setUp(self):
        self.server = build_server(0)
        self.thread = Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.url = "http://127.0.0.1:%d" % self.server.server_port

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def call(self, path, actor="customer-1", data=None):
        req = Request(self.url + path, headers={"X-Demo-Actor": actor, "Content-Type": "application/json"},
                      data=None if data is None else json.dumps(data).encode())
        try:
            with urlopen(req, timeout=3) as response:
                return response.status, json.loads(response.read())
        except HTTPError as e:
            return e.code, json.loads(e.read())

    def test_browser_entry_and_api(self):
        with urlopen(self.url, timeout=3) as response:
            self.assertIn(b"QuickBite", response.read())
        self.assertEqual(self.call("/api/menu")[0], 200)
        code, order = self.call("/api/checkout", data={"key": "http", "cart": {"tea": 1}, "method": "cash"})
        self.assertEqual(code, 201)
        self.assertEqual(order["total_minor"], 250)
        path = "/api/orders/" + order["ref"] + "/command"
        self.assertEqual(self.call(path, actor="customer-2", data={"action": "accept", "version": 1})[0], 404)
        code, updated = self.call(path, actor="restaurant-1", data={"action": "accept", "version": 1})
        self.assertEqual(code, 200)
        self.assertEqual(updated["status"], "ACCEPTED")


if __name__ == "__main__":
    unittest.main()
