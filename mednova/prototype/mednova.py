"""MedNova synthetic appointment workflow. Python 3.10+, standard library only."""
import argparse
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
import json
import sqlite3
from threading import RLock
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
from uuid import uuid4


class Conflict(ValueError):
    pass


class NotFound(ValueError):
    pass


class Forbidden(ValueError):
    pass


class AppointmentStore:
    """Single-process prototype; DB uniqueness enforces one active booking per slot."""
    def __init__(self, path=":memory:", *, clock=None):
        self.clock = clock if clock is not None else lambda: datetime.now(timezone.utc)
        self.conn = sqlite3.connect(path, isolation_level=None, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.lock = RLock()
        self.conn.executescript("""
            PRAGMA foreign_keys = ON;
            CREATE TABLE IF NOT EXISTS slots (
                id TEXT PRIMARY KEY, clinic TEXT NOT NULL, clinician TEXT NOT NULL,
                specialty TEXT NOT NULL, start_at TEXT NOT NULL,
                active INTEGER NOT NULL DEFAULT 1,
                UNIQUE(clinician, start_at)
            );
            CREATE TABLE IF NOT EXISTS appointments (
                id TEXT PRIMARY KEY, slot_id TEXT NOT NULL REFERENCES slots(id),
                member_id TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN
                    ('BOOKED','CHECKED_IN','COMPLETED','REVIEW','NO_SHOW','CANCELLED'))
            );
            CREATE UNIQUE INDEX IF NOT EXISTS one_non_cancelled_appointment
                ON appointments(slot_id) WHERE status <> 'CANCELLED';
            CREATE TABLE IF NOT EXISTS audit (
                seq INTEGER PRIMARY KEY, appointment_id TEXT NOT NULL,
                actor TEXT NOT NULL, action TEXT NOT NULL, previous TEXT,
                current TEXT, reason TEXT NOT NULL, changed_at TEXT NOT NULL
            );
        """)

    @contextmanager
    def transaction(self):
        with self.lock:
            self.conn.execute("BEGIN IMMEDIATE")
            try:
                yield
            except BaseException:
                self.conn.rollback()
                raise
            else:
                self.conn.commit()

    def seed(self):
        future = (datetime.now(timezone.utc) + timedelta(days=1)).replace(
            hour=9, minute=0, second=0, microsecond=0)
        with self.transaction():
            for i, (clinic, clinician, specialty) in enumerate([
                ("North Demo Clinic", "Demo Clinician A", "General"),
                ("North Demo Clinic", "Demo Clinician A", "General"),
                ("Central Demo Clinic", "Demo Clinician B", "General"),
                ("South Demo Clinic", "Demo Clinician C", "General"),
            ], 1):
                self.conn.execute("INSERT OR IGNORE INTO slots VALUES(?,?,?,?,?,1)",
                    (f"S{i}", clinic, clinician, specialty,
                     (future + timedelta(hours=i-1)).isoformat()))

    def available(self, clinic=None, clinician=None):
        with self.lock:
            rows = self.conn.execute("""
                SELECT * FROM slots s WHERE active=1
                AND (? IS NULL OR clinic=?) AND (? IS NULL OR clinician=?)
                AND NOT EXISTS(SELECT 1 FROM appointments a
                    WHERE a.slot_id=s.id AND a.status<>'CANCELLED')
                ORDER BY start_at
            """, (clinic, clinic, clinician, clinician)).fetchall()
            return [dict(r) for r in rows]

    def _require_slot(self, slot_id):
        row = self.conn.execute("SELECT * FROM slots WHERE id=? AND active=1", (slot_id,)).fetchone()
        if row is None:
            raise NotFound("Active slot not found")

    def _appointment(self, ref, actor):
        row = self.conn.execute("SELECT * FROM appointments WHERE id=?", (ref,)).fetchone()
        if row is None:
            raise NotFound("Appointment not found")
        if actor != "demo-staff" and row["member_id"] != actor:
            raise Forbidden("Appointment belongs to another demo member")
        return row

    def _log(self, ref, actor, action, before, after, reason):
        self.conn.execute("""INSERT INTO audit(appointment_id,actor,action,previous,current,reason,changed_at)
                         VALUES(?,?,?,?,?,?,?)""",
                          (ref, actor, action, before, after, reason,
                           datetime.now(timezone.utc).isoformat()))

    def book(self, slot_id, member):
        if member not in ("demo-member-a", "demo-member-b"):
            raise Forbidden("Use a synthetic demo member")
        with self.transaction():
            self._require_slot(slot_id)
            ref = uuid4().hex
            try:
                self.conn.execute("INSERT INTO appointments VALUES(?,?,?,'BOOKED')", (ref, slot_id, member))
            except sqlite3.IntegrityError as exc:
                raise Conflict("Slot already allocated") from exc
            self._log(ref, member, "BOOK", None, "BOOKED", "")
            return dict(self._appointment(ref, member))

    def get(self, ref, actor):
        with self.lock:
            return dict(self._appointment(ref, actor))

    def reschedule(self, ref, new_slot, actor):
        with self.transaction():
            current = self._appointment(ref, actor)
            if current["status"] not in ("BOOKED", "REVIEW"):
                raise Conflict("Only booked or review appointments can be rescheduled")
            self._require_slot(new_slot)
            if new_slot == current["slot_id"]:
                raise Conflict("Select a different slot")
            try:
                self.conn.execute("UPDATE appointments SET slot_id=?,status='BOOKED' WHERE id=?",
                                  (new_slot, ref))
            except sqlite3.IntegrityError as exc:
                raise Conflict("Target slot already allocated; original booking retained") from exc
            self._log(ref, actor, "RESCHEDULE", current["status"], "BOOKED",
                      current["slot_id"] + " -> " + new_slot)
            return dict(self._appointment(ref, actor))

    def transition(self, ref, target, actor, reason=""):
        allowed = {"BOOKED": {"CANCELLED", "CHECKED_IN", "REVIEW"},
                   "REVIEW": {"CANCELLED", "BOOKED", "NO_SHOW", "CHECKED_IN"},
                   "CHECKED_IN": {"COMPLETED"}}
        with self.transaction():
            current = self._appointment(ref, actor)
            if target not in allowed.get(current["status"], set()):
                raise Conflict("Transition not allowed")
            if actor != "demo-staff" and target != "CANCELLED":
                raise Forbidden("Staff decision required")
            if target in ("CANCELLED", "REVIEW", "NO_SHOW") and not reason.strip():
                raise ValueError("Decision reason required")
            self.conn.execute("UPDATE appointments SET status=? WHERE id=?", (target, ref))
            self._log(ref, actor, "STATUS", current["status"], target, reason)
            return dict(self._appointment(ref, actor))

    def history(self, ref, actor):
        with self.lock:
            self._appointment(ref, actor)
            return [dict(r) for r in self.conn.execute(
                "SELECT * FROM audit WHERE appointment_id=? ORDER BY seq", (ref,))]

    def staff_queue(self, actor):
        if actor != "demo-staff":
            raise Forbidden("Staff role required")
        with self.lock:
            return [dict(r) for r in self.conn.execute(
                "SELECT * FROM appointments WHERE status IN ('BOOKED','REVIEW','CHECKED_IN')")]

    def overdue_queue(self, actor):
        """Read-only snapshot of BOOKED appointments at least five minutes late.

        A candidate is not automatically moved to REVIEW or marked NO_SHOW.
        Clock is server-owned; the injectable clock is for deterministic tests.
        """
        if actor != "demo-staff":
            raise Forbidden("Staff role required")

        def utc_instant(value):
            if value.tzinfo is None or value.utcoffset() is None:
                raise ValueError("Timestamp must have a timezone")
            return value.astimezone(timezone.utc)

        with self.lock:
            now = utc_instant(self.clock())
            rows = self.conn.execute("""
                SELECT a.id, a.slot_id, s.clinic, s.start_at
                FROM appointments a JOIN slots s ON a.slot_id=s.id
                WHERE a.status='BOOKED'
            """).fetchall()
            candidates = []
            for row in rows:
                start = utc_instant(datetime.fromisoformat(row["start_at"]))
                elapsed = now - start
                if elapsed >= timedelta(minutes=5):
                    candidates.append((start, {
                        "id": row["id"],
                        "slot_id": row["slot_id"],
                        "clinic": row["clinic"],
                        "start_at": start.isoformat(),
                        "late_seconds": int(elapsed.total_seconds()),
                    }))
            candidates.sort(key=lambda item: (item[0], item[1]["id"]))
            return [info for _, info in candidates]


def make_handler(store):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def reply(self, status, data):
            payload = json.dumps(data, indent=2).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def execute(self, action):
            try:
                status, data = action()
                self.reply(status, data)
            except NotFound as exc:
                self.reply(404, {"error": str(exc)})
            except Forbidden as exc:
                self.reply(403, {"error": str(exc)})
            except Conflict as exc:
                self.reply(409, {"error": str(exc)})
            except (ValueError, KeyError, TypeError, AttributeError) as exc:
                self.reply(400, {"error": str(exc)})

        def actor(self):
            actor = self.headers.get("X-Demo-Actor")
            if actor not in ("demo-member-a", "demo-member-b", "demo-staff"):
                raise Forbidden("Supply one of the documented X-Demo-Actor values")
            return actor

        def do_GET(self):
            def action():
                url = urlparse(self.path)
                parts = url.path.strip("/").split("/")
                if parts == ["slots"]:
                    q = parse_qs(url.query)
                    return 200, store.available(q.get("clinic", [None])[0], q.get("clinician", [None])[0])
                if parts == ["staff", "queue"]:
                    return 200, store.staff_queue(self.actor())
                if parts == ["staff", "overdue"]:
                    return 200, store.overdue_queue(self.actor())
                if len(parts) == 2 and parts[0] == "appointments":
                    return 200, store.get(parts[1], self.actor())
                if len(parts) == 3 and parts[0] == "appointments" and parts[2] == "history":
                    return 200, store.history(parts[1], self.actor())
                raise NotFound("Route not found")
            self.execute(action)

        def do_POST(self):
            def action():
                actor = self.actor()
                length = int(self.headers.get("Content-Length", 0))
                if length <= 0 or length > 4096:
                    raise ValueError("Provide a JSON request of 1-4096 bytes")
                body = json.loads(self.rfile.read(length))
                if not isinstance(body, dict):
                    raise ValueError("JSON object required")
                for v in body.values():
                    if not isinstance(v, str):
                        raise ValueError("All fields must be strings")
                parts = urlparse(self.path).path.strip("/").split("/")
                if parts == ["appointments"]:
                    return 201, store.book(body["slot_id"], actor)
                if len(parts) == 3 and parts[0] == "appointments":
                    if parts[2] == "reschedule":
                        return 200, store.reschedule(parts[1], body["slot_id"], actor)
                    if parts[2] == "status":
                        return 200, store.transition(parts[1], body["status"], actor, body.get("reason", ""))
                raise NotFound("Route not found")
            self.execute(action)
    return Handler


def demo(store):
    first = store.book("S1", "demo-member-a")
    print("Booked:", first)
    try:
        store.book("S1", "demo-member-b")
    except Conflict as exc:
        print("Conflicting booking blocked:", exc)
    second = store.reschedule(first["id"], "S2", "demo-member-a")
    print("Rescheduled:", second)
    print("Available:", [s["id"] for s in store.available()])
    print("History:", store.history(first["id"], "demo-member-a"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--serve", action="store_true", help="Run local JSON API (loopback only)")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    app = AppointmentStore()
    app.seed()
    if args.serve:
        with ThreadingHTTPServer(("127.0.0.1", args.port), make_handler(app)) as server:
            print(f"Synthetic MedNova API: http://127.0.0.1:{args.port}")
            server.serve_forever()
    else:
        demo(app)
