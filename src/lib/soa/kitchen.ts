
import "server-only";

import { soaRequest } from "@/lib/soa-client";

export interface KitchenOrderItemDto {
  productName: string;
  quantity: number;
  optionsSummary: string | null;
}

export interface KitchenOrderDto {
  orderId: string;
  customerName: string;
  items: KitchenOrderItemDto[];
  specialNotes: string | null;
  orderTime: string;
  status: string;
}

export interface OrderTrackingDto {
  orderId: string;
  status: string;
  total: number;
  itemsSummary: string;
  createdAt: string;
}

export interface OrderStatusUpdatedDto {
  orderId: string;
  previousStatus: string;
  newStatus: string;
  updatedAt: string;
}

export interface OrderCancelledDto {
  orderId: string;
  status: string;
  cancelledAt: string;
  reason: string;
}

export type KitchenStatus =
  | "confirmed"
  | "preparing"
  | "ready"
  | "delivered";

// SRV-23 - ConsultarEstadoPedido
export async function consultarEstadoPedido(
  orderId: string
) {
  return soaRequest<OrderTrackingDto>(
    `/api/orders/${encodeURIComponent(orderId)}/tracking`
  );
}

// SRV-24 - ListarPedidosActivosCocina
export async function listarPedidosActivosCocina() {
  return soaRequest<KitchenOrderDto[]>(
    "/api/kitchen/orders/active"
  );
}

// SRV-25 - ActualizarEstadoPedidoCocina
export async function actualizarEstadoPedidoCocina(
  orderId: string,
  newStatus: KitchenStatus
) {
  return soaRequest<OrderStatusUpdatedDto>(
    `/api/kitchen/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PUT",
      body: JSON.stringify({ newStatus }),
    }
  );
}

// SRV-26 - CancelarPedidoActivo
export async function cancelarPedidoActivo(
  orderId: string,
  reason: string
) {
  return soaRequest<OrderCancelledDto>(
    `/api/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: "PUT",
      body: JSON.stringify({ reason }),
    }
  );
}
