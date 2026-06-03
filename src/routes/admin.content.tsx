import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Home, Layers, Scale, HelpCircle, Newspaper, MessageSquareQuote } from "lucide-react";
import { PageHeader } from "@/components/admin/parts";

export const Route = createFileRoute("/admin/content")({
  head: () => ({ meta: [{ title: "Content — AbegRun Admin" }] }),
  component: ContentLayout,
});

const tabs: { to: string; label: string; icon: typeof Home; exact?: boolean }[] = [
  { to: "/admin/content", label: "Homepage", icon: Home, exact: true },
  { to: "/admin/content/pages", label: "Pages", icon: Layers },
  { to: "/admin/content/blog", label: "Blog", icon: Newspaper },
  { to: "/admin/content/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { to: "/admin/content/faq", label: "FAQ", icon: HelpCircle },
  { to: "/admin/content/legal", label: "Legal", icon: Scale },
];

function ContentLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="space-y-6">
      <PageHeader title="Content" subtitle="Edit homepage copy, marketing pages, FAQs and legal documents." />
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((t) => {
          const active = t.exact ? path === t.to : path.startsWith(t.to);
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                active ? "bg-accent/15 text-foreground shadow-soft" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              style={active ? { color: "#0A3D22" } : undefined}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </Link>
          );
        })}
      </div>
      <Outlet />
    </div>
  );
}


