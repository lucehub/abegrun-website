import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/admin/parts";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Settings — AbegRun Admin" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage platform preferences and configuration" />
      <Tabs defaultValue="general">
        <TabsList className="rounded-xl">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="zones">Zones</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="roles">Admin Roles</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <h3 className="font-semibold">Company Information</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label>Brand name</Label><Input defaultValue="AbegRun" className="h-11 rounded-xl" /></div>
              <div className="space-y-2"><Label>Support email</Label><Input defaultValue="hello@abegrun.ng" className="h-11 rounded-xl" /></div>
              <div className="space-y-2"><Label>Contact phone</Label><Input defaultValue="0803 123 4567" className="h-11 rounded-xl" /></div>
              <div className="space-y-2"><Label>Operating city</Label><Input defaultValue="Calabar" className="h-11 rounded-xl" /></div>
            </div>
            <Button className="mt-6 rounded-xl bg-primary text-primary-foreground" onClick={() => toast.success("Settings saved")}>Save changes</Button>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="mt-4">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <h3 className="font-semibold">Pricing</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="space-y-2"><Label>Base fare (₦)</Label><Input defaultValue="500" className="h-11 rounded-xl" /></div>
              <div className="space-y-2"><Label>Per km (₦)</Label><Input defaultValue="120" className="h-11 rounded-xl" /></div>
              <div className="space-y-2"><Label>Service fee (%)</Label><Input defaultValue="10" className="h-11 rounded-xl" /></div>
            </div>
            <Button className="mt-6 rounded-xl bg-primary text-primary-foreground" onClick={() => toast.success("Pricing updated")}>Save pricing</Button>
          </Card>
        </TabsContent>

        <TabsContent value="zones" className="mt-4">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <h3 className="font-semibold">Active zones</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Watt Market", "UNICAL", "Marian Market", "Calabar Mall", "Tinapa", "Airport", "State Housing"].map((z) => (
                <div key={z} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <span className="text-sm font-medium">{z}</span>
                  <Switch defaultChecked />
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <div className="space-y-4">
              {["Email notifications", "SMS notifications", "Push notifications", "New runner alerts", "Dispute alerts"].map((s) => (
                <div key={s} className="flex items-center justify-between rounded-xl border border-border p-4">
                  <div><p className="text-sm font-medium">{s}</p><p className="text-xs text-muted-foreground">Receive updates for {s.toLowerCase()}.</p></div>
                  <Switch defaultChecked />
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <h3 className="font-semibold">Security</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label>Current password</Label><Input type="password" className="h-11 rounded-xl" /></div>
              <div className="space-y-2"><Label>New password</Label><Input type="password" className="h-11 rounded-xl" /></div>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-border p-4">
              <div><p className="text-sm font-medium">Two-factor authentication</p><p className="text-xs text-muted-foreground">Add an extra layer of security.</p></div>
              <Switch />
            </div>
            <Button className="mt-6 rounded-xl bg-primary text-primary-foreground" onClick={() => toast.success("Security settings updated")}>Update security</Button>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-4">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <h3 className="font-semibold">Admin team</h3>
            <div className="mt-4 space-y-3">
              {[
                { n: "Sarah O.", r: "Super Admin" },
                { n: "Daniel E.", r: "Operations Lead" },
                { n: "Maryam B.", r: "Finance" },
              ].map((m) => (
                <div key={m.n} className="flex items-center gap-3 rounded-xl border border-border p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">{m.n[0]}</div>
                  <div className="flex-1"><p className="text-sm font-medium">{m.n}</p><p className="text-xs text-muted-foreground">{m.r}</p></div>
                  <Button variant="outline" size="sm" className="rounded-xl">Manage</Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
