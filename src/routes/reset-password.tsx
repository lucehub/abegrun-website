import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth/AuthShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set new password — AbegRun" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const mismatch = pw && pw2 && pw !== pw2;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mismatch) return toast.error("Passwords don't match");
    if (pw.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated");
    navigate({ to: "/login" });
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose something secure and memorable." illustrationLabel="Almost done.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="pw">New password</Label>
          <Input id="pw" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} className="h-11 rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw2">Confirm password</Label>
          <Input id="pw2" type="password" required value={pw2} onChange={(e) => setPw2(e.target.value)} className={`h-11 rounded-xl ${mismatch ? "border-destructive" : ""}`} />
          {mismatch && <p className="text-xs text-destructive">Passwords do not match.</p>}
        </div>
        <Button type="submit" disabled={loading} className="h-11 w-full rounded-xl bg-primary text-primary-foreground">
          {loading ? "Saving..." : "Update password"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          <Link to="/login" className="font-semibold text-primary hover:underline">Back to login</Link>
        </p>
      </form>
    </AuthShell>
  );
}
