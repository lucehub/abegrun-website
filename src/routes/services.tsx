import { createFileRoute } from "@tanstack/react-router";
import { MarketingShell, ServicesSection, CTASection } from "@/components/marketing/sections";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — AbegRun" },
      { name: "description", content: "Food delivery, grocery shopping, package delivery, bill payments and custom errands across Calabar." },
      { property: "og:title", content: "Services — AbegRun" },
      { property: "og:description", content: "Everything you need delivered. Anywhere in Calabar." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <MarketingShell>
      <section className="bg-hero py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold sm:text-5xl">Everything you need, delivered</h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">From hot meals to documents, our runners get it done.</p>
        </div>
      </section>
      <ServicesSection />
      <CTASection />
    </MarketingShell>
  );
}
