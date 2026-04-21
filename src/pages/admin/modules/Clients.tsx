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

type C = { id: string; name: string; logo: string | null; year: number | null; description: string | null; sort_order: number };
const empty: Omit<C, "id"> = { name: "", logo: null, year: null, description: "", sort_order: 0 };

export default function Clients() {
  const [rows, setRows] = useState<C[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<C | null>(null);
  const [form, setForm] = useState<Omit<C, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("clients").select("*").order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as C[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    setSaving(true);
    const payload = { ...form, description: form.description || null };
    const { error } = editing
      ? await supabase.from("clients").update(payload).eq("id", editing.id)
      : await supabase.from("clients").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created"); setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("clients").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Clients" description="Client logos shown in the trust strip."
        actions={<Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus size={14}/> New client</Button>} />
      <DataTable
        rows={rows} loading={loading}
        columns={[
          { key: "logo", header: "Logo", className: "w-20", render: (r) => r.logo ? <img src={r.logo} alt={r.name} className="h-8 object-contain" /> : <span className="text-xs text-muted-foreground">—</span> },
          { key: "name", header: "Name" },
          { key: "year", header: "Since", className: "w-20" },
          { key: "sort_order", header: "Order", className: "w-16" },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => { setEditing(r); setForm({ ...r }); setOpen(true); }}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? "Edit client" : "New client"}>
        <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <ImageField label="Logo" value={form.logo} onChange={(v) => setForm({ ...form, logo: v })} />
        <Field label="Since (year)"><Input type="number" value={form.year ?? ""} onChange={(e) => setForm({ ...form, year: e.target.value ? +e.target.value : null })} /></Field>
        <Field label="Description"><Textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Sort order"><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} /></Field>
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}