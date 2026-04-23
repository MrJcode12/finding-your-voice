import { notFound } from "next/navigation";
import ChatLoader from "@/components/ChatLoader";
import { isE2EEnabled, mintAccessToken } from "@/lib/evi-auth";
import { E2E_SESSION_SETTINGS } from "@/utils/session-settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function SessionSettingsPage() {
  if (!isE2EEnabled()) notFound();
  const accessToken = await mintAccessToken();
  return (
    <div className="grow flex flex-col">
      <ChatLoader
        accessToken={accessToken}
        sessionSettings={E2E_SESSION_SETTINGS}
      />
    </div>
  );
}
