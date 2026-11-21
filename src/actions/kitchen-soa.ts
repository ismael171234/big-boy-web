
"use server";

import { getStaffRole } from "@/lib/staff-auth";

import {
  listarPedidosActivosCocina,
  consultarEstadoPedido,
  actualizarEstadoPedidoCocina,
  type KitchenStatus,
} from "@/lib/soa/kitchen";

// Verificar que el modo SOA esté habilitado
function verifySoaDemo() {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.KITCHEN_SOA_DEMO !== "true"
  ) {
    throw new Error("Modo SOA de desarrollo desactivado.");
  }
}

// SRV-23 y SRV-24: consultar pedidos de cocina
export async function listSoaKitchenOrders() {
  const role = await getStaffRole();

  if (role !== "kitchen" && role !== "admin") {
    throw new Error("Acceso no autorizado.");
  }

  verifySoaDemo();

  const orders = await listarPedidosActivosCocina();

  return Promise.all(
    orders.map(async (order) => {
      const tracking = await consultarEstadoPedido(
        order.orderId
      );

      return {
        id: order.orderId,
        status: order.status,
        customer_name: order.customerName,
        total: tracking.total,
        created_at: order.orderTime,
        special_notes: order.specialNotes,

        order_items: order.items.map((item) => ({
          product_name: item.productName,
          quantity: item.quantity,
          options_summary: item.optionsSummary,
        })),
      };
    })
  );
}

// SRV-25: actualizar estado del pedido
export async function updateSoaKitchenOrder(
  orderId: string,
  newStatus: KitchenStatus
) {
  const role = await getStaffRole();

  if (role !== "kitchen" && role !== "admin") {
    return {
      ok: false as const,
      error: "No tienes permisos para esta operación.",
    };
  }

  if (
    process.env.NODE_ENV !== "development" ||
    process.env.KITCHEN_SOA_DEMO !== "true"
  ) {
    return {
      ok: false as const,
      error: "La integración SOA no está habilitada.",
    };
  }

  // Validar el formato UUID del pedido
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(orderId)) {
    return {
      ok: false as const,
      error: "Identificador de pedido inválido.",
    };
  }

  try {
    // SRV-23: consultar el estado actual
    const tracking = await consultarEstadoPedido(orderId);

    const validTransitions: Record<string, KitchenStatus> = {
      confirmed: "preparing",
      preparing: "ready",
      ready: "delivered",
    };

    // Validar la secuencia de estados
    if (validTransitions[tracking.status] !== newStatus) {
      return {
        ok: false as const,
        error:
          "Transición de estado no permitida. " +
          `Estado actual: ${tracking.status}.`,
      };
    }

    // SRV-25: ejecutar la actualización en WebApi
    const result = await actualizarEstadoPedidoCocina(
      orderId,
      newStatus
    );

    return {
      ok: true as const,
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
    };
  } catch (error) {
    console.error("Error SRV-25:", error);

    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el pedido.",
    };
  }
}
