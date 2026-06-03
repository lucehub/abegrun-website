import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const runnerStatusSchema = z.enum(["pending", "active", "inactive", "approved", "suspended", "banned"]);

const runnerProfileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(32),
  email: z.string().trim().email().max(160).nullable().optional().or(z.literal("")),
  whatsapp: z.string().trim().max(32).nullable().optional().or(z.literal("")),
  zone: z.string().trim().max(120).nullable().optional().or(z.literal("")),
  bio: z.string().trim().max(600).nullable().optional().or(z.literal("")),
  photo_url: z.string().trim().max(500).nullable().optional().or(z.literal("")),
  transport_mode: z.enum(["walking", "keke", "bike", "car"]).nullable().optional().or(z.literal("")),
  rating: z.number().min(0).max(5).optional(),
  deliveries: z.number().int().min(0).optional(),
  total_earned: z.number().min(0).optional(),
  completion_rate: z.number().min(0).max(100).optional(),
  joined_at: z.string().optional(),
  status: runnerStatusSchema.optional(),
  is_public: z.boolean().optional(),
  is_verified: z.boolean().optional(),
});

const runnerDocumentStatusSchema = z.enum(["pending", "verified", "rejected"]);

const runnerDocumentUploadSchema = z.object({
  runner_id: z.string().uuid(),
  document_type: z.string().trim().min(2).max(80),
  file_name: z.string().min(1).max(180),
  content_type: z.string().min(3).max(100),
  file_size: z.number().int().min(1).max(5 * 1024 * 1024),
  data_base64: z.string().min(10).max(10_000_000),
});

function cleanEmpty<T extends Record<string, any>>(obj: T): T {
  const out: any = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === "") out[k] = null; else out[k] = v;
  }
  return out;
}

async function ensureAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Error("Admin access required");
}

export const listAdminRunners = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("runners").select("*").order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getAdminRunner = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: runner, error } = await context.supabase
      .from("runners").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    return runner;
  });

export const createRunnerProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => runnerProfileSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: runner, error } = await context.supabase
      .from("runners").insert(cleanEmpty(data)).select("*").single();
    if (error) throw new Error(error.message);
    return runner;
  });

export const updateRunnerProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).merge(runnerProfileSchema.partial()).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { id, ...patch } = data;
    const { data: runner, error } = await context.supabase
      .from("runners").update(cleanEmpty(patch)).eq("id", id).select("*").single();
    if (error) throw new Error(error.message);
    return runner;
  });

export const setRunnerModerationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({
      id: z.string().uuid(),
      action: z.enum(["approve", "activate", "suspend", "ban", "unban"]),
    }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const patch =
      data.action === "approve" || data.action === "activate"
        ? { status: "active", is_verified: true, is_public: true, ban_reason: null, ban_notes: null, ban_type: null, ban_until: null }
        : data.action === "suspend"
          ? { status: "inactive", is_public: false }
          : data.action === "unban"
            ? { status: "active", is_public: true, ban_reason: null, ban_notes: null, ban_type: null, ban_until: null }
            : { status: "banned", is_verified: false, is_public: false };
    const { data: runner, error } = await context.supabase
      .from("runners").update(patch).eq("id", data.id).select("*").single();
    if (error) throw new Error(error.message);
    return runner;
  });

export const banRunner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    id: z.string().uuid(),
    ban_reason: z.string().min(2).max(120),
    ban_notes: z.string().max(600).optional(),
    ban_type: z.enum(["temporary", "permanent"]),
    duration_days: z.number().int().min(1).max(365).optional(),
  }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const until = data.ban_type === "temporary" && data.duration_days
      ? new Date(Date.now() + data.duration_days * 86400_000).toISOString() : null;
    const { data: runner, error } = await context.supabase
      .from("runners").update({
        status: "banned", is_public: false, is_verified: false,
        ban_reason: data.ban_reason, ban_notes: data.ban_notes ?? null,
        ban_type: data.ban_type, ban_until: until,
      }).eq("id", data.id).select("*").single();
    if (error) throw new Error(error.message);
    return runner;
  });

export const deleteRunner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), runner_id: z.string() }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: existing } = await context.supabase
      .from("runners").select("runner_id").eq("id", data.id).maybeSingle();
    if (!existing || existing.runner_id !== data.runner_id) {
      throw new Error("Confirmation ID mismatch");
    }
    const { error } = await context.supabase.from("runners").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listRunnerDocuments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ runner_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: docs, error } = await context.supabase
      .from("runner_documents")
      .select("*")
      .eq("runner_id", data.runner_id)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return docs ?? [];
  });

export const uploadRunnerDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => runnerDocumentUploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    if (!/^image\/(png|jpe?g|webp)$/.test(data.content_type) && data.content_type !== "application/pdf") {
      throw new Error("Upload a PNG, JPG, WebP or PDF file");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ext = (data.file_name.split(".").pop() ?? "file").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${data.runner_id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const bytes = Uint8Array.from(atob(data.data_base64), (c) => c.charCodeAt(0));
    const { error: uploadError } = await supabaseAdmin.storage.from("runner-documents").upload(path, bytes, {
      contentType: data.content_type,
      upsert: false,
    });
    if (uploadError) throw new Error(uploadError.message);
    const { data: doc, error } = await context.supabase
      .from("runner_documents")
      .insert({
        runner_id: data.runner_id,
        document_type: data.document_type,
        file_path: path,
        file_name: data.file_name,
        content_type: data.content_type,
        file_size: data.file_size,
        uploaded_by: context.userId,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return doc;
  });

export const getRunnerDocumentUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: doc, error } = await context.supabase
      .from("runner_documents")
      .select("file_path")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!doc) throw new Error("Document not found");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error: signedError } = await supabaseAdmin.storage
      .from("runner-documents")
      .createSignedUrl(doc.file_path, 60 * 10);
    if (signedError) throw new Error(signedError.message);
    return { url: signed.signedUrl };
  });

export const updateRunnerDocumentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), status: runnerDocumentStatusSchema, notes: z.string().max(600).optional() }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { data: doc, error } = await context.supabase
      .from("runner_documents")
      .update({ status: data.status, notes: data.notes ?? null })
      .eq("id", data.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return doc;
  });

export const uploadRunnerPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    file_name: z.string().min(1).max(120),
    content_type: z.string().min(3).max(80),
    data_base64: z.string().min(10).max(8_000_000),
  }).parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ext = (data.file_name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `runners/${context.userId}/${Date.now()}.${ext}`;
    const bytes = Uint8Array.from(atob(data.data_base64), (c) => c.charCodeAt(0));
    const { error } = await supabaseAdmin.storage.from("runner-photos").upload(path, bytes, {
      contentType: data.content_type, upsert: true,
    });
    if (error) throw new Error(error.message);
    const { data: pub } = supabaseAdmin.storage.from("runner-photos").getPublicUrl(path);
    return { url: pub.publicUrl };
  });
