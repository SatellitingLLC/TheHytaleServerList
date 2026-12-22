import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

export function AdminPageHeader({
  eyebrow = "Admin control room",
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="eyebrow mb-2">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {eyebrow}
        </p>
        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/62">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function AdminNotice({ kind = "success", children }: { kind?: "success" | "error" | "info"; children: ReactNode }) {
  const cls = kind === "success" ? "alert-success" : kind === "error" ? "alert-error" : "alert-info";
  return (
    <div className={`alert ${cls} mb-5 rounded-2xl text-sm`} role={kind === "error" ? "alert" : "status"}>
      <span>{children}</span>
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
}) {
  return (
    <div className="surface rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">{label}</p>
          <p className="mt-1.5 font-display text-3xl font-extrabold leading-none">{value}</p>
          {hint && <p className="mt-1.5 text-[11px] text-base-content/50">{hint}</p>}
        </div>
        <span className="icon-tile h-10 w-10 shrink-0 rounded-xl">{icon}</span>
      </div>
    </div>
  );
}
