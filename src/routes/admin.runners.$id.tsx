import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Star, Download, Phone, Mail, MapPin, Calendar, CheckCircle2, PauseCircle, Ban, ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { banRunner, getAdminRunner, getRunnerDocumentUrl, listRunnerDocuments, setRunnerModerationStatus } from "@/lib/runners.functions";
import { StatusBadge, formatNGN } from "@/components/admin/parts";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/runners/$id")({
  head: () => ({ meta: [{ title: "Runner Profile — AbegRun Admin" }] }),
  component: RunnerProfile,
});

function RunnerProfile() {
  const { id } = useParams({ from: "/admin/runners/$id" });
  const queryClient = useQueryClient();
  const getRunner = useServerFn(getAdminRunner);
  const getDocuments = useServerFn(listRunnerDocuments);
  const getDocumentUrl = useServerFn(getRunnerDocumentUrl);
  const moderateRunner = useServerFn(setRunnerModerationStatus);
  const ban = useServerFn(banRunner);
  const qrRef = useRef<HTMLDivElement>(null);
  const [banOpen, setBanOpen] = useState(false);
  const [banForm, setBanForm] = useState({ ban_reason: "", ban_notes: "", ban_type: "temporary" as "temporary" | "permanent", duration_days: 7 });

  const { data: r, isLoading } = useQuery({ queryKey: ["admin-runner", id], queryFn: () => getRunner({ data: { id } }) });
  const { data: documents = [] } = useQuery({ queryKey: ["runner-documents", id], queryFn: () => getDocuments({ data: { runner_id: id } }) });
  const openDocumentMutation = useMutation({
    mutationFn: (documentId: string) => getDocumentUrl({ data: { id: documentId } }),
    onSuccess: ({ url }) => window.open(url, "_blank", "noopener,noreferrer"),
    onError: (error: Error) => toast.error(error.message),
  });
  const statusMutation = useMutation({
    mutationFn: (action: "approve" | "suspend" | "unban") => moderateRunner({ data: { id, action } }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-runner", id] }); queryClient.invalidateQueries({ queryKey: ["admin-runners"] }); toast.success("Runner status updated"); },
    onError: (error) => toast.error(error.message),
  });
  const banMutation = useMutation({
    mutationFn: () => ban({ data: { id, ...banForm } }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-runner", id] }); queryClient.invalidateQueries({ queryKey: ["admin-runners"] }); toast.success("Runner banned"); setBanOpen(false); },
    onError: (error: Error) => toast.error(error.message),
  });

  const downloadQr = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 720; canvas.height = 720;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 720, 720);
      ctx.drawImage(img, 0, 0, 720, 720);
      canvas.toBlob((b) => {
        if (!b) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = `${(r as any)?.runner_id ?? id}.png`;
        a.click();
      }, "image/png");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  if (isLoading) return <div className="py-20 text-center text-sm text-muted-foreground">Loading runner profile...</div>;
  if (!r) return <div className="py-20 text-center text-sm text-muted-foreground">Runner not found.</div>;

  const runnerCode = (r as any).runner_id ?? r.id;
  const photo = (r as any).photo_url as string | null;
  const verifyUrl = typeof window !== "undefined" ? `${window.location.origin}/runner/${runnerCode}` : `/runner/${runnerCode}`;

  return (
    <div className="space-y-6">
      <Link to="/admin/runners" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to runners
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="rounded-2xl border-border p-6 shadow-soft">
            <div className="flex flex-wrap items-start gap-5">
              <div className="h-20 w-20 overflow-hidden rounded-2xl bg-primary text-2xl font-bold text-primary-foreground">
                {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center">{r.full_name[0]}</div>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold">{r.full_name}</h1>
                  <StatusBadge status={r.status} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-accent text-accent" /> {r.rating}</span>
                  <span>·</span>
                  <span className="font-semibold" style={{ color: "#F5A623" }}>{runnerCode}</span>
                </div>
                {r.bio && <p className="mt-3 text-sm text-foreground/80">{r.bio}</p>}
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field icon={Phone} label="Phone Number" value={r.phone} />
              <Field icon={Mail} label="Email Address" value={r.email ?? "—"} />
              <Field icon={MapPin} label="Current Zone" value={`${r.zone ?? "Unassigned"}, Calabar`} />
              <Field icon={Calendar} label="Member Since" value={new Date(r.joined_at).toLocaleDateString()} />
            </div>
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <div className="flex flex-wrap gap-2">
              <Button className="rounded-xl bg-primary text-primary-foreground" disabled={statusMutation.isPending} onClick={() => statusMutation.mutate("approve")}><CheckCircle2 className="mr-1 h-4 w-4" /> Approve</Button>
              <Button variant="outline" className="rounded-xl" disabled={statusMutation.isPending} onClick={() => statusMutation.mutate("suspend")}><PauseCircle className="mr-1 h-4 w-4" /> Suspend</Button>
              <Button variant="outline" className="rounded-xl text-destructive" disabled={statusMutation.isPending} onClick={() => setBanOpen(true)}><Ban className="mr-1 h-4 w-4" /> Ban</Button>
              {r.status === "banned" && (
                <Button variant="outline" className="rounded-xl" disabled={statusMutation.isPending} onClick={() => statusMutation.mutate("unban")}>Unban</Button>
              )}
            </div>
            {r.status === "banned" && (r as any).ban_reason && (
              <div className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm">
                <p className="font-semibold text-destructive">Banned · {(r as any).ban_type}</p>
                <p className="mt-1">{(r as any).ban_reason}</p>
                {(r as any).ban_notes && <p className="mt-1 text-muted-foreground">{(r as any).ban_notes}</p>}
                {(r as any).ban_until && <p className="mt-1 text-xs text-muted-foreground">Until {new Date((r as any).ban_until).toLocaleDateString()}</p>}
              </div>
            )}
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Total Deliveries" value={String(r.deliveries)} />
            <StatTile label="Completion Rate" value={`${(r as any).completion_rate ?? 100}%`} />
            <StatTile label="Total Earned" value={formatNGN(Number((r as any).total_earned ?? 0))} />
            <StatTile label="Avg Rating" value={String(r.rating)} />
          </div>

          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Documents</h2>
                <p className="text-xs text-muted-foreground">ID card, proof of address & verification files</p>
              </div>
            </div>
            {documents.length > 0 ? (
              <div className="mt-4 space-y-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background text-primary"><FileText className="h-5 w-5" /></div>
                      <div>
                        <p className="text-sm font-medium">{doc.document_type}</p>
                        <p className="text-xs text-muted-foreground">{doc.file_name} · {doc.status}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-xl" disabled={openDocumentMutation.isPending} onClick={() => openDocumentMutation.mutate(doc.id)}>
                      <ExternalLink className="mr-1 h-4 w-4" /> Open
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-10 text-center">
                <FileText className="h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm text-muted-foreground">No documents uploaded yet.</p>
                <p className="text-xs text-muted-foreground">Documents will appear here once onboarding files are uploaded.</p>
              </div>
            )}
          </Card>
        </div>

        <Card className="h-fit rounded-2xl border-border p-6 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Public Profile QR</p>
          <h2 className="mt-1 font-semibold">Scan to verify</h2>
          <div ref={qrRef} className="mt-5 flex justify-center rounded-2xl border border-border bg-muted/30 p-6">
            <QRCodeSVG value={verifyUrl} size={180} bgColor="transparent" fgColor="#0A3D22" level="H" />
          </div>
          <Button className="mt-5 w-full rounded-xl bg-accent text-accent-foreground hover:bg-accent/90" onClick={downloadQr}>
            <Download className="mr-1 h-4 w-4" /> Download QR (PNG)
          </Button>
          <a href={`/runner/${runnerCode}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
            <ExternalLink className="h-4 w-4" /> View public profile
          </a>
          <p className="mt-3 text-center text-xs text-muted-foreground">QR opens the runner's public profile only — never admin data.</p>
        </Card>
      </div>

      <Dialog open={banOpen} onOpenChange={setBanOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Ban runner</DialogTitle>
            <DialogDescription>This will hide the runner from the public site and disable their account.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-2"><Label>Reason</Label><Input className="rounded-xl" placeholder="Fraud, misconduct..." value={banForm.ban_reason} onChange={(e) => setBanForm({ ...banForm, ban_reason: e.target.value })} /></div>
            <div className="space-y-2"><Label>Internal notes</Label><Textarea className="rounded-xl" value={banForm.ban_notes} onChange={(e) => setBanForm({ ...banForm, ban_notes: e.target.value })} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={banForm.ban_type} onValueChange={(v) => setBanForm({ ...banForm, ban_type: v as "temporary" | "permanent" })}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="temporary">Temporary</SelectItem><SelectItem value="permanent">Permanent</SelectItem></SelectContent>
                </Select>
              </div>
              {banForm.ban_type === "temporary" && (
                <div className="space-y-2"><Label>Duration (days)</Label><Input className="rounded-xl" type="number" min={1} max={365} value={banForm.duration_days} onChange={(e) => setBanForm({ ...banForm, duration_days: Number(e.target.value) })} /></div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-xl" onClick={() => setBanOpen(false)}>Cancel</Button>
            <Button className="rounded-xl bg-destructive text-destructive-foreground" disabled={banMutation.isPending || banForm.ban_reason.length < 2} onClick={() => banMutation.mutate()}>
              {banMutation.isPending ? "Banning..." : "Confirm ban"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-muted/30 p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary"><Icon className="h-4 w-4" /></div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="rounded-2xl border-border p-5 shadow-soft">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );
}
