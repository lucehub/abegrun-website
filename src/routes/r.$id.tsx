import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BadgeCheck, Star, Mail, Phone, MapPin, Bookmark, Share2, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/brand/Logo";
import { supabase } from "@/integrations/supabase/client";
import { formatNGN } from "@/components/admin/parts";

export const Route = createFileRoute("/r/$id")({
  head: () => ({
    meta: [
      { title: "Runner Profile — AbegRun" },
      { name: "description", content: "Verified AbegRun runner profile. Scan, verify, and get in touch." },
    ],
  }),
  component: PublicRunnerProfile,
});

function PublicRunnerProfile() {
  const { id } = useParams({ from: "/r/$id" });
  const [saved, setSaved] = useState(false);
  const { data: r, isLoading } = useQuery({
    queryKey: ["public-runner", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("runners")
        .select("id, full_name, phone, email, zone, bio, rating, deliveries, status, joined_at, is_verified")
        .eq("id", id)
        .eq("status", "approved")
        .eq("is_public", true)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <PublicShell><div className="py-20 text-center text-sm text-muted-foreground">Loading runner profile...</div></PublicShell>;
  if (!r) return <PublicShell><div className="py-20 text-center text-sm text-muted-foreground">This runner profile is not public or has not been approved yet.</div></PublicShell>;

  const initials = r.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Profile link copied");
    } catch {
      toast.error("Couldn't copy link");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${r.full_name} on AbegRun`, url: window.location.href });
      } catch {/* cancelled */}
    } else {
      copyLink();
    }
  };

  return (
    <PublicShell>
      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          {/* Reference-style card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto w-full max-w-[360px]"
          >
            <Card className="overflow-hidden rounded-[2rem] border-border bg-background p-3 shadow-soft">
              {/* Portrait */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem]">
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.34 0.09 152) 0%, oklch(0.45 0.1 152) 45%, oklch(0.78 0.16 75) 100%)",
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-7xl font-bold text-white/95 drop-shadow-sm">{initials}</span>
                </div>
                <button
                  onClick={() => { setSaved((s) => !s); toast.success(saved ? "Removed from saved" : "Saved to favorites"); }}
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground/30 text-white backdrop-blur transition hover:bg-foreground/50"
                  aria-label="Save"
                >
                  <Bookmark className={`h-4 w-4 ${saved ? "fill-white" : ""}`} />
                </button>
                 <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-foreground backdrop-blur">
                   <span className="h-1.5 w-1.5 rounded-full bg-success" /> approved
                </span>
              </div>

              {/* Info */}
              <div className="px-3 pb-3 pt-5">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-lg font-bold">{r.full_name}</h1>
                  <BadgeCheck className="h-4 w-4 fill-[#1d9bf0] text-white" />
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                   {r.bio || `Verified AbegRun runner serving ${r.zone ?? "Calabar"} and surrounding areas. Fast, friendly, and reliable.`}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-muted/40 p-3 text-center">
                  <Stat icon={<Star className="h-3.5 w-3.5 fill-accent text-accent" />} value={String(r.rating)} label="Rating" />
                  <Stat value={`${r.deliveries}+`} label="Trips" divider />
                  <Stat value={formatNGN(245600)} label="Earned" divider />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button asChild className="h-11 flex-1 rounded-full bg-foreground text-background hover:bg-foreground/90">
                    <a href={`tel:${r.phone.replace(/\s/g, "")}`}>
                      <Phone className="mr-1 h-4 w-4" /> Get In Touch
                    </a>
                  </Button>
                  <Button onClick={share} variant="outline" size="icon" className="h-11 w-11 rounded-full">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Side panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-5"
          >
            <Card className="rounded-2xl border-border p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 text-primary" />
                <h2 className="font-semibold">Identity verified</h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                This runner has completed AbegRun's verification: government ID, address proof, in-person interview, and background check.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field icon={Phone} label="Phone" value={r.phone} />
                 <Field icon={Mail} label="Email" value={r.email ?? "—"} />
                 <Field icon={MapPin} label="Zone" value={`${r.zone ?? "Calabar"}, Calabar`} />
                 <Field icon={Star} label="Member since" value={new Date(r.joined_at).toLocaleDateString()} />
              </div>
            </Card>

            <Card className="rounded-2xl border-border p-6 shadow-soft">
              <h2 className="font-semibold">Recent activity</h2>
              <ol className="mt-4 space-y-4 border-l border-border pl-5">
                {[
                  { t: "Completed delivery to UNICAL", time: "10 mins ago" },
                  { t: "Picked up package from Watt Market", time: "32 mins ago" },
                  { t: "Accepted new errand", time: "45 mins ago" },
                ].map((a, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[1.62rem] top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent/15" />
                    <p className="text-sm">{a.t}</p>
                    <p className="text-xs text-muted-foreground">{a.time}</p>
                  </li>
                ))}
              </ol>
            </Card>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={copyLink} className="rounded-xl">
                <Copy className="mr-1 h-4 w-4" /> Copy profile link
              </Button>
              <Button variant="outline" onClick={share} className="rounded-xl">
                <Share2 className="mr-1 h-4 w-4" /> Share
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
    </PublicShell>
  );
}

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/"><Logo /></Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Back to site</Link>
        </div>
      </header>
      {children}
    </div>
  );
}

function Stat({ icon, value, label, divider }: { icon?: React.ReactNode; value: string; label: string; divider?: boolean }) {
  return (
    <div className={divider ? "border-l border-border" : ""}>
      <div className="flex items-center justify-center gap-1 text-sm font-bold">
        {icon}
        <span>{value}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function Field({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-muted/30 p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
