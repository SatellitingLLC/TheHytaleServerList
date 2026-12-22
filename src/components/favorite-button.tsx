import Link from "next/link";
import { Heart } from "lucide-react";
import { toggleFavoriteAction } from "@/app/actions/servers";
import { cn, serverPath } from "@/lib/utils";

export function FavoriteButton({
  server,
  favorited,
  count,
  loggedIn,
  className,
}: {
  server: { id: string; slug: string; server_number: number };
  favorited: boolean;
  count: number;
  loggedIn: boolean;
  className?: string;
}) {
  const path = serverPath(server);

  if (!loggedIn) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(path)}`}
        className={cn("btn btn-outline rounded-xl gap-2 font-bold", className)}
        title="Sign in to save this server"
      >
        <Heart className="h-4 w-4" aria-hidden="true" /> Save
      </Link>
    );
  }

  return (
    <form action={toggleFavoriteAction} className={cn("contents", className)}>
      <input type="hidden" name="server_id" value={server.id} />
      <input type="hidden" name="path" value={path} />
      <button
        type="submit"
        className={cn(
          "btn rounded-xl gap-2 font-bold",
          favorited ? "btn-secondary" : "btn-outline",
          className,
        )}
        aria-pressed={favorited}
        title={favorited ? "Remove from favourites" : "Save to favourites"}
      >
        <Heart className="h-4 w-4" fill={favorited ? "currentColor" : "none"} aria-hidden="true" />
        {favorited ? "Saved" : "Save"}
        {count > 0 && <span className="text-xs font-semibold opacity-75">({count})</span>}
      </button>
    </form>
  );
}
