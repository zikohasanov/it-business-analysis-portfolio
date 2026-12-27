import unittest
from datetime import datetime, timezone, timedelta
from simulator import Simulator, State, Rejected

class TestPayTrace(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026,12,27,tzinfo=timezone.utc)
        self.s = Simulator(lambda: self.now)
        self.p = self.s.create("M-1","INV-1","K-1",999)
    def test_01_key_replay(self):
        self.assertEqual(self.s.create("M-1","INV-1","K-1",999),self.p)
        self.assertEqual(self.s.operation_count,1)
    def test_02_timeout_unknown(self):
        self.assertEqual(self.s.timeout(self.p.reference).status,State.UNKNOWN)
        self.assertEqual(self.s.get(self.p.reference).status,State.UNKNOWN)
    def test_03_same_key_unknown_and_new_key_block(self):
        self.s.timeout(self.p.reference)
        self.assertEqual(self.s.create("M-1","INV-1","K-1",999).status,State.UNKNOWN)
        with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-2",999,retry=True)
        self.assertEqual(self.s.operation_count,1)
    def test_04_timeout_opens_case(self):
        self.s.timeout(self.p.reference); self.s.timeout(self.p.reference)
        self.assertEqual(len(self.s.cases()),1)
        self.assertEqual(self.s.cases()[0].reason,"TIMEOUT")
    def test_05_terminal_conflict(self):
        self.s.processor_event("E1",self.p.reference,State.SUCCESS)
        self.s.processor_event("E2",self.p.reference,State.FAILED)
        self.assertEqual(self.s.get(self.p.reference).status,State.SUCCESS)
        self.assertEqual(self.s.cases()[0].reason,"TERMINAL_CONFLICT")
    def test_06_reconciliation_closes_case(self):
        self.s.timeout(self.p.reference)
        self.assertEqual(self.s.reconcile("E1",self.p.reference,None).status,State.UNKNOWN)
        self.assertEqual(len(self.s.cases()),1)
        self.assertEqual(self.s.reconcile("E2",self.p.reference,State.SUCCESS).status,State.SUCCESS)
        self.assertEqual(self.s.cases(),())
        self.assertIsNotNone(self.s.cases(open_only=False)[0].closed_at)
    def test_07_duplicate_event(self):
        self.s.processor_event("E1",self.p.reference,State.SUCCESS)
        self.assertEqual(self.s.processor_event("E1",self.p.reference,State.SUCCESS).status,State.SUCCESS)
    def test_08_conflicting_event_id(self):
        self.s.processor_event("E1",self.p.reference,State.SUCCESS)
        with self.assertRaises(Rejected): self.s.processor_event("E1",self.p.reference,State.FAILED)
        self.assertEqual(self.s.get(self.p.reference).status,State.SUCCESS)
    def test_09_out_of_order(self):
        self.s.processor_event("E1",self.p.reference,State.FAILED)
        self.assertEqual(self.s.timeout(self.p.reference).status,State.FAILED)
        self.s.processor_event("E2",self.p.reference,State.SUCCESS)
        self.assertEqual(self.s.cases()[0].reason,"TERMINAL_CONFLICT")
        self.assertEqual(self.s.get(self.p.reference).status,State.FAILED)
    def test_10_invalid_amount(self):
        for amount in [0,-1,1.25,True,"999"]:
            with self.subTest(amount=amount), self.assertRaises(Rejected):
                self.s.create("M-2","INV-2","K-2",amount)
    def test_11_currency(self):
        with self.assertRaises(Rejected): self.s.create("M-2","INV-2","K-2",999,"USD")
    def test_12_key(self):
        for key in [""," "," K "]:
            with self.subTest(key=key),self.assertRaises(Rejected):
                self.s.create("M-2","INV-2",key,999)
    def test_13_unknown_reference(self):
        with self.assertRaises(Rejected): self.s.processor_event("E1","NO_REF",State.SUCCESS)
    def test_14_exact_duplicate_audit(self):
        self.s.processor_event("E1",self.p.reference,State.SUCCESS)
        count=len(self.s.audit())
        self.s.processor_event("E1",self.p.reference,State.SUCCESS)
        self.s.create("M-1","INV-1","K-1",999)
        self.assertEqual(len(self.s.audit()),count)
    def test_15_explicit_retry(self):
        self.s.processor_event("E1",self.p.reference,State.FAILED)
        with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-2",999)
        retry=self.s.create("M-1","INV-1","K-2",999,retry=True)
        self.assertNotEqual(retry.reference,self.p.reference)
        self.assertEqual(retry.status,State.PENDING)
        self.assertEqual(self.s.audit()[-1].action,"RETRY_CREATED")
    def test_16_invoice_identity(self):
        self.s.timeout(self.p.reference)
        for retry in [False,True]:
            with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-3",999,retry=retry)
        self.assertEqual(self.s.operation_count,1)
        other=self.s.create("M-2","INV-1","K-3",999)
        self.assertEqual(other.status,State.PENDING)
    def test_17_mismatch_existing_key(self):
        with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-1",1000)
        self.assertEqual(len(self.s.audit()),1)
    def test_18_pending_and_success_block(self):
        for status in [State.PENDING,State.SUCCESS]:
            if status==State.SUCCESS: self.s.processor_event("E1",self.p.reference,status)
            with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-2",999,retry=True)
    def test_19_dashboard_age(self):
        self.s.timeout(self.p.reference)
        self.now+=timedelta(seconds=90)
        self.assertEqual(self.s.dashboard()[0]["age_seconds"],90)
        self.assertEqual(self.s.dashboard()[0]["recommended_action"],"Reconcile; do not retry")
    def test_20_summary(self):
        self.s.timeout(self.p.reference)
        p2=self.s.create("M-1","INV-2","K-2",100)
        self.s.processor_event("E2",p2.reference,State.SUCCESS)
        summary=self.s.summary(self.now.date())
        self.assertEqual(summary["UNKNOWN"],{"count":1,"amount_minor":999})
        self.assertEqual(summary["SUCCESS"],{"count":1,"amount_minor":100})
    def test_21_invalid_outcome(self):
        with self.assertRaises(Rejected): self.s.processor_event("E1",self.p.reference,State.UNKNOWN)
        self.assertEqual(self.s.get(self.p.reference).status,State.PENDING)
    def test_22_unstarted_retry_and_changed_amount(self):
        with self.assertRaises(Rejected): self.s.create("M-1","INV-2","K-9",999,retry=True)
        self.s.processor_event("E1",self.p.reference,State.FAILED)
        with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-2",1000,retry=True)
    def test_23_reconciliation_pending_rejected(self):
        with self.assertRaises(Rejected): self.s.reconcile("E1",self.p.reference,State.SUCCESS)
        self.assertEqual(self.s.get(self.p.reference).status,State.PENDING)
    def test_24_nonterminal_result_does_not_create_evidence(self):
        self.s.timeout(self.p.reference)
        count=len(self.s.audit())
        self.s.reconcile("E1",self.p.reference,None)
        self.assertEqual(len(self.s.audit()),count)
        self.assertEqual(self.s.reconcile("E1",self.p.reference,State.FAILED).status,State.FAILED)

    def test_25_terminal_conflict_blocks_new_retry(self):
        self.s.processor_event("E1",self.p.reference,State.FAILED)
        self.s.processor_event("E2",self.p.reference,State.SUCCESS)
        with self.assertRaises(Rejected): self.s.create("M-1","INV-1","K-2",999,retry=True)
        self.assertEqual(self.s.operation_count,1)

if __name__=="__main__": unittest.main()
