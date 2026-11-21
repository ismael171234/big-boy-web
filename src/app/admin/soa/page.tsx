
import { redirect } from "next/navigation";
import { getStaffRole } from "@/lib/staff-auth";
import { SoaDashboard } from "@/components/soa/SoaDashboard";

export default async function SoaPage() {
  const role = await getStaffRole();

  if (role !== "admin") {
    redirect("/admin");
  }

  return (
    <main className="min-h-screen bg-[#F5F2EB] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 rounded-2xl bg-[#1C1917] p-8 text-white">
          <p className="text-sm font-bold tracking-widest text-[#FFC400]">
            BIG BOY BURGERS
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl">
            PANEL DE VALIDACIÓN SOA
          </h1>

          <p className="mt-3 text-sm text-white/60">
            Inventario y pruebas de los 30 servicios web
            del proyecto Big Boy.
          </p>
        </header>

        <SoaDashboard />
      </div>
    </main>
  );
}