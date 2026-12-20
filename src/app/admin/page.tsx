import type { Metadata } from "next";
import { getAdminDailyOverview } from "@/actions/admin";
import { DailyMonitorView } from "@/components/admin/DailyMonitorView";

export const metadata: Metadata = {
  title: "Monitoring Harian Admin",
};

export default async function AdminOverviewPage() {
  const initialData = await getAdminDailyOverview();

  return <DailyMonitorView initialData={initialData} />;
}

