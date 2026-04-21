import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface MediaItem { id: string; url: string; alt: string | null; type: string | null; }

export function MediaPicker({
  open, onOpenChange, onPick,
}: { open: boolean; onOpenChange: (v: boolean) => void; onPick: (url: string, alt: string | null) => void; }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("media")
      .select("id,url,alt,type")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) toast.error(error.message);
    setItems((data ?? []) as MediaItem[]);
    setLoading(false);
  }, []);

  useEffect(() => { if (open) load(); }, [open, load]);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("public-media").upload(path, file);
      if (upErr) throw upErr;
      const { data: { publicUrl } } = supabase.storage.from("public-media").getPublicUrl(path);
      const { error: dbErr } = await supabase.from("media").insert({
        path, url: publicUrl, type: file.type, size: file.size, alt: file.name,
      });
      if (dbErr) throw dbErr;
      toast.success("Uploaded");
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally { setUploading(false); }
  };

  const filtered = items.filter((i) => !q || (i.alt ?? "").toLowerCase().includes(q.toLowerCase()));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
        <DialogHeader><DialogTitle>Select Image</DialogTitle></DialogHeader>
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <label>
            <input type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.currentTarget.value = ""; }} />
            <Button asChild size="sm" disabled={uploading}>
              <span className="cursor-pointer">{uploading ? <Loader2 size={14} className="animate-spin"/> : <Upload size={14}/>} Upload</span>
            </Button>
          </label>
        </div>
        <div className="flex-1 overflow-y-auto -mx-2 px-2">
          {loading ? <div className="text-center py-12 text-sm text-muted-foreground">Loading…</div> :
            filtered.length === 0 ? <div className="text-center py-12 text-sm text-muted-foreground">No media yet — upload your first image.</div> :
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {filtered.map((i) => (
                <button key={i.id} type="button"
                  onClick={() => { onPick(i.url, i.alt); onOpenChange(false); }}
                  className="aspect-square rounded-md overflow-hidden border border-border hover:ring-2 hover:ring-primary transition">
                  <img src={i.url} alt={i.alt ?? ""} className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>}
        </div>
      </DialogContent>
    </Dialog>
  );
}