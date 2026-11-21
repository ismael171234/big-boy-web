
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";

import {
  listKitchenOrders,
  logoutStaff,
  updateOrderStatus,
} from "@/actions/staff";

import {
  listSoaKitchenOrders,
  updateSoaKitchenOrder,
} from "@/actions/kitchen-soa";

type KitchenStatus =
  | "confirmed"
  | "preparing"
  | "ready"
  | "delivered";

type KitchenColumn = Exclude<KitchenStatus, "delivered">;

type KitchenOrder = {
  id: string;
  status: string;
  total: number;
  created_at: string;
  customer_name?: string | null;
  special_notes?: string | null;
  order_items?: {
    product_name: string;
    quantity: number;
    options_summary?: string | null;
  }[] | null;
};

const COLUMNS: KitchenColumn[] = [
  "confirmed",
  "preparing",
  "ready",
];

const STATUS_CONFIG: Record<
  KitchenColumn,
  {
    label: string;
    icon: string;
    description: string;
    dot: string;
    border: string;
    badge: string;
    button: string;
    next: KitchenStatus;
    action: string;
  }
> = {
  confirmed: {
    label: "Recibidos",
    icon: "📋",
    description: "Pedidos por preparar",
    dot: "bg-yellow-500",
    border: "border-yellow-400",
    badge: "bg-yellow-100 text-yellow-800",
    button: "bg-[#FFC400] text-black hover:bg-yellow-400",
    next: "preparing",
    action: "Iniciar preparación",
  },

  preparing: {
    label: "Preparando",
    icon: "🔥",
    description: "Pedidos en cocina",
    dot: "bg-red-500",
    border: "border-red-500",
    badge: "bg-red-100 text-red-700",
    button: "bg-[#1C1917] text-white hover:bg-red-700",
    next: "ready",
    action: "Marcar como listo",
  },

  ready: {
    label: "Listos",
    icon: "✓",
    description: "Pendientes de entrega",
    dot: "bg-green-500",
    border: "border-green-500",
    badge: "bg-green-100 text-green-700",
    button: "bg-green-700 text-white hover:bg-green-800",
    next: "delivered",
    action: "Confirmar entrega",
  },
};

