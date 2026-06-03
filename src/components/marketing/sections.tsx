import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight, Star, ShieldCheck, MapPin, Truck, ShoppingBasket, Package,
  Receipt, Sparkles, Quote, Users, CheckCircle2, Send, Pill, Lock, Zap,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { FloatingActions } from "@/components/marketing/FloatingActions";
import { supabase } from "@/integrations/supabase/client";

const TELEGRAM_URL = "https://t.me/AbegrunerrandBot";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingActions />
    </div>
  );
}

function HeroIllustration() {
  return (
    <div className="relative aspect-square w-full max-w-md">
      <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
      <div className="absolute -bottom-10 -left-10 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto h-full w-full rounded-[2.5rem] border border-border bg-gradient-to-b from-white to-muted/40 p-6 shadow-elevated"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-success" />
            <span className="text-xs font-medium text-muted-foreground">Runner online · 4 mins away</span>
          </div>
          <Sparkles className="h-4 w-4 text-accent" />
        </div>
        <div className="mt-6 space-y-3">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Pickup</p>
            <p className="mt-1 text-sm font-semibold">Watt Market, Calabar</p>
          </div>
          <div className="ml-6 h-6 w-px border-l-2 border-dashed border-border" />
          <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Drop-off</p>
            <p className="mt-1 text-sm font-semibold">UNICAL Hostels</p>
          </div>
        </div>
        <div className="mt-6 rounded-2xl bg-primary p-5 text-primary-foreground shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wide opacity-80">Estimated cost</span>
            <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">FAST</span>
          </div>
          <p className="mt-2 text-2xl font-bold">₦700 – ₦2,500</p>
          <p className="text-xs opacity-80">ETA: 30–90 mins</p>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: -30, y: 20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
        className="absolute -left-6 top-16 hidden rounded-2xl border border-border bg-background p-3 shadow-elevated sm:block"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-success/10 text-success"><CheckCircle2 className="h-4 w-4" /></div>
          <div><p className="text-xs text-muted-foreground">Order delivered</p><p className="text-sm font-semibold">5 mins ago</p></div>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 30, y: 20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.6, duration: 0.6 }}
        className="absolute -right-2 bottom-16 hidden rounded-2xl border border-border bg-background p-3 shadow-elevated sm:block"
      >
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 fill-accent text-accent" />
          <div><p className="text-sm font-semibold">4.9 rating</p><p className="text-xs text-muted-foreground">Average</p></div>
        </div>
      </motion.div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 lg:py-28 lg:px-8">
        <motion.div initial="hidden" animate="show" variants={fadeUp}>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Fast · Reliable · Always
          </span>
          <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Run Errands Smarter, Faster, Anywhere in <span className="text-primary">Calabar</span>
          </h1>
          <p className="mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
            AbegRun connects you to trusted local runners in Calabar for fast, reliable, and affordable errand delivery — groceries, deliveries, pharmacy runs, bills and more.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground shadow-glow hover:bg-accent/90">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer"><Send className="mr-1 h-4 w-4" /> Book on Telegram</a>
            </Button>
            {/* <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/for-runners">Become a Runner <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button> */}
          </div>
        </motion.div>
        <div className="flex justify-center md:justify-end"><HeroIllustration /></div>
      </div>
    </section>
  );
}

const stats = [
  { label: "Founded", value: "2026" },
  { label: "Verified Runners", value: "5+" },
  { label: "City Served", value: "Calabar" },
  { label: "Average Rating", value: "4.9★" },
];

