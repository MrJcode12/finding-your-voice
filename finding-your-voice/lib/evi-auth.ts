import "server-only";
import { fetchAccessToken } from "hume";

type HumeEnvVar = "HUME_API_KEY" | "HUME_SECRET_KEY";

function requireEnv(name: HumeEnvVar): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`Missing ${name} environment variable.`);
  }
  return value;
}

export function requireApiKey(): string {
  return requireEnv("HUME_API_KEY");
}

/**
 * Hume access tokens are valid for ~30 minutes. Currently minted per-request;
 * if this app grows, cache by `apiKey` with a TTL a few minutes under expiry.
 */
export async function mintAccessToken(): Promise<string> {
  return fetchAccessToken({
    apiKey: requireEnv("HUME_API_KEY"),
    secretKey: requireEnv("HUME_SECRET_KEY"),
  });
}

export function isE2EEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_ENABLE_E2E_HOOKS;
  return flag != null && flag !== "" && flag !== "false";
}
