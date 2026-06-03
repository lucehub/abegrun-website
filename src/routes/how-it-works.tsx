import { createFileRoute } from "@tanstack/react-router";
import { MarketingShell, HowItWorksSection, CTASection } from "@/components/marketing/sections";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — AbegRun" },
      { name: "description", content: "Book a runner in seconds. Track them live. Get your errand done. Here's how AbegRun works." },
      { property: "og:title", content: "How AbegRun works" },
      { property: "og:description", content: "Four simple steps from request to delivery." },
    ],
  }),
  component: HowPage,
});

function HowPage() {
  return (
    <MarketingShell>
      <section className="bg-hero py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold sm:text-5xl">How AbegRun works</h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">From request to delivery in 4 simple steps.</p>
        </div>
      </section>
      <HowItWorksSection />
      <CTASection />
    </MarketingShell>
  );
}
