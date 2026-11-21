"use client";

import { useState } from "react";

type Result = { ok: boolean; status: number; data?: unknown; error?: string; endpoint?: string; method?: string };
const GROUPS = [
  { name: "Acceso, perfil y seguridad", services: ["AutenticarUsuario", "CerrarSesion", "RegistrarCliente", "ConsultarPerfilUsuario", "ActualizarPerfilUsuario"] },
  { name: "Catálogo y personalización", services: ["ListarProductosMenu", "ObtenerProductoDetalle", "CalcularPrecioOpciones", "ListarCategorias", "ConsultarDisponibilidadSede"] },
  { name: "Carrito", services: ["AgregarAlCarrito", "VerCarrito", "ActualizarCantidadLinea", "EliminarLineaCarrito", "VaciarCarrito"] },
  { name: "Checkout y cobertura", services: ["ValidarCoberturaDelivery", "ListarLocalesFisicos", "ValidarCuponDescuento", "CrearPreferenciaPagoPasarela", "ConfirmarPedidoWhatsApp"] },
  { name: "Pagos e integraciones", services: ["WebhookConfirmacionPago", "ConsultarEstadoTransaccionPasarela"] },
  { name: "Seguimiento y cocina", services: ["ConsultarEstadoPedido", "ListarPedidosActivosCocina", "ActualizarEstadoPedidoCocina", "CancelarPedidoActivo"] },
  { name: "Reservas", services: ["CrearReservaMesa", "ConsultarReservasCliente"] },
  { name: "Administración y reportes", services: ["ListarHistorialPedidosAdmin", "ObtenerReporteVentasMetricas"] },
];
const SERVICE = GROUPS.flatMap(group => group.services.map(name => ({ name, module: group.name })))
  .map((s, i) => ({ ...s, id: i + 1 }));
const EP: Record<number, string> = {
  1: "POST /api/auth/login", 2: "POST /api/auth/logout", 3: "POST /api/auth/register",
  4: "GET /api/users/profile", 5: "PUT /api/users/profile", 6: "GET /api/products",
  7: "GET /api/products/{productId}", 8: "POST /api/products/calculate-price",
  9: "GET /api/categories", 10: "GET /api/products/{productId}/availability",
  11: "POST /api/cart/lines", 12: "GET /api/cart", 13: "PUT /api/cart/lines/{lineId}",
  14: "DELETE /api/cart/lines/{lineId}", 15: "DELETE /api/cart",
  16: "POST /api/delivery/check-coverage", 17: "GET /api/branches",
  18: "POST /api/coupons/validate", 19: "POST /api/checkout/create-preference",
  20: "POST /api/checkout/confirm-whatsapp", 21: "POST /api/webhooks/mercadopago",
  22: "GET /api/payments/{preferenceId}/status", 23: "GET /api/orders/{orderId}/tracking",
  24: "GET /api/kitchen/orders/active", 25: "PUT /api/kitchen/orders/{orderId}/status",
  26: "PUT /api/orders/{orderId}/cancel", 27: "POST /api/reservations",
  28: "GET /api/reservations/my-reservations", 29: "GET /api/admin/orders/history",
  30: "GET /api/admin/reports/sales",
};
const PRODUCT = "6ff97380-1ed5-4281-800e-f65ccc811a73";
const ORDER = "00000000-0000-0000-0000-000000000003";
const tomorrow = () => { const x = new Date(); x.setDate(x.getDate() + 1); return x.toISOString().slice(0, 10); };
const examples: Record<number, Record<string, unknown>> = {
  1: { email: "cliente.prueba@example.com", password: "", role: "Customer" },
  2: {}, 3: { fullName: "Cliente Demo Big Boy", email: "cliente.prueba@example.com", password: "", phone: "999888777" },
  4: {}, 5: { fullName: "Cliente Demo Big Boy", phone: "999888777", defaultAddress: "Av. Prueba 123", district: "San Isidro" },
  6: {}, 7: { productId: PRODUCT }, 8: { productId: PRODUCT, selectedOptionIds: [] },
  9: {}, 10: { productId: PRODUCT, branchId: "San Isidro" },
  11: { productId: PRODUCT, quantity: 1, selectedOptions: [] },
  12: {}, 13: { lineId: "", newQuantity: 2 }, 14: { lineId: "" }, 15: {},
  16: { district: "San Isidro", address: "Dirección de prueba 123", latitude: null, longitude: null },
  17: {}, 18: { couponCode: "", userId: "", cartSubtotal: 94.90 },
  19: { cartLines: [{ productId: PRODUCT, quantity: 1, selectedOptions: [] }],
    fulfillmentType: "delivery", address: "Dirección de prueba 123", couponCode: "" },
  20: { cartLines: [{ productId: PRODUCT, quantity: 1, selectedOptions: [] }],
    customerName: "Cliente Demo", phone: "999888777", fulfillmentType: "pickup", branchId: 1 },
  21: { action: "payment.updated", data: { id: "ID_REAL_DEL_PAGO" }, type: "payment" },
  22: { preferenceId: "" }, 23: { orderId: ORDER }, 24: {},
  25: { orderId: ORDER, newStatus: "ready", confirmMutation: false },
  26: { orderId: ORDER, reason: "Prueba de cancelación", confirmMutation: false },
  27: { customerName: "Cliente Demo", phone: "999888777", peopleCount: 2,
    reservationDate: tomorrow(), reservationTime: "20:00", branchId: 1, notes: "Mesa de prueba" },
  28: {}, 29: { page: 1, pageSize: 20 }, 30: {},
};
const seed = () => Object.fromEntries(Object.entries(examples).map(([k, v]) => [Number(k), JSON.stringify(v, null, 2)]));

