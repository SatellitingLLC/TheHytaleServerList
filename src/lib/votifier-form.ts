import "server-only";
import {
  normalizeVotifierHost,
  normalizeVotifierToken,
  parseVotifierPort,
  validateVotifierPublicKey,
  VotifierError,
} from "@/lib/votifier";

export type VotifierFormConfig = {
  enabled: boolean;
  protocol: "v1" | "v2";
  host: string | null;
  port: number;
  token: string | null;
  publicKey: string | null;
};

export function parseVotifierForm(
  formData: FormData,
): { ok: true; value: VotifierFormConfig } | { ok: false; error: string; fieldErrors: Record<string, string> } {
  const enabled = formData.get("votifier_enabled") === "on";
  const rawProtocol = String(formData.get("votifier_protocol") ?? "v2").trim().toLowerCase();
  const fieldErrors: Record<string, string> = {};

  let protocol: "v1" | "v2" | null = null;
  if (rawProtocol === "v1" || rawProtocol === "v2") {
    protocol = rawProtocol;
  } else {
    fieldErrors.votifier_protocol = "Choose Votifier V2 (recommended) or V1 (legacy).";
  }

  const rawHost = String(formData.get("votifier_host") ?? "").trim();
  let host: string | null = null;
  if (rawHost) {
    try {
      host = normalizeVotifierHost(rawHost);
    } catch (error) {
      fieldErrors.votifier_host =
        error instanceof VotifierError ? error.message : "Enter a valid hostname or IP address.";
    }
  } else if (enabled) {
    fieldErrors.votifier_host = "Enter the public hostname or IP of your Votifier listener.";
  }

  let port = 8192;
  try {
    port = parseVotifierPort(String(formData.get("votifier_port") ?? "").trim());
  } catch (error) {
    fieldErrors.votifier_port =
      error instanceof VotifierError ? error.message : "Port must be a whole number between 1 and 65535.";
  }

  const rawToken = String(formData.get("votifier_token") ?? "").trim();
  let token: string | null = null;
  if (rawToken) {
    try {
      token = normalizeVotifierToken(rawToken);
    } catch (error) {
      fieldErrors.votifier_token =
        error instanceof VotifierError ? error.message : "Enter a valid V2 token.";
    }
  } else if (enabled && protocol === "v2") {
    fieldErrors.votifier_token = "Generate or paste a V2 token (at least 16 characters).";
  }

  const rawPublicKey = String(formData.get("votifier_public_key") ?? "").trim();
  let publicKey: string | null = null;
  if (rawPublicKey) {
    try {
      publicKey = validateVotifierPublicKey(rawPublicKey);
    } catch (error) {
      fieldErrors.votifier_public_key =
        error instanceof VotifierError ? error.message : "Enter a valid RSA public key.";
    }
  } else if (enabled && protocol === "v1") {
    fieldErrors.votifier_public_key = "Paste the RSA public key from your listener mod (rsa/public.key).";
  }

  const firstError = Object.values(fieldErrors)[0];
  if (!protocol || firstError) {
    return {
      ok: false,
      error: firstError ?? "Check your Votifier settings.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    value: { enabled, protocol, host, port, token, publicKey },
  };
}
