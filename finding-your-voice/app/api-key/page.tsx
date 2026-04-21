import { notFound } from "next/navigation";
import ChatLoader from "@/components/ChatLoader";
import { isE2EEnabled, requireApiKey } from "@/lib/evi-auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ApiKeyPage() {
  if (!isE2EEnabled()) notFound();
  const apiKey = requireApiKey();
  return (
    <div className="grow flex flex-col">
      <ChatLoader apiKey={apiKey} />
    </div>
  );
}
