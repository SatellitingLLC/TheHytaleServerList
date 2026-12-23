import { ShieldCheck, ShieldOff, UserRound } from "lucide-react";
import { setUserRoleAction } from "@/app/actions/profile";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";
import { getSession, requireAdmin } from "@/lib/auth";
import { getProfilesAdmin } from "@/lib/data";
import { formatDate, getInitials } from "@/lib/utils";

export default async function AdminUsersPage() {
  const session = await requireAdmin("/admin/users");
  await getSession();
  const profiles = await getProfilesAdmin();
  const adminCount = profiles.filter((profile) => profile.role === "admin").length;

  return (
    <div>
      <AdminPageHeader
        title="Users & roles"
        description="Accounts are created when players register. Promote trusted team members to administrators to let them moderate all servers, blog posts and media."
      />

      <div className="surface-soft mb-5 flex flex-col gap-3 rounded-2xl p-4 text-xs leading-relaxed text-base-content/62 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <b className="text-base-content">{adminCount} administrator{adminCount === 1 ? "" : "s"}</b> ·{" "}
            {profiles.length} registered account{profiles.length === 1 ? "" : "s"}. Members can add and manage their
            own server listings; administrators moderate all servers, author blog articles and manage the media kit.
            You cannot demote your own account.
          </span>
        </p>
      </div>

      <div className="surface overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                <th>User</th>
                <th>Role</th>
                <th className="hidden sm:table-cell">Joined</th>
                <th className="hidden md:table-cell">Bio</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => {
                const isSelf = profile.id === session.user.id;
                const displayName = profile.display_name || profile.username;
                return (
                  <tr key={profile.id} className="table-row-hover">
                    <td>
                      <div className="flex items-center gap-3">
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} alt="" className="h-9 w-9 rounded-xl object-cover" />
                        ) : (
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 font-display text-xs font-extrabold text-primary">
                            {getInitials(displayName)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold">
                            {displayName} {isSelf && <span className="chip ml-1 !px-2 !py-0.5 !text-[10px]">You</span>}
                          </p>
                          <p className="truncate text-[11px] text-base-content/50">@{profile.username}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      {profile.role === "admin" ? (
                        <span className="badge badge-primary badge-sm gap-1 font-bold">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Admin
                        </span>
                      ) : (
                        <span className="badge badge-ghost badge-sm gap-1 font-bold">
                          <UserRound className="h-3 w-3" aria-hidden="true" /> Member
                        </span>
                      )}
                    </td>
                    <td className="hidden sm:table-cell whitespace-nowrap text-xs text-base-content/60">
                      {formatDate(profile.created_at)}
                    </td>
                    <td className="hidden md:table-cell max-w-[16rem]">
                      <p className="truncate text-xs text-base-content/55">{profile.bio || "—"}</p>
                    </td>
                    <td>
                      <div className="flex justify-end">
                        {isSelf ? (
                          <span className="text-[11px] font-semibold text-base-content/40">Current account</span>
                        ) : (
                          <form action={setUserRoleAction}>
                            <input type="hidden" name="user_id" value={profile.id} />
                            <input type="hidden" name="role" value={profile.role === "admin" ? "user" : "admin"} />
                            <ConfirmButton
                              message={
                                profile.role === "admin"
                                  ? `Remove administrator access from ${displayName}?`
                                  : `Make ${displayName} an administrator? They will be able to manage servers, blog posts, media and other users.`
                              }
                              className={
                                profile.role === "admin"
                                  ? "btn btn-outline btn-xs gap-1 rounded-lg font-bold text-error"
                                  : "btn btn-primary btn-xs gap-1 rounded-lg font-bold"
                              }
                            >
                              {profile.role === "admin" ? (
                                <>
                                  <ShieldOff className="h-3 w-3" aria-hidden="true" /> Make member
                                </>
                              ) : (
                                <>
                                  <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Make admin
                                </>
                              )}
                            </ConfirmButton>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {profiles.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-base-content/55">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
