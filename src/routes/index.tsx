import { createFileRoute } from "@tanstack/react-router";
import {
  MarketingShell, HeroSection, StatsSection, HowItWorksSection,
  LocationsSection, ServicesSection, WhyUsSection, TestimonialsSection, BlogPreviewSection, CTASection,
} from "@/components/marketing/sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AbegRun — Calabar's First Errand Service" },
      { name: "description", content: "AbegRun is Calabar's first on-demand errand service. Groceries, deliveries, pharmacy runs, bill payments — done same day by trusted local runners." },
      { property: "og:title", content: "AbegRun — Calabar's First Errand Service" },
      { property: "og:description", content: "Trusted local runners for groceries, deliveries, pharmacy runs and bill payments in Calabar." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <MarketingShell>
      <HeroSection />
      <StatsSection />
      <HowItWorksSection />
      <LocationsSection />
      <ServicesSection />
      <WhyUsSection />
      <TestimonialsSection />
      <BlogPreviewSection />
      <CTASection />

    </MarketingShell>
  );
}
