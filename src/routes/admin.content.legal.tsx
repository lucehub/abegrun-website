import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { listCmsContent, upsertCmsContent } from "@/lib/cms.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/content/legal")({
  component: LegalEditor,
});

const docs = [
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms of Service" },
] as const;

function LegalEditor() {
  return (
    <Tabs defaultValue={docs[0].id}>
      <TabsList className="rounded-xl">
        {docs.map((d) => <TabsTrigger key={d.id} value={d.id}>{d.label}</TabsTrigger>)}
      </TabsList>
      {docs.map((d) => (
        <TabsContent key={d.id} value={d.id} className="mt-4">
          <LegalForm page={d.id} label={d.label} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function LegalForm({ page, label }: { page: string; label: string }) {
  const list = useServerFn(listCmsContent);
  const upsert = useServerFn(upsertCmsContent);
  const qc = useQueryClient();
  const { data: rows = [] } = useQuery({ queryKey: ["cms", page], queryFn: () => list({ data: { page } }) });
  const [body, setBody] = useState("");

  useEffect(() => {
    const r = (rows as any[]).find((x) => x.key === "body");
    setBody(r ? (typeof r.value === "string" ? r.value : (r.value?.text ?? "")) : "");
  }, [rows]);

  const mutation = useMutation({
    mutationFn: () => upsert({ data: { page, key: "body", value: body } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cms", page] }); toast.success(`${label} saved`); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card className="rounded-2xl border-border p-6 shadow-soft">
      <div className="space-y-2">
        <Label>{label} (Markdown supported)</Label>
        <Textarea className="min-h-[400px] rounded-xl font-mono text-sm" value={body} onChange={(e) => setBody(e.target.value)} />
      </div>
      <div className="mt-5 flex justify-end">
        <Button className="rounded-xl bg-primary text-primary-foreground" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          {mutation.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </Card>
  );
}
