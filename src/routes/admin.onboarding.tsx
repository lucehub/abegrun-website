import { type Dispatch, type SetStateAction, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Upload, FileText, CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, Loader2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/admin/parts";
import { createRunnerProfile, listRunnerDocuments, setRunnerModerationStatus, updateRunnerProfile, updateRunnerDocumentStatus, uploadRunnerDocument } from "@/lib/runners.functions";
import { fileToBase64 } from "@/lib/file-encoding";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/onboarding")({
  head: () => ({ meta: [{ title: "Runner Onboarding — AbegRun Admin" }] }),
  component: Onboarding,
});

const steps = ["Personal Info", "Documents", "Verification", "Approval"];
const documentTypes = ["National ID", "Driver License", "Passport Photograph", "Utility Bill"];

type OnboardingForm = {
  full_name: string;
  phone: string;
  email: string;
  date_of_birth: string;
  address: string;
  zone: string;
  emergency_contact: string;
};

const emptyForm: OnboardingForm = {
  full_name: "",
  phone: "",
  email: "",
  date_of_birth: "",
  address: "",
  zone: "",
  emergency_contact: "",
};

function Onboarding() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OnboardingForm>(emptyForm);
  const [runnerId, setRunnerId] = useState<string | null>(null);
  const [runnerCode, setRunnerCode] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const createRunner = useServerFn(createRunnerProfile);
  const updateRunner = useServerFn(updateRunnerProfile);
  const listDocs = useServerFn(listRunnerDocuments);
  const uploadDoc = useServerFn(uploadRunnerDocument);
  const updateDoc = useServerFn(updateRunnerDocumentStatus);
  const moderateRunner = useServerFn(setRunnerModerationStatus);

  const { data: docs = [] } = useQuery({
    queryKey: ["runner-documents", runnerId],
    queryFn: () => listDocs({ data: { runner_id: runnerId! } }),
    enabled: !!runnerId,
  });

  const saveRunnerMutation = useMutation({
    mutationFn: async () => {
      if (!form.full_name.trim() || !form.phone.trim()) throw new Error("Enter the runner's name and phone number");
      const payload = {
        full_name: form.full_name,
        phone: form.phone,
        email: form.email || null,
        zone: form.zone || null,
        bio: [form.address && `Address: ${form.address}`, form.date_of_birth && `Date of birth: ${form.date_of_birth}`, form.emergency_contact && `Emergency: ${form.emergency_contact}`].filter(Boolean).join("\n") || null,
        status: "pending" as const,
        is_public: false,
        is_verified: false,
      };
      return runnerId ? updateRunner({ data: { id: runnerId, ...payload } }) : createRunner({ data: payload });
    },
    onSuccess: (runner) => {
      setRunnerId(runner.id);
      setRunnerCode((runner as any).runner_id ?? runner.id);
      setStep(1);
      toast.success("Runner profile saved");
      queryClient.invalidateQueries({ queryKey: ["admin-runners"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ document_type, file }: { document_type: string; file: File }) => {
      if (!runnerId) throw new Error("Save personal info before uploading documents");
      if (file.size > 5 * 1024 * 1024) throw new Error("Max 5 MB per document");
      const b64 = await fileToBase64(file);
      return uploadDoc({ data: { runner_id: runnerId, document_type, file_name: file.name, content_type: file.type || "application/octet-stream", file_size: file.size, data_base64: b64 } });
    },
    onSuccess: () => {
      toast.success("Document uploaded");
      queryClient.invalidateQueries({ queryKey: ["runner-documents", runnerId] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "verified" | "rejected" }) => updateDoc({ data: { id, status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["runner-documents", runnerId] }),
    onError: (error: Error) => toast.error(error.message),
  });

  const approveMutation = useMutation({
    mutationFn: () => {
      if (!runnerId) throw new Error("Save the runner before approval");
      return moderateRunner({ data: { id: runnerId, action: "approve" } });
    },
    onSuccess: () => { toast.success("Runner approved"); queryClient.invalidateQueries({ queryKey: ["admin-runners"] }); },
    onError: (error: Error) => toast.error(error.message),
  });

  const goNext = () => {
    if (step === 0) saveRunnerMutation.mutate();
    else setStep((s) => Math.min(steps.length - 1, s + 1));
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Runner Onboarding" subtitle="Complete the steps to onboard a new runner." />

      <Card className="overflow-hidden rounded-2xl border-border shadow-soft">
        {/* Stepper */}
        <div className="border-b border-border bg-muted/30 px-6 py-5">
          <ol className="flex flex-wrap items-center gap-3">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                  i < step ? "bg-success text-success-foreground" :
                  i === step ? "bg-accent text-accent-foreground shadow-glow" :
                  "bg-background text-muted-foreground border border-border"
                }`}>
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span className={`text-sm font-medium ${i === step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
                {i < steps.length - 1 && <span className="hidden h-px w-12 bg-border md:inline-block" />}
              </li>
            ))}
          </ol>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
              {step === 0 && <PersonalStep form={form} setForm={setForm} />}
              {step === 1 && <DocsStep docs={docs} uploading={uploadMutation.isPending} onUpload={(document_type, file) => uploadMutation.mutate({ document_type, file })} />}
              {step === 2 && <VerifyStep docs={docs} verifying={verifyMutation.isPending} onVerify={(id) => verifyMutation.mutate({ id, status: "verified" })} onReject={(id) => verifyMutation.mutate({ id, status: "rejected" })} />}
              {step === 3 && <ApprovalStep runnerId={runnerId} runnerCode={runnerCode} approving={approveMutation.isPending} onApprove={() => approveMutation.mutate()} />}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex justify-between border-t border-border pt-5">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} className="rounded-xl">
              <ChevronLeft className="mr-1 h-4 w-4" /> Previous
            </Button>
            {step < steps.length - 1 ? (
              <Button className="rounded-xl bg-primary text-primary-foreground" disabled={saveRunnerMutation.isPending} onClick={goNext}>
                {saveRunnerMutation.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null} Next <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button className="rounded-xl bg-success text-success-foreground" disabled={approveMutation.isPending || !runnerId} onClick={() => approveMutation.mutate()}>
                Approve Runner
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

function PersonalStep({ form, setForm }: { form: OnboardingForm; setForm: Dispatch<SetStateAction<OnboardingForm>> }) {
  const setField = (key: keyof OnboardingForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div>
      <h2 className="text-lg font-semibold">Personal Information</h2>
      <p className="text-sm text-muted-foreground">Basic details about the new runner.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>Full Name</Label><Input value={form.full_name} onChange={(e) => setField("full_name", e.target.value)} placeholder="Enter full name" className="h-11 rounded-xl" /></div>
        <div className="space-y-2"><Label>Phone Number</Label><Input value={form.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="0803 123 4567" className="h-11 rounded-xl" /></div>
        <div className="space-y-2"><Label>Email Address</Label><Input value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="name@email.com" className="h-11 rounded-xl" /></div>
        <div className="space-y-2"><Label>Date of Birth</Label><Input value={form.date_of_birth} onChange={(e) => setField("date_of_birth", e.target.value)} placeholder="DD/MM/YYYY" className="h-11 rounded-xl" /></div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Residential Address</Label>
          <Input value={form.address} onChange={(e) => setField("address", e.target.value)} placeholder="Enter residential address in Calabar" className="h-11 rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label>Preferred Zone</Label>
          <Select value={form.zone} onValueChange={(value) => setField("zone", value)}>
            <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select preferred zone" /></SelectTrigger>
            <SelectContent>
              {["Watt Market", "UNICAL", "Marian Market", "Calabar Mall", "Tinapa", "Airport"].map((z) => <SelectItem key={z} value={z}>{z}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Emergency Contact</Label>
          <Input value={form.emergency_contact} onChange={(e) => setField("emergency_contact", e.target.value)} placeholder="Name and phone" className="h-11 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function DocsStep({ docs, uploading, onUpload }: { docs: any[]; uploading: boolean; onUpload: (documentType: string, file: File) => void }) {
  return (
    <div>
      <h2 className="text-lg font-semibold">Document Upload</h2>
      <p className="text-sm text-muted-foreground">Upload required identification documents.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {documentTypes.map((d) => {
          const existing = docs.find((doc) => doc.document_type === d);
          return (
          <label key={d} className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/20 p-8 text-center transition hover:border-accent hover:bg-accent/5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background text-primary shadow-soft transition group-hover:scale-110">
              {existing ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Upload className="h-5 w-5" />}
            </div>
            <p className="mt-3 text-sm font-medium">{d}</p>
            <p className="text-xs text-muted-foreground">{existing ? existing.file_name : "PNG, JPG or PDF (max 5MB)"}</p>
            <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="hidden" disabled={uploading} onChange={(e) => e.target.files?.[0] && onUpload(d, e.target.files[0])} />
          </label>
        )})}
      </div>
    </div>
  );
}

function VerifyStep({ docs, verifying, onVerify, onReject }: { docs: any[]; verifying: boolean; onVerify: (id: string) => void; onReject: (id: string) => void }) {
  return (
    <div>
      <h2 className="text-lg font-semibold">Verification Review</h2>
      <p className="text-sm text-muted-foreground">Review uploaded documents and verification status.</p>
      <div className="mt-5 space-y-3">
        {documentTypes.map((d) => {
          const doc = docs.find((item) => item.document_type === d);
          return (
          <div key={d} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background text-primary"><FileText className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-medium">{d}</p>
                <p className="text-xs text-muted-foreground">{doc ? `${doc.file_name} · ${doc.status}` : "Not uploaded"}</p>
              </div>
            </div>
            {doc ? (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" className="rounded-xl" disabled={verifying} onClick={() => onReject(doc.id)}>Reject</Button>
                <Button size="sm" className="rounded-xl bg-success text-success-foreground" disabled={verifying} onClick={() => onVerify(doc.id)}>Verify</Button>
              </div>
            ) : <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Missing</span>}
          </div>
        )})}
      </div>
    </div>
  );
}

function ApprovalStep({ runnerId, runnerCode, approving, onApprove }: { runnerId: string | null; runnerCode: string | null; approving: boolean; onApprove: () => void }) {
  return (
    <div className="py-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success/15 text-success">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h2 className="mt-5 text-xl font-bold">All checks complete</h2>
      <p className="mt-2 text-sm text-muted-foreground">This runner is ready for approval. You can also request changes or reject the application.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="outline" className="rounded-xl" onClick={() => toast("Changes requested")}>Request Changes</Button>
        <Button variant="outline" className="rounded-xl text-destructive" onClick={() => toast.error("Runner rejected")}>Reject</Button>
        <Button className="rounded-xl bg-success text-success-foreground" disabled={approving || !runnerId} onClick={onApprove}>Approve Runner</Button>
        {runnerId && <Button asChild variant="outline" className="rounded-xl"><Link to="/admin/runners/$id" params={{ id: runnerId }}><ExternalLink className="mr-1 h-4 w-4" />View admin profile</Link></Button>}
        {runnerCode && <Button asChild variant="outline" className="rounded-xl"><a href={`/runner/${runnerCode}`} target="_blank" rel="noreferrer">Public profile</a></Button>}
      </div>
    </div>
  );
}
