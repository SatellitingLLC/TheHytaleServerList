"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Info, ShieldCheck, Vote } from "lucide-react";
import { castVoteAction, type VoteState } from "@/app/actions/servers";
import { SubmitButton } from "@/components/submit-button";
import { formatNumber, serverPath } from "@/lib/utils";

const initialState: VoteState = {};
const CONFETTI_COLORS = ["#f6c667", "#57e2cd", "#8b7dff", "#ff7a9c", "#7ee08a", "#ffb066"];
const localDateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatLocalDateTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  return localDateTimeFormatter.format(date);
}

export function VoteForm({
  serverId,
  serverNumber,
  slug,
  serverName,
  monthlyVotes,
  totalVotes,
  loggedIn,
}: {
  serverId: string;
  serverNumber: number;
  slug: string;
  serverName: string;
  monthlyVotes: number;
  totalVotes: number;
  loggedIn: boolean;
}) {
  const [state, formAction] = useActionState(castVoteAction, initialState);
  const [username, setUsername] = useState("");
  const [submittedAt, setSubmittedAt] = useState<number | null>(null);
  const path = serverPath({ server_number: serverNumber, slug });
  const month = state.ok && typeof state.monthly_votes === "number" ? state.monthly_votes : monthlyVotes;
  const total = state.ok && typeof state.total_votes === "number" ? state.total_votes : totalVotes;
  const nextVoteAfterError = state.error && state.next_vote_at ? formatLocalDateTime(state.next_vote_at) : null;
  const nextVoteAfterSuccess = submittedAt !== null ? formatLocalDateTime(new Date(submittedAt + 24 * 60 * 60 * 1000)) : null;

  return (
    <div className="surface relative overflow-hidden rounded-3xl p-6 sm:p-8">
      {state.ok && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40" aria-hidden="true">
          {Array.from({ length: 26 }).map((_, index) => (
            <span
              key={index}
              className="confetti-piece"
              style={{
                left: `${(index * 3.9 + 3) % 100}%`,
                backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                animationDelay: `${(index % 7) * 0.06}s`,
                transform: `rotate(${index * 37}deg)`,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">
              <Vote className="h-3.5 w-3.5" /> Support {serverName}
            </p>
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Cast your vote</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-base-content/65">
              Votes power the monthly rankings. You can vote once every 24 hours per server — it takes
              ten seconds and helps {serverName} reach more players.
            </p>
          </div>
          <div className="hidden shrink-0 rounded-2xl border border-base-content/10 bg-base-200/60 px-4 py-3 text-center sm:block">
            <p className="font-display text-2xl font-extrabold text-primary">{formatNumber(month)}</p>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/50">Votes this month</p>
            <p className="mt-1 text-[11px] text-base-content/45">{formatNumber(total)} all-time</p>
          </div>
        </div>

        {state.ok ? (
          <div className="animate-rise mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5" role="status">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-500">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-xl font-bold">Vote counted!</h3>
                <p className="mt-1 text-sm leading-relaxed text-base-content/70">{state.message}</p>
                {nextVoteAfterSuccess && (
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                    You can vote again after{" "}
                    <b className="font-semibold text-base-content/85">{nextVoteAfterSuccess}</b>.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  <span>
                    <b className="font-display text-xl text-primary">{formatNumber(month)}</b>{" "}
                    <span className="text-base-content/55">votes this month</span>
                  </span>
                  <span>
                    <b className="font-display text-xl">{formatNumber(total)}</b>{" "}
                    <span className="text-base-content/55">all-time</span>
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={path} className="btn btn-primary btn-sm rounded-xl font-bold">
                    Back to {serverName} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href="/servers" className="btn btn-outline btn-sm rounded-xl font-bold">
                    Vote for more servers
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form action={formAction} className="mt-6 space-y-5" onSubmit={() => setSubmittedAt(Date.now())}>
            <input type="hidden" name="server_id" value={serverId} />
            <input type="hidden" name="path" value={path} />

            {state.error && (
              <div className="alert alert-warning rounded-2xl text-sm" role="alert">
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {state.error}
                  {nextVoteAfterError && (
                    <>
                      {" "}You can vote again on <b>{nextVoteAfterError}</b>.
                    </>
                  )}
                </span>
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <label className="form-control w-full">
                <span className="mb-2 block text-sm font-bold">
                  Hytale username <span className="text-error">*</span>
                </span>
                <input
                  type="text"
                  name="username"
                  required
                  minLength={2}
                  maxLength={32}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="The exact username you use in Hytale"
                  className="input input-bordered input-lg w-full rounded-2xl font-semibold"
                  autoComplete="off"
                  spellCheck={false}
                />
                <span className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-base-content/55">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Use the exact username you connect with. Server owners may use it to deliver vote rewards.
                </span>
              </label>

              <SubmitButton
                className="btn-primary btn-lg rounded-2xl px-7 font-bold shadow-[0_16px_34px_-16px_var(--color-primary)] md:mb-[2.1rem]"
                pendingText="Recording vote…"
              >
                <Vote className="h-5 w-5" aria-hidden="true" /> Submit vote
              </SubmitButton>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-base-content/10 pt-4 text-xs text-base-content/55">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> One vote per server every 24 hours
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Rankings reset at the start of every month
              </span>
            </div>

            {!loggedIn && (
              <p className="text-xs text-base-content/55">
                Want to leave a review too?{" "}
                <Link href={`/login?next=${encodeURIComponent(path)}`} className="font-bold text-primary hover:underline">
                  Sign in or create an account
                </Link>{" "}
                — voting itself does not require an account.
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
