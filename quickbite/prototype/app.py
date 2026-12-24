"""QuickBite local demonstration; use only synthetic data."""
from __future__ import annotations

import argparse
import copy
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from threading import RLock
from urllib.parse import urlsplit

MENU = {
    "burger": {"name": "Classic burger", "price_minor": 850, "available": True},
    "salad": {"name": "Green salad", "price_minor": 500, "available": True},
    "tea": {"name": "Iced tea", "price_minor": 250, "available": True},
    "pizza": {"name": "Pizza (unavailable)", "price_minor": 1200, "available": False},
}
ACTORS = {"customer-1", "customer-2", "restaurant-1", "courier-1", "admin-1", "system"}
CANCELLABLE = {"PENDING_RESTAURANT", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP"}
TERMINAL = {"DELIVERED", "CANCELLED", "EXPIRED", "REJECTED"}
TRANSITIONS = {
    "accept": ("restaurant-1", {"PENDING_RESTAURANT"}, "ACCEPTED"),
    "reject": ("restaurant-1", {"PENDING_RESTAURANT"}, "REJECTED"),
    "prepare": ("restaurant-1", {"ACCEPTED"}, "PREPARING"),
    "ready": ("restaurant-1", {"PREPARING"}, "READY_FOR_PICKUP"),
    "pickup": ("courier-1", {"READY_FOR_PICKUP"}, "PICKED_UP"),
    "deliver": ("courier-1", {"PICKED_UP"}, "DELIVERED"),
    "expire": ("system", {"PENDING_PAYMENT", "PENDING_RESTAURANT"}, "EXPIRED"),
}


class Problem(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def demand(condition, status, message):
    if not condition:
        raise Problem(status, message)


class QuickBite:
    def __init__(self):
        self.orders = {}
        self.keys = {}
        self.lock = RLock()

    def _get(self, ref, actor):
        order = self.orders.get(ref)
        demand(order is not None, 404, "Order not found.")
        demand(actor in {order["customer"], "restaurant-1", "courier-1", "admin-1", "system"},
               404, "Order not found.")
        return order

    def list_orders(self, actor):
        with self.lock:
            return copy.deepcopy([o for o in self.orders.values() if actor in
                                  {o["customer"], "restaurant-1", "courier-1", "admin-1", "system"}])

    def checkout(self, actor, data):
        demand(actor.startswith("customer-") and actor in ACTORS, 403, "Customer required.")
        key = data.get("key")
        cart = data.get("cart")
        method = data.get("method")
        demand(isinstance(key, str) and 1 <= len(key) <= 80, 400, "Supply an idempotency key.")
        demand(isinstance(cart, dict) and 0 < len(cart) <= len(MENU), 400, "Cart is empty or invalid.")
        demand(method in ("cash", "online"), 400, "Select cash or simulated online payment.")
        lines = []
        for item, qty in sorted(cart.items()):
            demand(item in MENU and MENU[item]["available"], 400, "Unavailable item: " + item)
            demand(type(qty) is int and 1 <= qty <= 20, 400, "Quantity must be 1–20.")
            lines.append({"item": item, "name": MENU[item]["name"], "quantity": qty,
                          "price_minor": MENU[item]["price_minor"]})
        request = (tuple(sorted(cart.items())), method)
        with self.lock:
            existing = self.keys.get((actor, key))
            if existing:
                previous, ref = existing
                demand(previous == request, 409, "That key was used for a different checkout.")
                return copy.deepcopy(self.orders[ref])
            ref = "QB-%04d" % (len(self.orders) + 1)
            initial = "PENDING_PAYMENT" if method == "online" else "PENDING_RESTAURANT"
            order = {"ref": ref, "customer": actor, "restaurant": "restaurant-1", "courier": "courier-1",
                     "lines": lines, "total_minor": sum(l["quantity"] * l["price_minor"] for l in lines),
                     "currency": "AZN", "created_at": stamp(), "status": initial,
                     "payment": "PENDING" if method == "online" else "NOT_REQUIRED_ONLINE",
                     "cancellation": None, "version": 1, "history": [
                         {"event": "checkout", "actor": actor, "from": None, "to": initial, "at": stamp(), "version": 1}]}
            self.orders[ref] = order
            self.keys[(actor, key)] = (request, ref)
            return copy.deepcopy(order)

    @staticmethod
    def _record(o, actor, event, target=None, reason=None):
        previous = o["status"]
        if target:
            o["status"] = target
        o["version"] += 1
        o["history"].append({"event": event, "actor": actor, "from": previous, "to": o["status"],
                             "reason": reason, "at": stamp(), "version": o["version"]})

    @staticmethod
    def _settle(o):
        if o["payment"] == "AUTHORIZED":
            o["payment"] = "VOID_PENDING"

    def command(self, ref, actor, data):
        action = data.get("action")
        demand(isinstance(action, str), 400, "Action required.")
        reason = data.get("reason")
        demand(reason is None or isinstance(reason, str) and len(reason) <= 200, 400, "Reason too long or invalid.")
        with self.lock:
            o = self._get(ref, actor)
            current = o["status"]
            version = data.get("version")
            # Identical active cancellation and simulated settlement result are safe retries:
            if action == "request_cancel" and actor == o["customer"] and o["cancellation"] and o["cancellation"]["status"] == "REQUESTED":
                return copy.deepcopy(o)
            if action == "payment_ready" and actor == "system" and current == "PENDING_RESTAURANT" and o["payment"] == "AUTHORIZED":
                return copy.deepcopy(o)
            demand(type(version) is int and version == o["version"], 409, "Stale version: reload the order.")
            if action == "payment_ready":
                demand(actor == "system", 403, "Simulated payment system only.")
                demand(current == "PENDING_PAYMENT", 409, "Not awaiting payment.")
                o["payment"] = "AUTHORIZED"
                self._record(o, actor, action, "PENDING_RESTAURANT")
            elif action == "abandon":
                demand(actor == o["customer"], 403, "Order owner required.")
                demand(current == "PENDING_PAYMENT", 409, "Only pending checkout can be abandoned.")
                self._record(o, actor, action, "CANCELLED")
            elif action == "confirm_void":
                demand(actor == "system", 403, "Simulated payment system only.")
                demand(o["payment"] == "VOID_PENDING", 409, "No void pending.")
                o["payment"] = "VOIDED"
                self._record(o, actor, action)
            elif action == "request_cancel":
                demand(actor == o["customer"], 403, "Order owner required.")
                demand(current in CANCELLABLE, 409, "Cancellation unavailable at this milestone.")
                demand(not o["cancellation"] or o["cancellation"]["status"] != "REQUESTED", 409, "Request already pending.")
                demand(isinstance(reason, str) and bool(reason.strip()), 400, "Provide a brief reason.")
                o["cancellation"] = {"ref": ref + "-C" + str(o["version"]), "status": "REQUESTED",
                                     "reason": reason, "at": stamp()}
                self._record(o, actor, action, reason=reason)
            elif action in ("approve_cancel", "deny_cancel"):
                demand(actor == "admin-1", 403, "Operations administrator required.")
                demand(o["cancellation"] and o["cancellation"]["status"] == "REQUESTED", 409, "No pending cancellation.")
                demand(isinstance(reason, str) and bool(reason.strip()), 400, "Record a decision reason.")
                allowed = action == "approve_cancel" and current in CANCELLABLE
                outcome = "APPROVED" if allowed else "DENIED"
                o["cancellation"].update(status=outcome, decision_reason=reason if allowed or action == "deny_cancel"
                                         else "Order no longer eligible for cancellation.", decided_at=stamp(), approver=actor)
                if allowed:
                    self._settle(o)
                self._record(o, actor, action, "CANCELLED" if allowed else None, o["cancellation"]["decision_reason"])
            elif action in TRANSITIONS:
                authorized, states, target = TRANSITIONS[action]
                demand(actor == authorized, 403, "Only assigned actor may perform this action.")
                demand(current in states, 409, "Invalid transition from " + current)
                if action == "reject":
                    demand(isinstance(reason, str) and bool(reason.strip()), 400, "Rejection reason is required.")
                if target in {"REJECTED", "EXPIRED"}:
                    self._settle(o)
                if target in {"PICKED_UP", "REJECTED", "EXPIRED"} and o["cancellation"] and o["cancellation"]["status"] == "REQUESTED":
                    o["cancellation"].update(status="DENIED", decision_reason="Order no longer eligible.",
                                             decided_at=stamp(), approver="system")
                self._record(o, actor, action, target, reason)
            else:
                raise Problem(400, "Unknown action.")
            return copy.deepcopy(o)

    def report(self, actor):
        demand(actor == "admin-1", 403, "Administrator required.")
        with self.lock:
            delivered = [o for o in self.orders.values() if o["status"] == "DELIVERED"]
            return {"order_count": len(self.orders), "delivered_count": len(delivered),
                    "delivered_order_value_minor": sum(o["total_minor"] for o in delivered), "currency": "AZN",
                    "definition": "Gross delivered order value; not settled revenue."}


PAGE = r"""<!doctype html><html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>QuickBite | Order lifecycle demo</title>
<style>
:root{font-family:system-ui,sans-serif;color:#172925;background:#eef4ef}
*{box-sizing:border-box}body{margin:0}header{background:#173d30;color:#fff;padding:1.5rem max(1rem,calc((100% - 1000px)/2))}
header h1{margin:0}header p{color:#d4e8d5}main{max-width:1000px;margin:auto;padding:1rem;display:grid;gap:1rem}
section,article{background:#fff;border:1px solid #d9e6dc;border-radius:16px;padding:1.1rem}
.grid{display:grid;grid-template-columns:1fr 2fr;gap:1rem}@media(max-width:720px){.grid{grid-template-columns:1fr}}
label{display:block;margin:.6rem 0;font-weight:600}select,input{padding:.5rem;border:1px solid #b5cab9;border-radius:8px;font:inherit;max-width:100%}
button{font:inherit;background:#26634a;color:#fff;padding:.6rem .9rem;border:0;border-radius:8px;cursor:pointer;margin:.2rem}
button:disabled{opacity:.45;cursor:not-allowed}#notice{min-height:1.3rem;color:#8a3f14;font-weight:600}h2,h3{margin-top:.3rem}
small,.muted{color:#586c61}pre{white-space:pre-wrap;word-break:break-word;background:#f5f8f5;padding:.6rem;border-radius:8px}
.menuRow{display:flex;justify-content:space-between;align-items:center;padding:.6rem 0;border-bottom:1px solid #e8eee9}
.menuRow input{width:4rem}.status{font-weight:700;color:#075c43}.actions{display:flex;flex-wrap:wrap}
</style></head><body>
<header><h1>QuickBite</h1><p>From menu to delivery · BA prototype</p></header>
<main><section><strong>Local demo only</strong> · All roles and payments are simulated; no real orders or money.
<label for="actor">Switch demo role</label><select id="actor"><option>customer-1</option><option>customer-2</option><option>restaurant-1</option><option>courier-1</option><option>admin-1</option><option>system</option></select>
<p id="notice" role="status"></p></section>
<div class="grid"><section><h2>Menu</h2><div id="menu"></div><label>Payment <select id="method"><option value="cash">Cash on delivery (demo)</option><option value="online">Online (simulated)</option></select></label><button id="checkout" type="button">Place order</button><p class="muted">Prices are recalculated on the server.</p></section>
<section><h2>Orders</h2><button id="refresh" type="button">Refresh</button><div id="report"></div><div id="orders"></div></section></div></main>
<script>
const $=id=>document.getElementById(id);
const actor=()=>$("actor").value;
function node(tag, text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function money(n){return (n/100).toFixed(2)+" AZN";}
async function api(path,body){const response=await fetch(path,{method:body===undefined?"GET":"POST",headers:{"X-Demo-Actor":actor(),"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});const data=await response.json();if(!response.ok)throw Error(data.error||"Request failed");return data;}
function available(o){
 const a=actor(),s=o.status,c=o.cancellation;
 if(a===o.customer&&s==="PENDING_PAYMENT")return ["abandon"];
 if(a===o.customer&&["PENDING_RESTAURANT","ACCEPTED","PREPARING","READY_FOR_PICKUP"].includes(s)&&(!c||c.status!=="REQUESTED"))return ["request_cancel"];
 if(a==="restaurant-1"){if(s==="PENDING_RESTAURANT")return ["accept","reject"];if(s==="ACCEPTED")return ["prepare"];if(s==="PREPARING")return ["ready"];}
 if(a==="courier-1"){if(s==="READY_FOR_PICKUP")return ["pickup"];if(s==="PICKED_UP")return ["deliver"];}
 if(a==="admin-1"&&c&&c.status==="REQUESTED")return ["approve_cancel","deny_cancel"];
 if(a==="system"){if(s==="PENDING_PAYMENT")return ["payment_ready","expire"];if(s==="PENDING_RESTAURANT")return ["expire"];if(o.payment==="VOID_PENDING")return ["confirm_void"];}
 return [];
}
async function refresh(){
 $("checkout").disabled=!actor().startsWith("customer");
 try{
 const orders=await api("/api/orders");$("orders").replaceChildren();
 $("report").replaceChildren();
 if(actor()==="admin-1"){const r=await api("/api/report");$("report").append(node("p",r.delivered_count+" delivered / "+r.order_count+" orders · "+money(r.delivered_order_value_minor)+" gross delivered value"));}
 if(!orders.length)$("orders").append(node("p","No orders for this demo role."));
 for(const o of orders){
 const card=node("article"),title=node("h3",o.ref+" · "+money(o.total_minor));card.append(title);
 const status=node("p",o.status+" · payment: "+o.payment);status.className="status";card.append(status);
 card.append(node("p",o.lines.map(l=>l.quantity+" × "+l.name).join(", ")));
 if(o.cancellation)card.append(node("p","Cancellation: "+o.cancellation.status));
 const actions=node("div");actions.className="actions";
 for(const action of available(o)){const b=node("button",action.replaceAll("_"," "));b.type="button";
 b.onclick=async()=>{let reason=null;if(["reject","request_cancel","approve_cancel","deny_cancel"].includes(action)){reason=prompt("Brief synthetic reason:");if(!reason)return;}try{await api("/api/orders/"+o.ref+"/command",{action,version:o.version,reason});$("notice").textContent="Updated "+o.ref;await refresh();}catch(e){$("notice").textContent=e.message;await refresh();}};actions.append(b);}
 card.append(actions);
 const details=node("details");details.append(node("summary","Audit history · version "+o.version));details.append(node("pre",o.history.map(h=>h.at+" | "+h.event+" | "+(h.from||"NEW")+" → "+h.to).join("\n")));card.append(details);$("orders").append(card);
 }
 }catch(e){$("notice").textContent=e.message;}
}
async function init(){try{
 const menu=await api("/api/menu");for(const [id,item] of Object.entries(menu)){const row=node("div");row.className="menuRow";row.append(node("span",item.name+" · "+money(item.price_minor)));
 const quantity=node("input");quantity.type="number";quantity.min="0";quantity.max="20";quantity.value="0";quantity.dataset.item=id;quantity.setAttribute("aria-label","Quantity: "+item.name);quantity.disabled=!item.available;row.append(quantity);$("menu").append(row);}
 await refresh();
 }catch(e){$("notice").textContent=e.message;}}
$("actor").onchange=refresh;$("refresh").onclick=refresh;
$("checkout").onclick=async()=>{const cart={};for(const q of $("menu").querySelectorAll("input"))if(Number(q.value)>0)cart[q.dataset.item]=Number(q.value);try{const o=await api("/api/checkout",{key:Date.now().toString()+"-"+Math.random().toString(36).slice(2),cart,method:$("method").value});$("notice").textContent="Created "+o.ref;await refresh();}catch(e){$("notice").textContent=e.message;}};
init();</script></body></html>"""


def build_server(port=8080, service=None):
    service = service or QuickBite()

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def send_json(self, status, value):
            payload = json.dumps(value).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(payload)

        def handle_api(self, method):
            path = urlsplit(self.path).path
            actor = self.headers.get("X-Demo-Actor")
            try:
                demand(actor in ACTORS, 403, "Select a demo actor.")
                if method == "GET" and path == "/api/menu":
                    return self.send_json(200, MENU)
                if method == "GET" and path == "/api/orders":
                    return self.send_json(200, service.list_orders(actor))
                if method == "GET" and path == "/api/report":
                    return self.send_json(200, service.report(actor))
                if method == "POST":
                    try:
                        length = int(self.headers.get("Content-Length", "0"))
                        demand(0 < length <= 8192, 400, "Invalid body length.")
                        data = json.loads(self.rfile.read(length))
                        demand(isinstance(data, dict), 400, "JSON object required.")
                    except (ValueError, UnicodeDecodeError):
                        raise Problem(400, "Invalid JSON.")
                    if path == "/api/checkout":
                        return self.send_json(201, service.checkout(actor, data))
                    parts = path.split("/")
                    if len(parts) == 5 and parts[:3] == ["", "api", "orders"] and parts[4] == "command":
                        return self.send_json(200, service.command(parts[3], actor, data))
                raise Problem(404, "Endpoint not found.")
            except Problem as error:
                self.send_json(error.status, {"error": str(error)})

        def do_GET(self):
            if urlsplit(self.path).path == "/":
                payload = PAGE.encode()
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
            else:
                self.handle_api("GET")

        def do_POST(self):
            self.handle_api("POST")

    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    server = build_server(args.port)
    print("QuickBite demo: http://127.0.0.1:%d" % server.server_port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
