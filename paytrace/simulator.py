"""PayTrace: deterministic educational payment-state simulator. No money moves."""
from dataclasses import dataclass, replace
from datetime import datetime, timezone
from enum import Enum
from typing import Callable

class State(str, Enum):
    PENDING = "PENDING"
    UNKNOWN = "UNKNOWN"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"

TERMINAL = {State.SUCCESS, State.FAILED}

class Rejected(ValueError):
    """Invalid or unsafe input; nothing has been committed."""

@dataclass(frozen=True)
class Payment:
    reference: str
    merchant: str
    invoice: str
    key: str
    amount_minor: int
    currency: str
    status: State
    created_at: datetime

@dataclass(frozen=True)
class Audit:
    seq: int
    reference: str
    action: str
    previous: State | None
    current: State
    evidence: str
    at: datetime

@dataclass(frozen=True)
class Case:
    reference: str
    reason: str
    opened_at: datetime
    closed_at: datetime | None = None

@dataclass(frozen=True)
class Observation:
    reference: str
    outcome: State
    source: str

class Simulator:
    """Single-process, sequential, in-memory; not a processor or secure service."""
    def __init__(self, clock: Callable[[], datetime] | None = None):
        self._clock = clock or (lambda: datetime.now(timezone.utc))
        self._payments: dict[str, Payment] = {}
        self._keys: dict[str, str] = {}
        self._invoices: dict[tuple[str, str], list[str]] = {}
        self._events: dict[str, Observation] = {}
        self._cases: dict[tuple[str, str], Case] = {}
        self._audit: list[Audit] = []

    @staticmethod
    def _identifier(value: str, field: str):
        if not isinstance(value, str) or not value.strip() or value != value.strip():
            raise Rejected(f"Invalid {field}")

    def _record(self, payment, action, previous, evidence):
        self._audit.append(Audit(len(self._audit)+1, payment.reference, action,
                                 previous, payment.status, evidence, self._clock()))

    def _open(self, reference, reason):
        key = (reference, reason)
        if key not in self._cases:
            self._cases[key] = Case(reference, reason, self._clock())

    def create(self, merchant: str, invoice: str, key: str, amount_minor: int,
               currency: str = "AZN", retry: bool = False) -> Payment:
        for value, field in [(merchant,"merchant"), (invoice,"invoice"), (key,"key")]:
            self._identifier(value, field)
        if type(amount_minor) is not int or amount_minor <= 0:
            raise Rejected("Amount must be a positive integer in qəpik")
        if currency != "AZN":
            raise Rejected("Only synthetic AZN is supported")
        if type(retry) is not bool:
            raise Rejected("retry must be boolean")
        if key in self._keys:
            previous = self.get(self._keys[key])
            if (merchant, invoice, amount_minor, currency) != (
                    previous.merchant, previous.invoice, previous.amount_minor, previous.currency):
                raise Rejected("Idempotency key conflicts with original operation")
            return previous
        identity = (merchant, invoice)
        history = self._invoices.get(identity, [])
        if history:
            latest = self.get(history[-1])
            if any((ref, "TERMINAL_CONFLICT") in self._cases for ref in history):
                raise Rejected("Invoice has contradictory terminal evidence; manual review required")
            if latest.status != State.FAILED:
                raise Rejected("Invoice already pending, unknown, or successful: reconcile first")
            if not retry or (amount_minor, currency) != (latest.amount_minor, latest.currency):
                raise Rejected("Definitive failure: explicit same-invoice retry required")
        elif retry:
            raise Rejected("Cannot retry an invoice with no previous attempt")
        reference = f"PT-{len(self._payments)+1:06d}"
        payment = Payment(reference, merchant, invoice, key, amount_minor, currency,
                          State.PENDING, self._clock())
        self._payments[reference] = payment
        self._keys[key] = reference
        self._invoices.setdefault(identity, []).append(reference)
        self._record(payment, "RETRY_CREATED" if history else "CREATED", None, "checkout")
        return payment

    def get(self, reference: str) -> Payment:
        self._identifier(reference, "reference")
        if reference not in self._payments:
            raise Rejected("Unknown payment reference")
        return self._payments[reference]

    def timeout(self, reference: str) -> Payment:
        original = self.get(reference)
        if original.status != State.PENDING:
            return original  # delayed timeouts cannot overwrite definitive evidence
        updated = replace(original, status=State.UNKNOWN)
        self._payments[reference] = updated
        self._open(reference, "TIMEOUT")
        self._record(updated, "TIMEOUT", original.status, "no definitive result")
        return updated

    def _observe(self, event_id: str, reference: str, outcome: State, source: str) -> Payment:
        self._identifier(event_id, "event_id")
        original = self.get(reference)
        if outcome not in TERMINAL:
            raise Rejected("Only definitive simulated outcomes are authoritative")
        observation = Observation(reference, outcome, source)
        if event_id in self._events:
            if self._events[event_id] != observation:
                raise Rejected("Event identity conflicts with original payload")
            return original
        self._events[event_id] = observation
        if original.status in TERMINAL:
            if original.status != outcome:
                self._open(reference, "TERMINAL_CONFLICT")
                self._record(original, "TERMINAL_CONFLICT", original.status, event_id)
            else:
                self._record(original, "CONFIRMATION", original.status, event_id)
            return original
        updated = replace(original, status=outcome)
        self._payments[reference] = updated
        timeout_case = self._cases.get((reference, "TIMEOUT"))
        if timeout_case and timeout_case.closed_at is None:
            self._cases[(reference, "TIMEOUT")] = replace(timeout_case, closed_at=self._clock())
        self._record(updated, source, original.status, event_id)
        return updated

    def processor_event(self, event_id: str, reference: str, outcome: State) -> Payment:
        if not isinstance(outcome, State):
            raise Rejected("Use the State enum")
        return self._observe(event_id, reference, outcome, "PROCESSOR_EVENT")

    def reconcile(self, event_id: str, reference: str, outcome: State | None) -> Payment:
        self._identifier(event_id, "event_id")
        current = self.get(reference)
        if outcome is None:
            # A non-final status query is read-only; retain the review case.
            return current
        if not isinstance(outcome, State):
            raise Rejected("Use the State enum")
        if current.status == State.PENDING:
            raise Rejected("Reconciliation requires timeout or a terminal review")
        return self._observe(event_id, reference, outcome, "RECONCILIATION")

    def audit(self) -> tuple[Audit, ...]:
        return tuple(self._audit)

    def cases(self, open_only=True) -> tuple[Case, ...]:
        return tuple(x for x in self._cases.values() if not open_only or x.closed_at is None)

    def dashboard(self):
        now = self._clock()
        return [{"reference": c.reference, "reason": c.reason,
                 "age_seconds": max(0, int((now-c.opened_at).total_seconds())),
                 "status": self.get(c.reference).status.value,
                 "recommended_action": "Manual review" if c.reason == "TERMINAL_CONFLICT"
                 else "Reconcile; do not retry"} for c in self.cases()]

    def summary(self, day):
        """Creation-day synthetic aggregates, not a financial settlement report."""
        selected = [p for p in self._payments.values() if p.created_at.date() == day]
        return {s.value: {"count": sum(p.status == s for p in selected),
                          "amount_minor": sum(p.amount_minor for p in selected if p.status == s)}
                for s in State}

    @property
    def operation_count(self):
        return len(self._payments)


def demo():
    s = Simulator()
    p = s.create("DEMO_MERCHANT", "INV-1", "KEY-1", 999)
    print("Created:", p.reference, p.status.value)
    print("Timeout:", s.timeout(p.reference).status.value)
    try:
        s.create("DEMO_MERCHANT", "INV-1", "KEY-2", 999, retry=True)
    except Rejected as exc:
        print("Unsafe retry blocked:", exc)
    print("Review queue:", s.dashboard())
    print("Reconciled:", s.reconcile("EVENT-001", p.reference, State.SUCCESS).status.value)
    s.processor_event("EVENT-002", p.reference, State.FAILED)
    print("Contradiction remains:", s.get(p.reference).status.value, s.dashboard())
    print("Audit:", [(x.seq, x.action, x.current.value) for x in s.audit()])

if __name__ == "__main__":
    demo()
