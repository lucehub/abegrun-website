import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";
import { Phone, MessageCircle, ShieldCheck, Bike, Car, Footprints, Truck, Star, MapPin, Calendar, CheckCircle2, ShieldX, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/brand/Logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/runner/$runnerId")({
  head: ({ params }) => ({
    meta: [
      { title: `Runner ${params.runnerId} — AbegRun` },
      { name: "description", content: "Verify your AbegRun runner. Scan, confirm identity, and chat." },
    ],
  }),
  component: PublicRunnerIdCard,
});

function transportIcon(mode?: string | null) {
  if (mode === "bike") return Bike;
  if (mode === "car") return Car;
  if (mode === "walking") return Footprints;
  return Truck;
}

function PublicRunnerIdCard() {
  const { runnerId } = useParams({ from: "/runner/$runnerId" });
  const { data: r, isLoading } = useQuery({
    queryKey: ["public-runner-card", runnerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("runners")
        .select("id, runner_id, full_name, phone, whatsapp, email, zone, bio, rating, deliveries, status, joined_at, is_verified, photo_url, transport_mode, completion_rate")
        .eq("runner_id", runnerId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-[420px] px-6 py-8">
        <header className="text-center">
          <div className="inline-flex"><Logo /></div>
          <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">Runner Verification</p>
          <div className="mx-auto mt-3 h-px w-16 bg-primary/40" />
        </header>

        {isLoading && (
          <div className="mt-6 space-y-3">
            <Skeleton className="h-[140px] w-full rounded-2xl" />
            <Skeleton className="h-[300px] w-full rounded-2xl" />
          </div>
        )}

        {!isLoading && !r && (
          <Card className="mt-8 rounded-2xl border-border bg-muted/30 p-8 text-center shadow-soft">
            <Search className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-semibold">Runner not found</h2>
            <p className="mt-1 text-sm text-muted-foreground">This runner ID does not exist.</p>
            <Button asChild className="mt-5 rounded-xl bg-primary text-primary-foreground"><Link to="/">Back to Homepage</Link></Button>
          </Card>
        )}

        {r && r.status === "banned" && (
          <Card className="mt-6 overflow-hidden rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-6 text-center shadow-elevated">
            <ShieldX className="mx-auto h-12 w-12 text-destructive" />
            <h2 className="mt-3 text-xl font-bold text-destructive">Account Suspended</h2>
            <p className="mt-2 text-sm text-foreground">This runner account is no longer authorized to represent AbegRun.</p>
            <div className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-4 text-left text-sm">
              <p className="font-semibold">⚠️ Do NOT pay this person for any AbegRun errand.</p>
              <p className="mt-2 text-muted-foreground">Contact us immediately:</p>
              <p className="mt-1 font-semibold">WhatsApp: +234 811 597 6995</p>
            </div>
            <Button asChild className="mt-5 w-full rounded-xl bg-primary text-primary-foreground">
              <a href="https://wa.me/2348115976995" target="_blank" rel="noopener noreferrer">Contact AbegRun</a>
            </Button>
          </Card>
        )}

        {r && r.status !== "banned" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="mt-6 overflow-hidden rounded-[20px] border-2 border-border bg-background p-0 shadow-elevated">
              <div className="relative" style={{ height: 140, backgroundColor: "#0A3D22" }}>
                <div className="flex items-center justify-between px-4 pt-3 text-white">
                  <span className="text-xs font-bold tracking-wider">ABEGRUN</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-80">Official Runner ID</span>
                </div>
                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                  <div className="flex h-[150px] w-[150px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-primary text-2xl font-bold text-primary-foreground">
                    {r.photo_url ? <img src={r.photo_url} alt={r.full_name} className="h-full w-full object-cover" /> : r.full_name[0]}
                  </div>
                </div>
              </div>

              <div className="px-6 pt-16 text-center">
                <h1 className="text-[22px] font-bold">{r.full_name}</h1>
                <p className="mt-1 text-sm font-bold text-accent-foreground" style={{ color: "#F5A623" }}>{r.runner_id}</p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-xs font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" /> {(r.status ?? "active").toString().replace(/^./, c => c.toUpperCase())}
                </div>

                <div className="mt-5 border-t border-border pt-4 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1 text-sm font-semibold text-accent-foreground" style={{ color: "#F5A623" }}>
                      <Star className="h-3.5 w-3.5 fill-accent text-accent" /> {Number(r.rating).toFixed(1)}
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Rating</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">📦 {r.deliveries}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Deliveries</p>
                  </div>
                  <div>
                    <p className="truncate text-sm font-semibold">📍 {r.zone ?? "Calabar"}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Zone</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-left text-sm">
                  <Row icon={transportIcon(r.transport_mode)} label="Transport" value={r.transport_mode ? r.transport_mode[0].toUpperCase() + r.transport_mode.slice(1) : "Not specified"} />
                  <Row icon={CheckCircle2} label="Verified" value={r.is_verified ? "Yes" : "No"} green={r.is_verified} />
                  <Row icon={Calendar} label="Member Since" value={new Date(r.joined_at).toLocaleString("en-US", { month: "long", year: "numeric" })} />
                  <Row icon={MapPin} label="Completion Rate" value={`${Number(r.completion_rate ?? 100).toFixed(0)}%`} />
                </div>

                {r.bio && (
                  <div className="mt-5 rounded-xl bg-muted/40 p-4 text-left text-sm italic text-muted-foreground">"{r.bio}"</div>
                )}

                <div className="mt-6 flex flex-col items-center border-t border-border pt-5">
                  <div className="rounded-xl border border-border bg-white p-3">
                    <QRCodeSVG value={typeof window !== "undefined" ? `${window.location.origin}/runner/${r.runner_id}` : `/runner/${r.runner_id}`} size={120} fgColor="#0A3D22" bgColor="#FFFFFF" level="H" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Scan to verify</p>
                </div>

                {r.is_verified && (
                  <div className="mt-5 rounded-xl bg-success/10 p-4 text-left text-sm text-success">
                    <p className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="h-4 w-4" /> Verified by AbegRun Errand Services</p>
                    <p className="mt-1 text-foreground/80">This runner is officially registered and identity-verified by AbegRun.</p>
                  </div>
                )}

                <div className="mt-5 flex gap-2 pb-6">
                  <Button asChild className="flex-1 rounded-xl bg-primary text-primary-foreground"><a href={`tel:${r.phone}`}><Phone className="mr-1 h-4 w-4" /> Call</a></Button>
                  {r.whatsapp && (
                    <Button asChild className="flex-1 rounded-xl" style={{ backgroundColor: "#25D366", color: "white" }}>
                      <a href={`https://wa.me/${r.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-1 h-4 w-4" /> WhatsApp</a>
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            <p className="mt-4 text-center text-xs">
              <a href="https://wa.me/2348115976995" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
                Something wrong? Report this runner
              </a>
            </p>
          </motion.div>
        )}

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          <p>abegrun.com.ng</p>
          <p>+234 811 597 6995</p>
        </footer>
      </main>
    </div>
  );
}

function Row({ icon: Icon, label, value, green }: { icon: React.ElementType; label: string; value: string; green?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground"><Icon className={`h-4 w-4 ${green ? "text-success" : "text-primary"}`} /> {label}</span>
      <span className={`font-medium ${green ? "text-success" : "text-foreground"}`}>{value}</span>
    </div>
  );
}
