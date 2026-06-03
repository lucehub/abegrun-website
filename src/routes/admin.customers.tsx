import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Mail, Phone, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, StatusBadge, formatNGN } from "@/components/admin/parts";
import { customers, type Customer } from "@/lib/mock/data";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/customers")({
  head: () => ({ meta: [{ title: "Customers — AbegRun Admin" }] }),
  component: CustomersPage,
});

function CustomersPage() {
  const [q, setQ] = useState("");
  const filtered = customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase()));
  const [active, setActive] = useState<Customer | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Customers" subtitle={`${customers.length} customers`} />
      <Card className="rounded-2xl border-border p-4 shadow-soft">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers..." className="h-10 rounded-xl pl-9" />
        </div>
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Spent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">{c.name[0]}</div>
                      <div>
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.orders}</TableCell>
                  <TableCell className="font-medium">{formatNGN(c.spent)}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell>
                    <Sheet>
                      <SheetTrigger asChild>
                        <Button size="sm" variant="ghost" onClick={() => setActive(c)}>View</Button>
                      </SheetTrigger>
                      <SheetContent className="w-full sm:max-w-md">
                        <SheetHeader><SheetTitle>{(active ?? c).name}</SheetTitle></SheetHeader>
                        <CustomerDrawer customer={active ?? c} />
                      </SheetContent>
                    </Sheet>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function CustomerDrawer({ customer }: { customer: Customer }) {
  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-xl font-bold text-accent-foreground">{customer.name[0]}</div>
        <div>
          <p className="font-semibold">{customer.name}</p>
          <p className="text-xs text-muted-foreground">Joined {customer.joined}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border p-3 text-center">
          <p className="text-xs text-muted-foreground">Orders</p>
          <p className="text-xl font-bold">{customer.orders}</p>
        </div>
        <div className="rounded-xl border border-border p-3 text-center">
          <p className="text-xs text-muted-foreground">Spent</p>
          <p className="text-xl font-bold">{formatNGN(customer.spent)}</p>
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2 rounded-xl bg-muted/30 px-3 py-2.5 text-sm"><Mail className="h-4 w-4 text-primary" /> {customer.email}</div>
        <div className="flex items-center gap-2 rounded-xl bg-muted/30 px-3 py-2.5 text-sm"><Phone className="h-4 w-4 text-primary" /> {customer.phone}</div>
      </div>
      <Button variant="outline" className="w-full rounded-xl text-destructive" onClick={() => toast.error(`${customer.name} blocked`)}>
        <Ban className="mr-1 h-4 w-4" /> Block customer
      </Button>
    </div>
  );
}
