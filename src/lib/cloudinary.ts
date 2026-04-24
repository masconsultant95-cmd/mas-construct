import { supabase } from "@/integrations/supabase/client";

export type CloudinaryUploadResult = {
  secure_url: string;
  public_id: string;
  resource_type: string;
  bytes: number;
  width?: number;
  height?: number;
  format?: string;
  original_filename?: string;
};

export async function uploadToCloudinary(
  file: File,
  kind: "media" | "cv" = "media"
): Promise<CloudinaryUploadResult> {
  const { data: sig, error } = await supabase.functions.invoke("cloudinary-sign", {
    body: { kind },
  });
  if (error || !sig) throw new Error(error?.message || "Could not get upload signature");

  const resourceType = kind === "cv" ? "raw" : "image";
  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", sig.api_key);
  fd.append("timestamp", String(sig.timestamp));
  fd.append("folder", sig.folder);
  fd.append("signature", sig.signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloud_name}/${resourceType}/upload`,
    { method: "POST", body: fd }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || "Cloudinary upload failed");
  return data as CloudinaryUploadResult;
}

export async function deleteFromCloudinary(public_id: string, resource_type = "image") {
  const { error } = await supabase.functions.invoke("cloudinary-delete", {
    body: { public_id, resource_type },
  });
  if (error) throw new Error(error.message);
}