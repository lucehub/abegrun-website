## 1. Fix runner edit + photo upload bugs

**Photo upload (`uploadRunnerPhoto`)**
- Root cause: `btoa(String.fromCharCode(...new Uint8Array(buf)))` blows the call stack on real-world photos (>~100KB), so every upload silently fails.
- Fix the client encoder in `RunnerDialog` to chunk the bytes (loop in 0x8000 slices) before `btoa`, or send as multipart/raw via a `/api/public/runner-photo` server route. Go with the chunked-btoa fix — minimal surface.
- Add a `try/catch` around the upload and surface the server error message in the toast.

**Edit profile save**
- Root cause: zod schema rejects `transport_mode: ""` (enum + literal union is fine, but the dialog defaults to `"walking"` in the `Select` when value is empty, which then writes back `"walking"` for runners that never had one — harmless) and `email: null` fails because the empty-string fallback isn't reached when value is already `null`. The real failure path: `rating` is sent as `Number(runner.rating)` which becomes `NaN` when DB returns a numeric string under some configs.
- Tighten the dialog: omit `rating`/`deliveries` from the partial update payload (admins edit those elsewhere), coerce empties → `null`, and only send fields that actually changed. Also surface the real error in the toast instead of swallowing.

## 2. Replace homepage "Ready to get started?" CTA-grid with a Blog section

- Remove the runner grid block (right column of `CTASection` in `src/components/marketing/sections.tsx`).
- Replace `<CTASection />` in `src/routes/index.tsx` with a new `<BlogPreviewSection />`:
  - Pulls the 3 most recent published posts from the new `blog_posts` table.
  - Card layout: cover image, category chip, title, excerpt, "Read more →".
  - Footer link: "View all posts →" → `/blog`.
- Keep the "Book on Telegram / Become a Runner" CTA as a smaller band above the blog section so the call-to-action isn't lost.

## 3. Add Blog (public + admin CMS with WYSIWYG)

**Database** (new migration)
- `blog_posts`: `id`, `slug` (unique), `title`, `excerpt`, `content_html`, `cover_url`, `category`, `author_name`, `published`, `published_at`, `created_at`, `updated_at`.
- RLS: public can SELECT where `published = true`; admins full CRUD via `has_role`.
- Storage bucket `blog-media` (public) for inline images and cover photos.

**Server functions** (`src/lib/blog.functions.ts`)
- `listPublishedPosts`, `getPostBySlug` (public).
- `listAdminPosts`, `upsertPost`, `deletePost`, `uploadBlogImage` (admin, chunked base64 like the runner fix).

**Public pages**
- Rewrite `src/routes/blog.tsx`: grid of published posts with cover/category/date.
- New `src/routes/blog.$slug.tsx`: full article with rendered HTML, cover, author, share buttons.

**Navigation**
- Add `{ to: "/blog", label: "Blog" }` to `navItems` in `Navbar.tsx` (desktop + mobile) and a Blog link in `Footer.tsx`.

**Admin CMS**
- New tab `Blog` in `admin.content.tsx`.
- `src/routes/admin.content.blog.tsx`: list with status pills, "New post" button.
- `src/routes/admin.content.blog.$id.tsx`: editor with title/slug/excerpt/category/cover/published toggle + **WYSIWYG body** using **TipTap** (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-link`).
  - Toolbar: bold, italic, H2/H3, list, quote, link, image upload (calls `uploadBlogImage`, inserts returned URL).
  - Saves rendered HTML to `content_html`.

## 4. Add Testimonials to CMS

**Database**
- `testimonials`: `id`, `name`, `role`, `quote`, `avatar_url`, `rating`, `order_index`, `active`, timestamps.
- Public SELECT where `active = true`; admin full CRUD.

**Server fns** (`src/lib/testimonials.functions.ts`): `listActiveTestimonials`, `listAdminTestimonials`, `upsertTestimonial`, `deleteTestimonial`.

**Public**: update `TestimonialsSection` in `sections.tsx` to read from DB (fall back to current hardcoded list if empty).

**Admin**: new tab `Testimonials` in `admin.content.tsx` → `admin.content.testimonials.tsx` with table + add/edit dialog (name, role, quote, avatar upload, rating, active toggle, order).

## 5. Admin sidebar
Add `Blog` and `Testimonials` to the Content group's tab strip (already a horizontal sub-nav inside `/admin/content`).

---

### Technical notes
- TipTap is React 19-compatible and tree-shakeable. Renders sanitized HTML server-side via DOMPurify on display (`isomorphic-dompurify`).
- All image uploads route through admin-only server fns that call `supabaseAdmin.storage`, bypassing RLS safely.
- All new public-schema tables include `GRANT` + RLS as per project rules.
- No design tokens, colors, or fonts changed — only structure + content additions.

### Files touched
- New: `src/lib/blog.functions.ts`, `src/lib/testimonials.functions.ts`, `src/components/cms/RichTextEditor.tsx`, `src/routes/blog.$slug.tsx`, `src/routes/admin.content.blog.tsx`, `src/routes/admin.content.blog.$id.tsx`, `src/routes/admin.content.testimonials.tsx`, 2 migrations.
- Edited: `src/lib/runners.functions.ts` (kept), `src/routes/admin.runners.index.tsx` (dialog upload + save fix), `src/components/marketing/sections.tsx` (CTA→Blog, Testimonials from DB), `src/routes/index.tsx`, `src/routes/blog.tsx`, `src/components/marketing/Navbar.tsx`, `src/components/marketing/Footer.tsx`, `src/routes/admin.content.tsx`.
