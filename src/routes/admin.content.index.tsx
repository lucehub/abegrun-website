import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { listCmsContent, upsertCmsContent } from "@/lib/cms.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/content/")({
  component: HomepageEditor,
});

const fields = [
  { key: "hero_eyebrow", label: "Hero eyebrow", type: "text", placeholder: "Calabar's #1 errand service" },
  { key: "hero_title", label: "Hero title", type: "text", placeholder: "Run Errands in Calabar without leaving your home" },
  { key: "hero_subtitle", label: "Hero subtitle", type: "textarea", placeholder: "Same-day deliveries, market runs, pharmacy pickups…" },
  { key: "cta_primary", label: "Primary CTA label", type: "text", placeholder: "Open in Telegram" },
  { key: "cta_url", label: "Primary CTA URL", type: "text", placeholder: "https://t.me/AbegRunBot" },
  { key: "stats_deliveries", label: "Stat — deliveries", type: "text", placeholder: "5,000+" },
  { key: "stats_runners", label: "Stat — runners", type: "text", placeholder: "50+" },
  { key: "support_email", label: "Support email", type: "text", placeholder: "hello@abegrun.ng" },
];

function HomepageEditor() {
  const list = useServerFn(listCmsContent);
  const upsert = useServerFn(upsertCmsContent);
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["cms", "homepage"],
    queryFn: () => list({ data: { page: "homepage" } }),
  });
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const next: Record<string, string> = {};
    rows.forEach((r: any) => {
      next[r.key] = typeof r.value === "string" ? r.value : (r.value?.text ?? "");
    });
    setValues(next);
  }, [rows]);

  const mutation = useMutation({
    mutationFn: async () => {
      for (const f of fields) {
        if (values[f.key] !== undefined) {
          await upsert({ data: { page: "homepage", key: f.key, value: values[f.key] ?? "" } });
        }
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cms", "homepage"] }); toast.success("Homepage content saved"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card className="rounded-2xl border-border p-6 shadow-soft">
      <h2 className="font-semibold">Homepage content</h2>
      <p className="mt-1 text-sm text-muted-foreground">These values replace the placeholder copy across the marketing site.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2 space-y-2" : "space-y-2"}>
            <Label>{f.label}</Label>
            {f.type === "textarea" ? (
              <Textarea
                className="rounded-xl"
                placeholder={f.placeholder}
                value={values[f.key] ?? ""}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            ) : (
              <Input
                className="h-11 rounded-xl"
                placeholder={f.placeholder}
                value={values[f.key] ?? ""}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <Button className="rounded-xl bg-primary text-primary-foreground" disabled={mutation.isPending || isLoading} onClick={() => mutation.mutate()}>
          {mutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </Card>
  );
}
