import { ReactNode } from "react";
import { Header } from "@/components/employee/Header";
import { BottomNav } from "@/components/employee/BottomNav";
import { getCurrentUser } from "@/actions/auth";

export default async function EmployeeLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { profile, user } = await getCurrentUser();
  const userName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Pegawai";
  const isAdmin =
    profile?.role === "HR_ADMIN" || profile?.role === "SUPERVISOR";

  return (
    <div className="min-h-screen bg-surface-subtle transition-colors duration-150">
      <a
        href="#employee-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-accent focus:text-accent-fg focus:text-xs focus:font-semibold"
      >
        Lewati ke konten utama
      </a>
      <div className="max-w-md mx-auto min-h-screen bg-canvas flex flex-col border-x border-border relative">
        <Header userName={userName} companyName="CUBE" isAdmin={isAdmin} />
        <main
          id="employee-main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col px-4 py-4"
          style={{
            paddingBottom:
              "calc(5.25rem + max(0.75rem, env(safe-area-inset-bottom, 0.75rem)))",
          }}
        >
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
