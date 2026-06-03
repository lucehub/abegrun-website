import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/sections";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — AbegRun | Calabar's First Errand Service" },
      { name: "description", content: "Answers to common questions about AbegRun errand delivery in Calabar — for customers and runners." },
    ],
  }),
  component: FaqPage,
});

const defaultCustomer = [
  { q: "How do I book an errand?", a: "Open AbegRun on Telegram by searching @AbegRunBot. Tell us what you need, pickup and drop-off, and we assign a runner within minutes." },
  { q: "How much does an errand cost?", a: "Prices start from ₦700 depending on errand type and distance. You see the price before confirming. No hidden fees." },
  { q: "How long does it take?", a: "Most errands completed in 1–3 hours. Express errands under 1 hour with a small surcharge." },
  { q: "What areas do you cover?", a: "Calabar Municipality, UNICAL Area, Calabar South, State Secretariat, Federal Housing, and Watt Market Area. Uyo coming soon." },
  { q: "How do I pay?", a: "Cash on delivery, bank transfer, or Paystack. Payment collected only after errand is fully completed." },
  { q: "What if my runner doesn't show up?", a: "Contact us immediately on WhatsApp +234 811 597 6995. We will reassign a new runner or issue a full refund." },
  { q: "Can I track my runner?", a: "Yes — track in real-time through the AbegRun Telegram Mini App." },
  { q: "What if I'm not satisfied?", a: "Report within 24 hours. We investigate and resolve. Refunds available for valid complaints." },
  { q: "Is my information safe?", a: "We never share your details outside your assigned runner. See our Privacy Policy for full details." },
  { q: "Do you operate on weekends?", a: "Yes — 7 days a week, 8am to 8pm." },
];

const defaultRunner = [
  { q: "How do I become a runner?", a: "Fill the application form on our For Runners page. We contact you within 24 hours for verification." },
  { q: "How much can I earn?", a: "Runners earn 70% of every errand fee. 5 errands daily = ₦3,500–₦7,000/day." },
  { q: "When do I get paid?", a: "Every Friday by 6pm directly to your bank account. No delays." },
  { q: "What do I need to start?", a: "Smartphone with Telegram, valid government ID, based in Calabar/Uyo." },
  { q: "Is there a registration fee?", a: "No — joining AbegRun is completely free." },
  { q: "How many errands will I get?", a: "Depends on zone and availability. Active runners average 3–8 errands daily." },
  { q: "What if I have a problem during errand?", a: "Contact AbegRun dispatch immediately via WhatsApp. We support runners always." },
  { q: "Can I choose which errands to accept?", a: "Yes — you are an independent contractor. You can accept or decline any errand." },
  { q: "What happens if I cancel?", a: "Canceling after accepting affects your performance score. Communicate issues early." },
  { q: "How do I quit AbegRun?", a: "Stop anytime with 48 hours notice. Pending earnings paid on next Friday." },
];

function FaqPage() {
  const [search, setSearch] = useState("");
  const { data: live } = useQuery({
    queryKey: ["public-faqs"],
    queryFn: async () => {
      const { data } = await supabase.from("faqs").select("*").eq("active", true).order("order_index");
      return data ?? [];
    },
  });

  const customer = useMemo(() => {
    const fromDb = (live ?? []).filter((f) => f.category === "customer").map((f) => ({ q: f.question, a: f.answer }));
    return fromDb.length ? fromDb : defaultCustomer;
  }, [live]);
  const runner = useMemo(() => {
    const fromDb = (live ?? []).filter((f) => f.category === "runner").map((f) => ({ q: f.question, a: f.answer }));
    return fromDb.length ? fromDb : defaultRunner;
  }, [live]);

  const filter = (list: { q: string; a: string }[]) =>
    search ? list.filter((i) => (i.q + " " + i.a).toLowerCase().includes(search.toLowerCase())) : list;

  return (
    <MarketingShell>
      <section className="bg-hero py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <span className="inline-flex rounded-full bg-success/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-success">Frequently Asked Questions</span>
          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Got Questions? We've Got Answers.</h1>
          <div className="relative mx-auto mt-8 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions..." className="h-12 rounded-full pl-10" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">For Customers</p>
        <Card className="mt-4 rounded-2xl border-border p-4 shadow-soft">
          <Accordion type="single" collapsible className="w-full">
            {filter(customer).map((item, i) => (
              <AccordionItem key={i} value={`c-${i}`}>
                <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>

        <p className="mt-10 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">For Runners</p>
        <Card className="mt-4 rounded-2xl border-border p-4 shadow-soft">
          <Accordion type="single" collapsible className="w-full">
            {filter(runner).map((item, i) => (
              <AccordionItem key={i} value={`r-${i}`}>
                <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>

        <Card className="mt-12 rounded-3xl bg-primary p-8 text-center text-primary-foreground shadow-elevated">
          <h2 className="text-2xl font-bold">Still have questions?</h2>
          <Button asChild className="mt-4 rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
            <a href="https://wa.me/2348115976995" target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-1 h-4 w-4" /> Chat on WhatsApp</a>
          </Button>
        </Card>
      </section>
    </MarketingShell>
  );
}
