import { NextRequest, NextResponse } from "next/server";
import { getStaffRole } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

type Input = {
  service: number;
  payload?: Record<string, unknown>;
  authToken?: string;
  cartToken?: string;
};

type Endpoint = { method: "GET" | "POST" | "PUT" | "DELETE"; path: string };

// Contratos inventariados del Excel Big Boy. 29 y 30 conservan las rutas
// existentes en OperationsController.cs para no romper servicios anteriores.
const ENDPOINTS: Record<number, Endpoint> = {
  1: { method: "POST", path: "/api/auth/login" },
  2: { method: "POST", path: "/api/auth/logout" },
  3: { method: "POST", path: "/api/auth/register" },
  4: { method: "GET", path: "/api/users/profile" },
  5: { method: "PUT", path: "/api/users/profile" },
  6: { method: "GET", path: "/api/products" },
  7: { method: "GET", path: "/api/products/{productId}" },
  8: { method: "POST", path: "/api/products/calculate-price" },
  9: { method: "GET", path: "/api/categories" },
  10: { method: "GET", path: "/api/products/{productId}/availability" },
  11: { method: "POST", path: "/api/cart/lines" },
  12: { method: "GET", path: "/api/cart" },
  13: { method: "PUT", path: "/api/cart/lines/{lineId}" },
  14: { method: "DELETE", path: "/api/cart/lines/{lineId}" },
  15: { method: "DELETE", path: "/api/cart" },
  16: { method: "POST", path: "/api/delivery/check-coverage" },
  17: { method: "GET", path: "/api/branches" },
  18: { method: "POST", path: "/api/coupons/validate" },
  19: { method: "POST", path: "/api/checkout/create-preference" },
  20: { method: "POST", path: "/api/checkout/confirm-whatsapp" },
  21: { method: "POST", path: "/api/webhooks/mercadopago" },
  22: { method: "GET", path: "/api/payments/{preferenceId}/status" },
  23: { method: "GET", path: "/api/orders/{orderId}/tracking" },
  24: { method: "GET", path: "/api/kitchen/orders/active" },
  25: { method: "PUT", path: "/api/kitchen/orders/{orderId}/status" },
  26: { method: "PUT", path: "/api/orders/{orderId}/cancel" },
  27: { method: "POST", path: "/api/reservations" },
  28: { method: "GET", path: "/api/reservations/my-reservations" },
  29: { method: "GET", path: "/api/admin/orders/history" },
  30: { method: "GET", path: "/api/admin/reports/sales" },
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, status, error }, { status });
}
function str(payload: Record<string, unknown>, name: string) {
  const value = payload[name];
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") return fail("Solo disponible en desarrollo.", 404);
  if ((await getStaffRole()) !== "admin") return fail("Requiere sesión administrador.", 403);
  let input: Input;
  try { input = (await request.json()) as Input; }
  catch { return fail("JSON inválido."); }
  if (!input || !Number.isInteger(input.service) || !ENDPOINTS[input.service])
    return fail("Servicio no reconocido.");
  if (input.payload !== undefined &&
      (typeof input.payload !== "object" || input.payload === null || Array.isArray(input.payload)))
    return fail("payload debe ser un objeto JSON.");

  const p = input.payload ?? {};
  const service = input.service;
  const route = ENDPOINTS[service];
  let path = route.path;
  const placeholders = [...path.matchAll(/\{([^}]+)\}/g)];
  for (const match of placeholders) {
    const key = match[1];
    const value = str(p, key);
    if (!value) return fail(`Falta el parámetro ${key}.`);
    if (["orderId", "productId", "lineId"].includes(key) && !UUID.test(value))
      return fail(`${key} debe ser UUID válido.`);
    path = path.replace(match[0], encodeURIComponent(value));
  }
  if ([25, 26].includes(service)) {
    if (p.confirmMutation !== true)
      return fail("Confirma explícitamente la modificación de pedidos de prueba.");
    // Mantener la restricción del panel previa. Solo datos de prueba locales.
    const allowed = new Set([
      "00000000-0000-0000-0000-000000000002",
      "00000000-0000-0000-0000-000000000003",
      "00000000-0000-0000-0000-000000000007",
    ]);
    if (!allowed.has(str(p, "orderId").toLowerCase()))
      return fail("Solo pedidos conocidos de demostración.", 403);
  }
  if (route.method === "GET") {
    const query = new URLSearchParams();
    const allowedKeys = service === 6 ? ["categoryId", "onlyAvailable"] :
      service === 10 ? ["branchId"] :
      service === 29 ? ["page", "pageSize", "status"] :
      service === 30 ? ["from", "to"] : [];
    for (const key of allowedKeys) {
      const value = p[key];
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean")
        if (String(value).trim()) query.set(key, String(value));
    }
    if (query.size) path += `?${query.toString()}`;
  }
  const base = process.env.SOA_API_URL;
  if (!base || !/^https?:\/\//.test(base)) return fail("SOA_API_URL no configurada.", 500);
  const url = new URL(path.replace(/^\/+/, ""), `${base.replace(/\/+$/, "")}/`);
  const body = route.method === "GET" || route.method === "DELETE" ? undefined :
    Object.fromEntries(Object.entries(p).filter(([key]) =>
      !["orderId", "lineId", "productIdFromPath", "confirmMutation"].includes(key)));
  const needsAuth = [2, 4, 5, 18, 19, 27, 28].includes(service);
  const needsCart = [12, 13, 14, 15].includes(service);
  if (needsAuth && [2, 4, 5, 18, 28].includes(service) && !input.authToken)
    return fail("Primero ejecuta SRV-01 para obtener tu JWT.", 401);
  if (needsCart && !input.cartToken)
    return fail("Primero ejecuta SRV-11 para crear un carrito.", 401);
  if (service === 21)
    return fail("El webhook SRV-21 requiere firma X-Signature REAL de MercadoPago. Se valida desde el proveedor, no se simula desde este panel.", 409);
  try {
    const response = await fetch(url, {
      method: route.method,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(input.authToken ? { Authorization: `Bearer ${input.authToken}` } : {}),
        ...(input.cartToken ? { "X-Soa-Cart": input.cartToken } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const raw = await response.text();
    let data: unknown = null;
    try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
    return NextResponse.json({
      ok: response.ok, status: response.status, service: `SRV-${String(service).padStart(2, "0")}`,
      method: route.method, endpoint: path, data,
    }, { status: response.status });
  } catch (error) {
    console.error("Consulta SOA sin respuesta:", error);
    return fail("No se pudo conectar a WebApi en el puerto 5100.", 502);
  }
}