export function StatsSection() {
  return (
    <section className="border-y border-border bg-muted/30 py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
            <Card className="rounded-2xl border-border bg-background p-5 text-center shadow-soft">
              <p className="text-2xl font-bold text-primary sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{s.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const steps = [
  { icon: Receipt, title: "Request an Errand", desc: "Tell us what you need picked up or delivered on Telegram." },
  { icon: Users, title: "Get Matched", desc: "We find the best runner near you in seconds." },
  { icon: MapPin, title: "Track in Real-time", desc: "See your runner on the map as they move." },
  { icon: CheckCircle2, title: "Delivered", desc: "Your errand is completed safely and on time." },
];

export function HowItWorksSection() {
  return (
    <section className="py-24" id="how">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">How it works</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Simple. Fast. Reliable.</h2>
        <p className="mt-3 text-muted-foreground">Get your errands done in 4 easy steps.</p>
        <div className="relative mt-14 grid gap-8 md:grid-cols-4">
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block" />
          {steps.map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="relative">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-background text-primary shadow-soft"><s.icon className="h-6 w-6" /></div>
              <h3 className="mt-5 text-base font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const places = ["Watt Market", "UNICAL", "Marian Market", "Calabar Mall", "Tinapa Resort", "Airport", "State Secretariat", "Federal Housing", "Mary Slessor Ave", "Calabar South"];

export function LocationsSection() {
  return (
    <section className="bg-muted/30 py-20">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Popular locations in Calabar</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">We run anywhere in Calabar</h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {places.map((p) => (
            <span key={p} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium shadow-soft transition hover:-translate-y-0.5 hover:shadow-elevated">
              <MapPin className="h-3.5 w-3.5 text-accent" /> {p}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const services = [
  { icon: Truck, title: "Food Delivery", desc: "Restaurant meals, local foods and more." },
  { icon: ShoppingBasket, title: "Grocery Shopping", desc: "Fresh groceries and household essentials." },
  { icon: Package, title: "Package Delivery", desc: "Documents, parcels and everything in between." },
  { icon: Pill, title: "Pharmacy & Medical Runs", desc: "Prescriptions, refills, lab pickups." },
  { icon: Receipt, title: "Bill Payments", desc: "NEPA, DSTV, water bills — skip the queue, we handle it." },
  { icon: Sparkles, title: "Custom Errands", desc: "Anything else you need done — we'll handle it." },
];

export function ServicesSection() {
  return (
    <section className="py-24" id="services">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our services</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">What we can do for you</h2>
          <p className="mt-3 text-muted-foreground">From food to packages, groceries to documents, we've got you covered.</p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <Card className="group h-full rounded-2xl border-border bg-background p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-elevated">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><s.icon className="h-6 w-6" /></div>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                <Link to="/services" className="mt-5 inline-flex items-center text-sm font-medium text-primary">Learn more <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" /></Link>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: ShieldCheck, title: "Verified Runners", desc: "All runners are ID-verified through background and identity checks." },
  { icon: MapPin, title: "Real-time Tracking", desc: "Track your errand from pickup to drop-off live on Telegram." },
  { icon: Lock, title: "Secure & Flexible Payments", desc: "Multiple payment options including cash on delivery." },
  { icon: Zap, title: "Lightning Fast", desc: "Average completion time under 90 minutes city-wide." },
];

export function WhyUsSection() {
  return (
    <section className="bg-muted/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Why choose AbegRun</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Trusted by Calabar</h2>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Card key={f.title} className="rounded-2xl border-border bg-background p-6 shadow-soft">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><f.icon className="h-5 w-5" /></div>
              <h3 className="mt-5 text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const fallbackTestimonials = [
  { name: "Adaeze O.", role: "Student at UNICAL", quote: "AbegRun saved my time every week. Got my groceries delivered in 45 minutes and the runner was super professional.", rating: 5, avatar_url: null as string | null },
  { name: "Tunde A.", role: "Business owner", quote: "I ran my errand dispatch through AbegRun and the tracking on Telegram is excellent and professional.", rating: 5, avatar_url: null },
  { name: "Grace E.", role: "Mum of 3", quote: "I'll pay AbegRun over going to Watt Market myself. They get it right every single time.", rating: 5, avatar_url: null },
];

export function TestimonialsSection() {
  const { data: rows = [] } = useQuery({
    queryKey: ["public-testimonials"],
    queryFn: async () => {
      const { data } = await supabase
        .from("testimonials")
        .select("name, role, quote, rating, avatar_url")
        .eq("active", true)
        .order("order_index", { ascending: true })
        .limit(9);
      return data ?? [];
    },
  });
  const items = rows.length ? rows : fallbackTestimonials;
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Testimonials</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Loved across the city</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((t, i) => (
            <motion.div key={`${t.name}-${i}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Card className="h-full rounded-2xl border-border bg-background p-7 shadow-soft">
                <Quote className="h-6 w-6 text-accent" />
                <div className="mt-3 flex gap-0.5">{Array.from({ length: Math.round(Number(t.rating) || 5) }).map((_, k) => <Star key={k} className="h-3.5 w-3.5 fill-accent text-accent" />)}</div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/90">"{t.quote}"</p>
                <div className="mt-6 flex items-center gap-3">
                  {t.avatar_url ? (
                    <img src={t.avatar_url} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">{t.name[0]}</div>
                  )}
                  <div><p className="text-sm font-semibold">{t.name}</p><p className="text-xs text-muted-foreground">{t.role}</p></div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BlogPreviewSection() {
  const { data: posts = [] } = useQuery({
    queryKey: ["public-blog-preview"],
    queryFn: async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id, slug, title, excerpt, cover_url, category, published_at")
        .eq("published", true)
        .order("published_at", { ascending: false })
        .limit(3);
      return data ?? [];
    },
  });

  if (!posts.length) return null;

  return (
    <section className="py-24" id="blog">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">From the blog</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Tips, stories & updates</h2>
          </div>
          <Link to="/blog" className="hidden text-sm font-semibold text-primary hover:underline sm:inline-flex items-center">View all posts <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {posts.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link to="/blog/$slug" params={{ slug: p.slug }} className="group block">
                <Card className="h-full overflow-hidden rounded-2xl border-border bg-background shadow-soft transition hover:-translate-y-1 hover:shadow-elevated">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                    {p.cover_url ? (
                      <img src={p.cover_url} alt={p.title} className="h-full w-full object-cover transition group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground"><Sparkles className="h-6 w-6" /></div>
                    )}
                  </div>
                  <div className="p-6">
                    <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent">{p.category}</span>
                    <h3 className="mt-3 text-lg font-semibold leading-snug group-hover:text-primary">{p.title}</h3>
                    {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>}
                    <p className="mt-4 inline-flex items-center text-sm font-medium text-primary">Read more <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" /></p>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 text-center sm:hidden">
          <Link to="/blog" className="text-sm font-semibold text-primary">View all posts →</Link>
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className="px-4 pb-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground shadow-elevated transition duration-500 hover:shadow-2xl sm:px-14"
      >
        <motion.div
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/30 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10 blur-3xl"
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">Ready to get started?</h2>
          <p className="mt-4 text-primary-foreground/80">Join Calabar residents who trust AbegRun for their everyday errands.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground transition hover:-translate-y-0.5 hover:bg-accent/90 hover:shadow-lg">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer"><Send className="mr-1 h-4 w-4" /> Book on Telegram</a>
            </Button>
            {/* <Button asChild size="lg" variant="outline" className="rounded-full border-white/30 bg-transparent text-primary-foreground transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-primary-foreground">
              <Link to="/for-runners">Become a Runner</Link>
            </Button> */}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

