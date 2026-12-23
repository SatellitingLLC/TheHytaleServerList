"use client";

import { useActionState } from "react";
import { AtSign, UserRound } from "lucide-react";
import { updateProfileAction } from "@/app/actions/profile";
import { SubmitButton } from "@/components/submit-button";
import type { ActionState, ProfileRow } from "@/lib/types";

const initialState: ActionState = {};

export function ProfileForm({ profile }: { profile: ProfileRow }) {
  const [state, formAction] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}
      {state.ok && state.message && (
        <div className="alert alert-success rounded-2xl text-sm" role="status">
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">Username</span>
          <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
            <AtSign className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
            <input
              type="text"
              name="username"
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z0-9_]{3,24}"
              defaultValue={profile.username}
              className="grow bg-transparent text-sm outline-none"
            />
          </span>
          <span className="mt-1.5 block text-xs text-base-content/50">Shown on your reviews. 3–24 letters, numbers or underscores.</span>
        </label>

        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">Display name</span>
          <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
            <UserRound className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
            <input
              type="text"
              name="display_name"
              maxLength={60}
              defaultValue={profile.display_name ?? ""}
              placeholder="How should we call you?"
              className="grow bg-transparent text-sm outline-none"
            />
          </span>
        </label>
      </div>

      <label className="form-control block">
        <span className="mb-2 block text-sm font-bold">Avatar image URL <span className="font-normal text-base-content/45">(optional)</span></span>
        <input
          type="text"
          name="avatar_url"
          defaultValue={profile.avatar_url ?? ""}
          placeholder="https://… or /path/to/image.png"
          className="input input-bordered w-full rounded-xl text-sm"
        />
        <span className="mt-1.5 block text-xs text-base-content/50">Leave blank to use your initials in a coloured badge.</span>
      </label>

      <label className="form-control block">
        <span className="mb-2 block text-sm font-bold">Short bio <span className="font-normal text-base-content/45">(optional)</span></span>
        <textarea
          name="bio"
          rows={3}
          maxLength={280}
          defaultValue={profile.bio ?? ""}
          placeholder="Tell the community a little about yourself and the servers you enjoy."
          className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
        />
      </label>

      <div className="flex justify-end">
        <SubmitButton className="btn-primary rounded-xl px-6 font-bold" pendingText="Saving…">
          Save profile
        </SubmitButton>
      </div>
    </form>
  );
}
