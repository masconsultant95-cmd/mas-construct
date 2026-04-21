import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { CrudDrawer } from "@/components/admin/CrudDrawer";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { ImageField } from "@/components/admin/ImageField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Social = { linkedin?: string; twitter?: string; email?: string };
type T = { id: string; name: string; position: string | null; photo: string | null; bio: string | null; social_json: Social; sort_order: number };
const empty: Omit<T, "id"> = { name: "", position: "", photo: null, bio: "", social_json: {}, sort_order: 0 };

export default function Team() {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Omit<T, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("team_members").select("*").order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as any); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    setSaving(true);
    const payload = { ...form, position: form.position || null, bio: form.bio || null };
    const { error } = editing
      ? await supabase.from("team_members").update(payload).eq("id", editing.id)
      : await supabase.from("team_members").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created"); setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("team_members").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  const setSocial = (k: keyof Social, v: string) => setForm({ ...form, social_json: { ...form.social_json, [k]: v || undefined } });

  return (
    <>
      <AdminPageHeader title="Team" description="Members shown on About / Team page."
        actions={<Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus size={14}/> New member</Button>} />
      <DataTable
        rows={rows} loading={loading}
        columns={[
          { key: "photo", header: "", className: "w-12", render: (r) => r.photo ? <img src={r.photo} alt={r.name} className="h-10 w-10 rounded-full object-cover" /> : <div className="h-10 w-10 rounded-full bg-muted" /> },
          { key: "name", header: "Name" },
          { key: "position", header: "Position", className: "text-muted-foreground" },
          { key: "sort_order", header: "Order", className: "w-16" },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => { setEditing(r); setForm({ ...r, social_json: r.social_json ?? {} }); setOpen(true); }}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? "Edit member" : "New member"}>
        <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Position"><Input value={form.position ?? ""} onChange={(e) => setForm({ ...form, position: e.target.value })} /></Field>
        <ImageField label="Photo" value={form.photo} onChange={(v) => setForm({ ...form, photo: v })} />
        <Field label="Bio"><Textarea rows={4} value={form.bio ?? ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
        <div className="space-y-2 border-t border-border pt-4">
          <Label className="text-xs uppercase tracking-widest text-muted-foreground">Social links</Label>
          <Input placeholder="LinkedIn URL" value={form.social_json.linkedin ?? ""} onChange={(e) => setSocial("linkedin", e.target.value)} />
          <Input placeholder="Twitter URL" value={form.social_json.twitter ?? ""} onChange={(e) => setSocial("twitter", e.target.value)} />
          <Input placeholder="Email" value={form.social_json.email ?? ""} onChange={(e) => setSocial("email", e.target.value)} />
        </div>
        <Field label="Sort order"><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} /></Field>
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}