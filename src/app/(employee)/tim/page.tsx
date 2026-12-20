import type { Metadata } from "next";
import { getTeamPresence } from "@/actions/team";
import { TeamPresenceView } from "@/components/employee/TeamPresenceView";

export const metadata: Metadata = {
  title: "Kehadiran Tim",
};

export default async function TeamPage() {
  const data = await getTeamPresence();

  return <TeamPresenceView initialData={data} />;
}
