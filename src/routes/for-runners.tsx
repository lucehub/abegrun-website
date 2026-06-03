import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Wallet, Clock, ShieldCheck, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MarketingShell } from "@/components/marketing/sections";

export const Route = createFileRoute("/for-runners")({
  head: () => ({
    meta: [
      { title: "Earn as a runner — AbegRun" },
      { name: "description", content: "Become an AbegRun runner. Flexible hours, weekly payouts, and steady demand across Calabar." },
      { property: "og:title", content: "Earn as a runner — AbegRun" },
      { property: "og:description", content: "Flexible hours. Weekly payouts. Steady demand." },
    ],
  }),
  component: RunnersPage,
});

const perks = [
  { icon: Wallet, title: "Weekly payouts", desc: "Get paid every Friday, straight to your bank or wallet." },
  { icon: Clock, title: "Flexible hours", desc: "Work when you want. Take breaks when you need." },
  { icon: ShieldCheck, title: "Insured deliveries", desc: "Every errand is covered while you're on the move." },
  { icon: MapPin, title: "Stay local", desc: "We match you to errands in zones near you." },
];

function RunnersPage() {
  return (
    <MarketingShell>
      <section className="bg-hero py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent-foreground">For runners</span>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] sm:text-5xl">Earn on your schedule.</h1>
            <p className="mt-4 max-w-md text-muted-foreground">
              Join hundreds of Calabar runners earning steady income with AbegRun. Sign up in minutes and start running today.
            </p>
            <div className="mt-7 flex gap-3">
              <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground">
                <Link to="/register">Apply now <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/how-it-works">Learn more</Link>
              </Button>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="rounded-3xl border-border bg-background p-8 shadow-elevated">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Average runner earnings</p>
              <p className="mt-2 text-4xl font-bold">₦85,000<span className="text-lg text-muted-foreground"> / week</span></p>
              <div className="mt-6 grid grid-cols-3 gap-4">
                {[
                  { v: "20+", l: "errands/wk" },
                  { v: "92%", l: "acceptance" },
                  { v: "4.9★", l: "avg rating" },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl bg-muted/40 p-3 text-center">
                    <p className="text-lg font-bold">{s.v}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</p>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {perks.map((p) => (
              <Card key={p.title} className="rounded-2xl border-border bg-background p-6 shadow-soft">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-primary">
                  <p.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
