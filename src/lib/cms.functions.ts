import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function ensureAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (error || !data) throw new Error("Admin access required");
}

// ------------ CMS content (page/key/value JSON) ------------

export const listCmsContent = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ page: z.string().min(1).max(60) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("cms_content").select("*").eq("page", data.page).order("key");
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const upsertCmsContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    page: z.string().min(1).max(60),
    key: z.string().min(1).max(120),
    value: z.any(),
  }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: existing } = await context.supabase
      .from("cms_content").select("id").eq("page", data.page).eq("key", data.key).maybeSingle();
    if (existing) {
      const { data: updated, error } = await context.supabase
        .from("cms_content").update({ value: data.value }).eq("id", existing.id).select("*").single();
      if (error) throw new Error(error.message);
      return updated;
    }
    const { data: created, error } = await context.supabase
      .from("cms_content").insert({ page: data.page, key: data.key, value: data.value }).select("*").single();
    if (error) throw new Error(error.message);
    return created;
  });

// ------------ FAQs ------------

export const listFaqs = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("faqs").select("*").order("category").order("order_index");
  if (error) throw new Error(error.message);
  return data ?? [];
});

const faqSchema = z.object({
  question: z.string().min(2).max(300),
  answer: z.string().min(2).max(4000),
  category: z.string().min(1).max(60),
  order_index: z.number().int().min(0).max(9999),
  active: z.boolean(),
});

export const upsertFaq = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid().optional() }).merge(faqSchema).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    if (data.id) {
      const { id, ...patch } = data;
      const { data: row, error } = await context.supabase
        .from("faqs").update(patch).eq("id", id).select("*").single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("faqs").insert(data).select("*").single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteFaq = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("faqs").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
