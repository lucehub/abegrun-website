import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Edit, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deletePost, listAdminPosts } from "@/lib/blog.functions";

export const Route = createFileRoute("/admin/content/blog/")({
  head: () => ({ meta: [{ title: "Blog — AbegRun Admin" }] }),
  component: BlogIndex,
});

function BlogIndex() {
  const qc = useQueryClient();
  const list = useServerFn(listAdminPosts);
  const del = useServerFn(deletePost);
  const { data: posts = [], isLoading } = useQuery({ queryKey: ["admin-blog-posts"], queryFn: () => list() });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-blog-posts"] }); toast.success("Post deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card className="rounded-2xl border-border p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Blog posts</h2>
          <p className="text-xs text-muted-foreground">Write and manage blog articles. Drafts stay hidden until published.</p>
        </div>
        <Button asChild className="rounded-xl bg-primary text-primary-foreground">
          <Link to="/admin/content/blog/$id" params={{ id: "new" }}><Plus className="mr-1 h-4 w-4" /> New post</Link>
        </Button>
      </div>

      <div className="mt-5 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <p className="font-medium">{p.title}</p>
                  <p className="text-xs text-muted-foreground">/{p.slug}</p>
                </TableCell>
                <TableCell><span className="rounded-full bg-muted px-2 py-0.5 text-xs">{p.category}</span></TableCell>
                <TableCell>
                  {p.published ? (
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success">Published</span>
                  ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Draft</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(p.updated_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    {p.published && (
                      <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><ExternalLink className="h-4 w-4" /></a>
                    )}
                    <Link to="/admin/content/blog/$id" params={{ id: p.id }} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><Edit className="h-4 w-4" /></Link>
                    <button onClick={() => confirm(`Delete "${p.title}"?`) && delMut.mutate(p.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {(posts.length === 0 || isLoading) && (
              <TableRow><TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">{isLoading ? "Loading…" : "No posts yet. Click \"New post\" to create one."}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
