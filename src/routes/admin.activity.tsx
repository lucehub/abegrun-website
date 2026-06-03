import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/parts";
import { activity } from "@/lib/mock/data";

export const Route = createFileRoute("/admin/activity")({
  head: () => ({ meta: [{ title: "Activity Logs — AbegRun Admin" }] }),
  component: ActivityPage,
});

function ActivityPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Activity Logs" subtitle="Audit trail of recent system activity" />
      <Card className="rounded-2xl border-border p-5 shadow-soft">
        <ol className="space-y-4 border-l border-border pl-5">
          {[...activity, ...activity].map((a, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[1.62rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-primary/15" />
              <p className="text-sm"><span className="font-semibold">{a.who}</span> {a.what}</p>
              <p className="text-xs text-muted-foreground">{a.time}</p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
