import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Riwayat Presensi",
};

export default function RiwayatLayout({ children }: { children: ReactNode }) {
  return children;
}
