import { createFileRoute } from "@tanstack/react-router";
import { MarketingShell, CTASection } from "@/components/marketing/sections";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — AbegRun" },
      { name: "description", content: "AbegRun is a Calabar-born errand delivery startup making everyday tasks effortless for thousands of residents and businesses." },
      { property: "og:title", content: "About AbegRun" },
      { property: "og:description", content: "Built in Calabar, for Calabar." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <MarketingShell>
      <section className="bg-hero py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold sm:text-5xl">Built in Calabar, for Calabar.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            We started AbegRun because errands shouldn't take half your day. Today we power thousands of deliveries every week — fast, fair, and always reliable.
          </p>
        </div>
      </section>
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { v: "2024", l: "Founded" },
            { v: "8,000+", l: "Errands completed" },
            { v: "300+", l: "Verified runners" },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border border-border bg-background p-8 text-center shadow-soft">
              <p className="text-4xl font-bold text-primary">{s.v}</p>
              <p className="mt-2 text-sm text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </section>
      <CTASection />
    </MarketingShell>
  );
}
