import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { ImageField } from "@/components/admin/ImageField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type S = {
  id?: string; title: string; slug: string; number: string | null;
  short_desc: string | null; body: string | null; icon: string | null; image: string | null;
  is_published: boolean; is_featured: boolean; sort_order: number; seo_json: any;
};
const empty: S = { title: "", slug: "", number: "", short_desc: "", body: "", icon: "", image: null, is_published: true, is_featured: false, sort_order: 0, seo_json: { title: "", description: "" } };

export default function ServiceEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === "new";
  const [form, setForm] = useState<S>(empty);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    supabase.from("services").select("*").eq("id", id!).maybeSingle().then(({ data, error }) => {
      if (error) toast.error(error.message);
      if (data) setForm({ ...empty, ...data, seo_json: { ...empty.seo_json, ...(data.seo_json as any) } });
      setLoading(false);
    });
  }, [id, isNew]);

  const save = async () => {
    if (!form.title || !form.slug) { toast.error("Title and slug required"); return; }
    setSaving(true);
    const payload = { ...form, short_desc: form.short_desc || null, body: form.body || null, icon: form.icon || null, number: form.number || null };
    const { data, error } = isNew
      ? await supabase.from("services").insert(payload).select().single()
      : await supabase.from("services").update(payload).eq("id", id!).select().single();
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    if (isNew && data) nav(`/admin/services/${data.id}`, { replace: true });
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin"/></div>;

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New service" : `Edit: ${form.title || "Untitled"}`}
        actions={<>
          <Button asChild variant="outline"><Link to="/admin/services"><ArrowLeft size={14}/> Back</Link></Button>
          <Button onClick={save} disabled={saving}>{saving ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>} Save</Button>
        </>}
      />
      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-5 min-w-0">
          <F label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: isNew ? slugify(e.target.value) : form.slug })} /></F>
          <div className="grid grid-cols-2 gap-4">
            <F label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono"/></F>
            <F label="Number (optional)"><Input value={form.number ?? ""} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="01"/></F>
          </div>
          <F label="Short description"><Textarea rows={3} value={form.short_desc ?? ""} onChange={(e) => setForm({ ...form, short_desc: e.target.value })} /></F>
          <F label="Body">
            <RichTextEditor value={form.body ?? ""} onChange={(v) => setForm({ ...form, body: v })} placeholder="Service details…" />
          </F>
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
          <Sidebar title="Media">
            <ImageField label="Cover image" value={form.image} onChange={(v) => setForm({ ...form, image: v })} />
            <F label="Icon (lucide)"><Input value={form.icon ?? ""} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Building2"/></F>
          </Sidebar>
        </div>
      </div>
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