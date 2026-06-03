import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import DOMPurify from "isomorphic-dompurify";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Calendar, Clock, User, Share2, Twitter, Facebook, Linkedin, Link as LinkIcon, MessageCircle } from "lucide-react";
import { MarketingShell } from "@/components/marketing/sections";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPostBySlug, listPublishedPosts } from "@/lib/blog.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/blog/$slug")({
  head: () => ({ meta: [{ title: "Article — AbegRun Blog" }] }),
  component: BlogPostPage,
});

function readingTime(html: string) {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function BlogPostPage() {
  const { slug } = useParams({ from: "/blog/$slug" });
  const getPost = useServerFn(getPostBySlug);
  const listAll = useServerFn(listPublishedPosts);
  const { data: post, isLoading } = useQuery({ queryKey: ["public-blog-post", slug], queryFn: () => getPost({ data: { slug } }) });
  const { data: all = [] } = useQuery({ queryKey: ["public-blog-posts"], queryFn: () => listAll() });

  const contentRef = useRef<HTMLDivElement>(null);
  const [toc, setToc] = useState<{ id: string; text: string; level: number }[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  const cleanHtml = useMemo(() => {
    if (!post?.content_html) return "";
    return DOMPurify.sanitize(post.content_html, { USE_PROFILES: { html: true } });
  }, [post?.content_html]);

  // Inject ids on headings and build TOC after render
  useEffect(() => {
    if (!contentRef.current) return;
    const headings = Array.from(contentRef.current.querySelectorAll("h2, h3")) as HTMLElement[];
    const items = headings.map((h, i) => {
      const text = h.textContent ?? `Section ${i + 1}`;
      const id = `h-${i}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}`;
      h.id = id;
      h.style.scrollMarginTop = "96px";
      return { id, text, level: h.tagName === "H2" ? 2 : 3 };
    });
    setToc(items);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveId(e.target.id); });
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [cleanHtml]);

  const url = typeof window !== "undefined" ? window.location.href : "";
  const share = (kind: "twitter" | "facebook" | "linkedin" | "copy") => {
    const t = encodeURIComponent(post?.title ?? "");
    const u = encodeURIComponent(url);
    if (kind === "copy") { navigator.clipboard.writeText(url).then(() => toast.success("Link copied")); return; }
    const map = {
      twitter: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    } as const;
    window.open(map[kind], "_blank", "noopener");
  };

  if (isLoading) return <MarketingShell><div className="py-24 text-center text-sm text-muted-foreground">Loading…</div></MarketingShell>;
  if (!post) return (
    <MarketingShell>
      <div className="py-24 text-center">
        <p className="text-sm text-muted-foreground">Post not found.</p>
        <Link to="/blog" className="mt-4 inline-flex items-center gap-1 text-sm text-primary hover:underline"><ArrowLeft className="h-4 w-4" /> Back to blog</Link>
      </div>
    </MarketingShell>
  );

  const minutes = readingTime(cleanHtml);
  const related = all.filter((p) => p.id !== post.id && p.category === post.category).slice(0, 3);
  const fallbackRelated = related.length === 0 ? all.filter((p) => p.id !== post.id).slice(0, 3) : related;

  return (
    <MarketingShell>
      <article className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All posts</Link>

        {post.cover_url && (
          <div className="mt-6 overflow-hidden rounded-3xl">
            <img src={post.cover_url} alt={post.title} className="aspect-[21/9] w-full object-cover transition duration-700 hover:scale-[1.02]" />
          </div>
        )}

        <header className="mx-auto mt-8 max-w-3xl text-center">
          <span className="inline-block rounded-full bg-accent/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#0A3D22" }}>{post.category}</span>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{post.author_name}</span>
            <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{minutes} min read</span>
          </div>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)_220px]">
          {/* TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">On this page</p>
              <nav className="mt-3 space-y-2 border-l border-border pl-3 text-sm">
                {toc.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No sections</p>
                ) : toc.map((t) => (
                  <a key={t.id} href={`#${t.id}`}
                    className={`block transition hover:text-foreground ${activeId === t.id ? "font-semibold text-primary" : "text-muted-foreground"} ${t.level === 3 ? "pl-3 text-xs" : ""}`}>
                    {t.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Body */}
          <div ref={contentRef} className="prose prose-sm sm:prose-base max-w-none prose-headings:scroll-mt-24" dangerouslySetInnerHTML={{ __html: cleanHtml }} />

          {/* Share rail */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"><Share2 className="mr-1 inline h-3 w-3" />Share</p>
              <div className="flex flex-col gap-2">
                <button onClick={() => share("twitter")} aria-label="Share on Twitter" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition hover:-translate-y-0.5 hover:border-primary hover:text-primary"><Twitter className="h-4 w-4" /></button>
                <button onClick={() => share("facebook")} aria-label="Share on Facebook" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition hover:-translate-y-0.5 hover:border-primary hover:text-primary"><Facebook className="h-4 w-4" /></button>
                <button onClick={() => share("linkedin")} aria-label="Share on LinkedIn" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition hover:-translate-y-0.5 hover:border-primary hover:text-primary"><Linkedin className="h-4 w-4" /></button>
                <button onClick={() => share("copy")} aria-label="Copy link" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition hover:-translate-y-0.5 hover:border-primary hover:text-primary"><LinkIcon className="h-4 w-4" /></button>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile share */}
        <div className="mt-10 flex items-center justify-center gap-3 lg:hidden">
          <button onClick={() => share("twitter")} aria-label="Share on Twitter" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border"><Twitter className="h-4 w-4" /></button>
          <button onClick={() => share("facebook")} aria-label="Share on Facebook" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border"><Facebook className="h-4 w-4" /></button>
          <button onClick={() => share("linkedin")} aria-label="Share on LinkedIn" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border"><Linkedin className="h-4 w-4" /></button>
          <button onClick={() => share("copy")} aria-label="Copy link" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border"><LinkIcon className="h-4 w-4" /></button>
        </div>

        {/* Author */}
        <section className="mx-auto mt-14 max-w-3xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary"><User className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-semibold">{post.author_name}</p>
              <p className="text-xs text-muted-foreground">Writing for AbegRun — Calabar's first errand service.</p>
            </div>
          </div>
        </section>

        {/* Related */}
        {fallbackRelated.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold">Related posts</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {fallbackRelated.map((p) => (
                <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="group">
                  <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-border transition duration-300 hover:-translate-y-1 hover:shadow-elevated">
                    {p.cover_url ? (
                      <img src={p.cover_url} alt={p.title} className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="aspect-[16/10] w-full bg-gradient-to-br from-primary/15 to-accent/15" />
                    )}
                    <div className="flex flex-1 flex-col p-4">
                      <span className="self-start rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#0A3D22" }}>{p.category}</span>
                      <h3 className="mt-2 line-clamp-2 text-base font-semibold group-hover:text-primary">{p.title}</h3>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Comments placeholder */}
        <section className="mx-auto mt-16 max-w-3xl rounded-2xl border border-dashed border-border p-8 text-center">
          <MessageCircle className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold">Join the conversation</p>
          <p className="mt-1 text-xs text-muted-foreground">Comments are coming soon. Reach us on Telegram in the meantime.</p>
          <Button asChild className="mt-4" size="sm"><a href="https://t.me/AbegRunBot" target="_blank" rel="noopener">Open in Telegram</a></Button>
        </section>

        {/* CTA */}
        <section className="mt-16 overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 p-10 text-center text-primary-foreground shadow-elevated">
          <h2 className="text-3xl font-bold">Need an errand done today?</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/90">Book a trusted runner in Calabar in under 2 minutes — right from Telegram.</p>
          <Button asChild size="lg" variant="secondary" className="mt-6 transition hover:-translate-y-0.5 hover:shadow-elegant">
            <a href="https://t.me/AbegRunBot" target="_blank" rel="noopener">Open in Telegram <ArrowRight className="ml-1 h-4 w-4" /></a>
          </Button>
        </section>
      </article>
    </MarketingShell>
  );
}
