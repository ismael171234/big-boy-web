
import { getStaffRole } from "@/lib/staff-auth";
import { StaffLoginForm } from "@/components/StaffLoginForm";
import { KitchenBoard } from "@/components/KitchenBoard";

export default async function CocinaPage() {
  const role = await getStaffRole();

  // Validar el acceso del personal autorizado.
  if (role !== "kitchen" && role !== "admin") {
    return (
      <StaffLoginForm
        role="kitchen"
        title="Panel de cocina"
      />
    );
  }

  // Activar la integración SOA en desarrollo.
  const soaDemo =
    process.env.NODE_ENV === "development" &&
    process.env.KITCHEN_SOA_DEMO === "true";

  return (
    <>
      {soaDemo && (
        <div className="bg-[#FFC400] px-5 py-3 text-center text-sm font-semibold text-black">
          MODO SOA — Servicios SRV-23, SRV-24 y SRV-25
        </div>
      )}

      <KitchenBoard soaDemo={soaDemo} />
    </>
  );
}
