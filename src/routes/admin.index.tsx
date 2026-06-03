import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Truck, Package, Wallet, Inbox } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { PageHeader, StatCard, formatNGN } from "@/components/admin/parts";
import { listAdminRunners } from "@/lib/runners.functions";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Dashboard — AbegRun Admin" }] }),
  component: Dashboard,
});

function Dashboard() {
  const listRunners = useServerFn(listAdminRunners);
  const { data: runners = [], isLoading } = useQuery({ queryKey: ["admin-runners"], queryFn: () => listRunners() });

  const total = runners.length;
  const active = runners.filter((r) => r.status === "active" || r.status === "approved").length;
  const pending = runners.filter((r) => r.status === "pending").length;
  const totalEarned = runners.reduce((sum, r) => sum + Number((r as any).total_earned ?? 0), 0);
  const totalDeliveries = runners.reduce((sum, r) => sum + (r.deliveries ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle={new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Runners" value={isLoading ? "—" : String(total)} change={`${pending} pending approval`} icon={Users} />
        <StatCard label="Active Runners" value={isLoading ? "—" : String(active)} change="Approved & public" icon={Truck} />
        {/* <StatCard label="Total Deliveries" value={isLoading ? "—" : String(totalDeliveries)} change="Across all runners" icon={Package} /> */}
        {/* <StatCard label="Total Earned" value={isLoading ? "—" : formatNGN(totalEarned)} change="Runner lifetime earnings" icon={Wallet} /> */}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border p-5 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Recent Runners</h2>
              <p className="text-xs text-muted-foreground">Latest registered runners</p>
            </div>
            <Link to="/admin/runners" className="text-xs font-medium text-primary hover:underline">View all</Link>
          </div>
          <div className="mt-4 space-y-2">
            {isLoading ? (
              <EmptyState label="Loading runners..." />
            ) : runners.length === 0 ? (
              <EmptyState label="No runners yet. Add your first runner to get started." />
            ) : (
              runners.slice(0, 6).map((r) => (
                <Link key={r.id} to="/admin/runners/$id" params={{ id: r.id }} className="flex items-center gap-3 rounded-xl bg-muted/30 px-3 py-2.5 hover:bg-muted/50">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{r.full_name[0]}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">{(r as any).runner_id ?? r.id} · {r.zone ?? "No zone"}</p>
                  </div>
                  <span className="text-xs capitalize text-muted-foreground">{r.status}</span>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="rounded-2xl border-border p-5 shadow-soft">
          <h2 className="font-semibold">Notifications</h2>
          <div className="mt-4">
            <EmptyState label="No notifications yet." />
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl border-border p-5 shadow-soft">
        <h2 className="font-semibold">Recent Activity</h2>
        <div className="mt-4">
          <EmptyState label="Activity will appear here once runners start receiving orders." />
        </div>
      </Card>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-10 text-center">
      <Inbox className="h-8 w-8 text-muted-foreground/60" />
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
