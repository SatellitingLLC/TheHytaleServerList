"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import { MessageSquarePlus, PenLine, Star, Trash2 } from "lucide-react";
import { deleteReviewAction, submitReviewAction, type ReviewState } from "@/app/actions/servers";
import { SubmitButton } from "@/components/submit-button";
import { RatingStars } from "@/components/ui";
import type { ReviewRow } from "@/lib/types";
import { cn, formatDate, serverPath } from "@/lib/utils";

const initialState: ReviewState = {};
const RATING_LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

export function ReviewForm({
  serverId,
  serverNumber,
  slug,
  serverName,
  loggedIn,
  existingReview,
}: {
  serverId: string;
  serverNumber: number;
  slug: string;
  serverName: string;
  loggedIn: boolean;
  existingReview: ReviewRow | null;
}) {
  const [state, formAction] = useActionState(submitReviewAction, initialState);
  const [rating, setRating] = useState<number | null>(null);
  const ratingId = useId();
  const path = serverPath({ server_number: serverNumber, slug });

  if (!loggedIn) {
    return (
      <div className="surface-soft rounded-3xl p-6 text-center sm:p-8">
        <div className="icon-tile mx-auto mb-3 h-11 w-11">
          <PenLine className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="font-display text-xl font-bold">Played on {serverName}?</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/65">
          Sign in to rate your experience and help other players choose their next world. Reviews
          can be removed and rewritten at any time.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link href={`/login?next=${encodeURIComponent(`${path}#reviews`)}`} className="btn btn-primary btn-sm rounded-xl font-bold">
            Sign in to review
          </Link>
          <Link href="/register" className="btn btn-outline btn-sm rounded-xl font-bold">
            Create account
          </Link>
        </div>
      </div>
    );
  }

  if (existingReview) {
    return (
      <div className="surface-soft rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow mb-1.5">
              <Star className="h-3.5 w-3.5" /> Your review
            </p>
            <h3 className="font-display text-xl font-bold">{existingReview.title || "Your rating"}</h3>
          </div>
          <form action={deleteReviewAction}>
            <input type="hidden" name="review_id" value={existingReview.id} />
            <input type="hidden" name="path" value={path} />
            <SubmitButton className="btn-ghost btn-sm rounded-xl text-error" pendingText="Removing…">
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete review
              <span className="sr-only"> for {serverName}</span>
            </SubmitButton>
          </form>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-base-content/60">
          <RatingStars value={existingReview.rating} size={16} />
          <span className="font-semibold">{existingReview.rating}/5</span>
          <span>·</span>
          <span>{formatDate(existingReview.created_at)}</span>
        </div>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-base-content/75">{existingReview.body}</p>
        <p className="mt-4 text-xs text-base-content/65">
          You have already reviewed this server. Delete your review if you would like to write a new one.
        </p>
      </div>
    );
  }

  return (
    <div className="surface rounded-3xl p-6 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <div className="icon-tile shrink-0">
          <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-xl font-bold">Write a review</h3>
          <p className="mt-1 text-sm text-base-content/60">
            Share what {serverName} is really like — the community, progression and staff.
          </p>
        </div>
      </div>

      {state.error && (
        <div className="alert alert-error mb-4 rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}
      {state.ok && state.message && (
        <div className="alert alert-success mb-4 rounded-2xl text-sm" role="status">
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="server_id" value={serverId} />
        <input type="hidden" name="path" value={path} />

        <fieldset>
          <legend className="mb-2 block text-sm font-bold">Your rating</legend>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = rating !== null && value <= rating;
                return (
                  <div key={value}>
                    <input
                      type="radio"
                      id={`${ratingId}-${value}`}
                      name="rating"
                      value={value}
                      required
                      checked={rating === value}
                      onChange={() => setRating(value)}
                      className="peer sr-only"
                    />
                    <label
                      htmlFor={`${ratingId}-${value}`}
                      className={cn(
                        "flex cursor-pointer items-center justify-center rounded-lg p-1 transition-colors hover:text-[var(--brand-gold)] peer-checked:text-[var(--brand-gold)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--color-primary)]",
                        active ? "text-[var(--brand-gold)]" : "text-base-content/40",
                      )}
                    >
                      <Star className="h-7 w-7" fill={active ? "currentColor" : "none"} strokeWidth={1.8} aria-hidden="true" />
                      <span className="sr-only">
                        {value} star{value === 1 ? "" : "s"} — {RATING_LABELS[value]}
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
            <span className="text-sm font-bold text-base-content/70" aria-live="polite">
              {rating ? `${rating}/5 — ${RATING_LABELS[rating]}` : "Select a rating"}
            </span>
          </div>
        </fieldset>

        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">
            Review title <span className="font-normal text-base-content/65">(optional)</span>
          </span>
          <input
            type="text"
            name="title"
            maxLength={120}
            placeholder="Sum up your experience in a few words"
            className="input input-bordered w-full rounded-xl"
          />
        </label>

        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">
            Your review <span className="text-error">*</span>
          </span>
          <textarea
            name="body"
            required
            minLength={10}
            maxLength={2000}
            rows={4}
            placeholder="What did you enjoy? What should new players know before joining?"
            className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-base-content/65">Be honest and respectful. Reviews are public.</p>
          <SubmitButton className="btn-primary rounded-xl px-6 font-bold" pendingText="Publishing…">
            Publish review
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
