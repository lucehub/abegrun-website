import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, StatusBadge, formatNGN } from "@/components/admin/parts";
import { orders, runners, type Order } from "@/lib/mock/data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({ meta: [{ title: "Orders — AbegRun Admin" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const filtered = orders.filter((o) =>
    (status === "All" || o.status === status) &&
    (o.id.toLowerCase().includes(q.toLowerCase()) || o.customer.toLowerCase().includes(q.toLowerCase()))
  );
  const [active, setActive] = useState<Order | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Orders Management" subtitle={`${orders.length} orders`} />
      <Card className="rounded-2xl border-border p-4 shadow-soft">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders..." className="h-10 rounded-xl pl-9" />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 w-[160px] rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["All", "Pending", "In transit", "Delivered", "Cancelled"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="rounded-xl bg-primary text-primary-foreground">Assign Runner</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Assign a runner</DialogTitle></DialogHeader>
              <Select>
                <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Pick a runner" /></SelectTrigger>
                <SelectContent>
                  {runners.filter(r => r.status === "Online").map((r) => <SelectItem key={r.id} value={r.id}>{r.name} · {r.zone}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={() => toast.success("Runner assigned")} className="rounded-xl bg-primary text-primary-foreground">Confirm</Button>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-4 hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Runner</TableHead>
                <TableHead>Pickup → Drop-off</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">#{o.id}</TableCell>
                  <TableCell>{o.customer}</TableCell>
                  <TableCell>{o.runner}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{o.pickup} → {o.dropoff}</TableCell>
                  <TableCell><StatusBadge status={o.status} /></TableCell>
                  <TableCell className="text-right font-medium">{formatNGN(o.amount)}</TableCell>
                  <TableCell>
                    <Sheet>
                      <SheetTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => setActive(o)}>View</Button>
                      </SheetTrigger>
                      <SheetContent className="w-full sm:max-w-md">
                        <SheetHeader><SheetTitle>Order #{active?.id ?? o.id}</SheetTitle></SheetHeader>
                        <OrderDrawer order={active ?? o} />
                      </SheetContent>
                    </Sheet>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 grid gap-3 md:hidden">
          {filtered.map((o) => (
            <div key={o.id} className="rounded-2xl border border-border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">#{o.id}</p>
                  <p className="text-xs text-muted-foreground">{o.customer} · {o.time}</p>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{o.pickup} → {o.dropoff}</p>
              <p className="mt-2 font-medium">{formatNGN(o.amount)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function OrderDrawer({ order }: { order: Order }) {
  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-2xl border border-border bg-muted/30 p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Status</p>
        <div className="mt-1.5"><StatusBadge status={order.status} /></div>
      </div>
      <div className="rounded-2xl border border-border p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Customer</p>
        <p className="font-medium">{order.customer}</p>
      </div>
      <div className="rounded-2xl border border-border p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Runner</p>
        <p className="font-medium">{order.runner}</p>
      </div>
      <div className="rounded-2xl border border-border p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Route</p>
        <div className="mt-2 space-y-3">
          <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-success" /><div><p className="text-xs text-muted-foreground">Pickup</p><p className="text-sm font-medium">{order.pickup}</p></div></div>
          <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-accent" /><div><p className="text-xs text-muted-foreground">Drop-off</p><p className="text-sm font-medium">{order.dropoff}</p></div></div>
        </div>
        <div className="mt-4 flex h-32 items-center justify-center rounded-xl bg-gradient-to-br from-muted to-accent/10 text-xs text-muted-foreground">
          Live map view
        </div>
      </div>
      <div className="rounded-2xl border border-primary bg-primary p-4 text-primary-foreground">
        <p className="text-xs uppercase tracking-wide opacity-80">Amount</p>
        <p className="text-2xl font-bold">{formatNGN(order.amount)}</p>
      </div>
    </div>
  );
}