export function KitchenBoard({
  embedded = false,
  soaDemo = false,
}: {
  embedded?: boolean;
  soaDemo?: boolean;
}) {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(
    null
  );

  const [pending, startTransition] = useTransition();
  const [updatingOrderId, setUpdatingOrderId] = useState<
    string | null
  >(null);

  const requestInProgress = useRef(false);
  const mounted = useRef(false);
  const router = useRouter();

  // Consultar pedidos desde SOA o Supabase.
  const refresh = useCallback(async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    try {
      const data = soaDemo
        ? await listSoaKitchenOrders()
        : await listKitchenOrders();

      if (!mounted.current) return;

      setOrders(data as KitchenOrder[]);
      setLastUpdate(new Date());
      setError(null);
    } catch (err) {
      if (!mounted.current) return;

      console.error("Error al consultar pedidos:", err);

      setError(
        "No se pudieron consultar los pedidos. Verifica que el servidor esté funcionando."
      );
    } finally {
      requestInProgress.current = false;

      if (mounted.current) {
        setLoading(false);
      }
    }
  }, [soaDemo]);

  // Actualizar automáticamente cada 5 segundos.
  useEffect(() => {
    mounted.current = true;

    void refresh();

    const interval = setInterval(() => {
      void refresh();
    }, 5000);

    return () => {
      mounted.current = false;
      clearInterval(interval);
    };
  }, [refresh]);

  // SRV-25: actualizar el estado del pedido.
  const handleAdvance = (
    orderId: string,
    nextStatus: KitchenStatus
  ) => {
    if (pending || updatingOrderId) return;

    if (soaDemo && nextStatus === "delivered") {
      setError(
        "La entrega SOA está pendiente de integrar con el listado de pedidos listos."
      );
      return;
    }

    setUpdatingOrderId(orderId);
    setError(null);

    startTransition(async () => {
      try {
        const result = soaDemo
          ? await updateSoaKitchenOrder(
              orderId,
              nextStatus
            )
          : await updateOrderStatus(
              orderId,
              nextStatus
            );

        if (!result.ok) {
          const message =
            "error" in result &&
            typeof result.error === "string"
              ? result.error
              : "No se pudo actualizar el estado del pedido.";

          setError(message);
          return;
        }

        // Actualizar la interfaz con el nuevo estado.
        setOrders((current) =>
          current.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  status: nextStatus,
                }
              : order
          )
        );

        // Confirmar los datos desde el servidor.
        // Evita competir con una consulta automática previa.
        while (requestInProgress.current) {
          await new Promise<void>((resolve) =>
            setTimeout(resolve, 100)
          );
        }

        await refresh();
      } catch (err) {
        console.error(
          "Error al actualizar pedido:",
          err
        );

        setError(
          "Ocurrió un error al actualizar el pedido."
        );
      } finally {
        if (mounted.current) {
          setUpdatingOrderId(null);
        }
      }
    });
  };

  // Cerrar sesión del personal.
  const handleLogout = () => {
    startTransition(async () => {
      try {
        await logoutStaff();
        router.refresh();
      } catch (err) {
        console.error(
          "Error al cerrar sesión:",
          err
        );

        setError(
          "No se pudo cerrar la sesión."
        );
      }
    });
  };

  // Agrupar los pedidos por estado.
  const grouped: Record<KitchenColumn, KitchenOrder[]> = {
    confirmed: orders.filter(
      (order) => order.status === "confirmed"
    ),
    preparing: orders.filter(
      (order) => order.status === "preparing"
    ),
    ready: orders.filter(
      (order) => order.status === "ready"
    ),
  };

  const totalVisible = COLUMNS.reduce(
    (total, status) =>
      total + grouped[status].length,
    0
  );

  return (
    <section
      className={
        embedded
          ? "kitchen-panel"
          : "kitchen-panel kitchen-panel--standalone min-h-screen bg-[#F5F2EB]"
      }
    >
      {/* ENCABEZADO DEL PANEL */}
      {!embedded && (
        <header className="kitchen-header bg-[#1C1917] text-white">
          <div className="mx-auto max-w-7xl px-6 py-8">

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="rounded-lg bg-[#FFC400] px-5 py-3 text-black">
                <p className="text-2xl font-black leading-none">
                  BIG BOY
                </p>

                <p className="mt-1 text-center text-[9px] font-bold tracking-[0.35em]">
                  BURGERS
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold">
                    Personal de cocina
                  </p>

                  <p className="text-xs text-white/50">
                    Panel operativo
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={pending}
                  className="rounded-full border border-white/30 px-5 py-2.5 text-sm transition hover:bg-white/10 disabled:opacity-50"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>

            <div className="mt-8 border-t border-white/15 pt-7">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#FFC400]">
                Gestión de pedidos
              </p>

              <h1 className="mt-2 font-display text-4xl tracking-wide sm:text-5xl">
                CENTRAL DE COCINA
              </h1>

              <p className="mt-2 text-sm text-white/60">
                Organiza, prepara y controla los pedidos
                de Big Boy Burgers.
              </p>

              {soaDemo && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/10 px-4 py-2">
                  <span className="h-2 w-2 rounded-full bg-[#FFC400]" />

                  <span className="text-xs font-semibold text-[#FFC400]">
                    Modo SOA — Datos de prueba
                  </span>
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <div
        className={
          embedded
            ? "py-4"
            : "mx-auto max-w-7xl px-5 py-8 sm:px-8"
        }
      >
        {/* ACTUALIZACIÓN AUTOMÁTICA */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                error
                  ? "bg-red-500"
                  : "animate-pulse bg-green-500"
              }`}
            />

            <span className="text-sm font-medium text-stone-600">
              {error
                ? "Error de comunicación"
                : "Actualización automática cada 5 segundos"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading || pending}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-50"
          >
            ↻ Actualizar pedidos
          </button>
        </div>

        {/* FECHA DE ÚLTIMA ACTUALIZACIÓN */}
        {lastUpdate && (
          <p className="mb-5 text-xs text-stone-500">
            Última actualización:{" "}
            {lastUpdate.toLocaleTimeString(
              "es-PE",
              {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }
            )}
          </p>
        )}

        {/* MENSAJES DE ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* INDICADORES DEL PANEL */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {COLUMNS.map((status) => {
            const config = STATUS_CONFIG[status];

            return (
              <div
                key={status}
                className={`rounded-2xl border-t-4 bg-white p-6 shadow-sm ${config.border}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold ${config.badge}`}
                  >
                    {config.icon}
                  </span>

                  <span
                    className={`h-3 w-3 rounded-full ${config.dot}`}
                  />
                </div>

                <p className="mt-4 font-display text-5xl text-[#1C1917]">
                  {String(
                    grouped[status].length
                  ).padStart(2, "0")}
                </p>

                <p className="mt-2 font-bold text-stone-800">
                  {config.label}
                </p>

                <p className="mt-1 text-xs text-stone-500">
                  {config.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* TÍTULO DEL TABLERO */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-[#1C1917]">
              TABLERO DE PEDIDOS
            </h2>

            <p className="mt-1 text-sm text-stone-500">
              Control del flujo de preparación.
            </p>
          </div>

          <span className="rounded-full bg-[#1C1917] px-4 py-2 text-xs font-bold text-[#FFC400]">
            {totalVisible} activos
          </span>
        </div>

        {/* TABLERO DE COCINA */}
        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-stone-500">
            Cargando pedidos...
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
            {COLUMNS.map((status) => {
              const config =
                STATUS_CONFIG[status];

              return (
                <div
                  key={status}
                  className="min-h-[420px] rounded-2xl border border-stone-200 bg-[#EAE6DE] p-4"
                >
                  {/* ENCABEZADO DE COLUMNA */}
                  <div
                    className={`mb-5 rounded-xl border-l-4 bg-white p-4 ${config.border}`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold uppercase tracking-wide text-stone-800">
                        {config.label}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${config.badge}`}
                      >
                        {grouped[status].length}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* TARJETAS DE PEDIDOS */}
                    {grouped[status].map(
                      (order) => (
                        <article
                          key={order.id}
                          className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs text-stone-400">
                                PEDIDO
                              </p>

                              <h4 className="mt-1 font-display text-2xl text-[#1C1917]">
                                #{order.id.slice(-8).toUpperCase()}
                              </h4>
                            </div>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${config.badge}`}
                            >
                              {config.label}
                            </span>
                          </div>

                          {/* HORA */}
                          <p className="mt-2 text-xs text-stone-500">
                            Hora:{" "}
                            {new Date(
                              order.created_at
                            ).toLocaleTimeString(
                              "es-PE",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </p>

                          {/* CLIENTE */}
                          {order.customer_name && (
                            <div className="mt-4 rounded-lg bg-stone-100 p-3">
                              <p className="text-xs font-semibold uppercase text-stone-500">
                                Cliente
                              </p>

                              <p className="mt-1 text-sm font-semibold text-stone-800">
                                {order.customer_name}
                              </p>
                            </div>
                          )}

                          <div className="my-4 border-t border-dashed border-stone-200" />

                          {/* PRODUCTOS */}
                          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                            Detalle del pedido
                          </p>

                          <ul className="space-y-3">
                            {order.order_items?.map(
                              (item, index) => (
                                <li
                                  key={index}
                                  className="flex items-center gap-3 text-sm text-stone-800"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-100 font-bold text-yellow-900">
                                    {item.quantity}
                                  </span>

                                  <div className="flex-1">
                                    <p className="font-medium">
                                      {item.product_name}
                                    </p>

                                    {item.options_summary && (
                                      <p className="mt-1 text-xs text-stone-500">
                                        {item.options_summary}
                                      </p>
                                    )}
                                  </div>
                                </li>
                              )
                            )}
                          </ul>

                          {/* OBSERVACIONES */}
                          {order.special_notes && (
                            <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3">
                              <p className="text-xs font-bold uppercase text-yellow-800">
                                Observaciones del cliente
                              </p>

                              <p className="mt-1 text-sm text-yellow-900">
                                {order.special_notes}
                              </p>
                            </div>
                          )}

                          <div className="my-4 border-t border-dashed border-stone-200" />

                          {/* TOTAL */}
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-stone-500">
                              Total
                            </span>

                            <span className="text-xl font-bold text-[#1C1917]">
                              S/{" "}
                              {Number(
                                order.total
                              ).toFixed(2)}
                            </span>
                          </div>

                          {/* BOTÓN SRV-25 */}
                          <button
                            type="button"
                            onClick={() =>
                              handleAdvance(
                                order.id,
                                config.next
                              )
                            }
                            disabled={
                              pending ||
                              updatingOrderId !== null ||
                              (soaDemo &&
                                status === "ready")
                            }
                            className={`mt-5 w-full rounded-xl px-3 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${config.button}`}
                          >
                            {updatingOrderId ===
                            order.id
                              ? "Procesando..."
                              : soaDemo &&
                                  status === "ready"
                                ? "Entrega pendiente de integrar"
                                : config.action}
                          </button>
                        </article>
                      )
                    )}

                    {/* COLUMNA VACÍA */}
                    {grouped[status].length === 0 && (
                      <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 p-5 text-center">
                        <span className="text-4xl opacity-40">
                          {config.icon}
                        </span>

                        <p className="mt-4 text-sm font-semibold text-stone-500">
                          Sin pedidos
                        </p>

                        <p className="mt-1 text-xs text-stone-400">
                          Los pedidos aparecerán aquí.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PIE DE PÁGINA */}
        {!embedded && (
          <footer className="mt-8 flex flex-wrap justify-between gap-3 border-t border-stone-300 pt-5 text-xs text-stone-500">
            <p>
              BIG BOY BURGERS | Panel de cocina
            </p>

            <p>
              {soaDemo
                ? "Integración SOA en desarrollo"
                : "Sistema de gestión de pedidos"}
            </p>
          </footer>
        )}
      </div>
    </section>
  );
}
