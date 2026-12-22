import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  normalizeVoterAddress,
  normalizeVotifierHost,
  normalizeVotifierToken,
  parseVotifierPort,
  sendVotifierVote,
  validateVotifierPublicKey,
  VOTIFIER_SERVICE_NAME,
  VotifierError,
  type VotifierProtocol,
} from "@/lib/votifier";

export type VotifierDeliveryInput = {
  serverId: string;
  username: string;
  /** Raw client address from proxy headers (or "local"); normalised before sending. */
  address: string;
};

function safeDeliveryError(error: unknown, secrets: string[]): string {
  let message =
    error instanceof VotifierError
      ? `${error.code}: ${error.message}`
      : "Unexpected Votifier delivery error.";
  for (const secret of secrets) {
    if (secret) message = message.split(secret).join("[redacted]");
  }
  return message
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);
}

/**
 * Best-effort, single-attempt Votifier push after a successful vote.
 * Never throws to the voter-facing action; records the outcome in
 * votifier_deliveries and updates the config's last_* fields.
 */
export async function deliverVotifierVote(input: VotifierDeliveryInput): Promise<void> {
  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch {
    console.error(`Votifier delivery skipped for server ${input.serverId}: secret-key client unavailable.`);
    return;
  }

  try {
    const { data: config, error: configError } = await supabase
      .from("server_votifier_configs")
      .select("*")
      .eq("server_id", input.serverId)
      .maybeSingle();

    if (configError) {
      console.error(`Votifier delivery skipped for server ${input.serverId}: could not load config.`);
      return;
    }
    if (!config || !config.enabled) return;

    const protocol: VotifierProtocol = config.protocol === "v1" ? "v1" : "v2";
    const attemptedAt = new Date().toISOString();
    const address = normalizeVoterAddress(input.address);

    let status: "ok" | "error" = "ok";
    let errorMessage: string | null = null;
    let deliveredAt: string | null = null;

    try {
      const host = normalizeVotifierHost(config.host ?? "");
      const port = parseVotifierPort(config.port);
      const token = protocol === "v2" ? normalizeVotifierToken(config.token ?? "") : null;
      const publicKey = protocol === "v1" ? validateVotifierPublicKey(config.public_key ?? "") : null;

      const result = await sendVotifierVote({
        protocol,
        host,
        port,
        token,
        publicKey,
        username: input.username,
        address,
        serviceName: VOTIFIER_SERVICE_NAME,
      });
      deliveredAt = result.deliveredAt;
    } catch (error) {
      status = "error";
      errorMessage = safeDeliveryError(error, [config.token ?? ""]);
      console.error(
        `Votifier delivery failed for server ${input.serverId} (${protocol}): ${errorMessage}`,
      );
    }

    try {
      const { error: insertError } = await supabase.from("votifier_deliveries").insert({
        server_id: input.serverId,
        protocol,
        username: input.username,
        status,
        error: errorMessage,
        attempted_at: attemptedAt,
        delivered_at: deliveredAt,
      });
      if (insertError) {
        console.error(`Could not record Votifier delivery for server ${input.serverId}.`);
      }
    } catch {
      console.error(`Could not record Votifier delivery for server ${input.serverId}.`);
    }

    try {
      const { error: updateError } = await supabase
        .from("server_votifier_configs")
        .update({
          last_status: status,
          last_error: errorMessage,
          last_attempt_at: attemptedAt,
        })
        .eq("server_id", input.serverId);
      if (updateError) {
        console.error(`Could not update Votifier status for server ${input.serverId}.`);
      }
    } catch {
      console.error(`Could not update Votifier status for server ${input.serverId}.`);
    }
  } catch {
    console.error(`Votifier delivery aborted for server ${input.serverId}.`);
  }
}
