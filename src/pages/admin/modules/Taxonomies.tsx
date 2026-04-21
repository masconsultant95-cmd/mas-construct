import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { CrudDrawer } from "@/components/admin/CrudDrawer";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type Row = { id: string; name: string; slug: string };
const TABLES = [
  { key: "blog_categories", label: "Blog Categories" },
  { key: "tags", label: "Tags" },
  { key: "project_categories", label: "Project Categories" },
  { key: "departments", label: "Departments" },
] as const;
type T = typeof TABLES[number]["key"];

export default function Taxonomies() {
  const [tab, setTab] = useState<T>("blog_categories");
  return (
    <>
      <AdminPageHeader title="Taxonomies" description="Categories, tags, and departments." />
      <Tabs value={tab} onValueChange={(v) => setTab(v as T)}>
        <TabsList className="mb-4">
          {TABLES.map((t) => <TabsTrigger key={t.key} value={t.key}>{t.label}</TabsTrigger>)}
        </TabsList>
        {TABLES.map((t) => (
          <TabsContent key={t.key} value={t.key}>
            <TaxonomyTable table={t.key} label={t.label} />
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}

function TaxonomyTable({ table, label }: { table: T; label: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState({ name: "", slug: "" });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from(table as any).select("id,name,slug").order("name");
    if (error) toast.error(error.message);
    setRows(((data ?? []) as unknown) as Row[]);
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [table]);

  const submit = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    const slug = form.slug || slugify(form.name);
    setSaving(true);
    const { error } = editing
      ? await supabase.from(table as any).update({ name: form.name, slug }).eq("id", editing.id)
      : await supabase.from(table as any).insert({ name: form.name, slug } as any);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created"); setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from(table as any).delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <div className="flex justify-end mb-3">
        <Button size="sm" onClick={() => { setEditing(null); setForm({ name: "", slug: "" }); setOpen(true); }}><Plus size={14}/> New</Button>
      </div>
      <DataTable
        rows={rows} loading={loading} empty={`No ${label.toLowerCase()} yet.`}
        columns={[
          { key: "name", header: "Name" },
          { key: "slug", header: "Slug", className: "font-mono text-xs text-muted-foreground" },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => { setEditing(r); setForm({ name: r.name, slug: r.slug }); setOpen(true); }}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? `Edit ${label}` : `New ${label}`}>
        <div className="space-y-1.5"><Label className="text-xs">Name</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editing ? form.slug : slugify(e.target.value) })} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Slug</Label>
          <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono" /></div>
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}