import { createFileRoute } from "@tanstack/react-router";
import { MarketingShell } from "@/components/marketing/sections";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — AbegRun" },
      { name: "description", content: "How AbegRun collects, uses, and protects your personal information." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-accent-foreground" style={{ color: "#F5A623" }}>Last updated: May 2026</p>
        <div className="prose prose-sm mt-8 max-w-none text-foreground/90">
          <h2 className="mt-8 text-xl font-semibold">1. Introduction</h2>
          <p>AbegRun Errand Services is committed to protecting your personal information.</p>
          <h2 className="mt-6 text-xl font-semibold">2. Information We Collect</h2>
          <p>Name, phone, WhatsApp, email when booking or applying as runner. Location data for runner matching. Payment information via Paystack.</p>
          <h2 className="mt-6 text-xl font-semibold">3. How We Use Your Information</h2>
          <p>To fulfill errands, assign runners, process payments, send notifications, and improve the platform.</p>
          <h2 className="mt-6 text-xl font-semibold">4. Data Sharing</h2>
          <p>Never sold. Shared only with the assigned runner (name + address), Paystack, and legal authorities when required.</p>
          <h2 className="mt-6 text-xl font-semibold">5. Data Security</h2>
          <p>Supabase with encryption and row-level security.</p>
          <h2 className="mt-6 text-xl font-semibold">6. Your Rights</h2>
          <p>Request access, correction, or deletion. Contact: hello@abegrun.com</p>
          <h2 className="mt-6 text-xl font-semibold">7. Cookies</h2>
          <p>Essential cookies only. No ad tracking.</p>
          <h2 className="mt-6 text-xl font-semibold">8. Contact</h2>
          <p>AbegRun Errand Services<br />hello@abegrun.com<br />+234 811 597 6995<br />Calabar, Cross River State, Nigeria</p>
        </div>
      </article>
    </MarketingShell>
  );
}
