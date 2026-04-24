import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function sha1Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-1", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function uploadToCloudinary(opts: {
  cloudName: string; apiKey: string; apiSecret: string;
  fileBlob: Blob; folder: string; resourceType: "image" | "raw" | "auto";
  filename?: string;
}) {
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${opts.folder}&timestamp=${timestamp}`;
  const signature = await sha1Hex(paramsToSign + opts.apiSecret);
  const fd = new FormData();
  fd.append("file", opts.fileBlob, opts.filename || "file");
  fd.append("api_key", opts.apiKey);
  fd.append("timestamp", String(timestamp));
  fd.append("folder", opts.folder);
  fd.append("signature", signature);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${opts.cloudName}/${opts.resourceType}/upload`,
    { method: "POST", body: fd }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Cloudinary upload failed: ${JSON.stringify(data)}`);
  return data as { secure_url: string; public_id: string; resource_type: string };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const cloudName = Deno.env.get("CLOUDINARY_CLOUD_NAME")!;
    const apiKey = Deno.env.get("CLOUDINARY_API_KEY")!;
    const apiSecret = Deno.env.get("CLOUDINARY_API_SECRET")!;
    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const userClient = createClient(supaUrl, serviceKey, { global: { headers: { Authorization: authHeader } } });
    const { data: userData } = await userClient.auth.getUser();
    const user = userData?.user;
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: isAdmin } = await userClient.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const admin = createClient(supaUrl, serviceKey);
    const summary = { media_total: 0, media_migrated: 0, media_skipped: 0, media_failed: 0, cv_total: 0, cv_migrated: 0, cv_failed: 0, errors: [] as string[] };

    // ---- MEDIA ----
    const { data: mediaRows } = await admin.from("media").select("id, path, url, alt, cloudinary_public_id");
    summary.media_total = mediaRows?.length ?? 0;
    for (const row of mediaRows ?? []) {
      if (row.cloudinary_public_id) { summary.media_skipped++; continue; }
      try {
        const { data: blob, error: dlErr } = await admin.storage.from("public-media").download(row.path);
        if (dlErr || !blob) {
          // Fall back to public URL fetch
          const r = await fetch(row.url);
          if (!r.ok) throw new Error(`download failed: ${dlErr?.message || r.statusText}`);
          const b = await r.blob();
          const up = await uploadToCloudinary({ cloudName, apiKey, apiSecret, fileBlob: b, folder: "media", resourceType: "image", filename: row.path });
          await admin.from("media").update({ url: up.secure_url, cloudinary_public_id: up.public_id }).eq("id", row.id);
        } else {
          const up = await uploadToCloudinary({ cloudName, apiKey, apiSecret, fileBlob: blob, folder: "media", resourceType: "image", filename: row.path });
          await admin.from("media").update({ url: up.secure_url, cloudinary_public_id: up.public_id }).eq("id", row.id);
        }
        summary.media_migrated++;
      } catch (e) {
        summary.media_failed++;
        summary.errors.push(`media ${row.id}: ${(e as Error).message}`);
      }
    }

    // ---- CVs ----
    const { data: appRows } = await admin.from("job_applications").select("id, cv_url").not("cv_url", "is", null);
    const candidates = (appRows ?? []).filter((r) => r.cv_url && !/^https?:\/\/res\.cloudinary\.com/.test(r.cv_url));
    summary.cv_total = candidates.length;
    for (const row of candidates) {
      try {
        const { data: blob, error: dlErr } = await admin.storage.from("cvs").download(row.cv_url!);
        if (dlErr || !blob) throw new Error(dlErr?.message || "download failed");
        const up = await uploadToCloudinary({
          cloudName, apiKey, apiSecret, fileBlob: blob, folder: "cvs",
          resourceType: "raw", filename: row.cv_url!.split("/").pop() || "cv",
        });
        await admin.from("job_applications").update({ cv_url: up.secure_url }).eq("id", row.id);
        summary.cv_migrated++;
      } catch (e) {
        summary.cv_failed++;
        summary.errors.push(`cv ${row.id}: ${(e as Error).message}`);
      }
    }

    return new Response(JSON.stringify(summary), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});