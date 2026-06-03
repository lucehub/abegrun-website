import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Ban, CheckCircle2, Edit, PauseCircle, Plus, Search, MoreHorizontal, Star, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader, StatusBadge } from "@/components/admin/parts";
import { createRunnerProfile, listAdminRunners, setRunnerModerationStatus, updateRunnerProfile, uploadRunnerPhoto } from "@/lib/runners.functions";
import { fileToBase64 } from "@/lib/file-encoding";
import type { Tables } from "@/integrations/supabase/types";
import { toast } from "sonner";

type RunnerRow = Tables<"runners">;

export const Route = createFileRoute("/admin/runners/")({
  head: () => ({ meta: [{ title: "Runners — AbegRun Admin" }] }),
  component: RunnersPage,
});

function RunnersPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("All");
  const [editing, setEditing] = useState<RunnerRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const listRunners = useServerFn(listAdminRunners);
  const moderateRunner = useServerFn(setRunnerModerationStatus);
  const createRunner = useServerFn(createRunnerProfile);
  const updateRunner = useServerFn(updateRunnerProfile);
  const { data: runners = [], isLoading } = useQuery({ queryKey: ["admin-runners"], queryFn: () => listRunners() });
  const filtered = useMemo(() => runners.filter((r) =>
    (status === "All" || r.status === status) &&
    (r.full_name.toLowerCase().includes(q.toLowerCase()) || r.id.toLowerCase().includes(q.toLowerCase()))
  ), [q, runners, status]);
  const saveMutation = useMutation({
    mutationFn: (payload: RunnerFormValues & { id?: string }) => {
      if (payload.id) {
        const { rating: _r, deliveries: _d, ...rest } = payload;
        return updateRunner({ data: rest as RunnerFormValues & { id: string } });
      }
      return createRunner({ data: payload });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-runners"] }); toast.success("Runner profile saved"); setDialogOpen(false); setEditing(null); },
    onError: (error) => toast.error(error.message),
  });
  const statusMutation = useMutation({
    mutationFn: (data: { id: string; action: "approve" | "suspend" | "ban" }) => moderateRunner({ data }),
    onSuccess: (_, variables) => { queryClient.invalidateQueries({ queryKey: ["admin-runners"] }); toast.success(`Runner ${variables.action === "ban" ? "banned" : variables.action + "ed"}`); },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Runners Management"
        subtitle={`${runners.length} total · ${runners.filter(r => r.status === "active" || r.status === "approved").length} active`}
        action={
          <Button className="rounded-xl bg-primary text-primary-foreground" onClick={() => { setEditing(null); setDialogOpen(true); }}>
            <Plus className="mr-1 h-4 w-4" /> Add Runner
          </Button>
        }
      />

      <Card className="rounded-2xl border-border p-4 shadow-soft">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search runners..." className="h-10 rounded-xl pl-9" />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 w-[160px] rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["All", "pending", "active", "inactive", "banned"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Desktop table */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Runner</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Deliveries</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">{r.full_name[0]}</div>
                      <div>
                        <Link to="/admin/runners/$id" params={{ id: r.id }} className="font-medium hover:underline">{r.full_name}</Link>
                        <p className="text-xs font-semibold" style={{ color: "#F5A623" }}>{(r as any).runner_id ?? r.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{r.phone}</TableCell>
                  <TableCell>{r.zone ?? "—"}</TableCell>
                  <TableCell><StatusBadge status={r.status} /></TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-accent text-accent" /> {r.rating}</span>
                  </TableCell>
                  <TableCell>{r.deliveries}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild><Link to="/admin/runners/$id" params={{ id: r.id }}>View Profile</Link></DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setEditing(r); setDialogOpen(true); }}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => statusMutation.mutate({ id: r.id, action: "approve" })}><CheckCircle2 className="mr-2 h-4 w-4" /> Approve</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => statusMutation.mutate({ id: r.id, action: "suspend" })}><PauseCircle className="mr-2 h-4 w-4" /> Suspend</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => statusMutation.mutate({ id: r.id, action: "ban" })}><Ban className="mr-2 h-4 w-4" /> Ban</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {(filtered.length === 0 || isLoading) && (
                <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">{isLoading ? "Loading runners..." : "No runners found."}</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <div className="mt-4 grid gap-3 md:hidden">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-2xl border border-border p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">{r.full_name[0]}</div>
                  <div>
                    <Link to="/admin/runners/$id" params={{ id: r.id }} className="font-medium">{r.full_name}</Link>
                    <p className="text-xs text-muted-foreground">{r.zone ?? "No zone"} · {r.phone}</p>
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span><Star className="mr-1 inline h-3 w-3 fill-accent text-accent" />{r.rating}</span>
                <span>{r.deliveries} deliveries</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <RunnerDialog open={dialogOpen} runner={editing} saving={saveMutation.isPending} onOpenChange={setDialogOpen} onSave={(values) => saveMutation.mutate(editing ? { ...values, id: editing.id } : values)} />
    </div>
  );
}

