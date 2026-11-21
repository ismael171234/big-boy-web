
import { NextResponse } from "next/server";

import { getStaffRole } from "@/lib/staff-auth";
import { listarPedidosActivosCocina } from "@/lib/soa/kitchen";

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new NextResponse(null, { status: 404 });
  }

  const role = await getStaffRole();

  if (role !== "kitchen" && role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Acceso no autorizado." },
      { status: 403 }
    );
  }

  try {
    const orders = await listarPedidosActivosCocina();

    return NextResponse.json({
      ok: true,
      service: "SRV-24",
      count: orders.length,
      orders,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "Error de comunicación con WebApi.",
      },
      { status: 502 }
    );
  }
}
