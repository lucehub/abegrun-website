import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/parts";
import { notifications } from "@/lib/mock/data";

export const Route = createFileRoute("/admin/notifications")({
  head: () => ({ meta: [{ title: "Notifications — AbegRun Admin" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle="All recent alerts and system messages" />
      <Card className="rounded-2xl border-border p-5 shadow-soft">
        <div className="divide-y divide-border">
          {[...notifications, ...notifications].map((n, i) => (
            <div key={i} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.desc}</p>
              </div>
              <span className="text-xs text-muted-foreground">{n.time}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
