import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { ImageField } from "@/components/admin/ImageField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Save, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type P = {
  id?: string; title: string; slug: string; client: string | null; location: string | null; year: number | null;
  scope: string | null; status: string | null; services: string | null; body: string | null;
  cover_image: string | null; gallery_json: string[]; category_id: string | null;
  is_published: boolean; is_featured: boolean; sort_order: number; seo_json: any;
};
const empty: P = { title: "", slug: "", client: "", location: "", year: new Date().getFullYear(), scope: "", status: "completed", services: "", body: "", cover_image: null, gallery_json: [], category_id: null, is_published: true, is_featured: false, sort_order: 0, seo_json: { title: "", description: "" } };

export default function ProjectEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === "new";
  const [form, setForm] = useState<P>(empty);
  const [cats, setCats] = useState<{ id: string; name: string }[]>([]);
  const [clients, setClients] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    supabase.from("project_categories").select("id,name").order("name").then(({ data }) => setCats((data ?? []) as any));
    supabase.from("clients").select("id,name").order("name").then(({ data }) => setClients((data ?? []) as any));
  }, []);

  useEffect(() => {
    if (isNew) return;
    supabase.from("projects").select("*").eq("id", id!).maybeSingle().then(({ data, error }) => {
      if (error) toast.error(error.message);
      if (data) setForm({
        ...empty, ...data,
        gallery_json: Array.isArray(data.gallery_json) ? (data.gallery_json as any) : [],
        seo_json: { ...empty.seo_json, ...(data.seo_json as any) },
      });
      setLoading(false);
    });
  }, [id, isNew]);

  const save = async () => {
    if (!form.title || !form.slug) { toast.error("Title and slug required"); return; }
    setSaving(true);
    const payload: any = { ...form };
    ["client","location","scope","status","services","body"].forEach((k) => { if (!payload[k]) payload[k] = null; });
    const { data, error } = isNew
      ? await supabase.from("projects").insert(payload).select().single()
      : await supabase.from("projects").update(payload).eq("id", id!).select().single();
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    if (isNew && data) nav(`/admin/projects/${data.id}`, { replace: true });
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin"/></div>;

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New project" : `Edit: ${form.title || "Untitled"}`}
        actions={<>
          <Button asChild variant="outline"><Link to="/admin/projects"><ArrowLeft size={14}/> Back</Link></Button>
          <Button onClick={save} disabled={saving}>{saving ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>} Save</Button>
        </>}
      />
      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-5 min-w-0">
          <F label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: isNew ? slugify(e.target.value) : form.slug })} /></F>
          <F label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono"/></F>
          <div className="grid grid-cols-2 gap-4">
            <F label="Client">
              <Select value={form.client || "none"} onValueChange={(v) => setForm({ ...form, client: v === "none" ? null : v })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select client..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </F>
            <F label="Location"><Input value={form.location ?? ""} onChange={(e) => setForm({ ...form, location: e.target.value })} /></F>
            <F label="Year"><Input type="number" value={form.year ?? ""} onChange={(e) => setForm({ ...form, year: e.target.value ? +e.target.value : null })} /></F>
            <F label="Status"><Input value={form.status ?? ""} onChange={(e) => setForm({ ...form, status: e.target.value })} placeholder="completed / ongoing"/></F>
          </div>
          <F label="Scope"><Textarea rows={2} value={form.scope ?? ""} onChange={(e) => setForm({ ...form, scope: e.target.value })} /></F>
          <F label="Services involved"><Input value={form.services ?? ""} onChange={(e) => setForm({ ...form, services: e.target.value })} placeholder="MEP, Civil, Structural"/></F>
          <F label="Body">
            <RichTextEditor value={form.body ?? ""} onChange={(v) => setForm({ ...form, body: v })} placeholder="Project description…" />
          </F>
          <div className="border-t border-border pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Gallery</h3>
              <Button size="sm" variant="outline" type="button" onClick={() => setPickerOpen(true)}><Plus size={14}/> Add image</Button>
            </div>
            {form.gallery_json.length === 0 ? <p className="text-xs text-muted-foreground">No images yet.</p> :
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {form.gallery_json.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded overflow-hidden border border-border group">
                    <img src={url} alt="" className="w-full h-full object-cover"/>
                    <button type="button" onClick={() => setForm({ ...form, gallery_json: form.gallery_json.filter((_, j) => j !== i) })}
                      className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded p-1 opacity-0 group-hover:opacity-100"><X size={12}/></button>
                  </div>
                ))}
              </div>}
          </div>
          <div className="border-t border-border pt-5 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">SEO</h3>
            <F label="Meta title"><Input value={form.seo_json?.title ?? ""} onChange={(e) => setForm({ ...form, seo_json: { ...form.seo_json, title: e.target.value } })} /></F>
            <F label="Meta description"><Textarea rows={2} value={form.seo_json?.description ?? ""} onChange={(e) => setForm({ ...form, seo_json: { ...form.seo_json, description: e.target.value } })} /></F>
          </div>
        </div>
        <div className="space-y-5">
          <Sidebar title="Visibility">
            <Toggle label="Published" checked={form.is_published} onChange={(v) => setForm({ ...form, is_published: v })} />
            <Toggle label="Featured" checked={form.is_featured} onChange={(v) => setForm({ ...form, is_featured: v })} />
            <F label="Sort order"><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} /></F>
          </Sidebar>
          <Sidebar title="Category">
            <Select value={form.category_id ?? "none"} onValueChange={(v) => setForm({ ...form, category_id: v === "none" ? null : v })}>
              <SelectTrigger><SelectValue placeholder="None"/></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Sidebar>
          <Sidebar title="Cover image">
            <ImageField value={form.cover_image} onChange={(v) => setForm({ ...form, cover_image: v })} />
          </Sidebar>
        </div>
      </div>
      <MediaPicker open={pickerOpen} onOpenChange={setPickerOpen}
        onPick={(url) => setForm({ ...form, gallery_json: [...form.gallery_json, url] })} />
    </>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}
function Sidebar({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="bg-card border border-border rounded-md p-4 space-y-3">
    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{title}</h3>{children}
  </div>;
}
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <div className="flex items-center justify-between"><Label className="text-sm">{label}</Label><Switch checked={checked} onCheckedChange={onChange}/></div>;
}