export function SoaDashboard() {
  const [selectedId, setSelectedId] = useState(1);
  const [textById, setTextById] = useState<Record<number, string>>(seed);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [jwt, setJwt] = useState("");
  const [cartToken, setCartToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<number, Result>>({});
  const selected = SERVICE.find(s => s.id === selectedId)!;
  const shown = SERVICE.filter(s =>
    (s.name.toLowerCase().includes(search.toLowerCase()) || `srv-${String(s.id).padStart(2, "0")}`.includes(search.toLowerCase())) &&
    (group === "all" || s.module === group));
  const succeeded = Object.values(results).filter(r => r.ok).length;
  const failed = Object.values(results).filter(r => !r.ok).length;
  const data = results[selectedId];

  function setSample(id: number, payload: Record<string, unknown>) {
    setTextById(old => ({ ...old, [id]: JSON.stringify(payload, null, 2) }));
  }
  function getSample(id: number) {
    try { return JSON.parse(textById[id] || "{}") as Record<string, unknown>; }
    catch { return {}; }
  }
  async function execute() {
    if (loading) return;
    const id = selectedId;
    let payload: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(textById[id] || "{}");
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error();
      payload = parsed as Record<string, unknown>;
    } catch {
      setResults(old => ({ ...old, [id]: { ok: false, status: 0, error: "Debes escribir un objeto JSON válido." } }));
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/soa-check", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify({ service: id, payload, authToken: jwt, cartToken }),
      });
      const result = await response.json() as Result;
      const ok = response.ok && result.ok === true;
      const body = result.data && typeof result.data === "object" && !Array.isArray(result.data)
        ? result.data as Record<string, unknown> : null;
      if (id === 1 && ok && body && typeof body.tokenJWT === "string") setJwt(body.tokenJWT);
      if (id === 2 && ok) setJwt("");
      if (id === 3 && ok && body) {
        const c = getSample(18);
        if (typeof body.userId === "string") c.userId = body.userId;
        if (typeof body.demoCouponCode === "string") c.couponCode = body.demoCouponCode;
        setSample(18, c);
      }
      if ([11, 12, 13, 14, 15].includes(id) && ok && body) {
        if (typeof body.cartToken === "string") setCartToken(body.cartToken);
        const lines = body.lines;
        if (Array.isArray(lines) && lines[0] && typeof lines[0].lineId === "string") {
          setSample(13, { lineId: lines[0].lineId, newQuantity: 2 });
          setSample(14, { lineId: lines[0].lineId });
        }
      }
      if (id === 17 && ok && Array.isArray(result.data)) {
        const first = result.data[0] as { branchId?: unknown } | undefined;
        if (first && typeof first.branchId === "number") {
          setSample(20, { ...getSample(20), branchId: first.branchId });
          setSample(27, { ...getSample(27), branchId: first.branchId });
        }
      }
      if (id === 19 && ok && body && typeof body.preferenceId === "string")
        setSample(22, { preferenceId: body.preferenceId });
      const safeResult = id === 1 && body
        ? { ...result, data: { ...body, tokenJWT: "[oculto en el panel]" } } : result;
      setResults(old => ({ ...old, [id]: { ...safeResult, ok, status: result.status ?? response.status } }));
    } catch (e) {
      setResults(old => ({ ...old, [id]: { ok: false, status: 0, error: e instanceof Error ? e.message : "Error de conexión." } }));
    } finally { setLoading(false); }
  }

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Servicios", 30], ["HTTP correctos", succeeded],
          ["Fallidos", failed], ["Sin ejecutar", 30 - Object.keys(results).length],
        ].map(([title, n]) => (
          <div key={String(title)} className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-sm text-stone-500">{title}</p><p className="mt-2 text-3xl font-bold text-stone-900">{n}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <header className="bg-stone-900 p-4 text-white">Inventario de los 30 servicios</header>
          <div className="space-y-3 p-3">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar SRV-01..."
              className="w-full rounded-lg border p-3 text-sm text-stone-900" />
            <select value={group} onChange={e => setGroup(e.target.value)}
              className="w-full rounded-lg border bg-white p-3 text-sm text-stone-900">
              <option value="all">Todos los módulos</option>
              {GROUPS.map(g => <option key={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div className="max-h-[650px] space-y-2 overflow-y-auto p-3 pt-0">
            {shown.map(s => (
              <button key={s.id} type="button" onClick={() => setSelectedId(s.id)}
                className={`w-full rounded-lg border p-3 text-left ${s.id === selectedId ? "border-amber-500 bg-amber-50" : "border-stone-200"}`}>
                <div className="flex justify-between text-xs"><span className="text-amber-700">SRV-{String(s.id).padStart(2,"0")}</span>
                  <span className={results[s.id]?.ok ? "text-green-700" : results[s.id] ? "text-red-700" : "text-stone-400"}>
                    {results[s.id]?.ok ? "HTTP correcto" : results[s.id] ? "Falló" : "Sin probar"}</span></div>
                <p className="mt-1 break-all text-sm font-semibold text-stone-900">{s.name}</p>
                <p className="text-xs text-stone-500">{s.module}</p>
              </button>
            ))}
          </div>
        </aside>
        <div className="space-y-4">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-stone-900">
              SRV-{String(selectedId).padStart(2,"0")}</div>
            <h2 className="mt-3 text-2xl font-bold text-stone-900">{selected.name}</h2>
            <pre className="mt-4 overflow-auto rounded-lg bg-stone-900 p-4 text-sm text-amber-400">{EP[selectedId]}</pre>
            <p className="mt-4 text-sm text-stone-700">Entrada (IN) — JSON editable</p>
            <textarea spellCheck={false} rows={Math.min(18, Math.max(5, (textById[selectedId] || "").split("\n").length + 1))}
              value={textById[selectedId] || "{}"}
              onChange={e => setTextById(old => ({ ...old, [selectedId]: e.target.value }))}
              className="mt-2 w-full rounded-lg border border-stone-300 p-3 font-mono text-sm text-stone-900" />
            <p className="mt-2 text-xs text-stone-500">
              {jwt ? "Sesión SOA JWT disponible" : "Sin JWT: registra e inicia sesión con SRV-03 y SRV-01"}
              {cartToken ? " · Carrito creado" : " · Sin carrito todavía"}
            </p>
            {[25,26].includes(selectedId) && <p className="mt-2 text-xs text-amber-800">Pon confirmMutation en true solo con pedidos de prueba.</p>}
            {selectedId === 21 && <p className="mt-2 text-xs text-amber-800">El webhook requiere una notificación firmada real desde Mercado Pago; el panel no falsifica la firma.</p>}
            <button type="button" onClick={() => void execute()} disabled={loading}
              className="mt-5 w-full rounded-lg bg-stone-900 px-4 py-4 font-semibold text-amber-400 disabled:opacity-50">
              {loading ? "Ejecutando..." : "Ejecutar prueba"}</button>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-stone-900">Resultado (OUT)</h3>
            {!data ? <p className="mt-3 text-sm text-stone-500">Sin ejecutar.</p> : (
              <div className="mt-3 space-y-3">
                <p className={data.ok ? "text-sm text-green-700" : "text-sm text-red-700"}>
                  HTTP {data.status} — {data.ok ? "Respuesta correcta" : "Error o prueba negativa"}</p>
                {data.error && <p className="text-sm text-red-700">{data.error}</p>}
                {data.data !== undefined && <pre className="max-h-[450px] overflow-auto rounded-lg bg-stone-900 p-4 text-xs text-green-300">
                  {JSON.stringify(data.data, null, 2)}</pre>}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
