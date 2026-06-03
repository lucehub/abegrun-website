import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Edit, Trash2 } from "lucide-react";
import { deleteFaq, listFaqs, upsertFaq } from "@/lib/cms.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/content/faq")({
  component: FaqEditor,
});

type FaqForm = { id?: string; question: string; answer: string; category: string; order_index: number; active: boolean };
const empty: FaqForm = { question: "", answer: "", category: "customer", order_index: 0, active: true };

function FaqEditor() {
  const list = useServerFn(listFaqs);
  const upsert = useServerFn(upsertFaq);
  const remove = useServerFn(deleteFaq);
  const qc = useQueryClient();
  const { data: faqs = [], isLoading } = useQuery({ queryKey: ["faqs"], queryFn: () => list() });
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState<FaqForm>(empty);

  const save = useMutation({
    mutationFn: (data: FaqForm) => upsert({ data }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["faqs"] }); toast.success("FAQ saved"); setOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["faqs"] }); toast.success("FAQ deleted"); setConfirmId(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card className="rounded-2xl border-border p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">FAQs</h2>
          <p className="text-sm text-muted-foreground">{faqs.length} entries</p>
        </div>
        <Button className="rounded-xl bg-primary text-primary-foreground" onClick={() => { setForm(empty); setOpen(true); }}>
          <Plus className="mr-1 h-4 w-4" /> Add FAQ
        </Button>
      </div>

      <div className="mt-5 space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
        {!isLoading && faqs.length === 0 && (
          <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No FAQs yet. Click "Add FAQ" to create one.</div>
        )}
        {faqs.map((f: any) => (
          <div key={f.id} className="rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs uppercase tracking-wide">{f.category}</span>
                  {!f.active && <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-xs text-destructive">Hidden</span>}
                </div>
                <p className="mt-1 font-medium">{f.question}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{f.answer}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon" onClick={() => { setForm({ id: f.id, question: f.question, answer: f.answer, category: f.category, order_index: f.order_index, active: f.active }); setOpen(true); }}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setConfirmId(f.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>{form.id ? "Edit FAQ" : "New FAQ"}</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-2"><Label>Question</Label><Input className="rounded-xl" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></div>
            <div className="space-y-2"><Label>Answer</Label><Textarea className="min-h-[140px] rounded-xl" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["customer", "runner", "billing", "general"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Order</Label><Input className="rounded-xl" type="number" value={form.order_index} onChange={(e) => setForm({ ...form, order_index: Number(e.target.value) })} /></div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border p-3">
              <div><p className="text-sm font-medium">Active</p><p className="text-xs text-muted-foreground">Visible on the public FAQ page.</p></div>
              <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="rounded-xl bg-primary text-primary-foreground" disabled={save.isPending} onClick={() => save.mutate(form)}>{save.isPending ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmId} onOpenChange={(o) => !o && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this FAQ?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmId && del.mutate(confirmId)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
