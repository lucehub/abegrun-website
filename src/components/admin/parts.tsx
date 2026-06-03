import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label, value, change, icon: Icon, trend = "up",
}: { label: string; value: string; change?: string; icon: LucideIcon; trend?: "up" | "down" }) {
  return (
    <Card className="rounded-2xl border-border bg-background p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold sm:text-3xl">{value}</p>
      {change && (
        <p className={`mt-1.5 inline-flex items-center gap-1 text-xs ${trend === "up" ? "text-success" : "text-destructive"}`}>
          {trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />} {change}
        </p>
      )}
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Online: "bg-success/15 text-success",
    Offline: "bg-muted text-muted-foreground",
    Busy: "bg-accent/20 text-foreground",
    Active: "bg-success/15 text-success",
    Blocked: "bg-destructive/15 text-destructive",
    Delivered: "bg-success/15 text-success",
    "In transit": "bg-accent/20 text-foreground",
    Pending: "bg-muted text-muted-foreground",
    Cancelled: "bg-destructive/15 text-destructive",
    Successful: "bg-success/15 text-success",
    Failed: "bg-destructive/15 text-destructive",
    pending: "bg-accent/20 text-foreground",
    active: "bg-success/15 text-success",
    approved: "bg-success/15 text-success",
    inactive: "bg-muted text-muted-foreground",
    suspended: "bg-accent/20 text-foreground",
    banned: "bg-destructive/15 text-destructive",
  };
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : status;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${map[status] ?? "bg-muted"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" /> {label}
    </span>
  );
}

export function formatNGN(n: number) {
  return "₦" + n.toLocaleString();
}
