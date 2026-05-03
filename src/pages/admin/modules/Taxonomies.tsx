import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { CrudDrawer } from "@/components/admin/CrudDrawer";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { ImageField } from "@/components/admin/ImageField";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/admin/slug";

type Row = { id: string; name: string; slug: string; image?: string | null; sort_order?: number };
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
  const isProjectCat = table === "project_categories";
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", image: "" as string | null, sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const cols = isProjectCat ? "id,name,slug,image,sort_order" : "id,name,slug";
    const query = supabase.from(table as any).select(cols);
    const { data, error } = isProjectCat
      ? await query.order("sort_order")
      : await query.order("name");
    if (error) toast.error(error.message);
    setRows(((data ?? []) as unknown) as Row[]);
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [table]);

  const resetForm = () => setForm({ name: "", slug: "", image: null, sort_order: 0 });

  const submit = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    const slug = form.slug || slugify(form.name);
    setSaving(true);
    const payload: any = { name: form.name, slug };
    if (isProjectCat) {
      payload.image = form.image || null;
      payload.sort_order = form.sort_order;
    }
    const { error } = editing
      ? await supabase.from(table as any).update(payload).eq("id", editing.id)
      : await supabase.from(table as any).insert(payload as any);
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

  const columns: any[] = [
    ...(isProjectCat ? [{
      key: "image",
      header: "Image",
      className: "w-20",
      render: (r: Row) => (
        <div className="w-16 h-10 bg-muted rounded overflow-hidden">
          {r.image && <img src={r.image} alt="" className="w-full h-full object-cover" />}
        </div>
      ),
    }] : []),
    { key: "name", header: "Name" },
    { key: "slug", header: "Slug", className: "font-mono text-xs text-muted-foreground" },
    ...(isProjectCat ? [{ key: "sort_order", header: "Order", className: "w-16" }] : []),
  ];

  return (
    <>
      <div className="flex justify-end mb-3">
        <Button size="sm" onClick={() => { setEditing(null); resetForm(); setOpen(true); }}><Plus size={14}/> New</Button>
      </div>
      <DataTable
        rows={rows} loading={loading} empty={`No ${label.toLowerCase()} yet.`}
        columns={columns}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => { setEditing(r); setForm({ name: r.name, slug: r.slug, image: r.image ?? null, sort_order: r.sort_order ?? 0 }); setOpen(true); }}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? `Edit ${label}` : `New ${label}`}>
        <div className="space-y-1.5"><Label className="text-xs">Name</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editing ? form.slug : slugify(e.target.value) })} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Slug</Label>
          <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="font-mono" /></div>
        {isProjectCat && (
          <>
            <ImageField
              label="Category Image"
              value={form.image}
              onChange={(v) => setForm({ ...form, image: v })}
            />
            <div className="space-y-1.5"><Label className="text-xs">Sort Order</Label>
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} /></div>
          </>
        )}
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}