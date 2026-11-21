
"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileCartBar } from "@/components/MobileCartBar";
import { Footer } from "@/components/Footer";
import { Preloader } from "@/components/Preloader";
import { ScrollProgress } from "@/components/ScrollProgress";

export function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const isStaffPage =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/cocina" ||
    pathname.startsWith("/cocina/");

  if (isStaffPage) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Preloader />
      <ScrollProgress />
      <Header />

      <main className="flex-1">{children}</main>

      <Footer />
      <CartDrawer />
      <MobileCartBar />
    </>
  );
}
