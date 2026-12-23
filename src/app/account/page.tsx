import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Server,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { deleteReviewAction } from "@/app/actions/servers";
import { ProfileForm } from "@/components/profile-form";
import { ServerMiniCard } from "@/components/server-cards";
import { SubmitButton } from "@/components/submit-button";
import { EmptyState, PageHero, RatingStars, ServerIcon } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getUserFavorites, getUserReviews } from "@/lib/data";
import { formatDate, getInitials, serverPath } from "@/lib/utils";
import { firstParam, type RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your Hytale Server List profile, server listings, saved servers and reviews — add, edit or remove your own listings, and write, delete or rewrite your reviews at any time.",
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const session = await requireUser("/account");
  const sp = await searchParams;
  const message = firstParam(sp.message);
  const error = firstParam(sp.error);

  const profile = session.profile;
  const displayName = profile?.display_name || profile?.username || session.user.email || "Player";
  const [favorites, reviews] = await Promise.all([
    getUserFavorites(session.user.id),
    getUserReviews(session.user.id),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Your account"
        title={
          <>
            Welcome back, <span className="text-gradient">{displayName.split(" ")[0]}</span>
          </>
        }
        description="Manage your profile, your server listings, saved favourites and reviews."
        crumbs={[{ label: "Home", href: "/" }, { label: "Account" }]}
      />

      <section className="section-pad !pt-8">
        <div className="section-shell">
          {message === "password-updated" && (
            <div className="alert alert-success mb-6 rounded-2xl text-sm" role="status">
              <span>Your password has been updated. You are signed in with the new password.</span>
            </div>
          )}
          {error === "admin-only" && (
            <div className="alert alert-warning mb-6 rounded-2xl text-sm" role="alert">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                The admin area is restricted to administrators. Your account does not have permission to
                manage all server listings, blog posts or media. You can still add and manage your own
                listings from Manage servers.
              </span>
            </div>
          )}

          <div className="grid items-start gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <aside className="surface rounded-3xl p-6 lg:sticky lg:top-28">
              <div className="flex flex-col items-center text-center">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-24 w-24 rounded-3xl border border-base-content/10 object-cover shadow-xl"
                  />
                ) : (
                  <span className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-primary to-secondary font-display text-3xl font-extrabold text-primary-content shadow-xl">
                    {getInitials(displayName)}
                  </span>
                )}
                <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight">{displayName}</h2>
                <p className="mt-0.5 text-sm text-base-content/55">@{profile?.username ?? "player"}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {session.isAdmin ? (
                    <span className="badge badge-primary badge-sm gap-1 font-bold">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Administrator
                    </span>
                  ) : (
                    <span className="badge badge-ghost badge-sm font-bold">Member</span>
                  )}
                </div>
              </div>

              <dl className="mt-5 space-y-2.5 border-t border-base-content/10 pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-base-content/55">
                    <UserRound className="h-3.5 w-3.5" aria-hidden="true" /> Email
                  </dt>
                  <dd className="truncate font-semibold">{session.user.email}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-base-content/55">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Joined
                  </dt>
                  <dd className="font-semibold">{formatDate(profile?.created_at)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-base-content/55">
                    <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Saved servers
                  </dt>
                  <dd className="font-semibold">{favorites.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-base-content/55">
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> Reviews written
                  </dt>
                  <dd className="font-semibold">{reviews.length}</dd>
                </div>
              </dl>

              <div className="mt-5 space-y-2 border-t border-base-content/10 pt-4">
                {session.isAdmin && (
                  <Link href="/admin" className="btn btn-primary btn-sm w-full rounded-xl gap-2 font-bold">
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Admin dashboard
                  </Link>
                )}
                <Link href="/manage/servers" className="btn btn-outline btn-sm w-full rounded-xl gap-2 font-bold">
                  <Server className="h-4 w-4" aria-hidden="true" /> Manage my servers
                </Link>
                <Link href="/servers" className="btn btn-outline btn-sm w-full rounded-xl font-bold">
                  Browse servers
                </Link>
                <form action={logoutAction}>
                  <SubmitButton className="btn-ghost btn-sm w-full rounded-xl text-error" pendingText="Signing out…">
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </SubmitButton>
                </form>
              </div>
            </aside>

            <div className="min-w-0 space-y-8">
              <section className="surface rounded-3xl p-6 sm:p-7">
                <div className="mb-5">
                  <p className="eyebrow mb-1.5">Public profile</p>
                  <h2 className="font-display text-2xl font-extrabold">Profile settings</h2>
                  <p className="mt-1 text-sm text-base-content/60">
                    Your username appears on reviews you publish. Display name, avatar and bio are shown
                    across the site.
                  </p>
                </div>
                {profile ? (
                  <ProfileForm profile={profile} />
                ) : (
                  <div className="alert alert-warning rounded-2xl text-sm">
                    <span>Your profile is still being created. Refresh the page in a moment.</span>
                  </div>
                )}
              </section>

              <section>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="eyebrow mb-1.5">Your collection</p>
                    <h2 className="font-display text-2xl font-extrabold">Saved servers</h2>
                  </div>
                  <Link href="/servers" className="text-xs font-extrabold text-primary hover:underline">
                    Find more servers →
                  </Link>
                </div>
                {favorites.length > 0 ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {favorites.map((server) => (
                      <ServerMiniCard key={server.id} server={server} metric="rating" showTagline />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={<Heart className="h-5 w-5" aria-hidden="true" />}
                    title="No saved servers yet"
                    description="Tap Save on any server page to build your shortlist. It will appear here for quick access."
                    action={
                      <Link href="/servers" className="btn btn-primary btn-sm rounded-xl font-bold">
                        Discover servers
                      </Link>
                    }
                  />
                )}
              </section>

              <section>
                <div className="mb-4">
                  <p className="eyebrow mb-1.5">Your voice</p>
                  <h2 className="font-display text-2xl font-extrabold">Your reviews</h2>
                  <p className="mt-1 text-sm text-base-content/60">
                    Write, delete and rewrite your reviews at any time.
                  </p>
                </div>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <article key={review.id} className="surface rounded-2xl p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            {review.server && (
                              <ServerIcon
                                server={{ name: review.server.name, icon_url: review.server.icon_url }}
                                size={42}
                                className="rounded-xl"
                              />
                            )}
                            <div className="min-w-0">
                              {review.server ? (
                                <Link href={`${serverPath(review.server)}#reviews`} className="block truncate font-display text-base font-extrabold hover:text-primary">
                                  {review.server.name}
                                </Link>
                              ) : (
                                <span className="font-display text-base font-extrabold">Removed server</span>
                              )}
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-base-content/50">
                                <RatingStars value={review.rating} size={12} />
                                <span className="font-bold text-base-content/65">{review.rating}/5</span>
                                <span>· {formatDate(review.created_at)}</span>
                              </div>
                            </div>
                          </div>
                          <form action={deleteReviewAction}>
                            <input type="hidden" name="review_id" value={review.id} />
                            <input type="hidden" name="path" value={review.server ? serverPath(review.server) : ""} />
                            <SubmitButton className="btn-ghost btn-xs rounded-lg text-error" pendingText="Deleting…">
                              Delete<span className="sr-only"> review{review.title ? ` “${review.title}”` : ""} for {review.server?.name ?? "a removed server"}</span>
                            </SubmitButton>
                          </form>
                        </div>
                        {review.title && <h3 className="mt-3 font-display text-lg font-bold">{review.title}</h3>}
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-base-content/70">{review.body}</p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
                    title="You haven't written a review yet"
                    description="Played on a server recently? Open its page and share your experience to help other players."
                    action={
                      <Link href="/servers" className="btn btn-primary btn-sm rounded-xl font-bold">
                        Find a server to review
                      </Link>
                    }
                  />
                )}
              </section>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
