"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, RadioTower, RefreshCw } from "lucide-react";
import { CopyTextButton } from "@/components/copy-text-button";
import type { ServerVotifierConfigRow } from "@/lib/types";
import {
  VOTIFIER_DEFAULT_PORT,
  VOTIFIER_SERVICE_NAME,
  type VotifierProtocol,
} from "@/lib/votifier-shared";

function formatUtcTimestamp(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

function generateVotifierTokenValue() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function VotifierSettings({
  config,
  fieldErrors = {},
}: {
  config: ServerVotifierConfigRow | null;
  fieldErrors?: Record<string, string>;
}) {
  const [enabled, setEnabled] = useState(config?.enabled ?? false);
  const [protocol, setProtocol] = useState<VotifierProtocol>(config?.protocol === "v1" ? "v1" : "v2");
  const [host, setHost] = useState(config?.host ?? "");
  const [port, setPort] = useState(String(config?.port ?? VOTIFIER_DEFAULT_PORT));
  const [token, setToken] = useState(config?.token ?? "");
  const [publicKey, setPublicKey] = useState(config?.public_key ?? "");
  const [showToken, setShowToken] = useState(false);
  const lastAttempt = formatUtcTimestamp(config?.last_attempt_at);

  function generateToken() {
    setToken(generateVotifierTokenValue());
    setShowToken(true);
  }

  return (
    <section className="surface rounded-3xl p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="icon-tile h-10 w-10 shrink-0 rounded-xl">
          <RadioTower className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-extrabold leading-tight">Votifier vote push</h2>
          <p className="mt-1 text-xs leading-relaxed text-base-content/55">
            Push successful votes directly to a Votifier-compatible listener on your Hytale server. V2
            (token + HMAC) is recommended; V1 (RSA) is legacy. Leave disabled to skip pushing.
          </p>
        </div>
      </div>

      <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-base-content/10 p-4 has-[:checked]:border-primary/45 has-[:checked]:bg-primary/8">
        <span>
          <span className="block text-sm font-extrabold">Enable Votifier vote push</span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-base-content/50">
            Each successful vote is pushed once, after the voter gets their confirmation. Push failures
            never affect the vote itself.
          </span>
        </span>
        <input
          type="checkbox"
          name="votifier_enabled"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
          className="toggle toggle-primary toggle-sm shrink-0"
        />
      </label>

      <div className={enabled ? "mt-4 space-y-4" : "hidden"}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="form-control block lg:col-span-2">
            <span className="mb-2 block text-sm font-bold">
              Listener hostname or IP <span className="text-error">*</span>
            </span>
            <input
              type="text"
              name="votifier_host"
              value={host}
              onChange={(event) => setHost(event.target.value)}
              placeholder="play.example.com"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
              spellCheck={false}
            />
            <span className="mt-1.5 block text-xs text-base-content/50">
              Public address of the machine running your Votifier listener — separate from the game
              port. Private, loopback and reserved addresses are rejected at delivery.
            </span>
            {fieldErrors.votifier_host && (
              <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_host}</span>
            )}
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              Protocol <span className="text-error">*</span>
            </span>
            <select
              name="votifier_protocol"
              value={protocol}
              onChange={(event) => setProtocol(event.target.value === "v1" ? "v1" : "v2")}
              className="select select-bordered w-full rounded-xl text-sm font-semibold"
            >
              <option value="v2">V2 — token / HMAC (recommended)</option>
              <option value="v1">V1 — RSA public key (legacy)</option>
            </select>
            {fieldErrors.votifier_protocol && (
              <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_protocol}</span>
            )}
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">
              Listener port <span className="text-error">*</span>
            </span>
            <input
              type="number"
              name="votifier_port"
              min={1}
              max={65535}
              value={port}
              onChange={(event) => setPort(event.target.value)}
              placeholder="8192"
              className="input input-bordered w-full rounded-xl font-mono text-sm"
            />
            <span className="mt-1.5 block text-xs text-base-content/50">
              Default 8192. Ports below 1024 are rejected when sending.
            </span>
            {fieldErrors.votifier_port && (
              <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_port}</span>
            )}
          </label>
        </div>

        <div className="rounded-2xl border border-base-content/10 bg-base-200/50 p-3.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Service name</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all font-mono text-xs font-bold">{VOTIFIER_SERVICE_NAME}</code>
            <CopyTextButton
              value={VOTIFIER_SERVICE_NAME}
              label="Copy service name"
              copiedLabel="Copied"
              size="xs"
              className="rounded-lg"
            />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-base-content/50">
            Use this exact name as the token key in your V2 listener config and as the service name in
            V1 vote packets.{" "}
            <Link href="/votifier-setup" target="_blank" className="font-bold text-primary hover:underline">
              Setup guide
            </Link>
          </p>
        </div>

        {protocol === "v2" ? (
          <div>
            <label className="form-control block">
              <span className="mb-2 block text-sm font-bold">
                V2 token (shared secret) {enabled && <span className="text-error">*</span>}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="input input-bordered flex min-w-0 flex-1 items-center gap-2 rounded-xl">
                  <input
                    type={showToken ? "text" : "password"}
                    name="votifier_token"
                    value={token}
                    onChange={(event) => setToken(event.target.value)}
                    minLength={16}
                    maxLength={512}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Generate or paste a shared token (16+ characters)"
                    className="grow bg-transparent font-mono text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((visible) => !visible)}
                    className="btn btn-ghost btn-xs rounded-lg px-1.5"
                    aria-label={showToken ? "Hide Votifier token" : "Show Votifier token"}
                    title={showToken ? "Hide token" : "Show token"}
                  >
                    {showToken ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </span>
                <button
                  type="button"
                  onClick={generateToken}
                  className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Generate
                </button>
                <CopyTextButton
                  value={token}
                  label="Copy token"
                  copiedLabel="Copied token"
                  size="sm"
                  className="rounded-xl"
                />
              </div>
              {fieldErrors.votifier_token && (
                <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_token}</span>
              )}
            </label>
            <p className="mt-1.5 text-xs leading-relaxed text-base-content/50">
              Add this token to your listener config under the key{" "}
              <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">
                {VOTIFIER_SERVICE_NAME}
              </code>{" "}
              (for example{" "}
              <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">
                {`{ "Tokens": { "${VOTIFIER_SERVICE_NAME}": "<token>" } }`}
              </code>
              ). Treat it like a password; it is stored privately and never shown publicly.
            </p>
          </div>
        ) : (
          <div>
            <label className="form-control block">
              <span className="mb-2 block text-sm font-bold">
                V1 RSA public key {enabled && <span className="text-error">*</span>}
              </span>
              <textarea
                name="votifier_public_key"
                rows={4}
                value={publicKey}
                onChange={(event) => setPublicKey(event.target.value)}
                spellCheck={false}
                placeholder={"-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"}
                className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs leading-relaxed"
              />
              {fieldErrors.votifier_public_key && (
                <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.votifier_public_key}</span>
              )}
            </label>
            <p className="mt-1.5 text-xs leading-relaxed text-base-content/50">
              Paste the contents of{" "}
              <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">
                mods/HSL_Votifier/rsa/public.key
              </code>{" "}
              (PEM or bare base64; RSA 2048-bit or stronger). V1 has no token and no delivery
              acknowledgement — use V2 whenever your listener supports it.
            </p>
          </div>
        )}
      </div>

      {config && (config.last_status || config.last_attempt_at || config.last_error) && (
        <div className="mt-4 rounded-2xl border border-base-content/10 bg-base-200/50 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
              Last delivery
            </span>
            {config.last_status === "ok" && <span className="badge badge-success badge-sm font-bold">ok</span>}
            {config.last_status === "error" && <span className="badge badge-error badge-sm font-bold">error</span>}
            {lastAttempt && <span className="text-[11px] text-base-content/55">{lastAttempt}</span>}
          </div>
          {config.last_error && (
            <p className="mt-2 break-words rounded-xl bg-error/10 px-3 py-2 font-mono text-[11px] leading-relaxed text-error">
              {config.last_error}
            </p>
          )}
          <p className="mt-2 text-[11px] leading-relaxed text-base-content/50">
            Pushes are single-attempt and not retried automatically. Each attempt is recorded in the
            admin-only delivery audit log.
          </p>
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-base-content/50">
        Standard reward path: native Votifier push. If you also use the optional HTTP pull/claim API,
        pick only one reward path per server to avoid double rewards.{" "}
        <Link href="/votifier-setup" target="_blank" className="font-bold text-primary hover:underline">
          Read the setup guide
        </Link>
      </p>
    </section>
  );
}