type RunnerFormValues = {
  full_name: string; phone: string; email?: string | null; whatsapp?: string | null;
  zone?: string | null; bio?: string | null; photo_url?: string | null;
  transport_mode?: "walking" | "keke" | "bike" | "car" | "" | null;
  rating?: number; deliveries?: number;
  status?: "pending" | "active" | "inactive" | "approved" | "suspended" | "banned";
  is_public?: boolean; is_verified?: boolean;
};

const emptyForm: RunnerFormValues = {
  full_name: "", phone: "", email: "", whatsapp: "", zone: "", bio: "", photo_url: "",
  transport_mode: "", status: "pending", rating: 5, deliveries: 0, is_public: false, is_verified: false,
};

function RunnerDialog({ open, runner, saving, onOpenChange, onSave }: { open: boolean; runner: RunnerRow | null; saving: boolean; onOpenChange: (open: boolean) => void; onSave: (values: RunnerFormValues) => void }) {
  const [values, setValues] = useState<RunnerFormValues>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const uploadPhoto = useServerFn(uploadRunnerPhoto);

  useEffect(() => {
    setValues(runner ? {
      full_name: runner.full_name, phone: runner.phone, email: runner.email ?? "",
      whatsapp: (runner as any).whatsapp ?? "", zone: runner.zone ?? "", bio: runner.bio ?? "",
      photo_url: (runner as any).photo_url ?? "",
      transport_mode: ((runner as any).transport_mode ?? "") as RunnerFormValues["transport_mode"],
      status: runner.status as RunnerFormValues["status"],
      rating: Number(runner.rating), deliveries: runner.deliveries,
      is_public: runner.is_public, is_verified: runner.is_verified,
    } : emptyForm);
  }, [runner, open]);

  const handleFile = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5 MB image"); return; }
    setUploading(true);
    try {
      const b64 = await fileToBase64(file);
      const { url } = await uploadPhoto({ data: { file_name: file.name, content_type: file.type || "image/jpeg", data_base64: b64 } });
      setValues((v) => ({ ...v, photo_url: url }));
      toast.success("Photo uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{runner ? "Edit runner" : "Add runner"}</DialogTitle>
          <DialogDescription>Manage the live runner profile.</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-4 rounded-2xl border border-border p-4">
          <div className="h-20 w-20 overflow-hidden rounded-2xl bg-muted">
            {values.photo_url ? (
              <img src={values.photo_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-muted-foreground">
                {values.full_name ? values.full_name[0] : "?"}
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Profile photo</p>
            <p className="text-xs text-muted-foreground">JPG or PNG, up to 5 MB.</p>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted">
              <Upload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload"}
              <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>Full name</Label><Input className="rounded-xl" value={values.full_name} onChange={(e) => setValues({ ...values, full_name: e.target.value })} /></div>
          <div className="space-y-2"><Label>Phone</Label><Input className="rounded-xl" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} /></div>
          <div className="space-y-2"><Label>Email</Label><Input className="rounded-xl" value={values.email ?? ""} onChange={(e) => setValues({ ...values, email: e.target.value })} /></div>
          <div className="space-y-2"><Label>WhatsApp number</Label><Input className="rounded-xl" placeholder="+234..." value={values.whatsapp ?? ""} onChange={(e) => setValues({ ...values, whatsapp: e.target.value })} /></div>
          <div className="space-y-2"><Label>Zone</Label><Input className="rounded-xl" placeholder="Watt Market" value={values.zone ?? ""} onChange={(e) => setValues({ ...values, zone: e.target.value })} /></div>
          <div className="space-y-2">
            <Label>Transport</Label>
            <Select value={values.transport_mode || "walking"} onValueChange={(v) => setValues({ ...values, transport_mode: v as RunnerFormValues["transport_mode"] })}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["walking", "keke", "bike", "car"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={values.status} onValueChange={(status) => setValues({ ...values, status: status as RunnerFormValues["status"] })}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["pending", "active", "inactive", "suspended", "banned"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>Deliveries</Label><Input className="rounded-xl" type="number" value={values.deliveries ?? 0} onChange={(e) => setValues({ ...values, deliveries: Number(e.target.value) })} /></div>
          <div className="space-y-2 sm:col-span-2"><Label>Bio</Label><Textarea className="rounded-xl" value={values.bio ?? ""} onChange={(e) => setValues({ ...values, bio: e.target.value })} /></div>
          <div className="flex items-center justify-between rounded-xl border border-border p-3 sm:col-span-2">
            <div><p className="text-sm font-medium">Public profile</p><p className="text-xs text-muted-foreground">Show this runner on the public site.</p></div>
            <Switch checked={!!values.is_public} onCheckedChange={(v) => setValues({ ...values, is_public: v })} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border p-3 sm:col-span-2">
            <div><p className="text-sm font-medium">Verified</p><p className="text-xs text-muted-foreground">Show the verified badge.</p></div>
            <Switch checked={!!values.is_verified} onCheckedChange={(v) => setValues({ ...values, is_verified: v })} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="rounded-xl bg-primary text-primary-foreground" disabled={saving || uploading} onClick={() => onSave(values)}>
            {saving ? "Saving..." : "Save profile"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
