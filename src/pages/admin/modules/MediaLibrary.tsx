import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, Search, Trash2, Pencil, Copy, CloudUpload } from "lucide-react";
import { toast } from "sonner";

type M = { id: string; url: string; path: string; alt: string | null; type: string | null; size: number | null; created_at: string; cloudinary_public_id: string | null };

export default function MediaLibrary() {
  const [items, setItems] = useState<M[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<M | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [deleteRow, setDeleteRow] = useState<M | null>(null);
  const [migrating, setMigrating] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("media").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setItems((data ?? []) as M[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const upload = async (files: FileList) => {
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const result = await uploadToCloudinary(file, "media");
        await supabase.from("media").insert({
          path: result.public_id,
          url: result.secure_url,
          type: file.type,
          size: file.size,
          alt: file.name,
          width: result.width ?? null,
          height: result.height ?? null,
          cloudinary_public_id: result.public_id,
        });
      }
      toast.success("Uploaded");
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setUploading(false); }
  };

  const saveAlt = async () => {
    if (!edit) return;
    const { error } = await supabase.from("media").update({ alt: editAlt }).eq("id", edit.id);
    if (error) return toast.error(error.message);
    toast.success("Updated"); setEdit(null); load();
  };

  const remove = async () => {
    if (!deleteRow) return;
    if (deleteRow.cloudinary_public_id) {
      try { await deleteFromCloudinary(deleteRow.cloudinary_public_id, "image"); } catch (e: any) { console.warn(e.message); }
    } else {
      await supabase.storage.from("public-media").remove([deleteRow.path]);
    }
    const { error } = await supabase.from("media").delete().eq("id", deleteRow.id);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteRow(null); load();
  };

  const migrate = async () => {
    if (!confirm("Migrate all existing media and CVs from Lovable Cloud to Cloudinary? This may take a few minutes.")) return;
    setMigrating(true);
    try {
      const { data, error } = await supabase.functions.invoke("cloudinary-migrate", { body: {} });
      if (error) throw error;
      toast.success(`Migration done. Media: ${data.media_migrated}/${data.media_total}, CVs: ${data.cv_migrated}/${data.cv_total}`);
      if (data.errors?.length) console.warn("Migration errors:", data.errors);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setMigrating(false); }
  };

  const filtered = items.filter((i) => !q || (i.alt ?? "").toLowerCase().includes(q.toLowerCase()) || i.path.includes(q));

  return (
    <>
      <AdminPageHeader title="Media Library" description={`${items.length} files`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={migrate} disabled={migrating}>
              {migrating ? <Loader2 size={14} className="animate-spin"/> : <CloudUpload size={14}/>} Migrate to Cloudinary
            </Button>
            <label>
              <input type="file" accept="image/*" multiple className="hidden"
                onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.currentTarget.value = ""; }} />
              <Button asChild disabled={uploading}>
                <span className="cursor-pointer">{uploading ? <Loader2 size={14} className="animate-spin"/> : <Upload size={14}/>} Upload</span>
              </Button>
            </label>
          </div>
        }
      />
      <div className="relative mb-4 max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search by alt or filename…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      {loading ? <div className="text-center py-12 text-sm text-muted-foreground">Loading…</div> :
        filtered.length === 0 ? <div className="text-center py-12 text-sm text-muted-foreground border border-dashed border-border rounded-md">Drop files or click Upload to start.</div> :
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filtered.map((i) => (
            <div key={i.id} className="group relative aspect-square rounded-md overflow-hidden border border-border bg-muted">
              <img src={i.url} alt={i.alt ?? ""} className="w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-2 p-2">
                <p className="text-white text-xs text-center line-clamp-2">{i.alt ?? "(no alt)"}</p>
                <div className="flex gap-1">
                  <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard.writeText(i.url); toast.success("URL copied"); }}><Copy size={12}/></Button>
                  <Button size="sm" variant="secondary" onClick={() => { setEdit(i); setEditAlt(i.alt ?? ""); }}><Pencil size={12}/></Button>
                  <Button size="sm" variant="destructive" onClick={() => setDeleteRow(i)}><Trash2 size={12}/></Button>
                </div>
              </div>
            </div>
          ))}
        </div>}
      <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit alt text</DialogTitle></DialogHeader>
          {edit && <img src={edit.url} alt="" className="rounded-md max-h-48 mx-auto" />}
          <div className="space-y-1.5"><Label className="text-xs">Alt text (for accessibility)</Label>
            <Input value={editAlt} onChange={(e) => setEditAlt(e.target.value)} /></div>
          <Button onClick={saveAlt}>Save</Button>
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!deleteRow} onOpenChange={(v) => !v && setDeleteRow(null)} onConfirm={remove} title="Delete media?" description="The file will be removed from storage and cannot be recovered." />
    </>
  );
}