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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type P = {
  id?: string; title: string; slug: string; excerpt: string | null; body: string | null;
  featured_image: string | null; category_id: string | null; is_published: boolean;
  published_at: string | null; seo_json: any;
};
const empty: P = { title: "", slug: "", excerpt: "", body: "", featured_image: null, category_id: null, is_published: false, published_at: null, seo_json: { title: "", description: "" } };

export default function PostEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === "new";
  const [form, setForm] = useState<P>(empty);
  const [cats, setCats] = useState<{ id: string; name: string }[]>([]);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [postTags, setPostTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("blog_categories").select("id,name").order("name").then(({ data }) => setCats((data ?? []) as any));
    supabase.from("tags").select("id,name").order("name").then(({ data }) => setTags((data ?? []) as any));
  }, []);

  useEffect(() => {
    if (isNew) return;
    Promise.all([
      supabase.from("posts").select("*").eq("id", id!).maybeSingle(),
      supabase.from("post_tags").select("tag_id").eq("post_id", id!),
    ]).then(([p, t]) => {
      if (p.error) toast.error(p.error.message);
      if (p.data) setForm({ ...empty, ...p.data, seo_json: { ...empty.seo_json, ...(p.data.seo_json as any) } });
      setPostTags((t.data ?? []).map((r: any) => r.tag_id));
      setLoading(false);
    });
  }, [id, isNew]);

  const save = async () => {
    if (!form.title || !form.slug) { toast.error("Title and slug required"); return; }
    setSaving(true);
    const payload: any = { ...form };
    ["excerpt","body"].forEach((k) => { if (!payload[k]) payload[k] = null; });
    if (payload.is_published && !payload.published_at) payload.published_at = new Date().toISOString();
    const { data, error } = isNew
      ? await supabase.from("posts").insert(payload).select().single()
      : await supabase.from("posts").update(payload).eq("id", id!).select().single();
    if (error) { setSaving(false); return toast.error(error.message); }
    const postId = (data as any).id;
    // Sync tags
    await supabase.from("post_tags").delete().eq("post_id", postId);
    if (postTags.length) await supabase.from("post_tags").insert(postTags.map((tag_id) => ({ post_id: postId, tag_id })));
    setSaving(false);
    toast.success("Saved");
    if (isNew) nav(`/admin/posts/${postId}`, { replace: true });
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin"/></div>;

  const toggleTag = (tid: string) => setPostTags(postTags.includes(tid) ? postTags.filter((t) => t !== tid) : [...postTags, tid]);

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New post" : `Edit: ${form.title || "Untitled"}`}
        actions={<>
          <Button asChild variant="outline"><Link to="/admin/posts"><ArrowLeft size={14}/> Back</Link></Button>
          <Button onClick={save} disabled={saving}>{saving ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>} Save</Button>
        </>}
      />
      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-5 min-w-0">
          <F label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: isNew ? slugify(e.target.value) : form.slug })} /></F>
          <F label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono"/></F>
          <F label="Excerpt"><Textarea rows={2} value={form.excerpt ?? ""} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} /></F>
          <F label="Body">
            <RichTextEditor value={form.body ?? ""} onChange={(v) => setForm({ ...form, body: v })} placeholder="Write your article…" />
          </F>
          <div className="border-t border-border pt-5 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">SEO</h3>
            <F label="Meta title"><Input value={form.seo_json?.title ?? ""} onChange={(e) => setForm({ ...form, seo_json: { ...form.seo_json, title: e.target.value } })} /></F>
            <F label="Meta description"><Textarea rows={2} value={form.seo_json?.description ?? ""} onChange={(e) => setForm({ ...form, seo_json: { ...form.seo_json, description: e.target.value } })} /></F>
          </div>
        </div>
        <div className="space-y-5">
          <Sidebar title="Publication">
            <Toggle label="Published" checked={form.is_published} onChange={(v) => setForm({ ...form, is_published: v })} />
            <F label="Publish date"><Input type="datetime-local" value={form.published_at ? form.published_at.slice(0, 16) : ""} onChange={(e) => setForm({ ...form, published_at: e.target.value ? new Date(e.target.value).toISOString() : null })} /></F>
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
          <Sidebar title="Tags">
            {tags.length === 0 ? <p className="text-xs text-muted-foreground">No tags. Create some in Taxonomies.</p> :
              <div className="flex flex-wrap gap-1">
                {tags.map((t) => (
                  <button key={t.id} type="button" onClick={() => toggleTag(t.id)}
                    className={"text-xs px-2 py-1 rounded-full border transition " + (postTags.includes(t.id) ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted")}>
                    {t.name}{postTags.includes(t.id) && <X size={10} className="inline ml-1"/>}
                  </button>
                ))}
              </div>}
          </Sidebar>
          <Sidebar title="Featured image">
            <ImageField value={form.featured_image} onChange={(v) => setForm({ ...form, featured_image: v })} />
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