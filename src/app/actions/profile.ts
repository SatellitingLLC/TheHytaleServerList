"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin, requireUser } from "@/lib/auth";
import type { ActionState, UserRole } from "@/lib/types";

const USERNAME_RE = /^[A-Za-z0-9_]{3,24}$/;

function isImageRef(value: string) {
  if (value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireUser();
  const username = String(formData.get("username") ?? "").trim();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const avatarUrl = String(formData.get("avatar_url") ?? "").trim();

  if (!USERNAME_RE.test(username)) {
    return { error: "Username must be 3–24 characters using letters, numbers or underscores." };
  }
  if (displayName.length > 60) return { error: "Display name must be 60 characters or fewer." };
  if (bio.length > 280) return { error: "Bio must be 280 characters or fewer." };
  if (avatarUrl && !isImageRef(avatarUrl)) {
    return { error: "Avatar must be a site path or a full http(s) URL." };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .ilike("username", username)
    .neq("id", session.user.id)
    .maybeSingle();
  if (existing) return { error: "That username is already taken. Try another one." };

  const { error } = await supabase
    .from("profiles")
    .update({
      username,
      display_name: displayName || username,
      bio: bio || null,
      avatar_url: avatarUrl || null,
    })
    .eq("id", session.user.id);

  if (error) {
    if (error.code === "23505") return { error: "That username is already taken. Try another one." };
    return { error: `Could not update your profile: ${error.message}` };
  }

  revalidatePath("/account");
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile updated." };
}

export async function setUserRoleAction(formData: FormData): Promise<void> {
  const session = await requireAdmin("/admin/users");
  const targetId = String(formData.get("user_id") ?? "");
  const role = String(formData.get("role") ?? "") as UserRole;
  if (!targetId || !["user", "admin"].includes(role)) return;
  if (targetId === session.user.id && role !== "admin") return;

  const supabase = await createClient();
  await supabase.from("profiles").update({ role }).eq("id", targetId);

  revalidatePath("/admin/users");
  revalidatePath("/admin");
}
