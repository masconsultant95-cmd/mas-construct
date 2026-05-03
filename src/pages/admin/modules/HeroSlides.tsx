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
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Slide = {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  image: string;
  sort_order: number;
  is_active: boolean;
};

const empty: Omit<Slide, "id"> = {
  eyebrow: "",
  title: "",
  subtitle: "",
  image: "",
  sort_order: 0,
  is_active: true,
};

export default function HeroSlides() {
  const [rows, setRows] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Slide | null>(null);
  const [form, setForm] = useState<Omit<Slide, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("hero_slides")
      .select("*")
      .order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as Slide[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (r: Slide) => { setEditing(r); setForm({ ...r }); setOpen(true); };

  const submit = async () => {
    if (!form.title || !form.image) {
      toast.error("Title and image are required");
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      eyebrow: form.eyebrow || null,
      subtitle: form.subtitle || null,
    };
    const { error } = editing
      ? await supabase.from("hero_slides").update(payload).eq("id", editing.id)
      : await supabase.from("hero_slides").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created");
    setOpen(false);
    load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("hero_slides").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    setDeleteId(null);
    load();
  };

  return (
    <>
      <AdminPageHeader
        title="Hero Slides"
        description="Manage the homepage hero slider images and content."
        actions={<Button onClick={openNew}><Plus size={14} /> New slide</Button>}
      />
      <DataTable
        rows={rows}
        loading={loading}
        columns={[
          {
            key: "image",
            header: "Image",
            className: "w-24",
            render: (r) => (
              <div className="w-20 h-12 bg-muted rounded overflow-hidden">
                {r.image && <img src={r.image} alt="" className="w-full h-full object-cover" />}
              </div>
            ),
          },
          { key: "title", header: "Title" },
          {
            key: "eyebrow",
            header: "Eyebrow",
            className: "text-muted-foreground text-xs",
          },
          {
            key: "is_active",
            header: "Active",
            className: "w-20",
            render: (r) => (
              <span className={r.is_active ? "text-green-600 font-medium" : "text-muted-foreground"}>
                {r.is_active ? "Yes" : "No"}
              </span>
            ),
          },
          { key: "sort_order", header: "Order", className: "w-16" },
        ]}
        actions={(r) => (
          <>
            <Button size="sm" variant="ghost" onClick={() => openEdit(r)}>
              <Pencil size={14} />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}>
              <Trash2 size={14} />
            </Button>
          </>
        )}
      />
      <CrudDrawer
        open={open}
        onOpenChange={setOpen}
        onSubmit={submit}
        saving={saving}
        title={editing ? "Edit slide" : "New slide"}
      >
        <Field label="Eyebrow (small text above title)">
          <Input
            value={form.eyebrow ?? ""}
            onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
            placeholder="Engineering Excellence"
          />
        </Field>
        <Field label="Title">
          <Input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Building the Industrial Future"
          />
        </Field>
        <Field label="Subtitle">
          <Input
            value={form.subtitle ?? ""}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            placeholder="Two decades delivering mega-projects..."
          />
        </Field>
        <ImageField
          label="Background Image"
          value={form.image}
          onChange={(v) => setForm({ ...form, image: v ?? "" })}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sort order">
            <Input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: +e.target.value })}
            />
          </Field>
          <div className="space-y-1.5">
            <Label className="text-xs">Active</Label>
            <div className="pt-1">
              <Switch
                checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })}
              />
            </div>
          </div>
        </div>
      </CrudDrawer>
      <ConfirmDelete
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        onConfirm={remove}
      />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}
