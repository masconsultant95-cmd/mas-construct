import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { ImageField } from "@/components/admin/ImageField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type P = {
  id?: string; title: string; slug: string; hero_image: string | null;
  sections_json: any; seo_json: any;
};
const empty: P = { title: "", slug: "", hero_image: null, sections_json: {}, seo_json: { title: "", description: "" } };

export default function PageEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === "new";
  const [form, setForm] = useState<P>(empty);
  const [sectionsText, setSectionsText] = useState("{}");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    supabase.from("pages").select("*").eq("id", id!).maybeSingle().then(({ data, error }) => {
      if (error) toast.error(error.message);
      if (data) {
        setForm({ ...empty, ...data, seo_json: { ...empty.seo_json, ...(data.seo_json as any) } });
        setSectionsText(JSON.stringify(data.sections_json ?? {}, null, 2));
      }
      setLoading(false);
    });
  }, [id, isNew]);

  const save = async () => {
    if (!form.title || !form.slug) { toast.error("Title and slug required"); return; }
    let sections: any;
    try { sections = JSON.parse(sectionsText || "{}"); }
    catch { toast.error("Sections JSON is invalid"); return; }
    setSaving(true);
    const payload = { ...form, sections_json: sections };
    const { data, error } = isNew
      ? await supabase.from("pages").insert(payload).select().single()
      : await supabase.from("pages").update(payload).eq("id", id!).select().single();
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    if (isNew && data) nav(`/admin/pages/${data.id}`, { replace: true });
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin"/></div>;

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New page" : `Edit: ${form.title || "Untitled"}`}
        actions={<>
          <Button asChild variant="outline"><Link to="/admin/pages"><ArrowLeft size={14}/> Back</Link></Button>
          <Button onClick={save} disabled={saving}>{saving ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>} Save</Button>
        </>}
      />
      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-5 min-w-0">
          <F label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: isNew ? slugify(e.target.value) : form.slug })} /></F>
          <F label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono"/></F>
          <F label="Sections (JSON)">
            <Textarea rows={16} value={sectionsText} onChange={(e) => setSectionsText(e.target.value)} className="font-mono text-xs" />
            <p className="text-xs text-muted-foreground">Custom JSON for this page's sections. Schema TBD per page type.</p>
          </F>
          <div className="border-t border-border pt-5 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">SEO</h3>
            <F label="Meta title"><Input value={form.seo_json?.title ?? ""} onChange={(e) => setForm({ ...form, seo_json: { ...form.seo_json, title: e.target.value } })} /></F>
            <F label="Meta description"><Textarea rows={2} value={form.seo_json?.description ?? ""} onChange={(e) => setForm({ ...form, seo_json: { ...form.seo_json, description: e.target.value } })} /></F>
          </div>
        </div>
        <div className="space-y-5">
          <Sidebar title="Hero image">
            <ImageField value={form.hero_image} onChange={(v) => setForm({ ...form, hero_image: v })} />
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