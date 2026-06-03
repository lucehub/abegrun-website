import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Edit, Trash2, Upload, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteTestimonial, listAdminTestimonials, upsertTestimonial } from "@/lib/testimonials.functions";
import { uploadBlogImage } from "@/lib/blog.functions";
import { fileToBase64 } from "@/lib/file-encoding";
import type { Tables } from "@/integrations/supabase/types";

type Row = Tables<"testimonials">;

export const Route = createFileRoute("/admin/content/testimonials")({
  head: () => ({ meta: [{ title: "Testimonials — AbegRun Admin" }] }),
  component: TestimonialsAdmin,
});

type Values = { name: string; role: string; quote: string; avatar_url: string; rating: number; order_index: number; active: boolean };
const empty: Values = { name: "", role: "", quote: "", avatar_url: "", rating: 5, order_index: 0, active: true };

function TestimonialsAdmin() {
  const qc = useQueryClient();
  const list = useServerFn(listAdminTestimonials);
  const save = useServerFn(upsertTestimonial);
  const del = useServerFn(deleteTestimonial);
  const upload = useServerFn(uploadBlogImage);
  const { data: rows = [], isLoading } = useQuery({ queryKey: ["admin-testimonials"], queryFn: () => list() });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [values, setValues] = useState<Values>(empty);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setValues(editing ? {
      name: editing.name, role: editing.role ?? "", quote: editing.quote, avatar_url: editing.avatar_url ?? "",
      rating: Number(editing.rating), order_index: editing.order_index, active: editing.active,
    } : empty);
  }, [editing, open]);

  const saveMut = useMutation({
    mutationFn: () => save({ data: editing ? { id: editing.id, ...values, role: values.role || null, avatar_url: values.avatar_url || null } : { ...values, role: values.role || null, avatar_url: values.avatar_url || null } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-testimonials"] }); qc.invalidateQueries({ queryKey: ["public-testimonials"] }); toast.success("Saved"); setOpen(false); setEditing(null); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-testimonials"] }); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleAvatar = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5 MB"); return; }
    setUploading(true);
    try {
      const b64 = await fileToBase64(file);
      const { url } = await upload({ data: { file_name: file.name, content_type: file.type || "image/jpeg", data_base64: b64 } });
      setValues((v) => ({ ...v, avatar_url: url }));
      toast.success("Avatar uploaded");
    } catch (e: any) { toast.error(e?.message ?? "Upload failed"); }
    finally { setUploading(false); }
  };

  return (
    <Card className="rounded-2xl border-border p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Testimonials</h2>
          <p className="text-xs text-muted-foreground">Quotes shown in the "Loved across the city" section.</p>
        </div>
        <Button className="rounded-xl bg-primary text-primary-foreground" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1 h-4 w-4" /> Add testimonial</Button>
      </div>

      <div className="mt-5 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Quote</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((t) => (
              <TableRow key={t.id}>
                <TableCell>
                  <p className="font-medium">{t.name}</p>
                  {t.role && <p className="text-xs text-muted-foreground">{t.role}</p>}
                </TableCell>
                <TableCell className="max-w-md"><p className="line-clamp-2 text-sm text-muted-foreground">"{t.quote}"</p></TableCell>
                <TableCell><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-accent text-accent" />{Number(t.rating)}</span></TableCell>
                <TableCell>{t.order_index}</TableCell>
                <TableCell>{t.active ? <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success">Active</span> : <span className="rounded-full bg-muted px-2 py-0.5 text-xs">Hidden</span>}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <button onClick={() => { setEditing(t); setOpen(true); }} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => confirm(`Delete testimonial from "${t.name}"?`) && delMut.mutate(t.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {(rows.length === 0 || isLoading) && (
              <TableRow><TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">{isLoading ? "Loading…" : "No testimonials yet."}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit testimonial" : "Add testimonial"}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div className="flex items-center gap-4 rounded-2xl border border-border p-3">
              <div className="h-16 w-16 overflow-hidden rounded-full bg-muted">
                {values.avatar_url ? <img src={values.avatar_url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-xl font-bold text-muted-foreground">{values.name[0] ?? "?"}</div>}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted">
                <Upload className="h-4 w-4" />{uploading ? "Uploading…" : "Upload avatar"}
                <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => e.target.files?.[0] && handleAvatar(e.target.files[0])} />
              </label>
            </div>
            <div className="space-y-1"><Label>Name</Label><Input className="rounded-xl" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} /></div>
            <div className="space-y-1"><Label>Role</Label><Input className="rounded-xl" placeholder="Student at UNICAL" value={values.role} onChange={(e) => setValues({ ...values, role: e.target.value })} /></div>
            <div className="space-y-1"><Label>Quote</Label><Textarea className="rounded-xl" rows={3} value={values.quote} onChange={(e) => setValues({ ...values, quote: e.target.value })} /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label>Rating</Label><Input className="rounded-xl" type="number" min={1} max={5} step={1} value={values.rating} onChange={(e) => setValues({ ...values, rating: Number(e.target.value) })} /></div>
              <div className="space-y-1"><Label>Order</Label><Input className="rounded-xl" type="number" min={0} value={values.order_index} onChange={(e) => setValues({ ...values, order_index: Number(e.target.value) })} /></div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border p-3">
              <div><p className="text-sm font-medium">Active</p><p className="text-xs text-muted-foreground">Show on the public site.</p></div>
              <Switch checked={values.active} onCheckedChange={(v) => setValues({ ...values, active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="rounded-xl bg-primary text-primary-foreground" disabled={saveMut.isPending || values.name.length < 1 || values.quote.length < 2} onClick={() => saveMut.mutate()}>{saveMut.isPending ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
