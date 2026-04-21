import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { CrudDrawer } from "@/components/admin/CrudDrawer";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type T = { id: string; year: number; title: string; description: string | null; icon: string | null; sort_order: number };
const empty: Omit<T, "id"> = { year: new Date().getFullYear(), title: "", description: "", icon: "", sort_order: 0 };

export default function Timeline() {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Omit<T, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("timeline_events").select("*").order("year").order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as T[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    setSaving(true);
    const payload = { ...form, description: form.description || null, icon: form.icon || null };
    const { error } = editing
      ? await supabase.from("timeline_events").update(payload).eq("id", editing.id)
      : await supabase.from("timeline_events").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created"); setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("timeline_events").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Timeline" description="Company milestones shown on the About page."
        actions={<Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus size={14}/> New event</Button>} />
      <DataTable
        rows={rows} loading={loading}
        columns={[
          { key: "year", header: "Year", className: "w-20 font-mono" },
          { key: "title", header: "Title" },
          { key: "description", header: "Description", render: (r) => <span className="text-sm text-muted-foreground line-clamp-1">{r.description}</span> },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => { setEditing(r); setForm({ ...r }); setOpen(true); }}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? "Edit event" : "New event"}>
        <Field label="Year"><Input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: +e.target.value })} /></Field>
        <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <Field label="Description"><Textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Icon (lucide)"><Input value={form.icon ?? ""} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Award" /></Field>
        <Field label="Sort order"><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} /></Field>
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}