import type { Hume } from "hume";

export type EviAuth =
  | { accessToken: string; apiKey?: never }
  | { apiKey: string; accessToken?: never };

export type EviConnectProps = EviAuth & {
  sessionSettings?: Hume.empathicVoice.SessionSettings;
};
