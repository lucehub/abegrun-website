import { createFileRoute } from "@tanstack/react-router";
import { MarketingShell } from "@/components/marketing/sections";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — AbegRun" },
      { name: "description", content: "The terms governing your use of AbegRun errand services." },
    ],
  }),
  component: TermsPage,
});

const sections = [
  ["1. Acceptance", "By using AbegRun you agree to these terms."],
  ["2. Our Services", "AbegRun is a marketplace connecting customers with independent runners. We are not the employer of runners."],
  ["3. Booking & Confirmation", "Errands are confirmed on Telegram. Prices and ETAs are estimates until confirmed."],
  ["4. Payment", "Payment is collected on completion. Cash, transfer, and Paystack supported."],
  ["5. Cancellation", "Free cancellation before runner departs. ₦500 fee applies after runner departs."],
  ["6. Liability", "AbegRun is liable up to the value of the errand fee for verified service failures."],
  ["7. Runner Independence", "Runners are independent contractors, not AbegRun employees."],
  ["8. Prohibited Use", "Do not use AbegRun for illegal goods, hazardous materials, or harassment."],
  ["9. Amendments", "We may amend these terms; significant changes will be notified in-app."],
  ["10. Contact", "hello@abegrun.com · +234 811 597 6995"],
];

function TermsPage() {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">Terms & Conditions</h1>
        <p className="mt-2 text-sm" style={{ color: "#F5A623" }}>Last updated: May 2026</p>
        <div className="mt-8 space-y-6">
          {sections.map(([t, b]) => (
            <div key={t}>
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="mt-2 text-sm text-foreground/80">{b}</p>
            </div>
          ))}
        </div>
      </article>
    </MarketingShell>
  );
}
