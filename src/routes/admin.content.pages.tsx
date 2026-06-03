import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { listCmsContent, upsertCmsContent } from "@/lib/cms.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/content/pages")({
  component: PagesEditor,
});

const pages = [
  { id: "about", label: "About" },
  { id: "how-it-works", label: "How it works" },
  { id: "services", label: "Services" },
  { id: "for-runners", label: "For runners" },
] as const;

const fields = [
  { key: "title", label: "Page title", type: "text" },
  { key: "subtitle", label: "Subtitle", type: "text" },
  { key: "body", label: "Body content", type: "textarea" },
];

function PagesEditor() {
  return (
    <Tabs defaultValue={pages[0].id}>
      <TabsList className="rounded-xl">
        {pages.map((p) => <TabsTrigger key={p.id} value={p.id}>{p.label}</TabsTrigger>)}
      </TabsList>
      {pages.map((p) => (
        <TabsContent key={p.id} value={p.id} className="mt-4">
          <PageForm page={p.id} label={p.label} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function PageForm({ page, label }: { page: string; label: string }) {
  const list = useServerFn(listCmsContent);
  const upsert = useServerFn(upsertCmsContent);
  const qc = useQueryClient();
  const { data: rows = [] } = useQuery({ queryKey: ["cms", page], queryFn: () => list({ data: { page } }) });
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const next: Record<string, string> = {};
    rows.forEach((r: any) => { next[r.key] = typeof r.value === "string" ? r.value : (r.value?.text ?? ""); });
    setValues(next);
  }, [rows]);

  const mutation = useMutation({
    mutationFn: async () => {
      for (const f of fields) {
        if (values[f.key] !== undefined) {
          await upsert({ data: { page, key: f.key, value: values[f.key] ?? "" } });
        }
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cms", page] }); toast.success(`${label} saved`); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card className="rounded-2xl border-border p-6 shadow-soft">
      <h3 className="font-semibold">{label}</h3>
      <div className="mt-4 grid gap-4">
        {fields.map((f) => (
          <div key={f.key} className="space-y-2">
            <Label>{f.label}</Label>
            {f.type === "textarea" ? (
              <Textarea className="min-h-[160px] rounded-xl" value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
            ) : (
              <Input className="h-11 rounded-xl" value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <Button className="rounded-xl bg-primary text-primary-foreground" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          {mutation.isPending ? "Saving..." : "Save page"}
        </Button>
      </div>
    </Card>
  );
}
