import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type J = {
  id?: string; title: string; slug: string; location: string | null; type: string | null;
  description: string | null; requirements: string | null; benefits: string | null;
  department_id: string | null; is_open: boolean; closing_at: string | null;
};
const empty: J = { title: "", slug: "", location: "", type: "Full-time", description: "", requirements: "", benefits: "", department_id: null, is_open: true, closing_at: null };

export default function JobEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === "new";
  const [form, setForm] = useState<J>(empty);
  const [depts, setDepts] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("departments").select("id,name").order("name").then(({ data }) => setDepts((data ?? []) as any));
  }, []);

  useEffect(() => {
    if (isNew) return;
    supabase.from("jobs").select("*").eq("id", id!).maybeSingle().then(({ data, error }) => {
      if (error) toast.error(error.message);
      if (data) setForm({ ...empty, ...data });
      setLoading(false);
    });
  }, [id, isNew]);

  const save = async () => {
    if (!form.title || !form.slug) { toast.error("Title and slug required"); return; }
    setSaving(true);
    const payload: any = { ...form };
    ["location","type","description","requirements","benefits"].forEach((k) => { if (!payload[k]) payload[k] = null; });
    const { data, error } = isNew
      ? await supabase.from("jobs").insert(payload).select().single()
      : await supabase.from("jobs").update(payload).eq("id", id!).select().single();
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    if (isNew && data) nav(`/admin/jobs/${data.id}`, { replace: true });
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin"/></div>;

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New job" : `Edit: ${form.title || "Untitled"}`}
        actions={<>
          <Button asChild variant="outline"><Link to="/admin/jobs"><ArrowLeft size={14}/> Back</Link></Button>
          <Button onClick={save} disabled={saving}>{saving ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>} Save</Button>
        </>}
      />
      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-5 min-w-0">
          <F label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: isNew ? slugify(e.target.value) : form.slug })} /></F>
          <F label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono"/></F>
          <div className="grid grid-cols-2 gap-4">
            <F label="Location"><Input value={form.location ?? ""} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Cairo, Egypt"/></F>
            <F label="Type"><Input value={form.type ?? ""} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Full-time"/></F>
          </div>
          <F label="Description"><RichTextEditor value={form.description ?? ""} onChange={(v) => setForm({ ...form, description: v })} placeholder="Role overview…" /></F>
          <F label="Requirements"><RichTextEditor value={form.requirements ?? ""} onChange={(v) => setForm({ ...form, requirements: v })} placeholder="Required skills, experience…" /></F>
          <F label="Benefits"><RichTextEditor value={form.benefits ?? ""} onChange={(v) => setForm({ ...form, benefits: v })} placeholder="What you'll get…" /></F>
        </div>
        <div className="space-y-5">
          <Sidebar title="Status">
            <Toggle label="Open for applications" checked={form.is_open} onChange={(v) => setForm({ ...form, is_open: v })} />
            <F label="Closing date"><Input type="date" value={form.closing_at ? form.closing_at.slice(0, 10) : ""} onChange={(e) => setForm({ ...form, closing_at: e.target.value ? new Date(e.target.value).toISOString() : null })} /></F>
          </Sidebar>
          <Sidebar title="Department">
            <Select value={form.department_id ?? "none"} onValueChange={(v) => setForm({ ...form, department_id: v === "none" ? null : v })}>
              <SelectTrigger><SelectValue placeholder="None"/></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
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