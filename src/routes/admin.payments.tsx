import { createFileRoute } from "@tanstack/react-router";
import { Wallet, ArrowDownToLine, ArrowUpToLine, TrendingUp } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, StatCard, StatusBadge, formatNGN } from "@/components/admin/parts";
import { payments, revenueWeekly } from "@/lib/mock/data";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({ meta: [{ title: "Payments — AbegRun Admin" }] }),
  component: PaymentsPage,
});

function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Payments & Analytics" subtitle="Revenue, transactions and runner payouts" action={<Button className="rounded-xl bg-primary text-primary-foreground">Export CSV</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Revenue" value={formatNGN(1250000)} change="+16% this week" icon={TrendingUp} />
        <StatCard label="Wallet Balance" value={formatNGN(386400)} change="Available now" icon={Wallet} />
        <StatCard label="Pending Payouts" value={formatNGN(82200)} change="To 12 runners" icon={ArrowUpToLine} />
        <StatCard label="Today's Inflow" value={formatNGN(74300)} change="+24% vs yesterday" icon={ArrowDownToLine} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border p-5 shadow-soft lg:col-span-2">
          <h2 className="font-semibold">Revenue Trend</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueWeekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--background)" }} />
                <Line type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={3} dot={{ fill: "var(--accent)", r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="rounded-2xl border-border p-5 shadow-soft">
          <h2 className="font-semibold">Weekly Income</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueWeekly}>
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--background)" }} />
                <Bar dataKey="revenue" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl border-border p-5 shadow-soft">
        <h2 className="font-semibold">Transaction History</h2>
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.ref}</TableCell>
                  <TableCell>{p.customer}</TableCell>
                  <TableCell>{p.method}</TableCell>
                  <TableCell>{p.date}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="text-right font-medium">{formatNGN(p.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
