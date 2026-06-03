import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { ArrowRight, Calendar, Search } from "lucide-react";
import { MarketingShell } from "@/components/marketing/sections";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { listPublishedPosts } from "@/lib/blog.functions";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog — AbegRun" },
      { name: "description", content: "Stories, tips, and updates from AbegRun — Calabar's first on-demand errand service." },
      { property: "og:title", content: "Blog — AbegRun" },
      { property: "og:description", content: "Runner spotlights, customer tips, and behind-the-scenes updates." },
    ],
  }),
  component: BlogPage,
});

const PAGE_SIZE = 9;

function BlogPage() {
  const list = useServerFn(listPublishedPosts);
  const { data: posts = [], isLoading } = useQuery({ queryKey: ["public-blog-posts"], queryFn: () => list() });

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.category && set.add(p.category));
    return ["all", ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return posts.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!term) return true;
      return (
        p.title.toLowerCase().includes(term) ||
        (p.excerpt ?? "").toLowerCase().includes(term) ||
        (p.author_name ?? "").toLowerCase().includes(term)
      );
    });
  }, [posts, q, cat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const resetPage = (fn: () => void) => { fn(); setPage(1); };

  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">AbegRun Blog</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Stories from the streets of Calabar</h1>
          <p className="mt-4 text-muted-foreground">Runner spotlights, customer tips, and updates from the team.</p>
        </header>

        {/* Filters */}
        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => resetPage(() => setQ(e.target.value))} placeholder="Search posts…" className="pl-9" />
          </div>
          <div className="-mx-1 flex flex-wrap gap-2 overflow-x-auto px-1">
            {categories.map((c) => (
              <button key={c} onClick={() => resetPage(() => setCat(c))}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Loading posts…</p>
          ) : pageItems.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">No posts match your filters.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {pageItems.map((p) => (
                <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="group">
                  <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-border shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-elevated">
                    <div className="overflow-hidden">
                      {p.cover_url ? (
                        <img src={p.cover_url} alt={p.title} className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="aspect-[16/10] w-full bg-gradient-to-br from-primary/15 to-accent/15" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="self-start rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#0A3D22" }}>{p.category}</span>
                      <h2 className="mt-3 line-clamp-2 text-lg font-bold leading-snug transition group-hover:text-primary">{p.title}</h2>
                      {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>}
                      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {p.published_at ? new Date(p.published_at).toLocaleDateString() : "—"}</span>
                        <span className="inline-flex items-center gap-1 font-medium text-primary">Read <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" /></span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={current === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)}
                  className={`h-9 min-w-9 rounded-md px-3 text-sm transition ${current === n ? "bg-primary text-primary-foreground" : "border border-border hover:border-primary/50"}`}>
                  {n}
                </button>
              ))}
              <Button variant="outline" size="sm" disabled={current === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
            </div>
          )}
        </div>
      </section>
    </MarketingShell>
  );
}
