import ChatLoader from "@/components/ChatLoader";
import { mintAccessToken } from "@/lib/evi-auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function SessionPage() {
  const accessToken = await mintAccessToken();
  return (
    <div className="grow flex flex-col">
      <ChatLoader accessToken={accessToken} />
    </div>
  );
}
