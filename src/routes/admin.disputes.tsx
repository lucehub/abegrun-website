import { createFileRoute } from "@tanstack/react-router";
import { AlertOctagon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatusBadge } from "@/components/admin/parts";

export const Route = createFileRoute("/admin/disputes")({
  head: () => ({ meta: [{ title: "Disputes — AbegRun Admin" }] }),
  component: DisputesPage,
});

const disputes = [
  { id: "DSP-001", order: "ORD-0987", customer: "Mary Bassey", reason: "Item missing on delivery", status: "Pending", time: "1h ago" },
  { id: "DSP-002", order: "ORD-0991", customer: "James Eyo", reason: "Late delivery", status: "In transit", time: "3h ago" },
  { id: "DSP-003", order: "ORD-0978", customer: "Linda U.", reason: "Wrong item", status: "Delivered", time: "Yesterday" },
];

function DisputesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Disputes" subtitle="Review and resolve customer disputes" />
      <div className="grid gap-4">
        {disputes.map((d) => (
          <Card key={d.id} className="flex flex-wrap items-center gap-4 rounded-2xl border-border p-5 shadow-soft">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">#{d.id} · {d.reason}</p>
              <p className="text-sm text-muted-foreground">Order #{d.order} · {d.customer} · {d.time}</p>
            </div>
            <StatusBadge status={d.status} />
            <Button size="sm" variant="outline" className="rounded-xl">Resolve</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
