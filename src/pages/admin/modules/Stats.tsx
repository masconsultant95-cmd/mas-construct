import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { CrudDrawer } from "@/components/admin/CrudDrawer";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Stat = { id: string; key: string; label: string; value: number; suffix: string | null; icon: string | null; sort_order: number };
const empty: Omit<Stat, "id"> = { key: "", label: "", value: 0, suffix: "", icon: "", sort_order: 0 };

export default function Stats() {
  const [rows, setRows] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Stat | null>(null);
  const [form, setForm] = useState<Omit<Stat, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("stats").select("*").order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as Stat[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (r: Stat) => { setEditing(r); setForm({ ...r }); setOpen(true); };

  const submit = async () => {
    if (!form.key || !form.label) { toast.error("Key and label are required"); return; }
    setSaving(true);
    const payload = { ...form, suffix: form.suffix || null, icon: form.icon || null };
    const { error } = editing
      ? await supabase.from("stats").update(payload).eq("id", editing.id)
      : await supabase.from("stats").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created");
    setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("stats").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Stats" description="Numeric counters for the homepage and about page."
        actions={<Button onClick={openNew}><Plus size={14}/> New stat</Button>} />
      <DataTable
        rows={rows} loading={loading}
        columns={[
          { key: "label", header: "Label" },
          { key: "value", header: "Value", render: (r) => <span className="font-mono">{r.value}{r.suffix ?? ""}</span> },
          { key: "key", header: "Key", className: "text-muted-foreground text-xs" },
          { key: "sort_order", header: "Order", className: "w-16" },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? "Edit stat" : "New stat"}>
        <Field label="Key (slug)"><Input value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} placeholder="projects-completed" /></Field>
        <Field label="Label"><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Projects Completed" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Value"><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: +e.target.value })} /></Field>
          <Field label="Suffix"><Input value={form.suffix ?? ""} onChange={(e) => setForm({ ...form, suffix: e.target.value })} placeholder="+" /></Field>
        </div>
        <Field label="Icon (lucide name)"><Input value={form.icon ?? ""} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Trophy" /></Field>
        <Field label="Sort order"><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} /></Field>
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}