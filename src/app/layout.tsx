
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CustomerLayout } from "@/components/CustomerLayout";

export const metadata: Metadata = {
  title: "Big Boy Burgers — Hamburguesas a la parrilla",
  description:
    "Hamburguesas artesanales, combos personalizables, reservas y pedidos online.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es" className="h-full">
      <body className="flex min-h-full flex-col">
        <CustomerLayout>
          {children}
        </CustomerLayout>
      </body>
    </html>
  );
}
