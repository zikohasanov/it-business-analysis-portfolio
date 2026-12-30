"""Characterization tests: demonstrate existing behavior, NOT a production risk fix."""
import unittest
from datetime import datetime, timezone, timedelta
from simulator import Simulator, State, Rejected


class TestLateEvidence(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 30, 9, tzinfo=timezone.utc)
        self.s = Simulator(lambda: self.now)
        self.a = self.s.create("DEMO", "INVOICE-1", "A", 2500)
        self.s.processor_event("A-failed", self.a.reference, State.FAILED)
        self.b = self.s.create("DEMO", "INVOICE-1", "B", 2500, retry=True)

    def late_success(self):
        self.now += timedelta(seconds=60)
        return self.s.processor_event("A-late-success", self.a.reference, State.SUCCESS)

    def test_01_late_conflict_preserves_original_outcome(self):
        self.assertEqual(self.late_success().status, State.FAILED)
        self.assertEqual(self.s.get(self.b.reference).status, State.PENDING)
        self.assertEqual([(c.reference, c.reason) for c in self.s.cases()],
                         [(self.a.reference, "TERMINAL_CONFLICT")])

    def test_02_existing_retry_can_still_complete(self):
        self.late_success()
        self.assertEqual(self.s.processor_event("B-success", self.b.reference, State.SUCCESS).status,
                         State.SUCCESS)
        self.assertEqual(len(self.s.cases()), 1)
        self.assertEqual(self.s.dashboard()[0]["recommended_action"], "Manual review")

    def test_03_new_attempt_blocked_even_after_retry_failure(self):
        self.late_success()
        self.s.processor_event("B-failed", self.b.reference, State.FAILED)
        before = len(self.s.audit())
        with self.assertRaises(Rejected):
            self.s.create("DEMO", "INVOICE-1", "C", 2500, retry=True)
        self.assertEqual(self.s.operation_count, 2)
        self.assertEqual(len(self.s.audit()), before)

    def test_04_state_summary_is_not_invoice_exposure(self):
        self.late_success()
        self.s.processor_event("B-success", self.b.reference, State.SUCCESS)
        report = self.s.summary(self.now.date())
        self.assertEqual(report["FAILED"], {"count": 1, "amount_minor": 2500})
        self.assertEqual(report["SUCCESS"], {"count": 1, "amount_minor": 2500})
        self.assertEqual(len(self.s.cases()), 1)
        self.assertEqual(self.s.get(self.a.reference).invoice, self.s.get(self.b.reference).invoice)

    def test_05_duplicate_late_event_no_extra_case_or_audit(self):
        self.late_success()
        count = len(self.s.audit())
        self.late_success()
        self.assertEqual(len(self.s.audit()), count)
        self.assertEqual(len(self.s.cases()), 1)

    def test_06_matching_evidence_does_not_close_conflict(self):
        self.late_success()
        self.s.reconcile("A-confirm-failure", self.a.reference, State.FAILED)
        self.assertEqual(len(self.s.cases()), 1)
        self.assertIsNone(self.s.cases()[0].closed_at)

if __name__ == "__main__":
    unittest.main()
