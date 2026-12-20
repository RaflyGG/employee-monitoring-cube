import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Aktivitas Hari Ini",
};

export default function AktivitasLayout({ children }: { children: ReactNode }) {
  return children;
}
