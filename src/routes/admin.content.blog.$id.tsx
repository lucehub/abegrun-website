import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, useParams, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RichTextEditor } from "@/components/cms/RichTextEditor";
import { getAdminPost, upsertPost, uploadBlogImage } from "@/lib/blog.functions";
import { fileToBase64 } from "@/lib/file-encoding";

export const Route = createFileRoute("/admin/content/blog/$id")({
  head: () => ({ meta: [{ title: "Edit post — AbegRun Admin" }] }),
  component: BlogEditor,
});

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160);
}

type Values = {
  slug: string; title: string; excerpt: string; content_html: string;
  cover_url: string; category: string; author_name: string; published: boolean;
};

const empty: Values = { slug: "", title: "", excerpt: "", content_html: "", cover_url: "", category: "general", author_name: "AbegRun Team", published: false };

function BlogEditor() {
  const { id } = useParams({ from: "/admin/content/blog/$id" });
  const isNew = id === "new";
  const navigate = useNavigate();
  const get = useServerFn(getAdminPost);
  const save = useServerFn(upsertPost);
  const uploadImg = useServerFn(uploadBlogImage);

  const { data: post, isLoading } = useQuery({
    queryKey: ["admin-blog-post", id],
    queryFn: () => get({ data: { id } }),
    enabled: !isNew,
  });

  const [values, setValues] = useState<Values>(empty);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [touchedSlug, setTouchedSlug] = useState(false);

  useEffect(() => {
    if (post) {
      setValues({
        slug: post.slug, title: post.title, excerpt: post.excerpt ?? "",
        content_html: post.content_html ?? "", cover_url: post.cover_url ?? "",
        category: post.category, author_name: post.author_name, published: post.published,
      });
      setTouchedSlug(true);
    }
  }, [post]);

  const saveMut = useMutation({
    mutationFn: () => save({ data: isNew
      ? { ...values, excerpt: values.excerpt || null, cover_url: values.cover_url || null }
      : { id, ...values, excerpt: values.excerpt || null, cover_url: values.cover_url || null }
    }),
    onSuccess: (row) => {
      toast.success(isNew ? "Post created" : "Post saved");
      if (isNew) navigate({ to: "/admin/content/blog/$id", params: { id: row.id } });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleCover = async (file: File) => {
    if (file.size > 8 * 1024 * 1024) { toast.error("Max 8 MB"); return; }
    setUploadingCover(true);
    try {
      const b64 = await fileToBase64(file);
      const { url } = await uploadImg({ data: { file_name: file.name, content_type: file.type || "image/jpeg", data_base64: b64 } });
      setValues((v) => ({ ...v, cover_url: url }));
      toast.success("Cover uploaded");
    } catch (e: any) { toast.error(e?.message ?? "Upload failed"); }
    finally { setUploadingCover(false); }
  };

  if (!isNew && isLoading) return <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>;

  return (
    <div className="space-y-5">
      <Link to="/admin/content/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to posts</Link>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input className="rounded-xl" value={values.title} onChange={(e) => {
                  const title = e.target.value;
                  setValues((v) => ({ ...v, title, slug: touchedSlug ? v.slug : slugify(title) }));
                }} placeholder="A catchy article title" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input className="rounded-xl" value={values.slug} onChange={(e) => { setTouchedSlug(true); setValues({ ...values, slug: slugify(e.target.value) }); }} placeholder="my-post" />
                <p className="text-xs text-muted-foreground">URL: /blog/{values.slug || "..."}</p>
              </div>
              <div className="space-y-2">
                <Label>Excerpt</Label>
                <Textarea className="rounded-xl" rows={2} value={values.excerpt} onChange={(e) => setValues({ ...values, excerpt: e.target.value })} placeholder="Short summary shown on the blog listing" />
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <Label className="mb-2 block">Content</Label>
            <RichTextEditor value={values.content_html} onChange={(html) => setValues((v) => ({ ...v, content_html: html }))} placeholder="Write your post… Use the toolbar to format and add images." />
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Publish</p>
                <p className="text-xs text-muted-foreground">Visible on the public blog.</p>
              </div>
              <Switch checked={values.published} onCheckedChange={(v) => setValues({ ...values, published: v })} />
            </div>
            <Button className="mt-4 w-full rounded-xl bg-primary text-primary-foreground" disabled={saveMut.isPending || !values.title || !values.slug} onClick={() => saveMut.mutate()}>
              {saveMut.isPending ? "Saving…" : "Save post"}
            </Button>
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <Label className="mb-2 block">Cover image</Label>
            {values.cover_url ? (
              <img src={values.cover_url} alt="" className="aspect-video w-full rounded-xl object-cover" />
            ) : (
              <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">No cover</div>
            )}
            <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-sm hover:bg-muted">
              <Upload className="h-4 w-4" /> {uploadingCover ? "Uploading…" : "Upload cover"}
              <input type="file" accept="image/*" className="hidden" disabled={uploadingCover} onChange={(e) => e.target.files?.[0] && handleCover(e.target.files[0])} />
            </label>
            {values.cover_url && (
              <button onClick={() => setValues({ ...values, cover_url: "" })} className="mt-2 text-xs text-destructive hover:underline">Remove cover</button>
            )}
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft">
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input className="rounded-xl" value={values.category} onChange={(e) => setValues({ ...values, category: e.target.value })} placeholder="general" />
              </div>
              <div className="space-y-2">
                <Label>Author</Label>
                <Input className="rounded-xl" value={values.author_name} onChange={(e) => setValues({ ...values, author_name: e.target.value })} />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
