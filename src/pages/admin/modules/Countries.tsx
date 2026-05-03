import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { CrudDrawer } from "@/components/admin/CrudDrawer";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Check, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";
import { lookupCountry, getCountryNames } from "@/lib/admin/countryCoords";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type C = { id: string; name: string; code: string | null; lat: number | null; lng: number | null; projects_count: number };
const empty: Omit<C, "id"> = { name: "", code: "", lat: null, lng: null, projects_count: 0 };

export default function Countries() {
  const [rows, setRows] = useState<C[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<C | null>(null);
  const [form, setForm] = useState<Omit<C, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [comboOpen, setComboOpen] = useState(false);

  const allNames = getCountryNames();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("countries").select("*").order("name");
    if (error) toast.error(error.message);
    setRows((data ?? []) as C[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (r: C) => { setEditing(r); setForm({ ...r }); setOpen(true); };

  const selectCountry = (name: string) => {
    const match = lookupCountry(name);
    if (match) {
      setForm({
        ...form,
        name,
        lat: match.lat,
        lng: match.lng,
        code: match.code,
      });
      toast.success(`${name} coordinates auto-filled`);
    } else {
      setForm({ ...form, name });
    }
    setComboOpen(false);
  };

  const submit = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    setSaving(true);
    const payload = { ...form, code: form.code || null };
    const { error } = editing
      ? await supabase.from("countries").update(payload).eq("id", editing.id)
      : await supabase.from("countries").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Updated" : "Created"); setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("countries").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Countries" description="Project locations shown on the map / footer."
        actions={<Button onClick={openNew}><Plus size={14}/> New country</Button>} />
      <DataTable
        rows={rows} loading={loading}
        columns={[
          { key: "name", header: "Name" },
          { key: "code", header: "Code", className: "w-24 font-mono text-xs uppercase" },
          { key: "projects_count", header: "Projects", className: "w-24" },
          { key: "coords", header: "Coords", render: (r) => r.lat && r.lng ? <span className="text-xs text-muted-foreground">{r.lat.toFixed(2)}, {r.lng.toFixed(2)}</span> : <span className="text-xs text-muted-foreground">—</span> },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)}><Pencil size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <CrudDrawer open={open} onOpenChange={setOpen} onSubmit={submit} saving={saving}
        title={editing ? "Edit country" : "New country"}>
        
        <div className="space-y-1.5 flex flex-col">
          <Label className="text-xs">Select Country</Label>
          <Popover open={comboOpen} onOpenChange={setComboOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={comboOpen}
                className="justify-between font-normal"
              >
                {form.name || "Select country..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
              <Command>
                <CommandInput placeholder="Search country..." />
                <CommandList>
                  <CommandEmpty>No country found.</CommandEmpty>
                  <CommandGroup>
                    {allNames.map((name) => (
                      <CommandItem
                        key={name}
                        value={name}
                        onSelect={() => selectCountry(name)}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            form.name === name ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {form.lat && form.lng && (
            <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
              <Check size={12} /> Data auto-filled for {form.name}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <Field label="ISO code">
            <Input 
              value={form.code ?? ""} 
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} 
              maxLength={3} 
              placeholder="e.g. EG"
            />
          </Field>
          <Field label="Projects count">
            <Input 
              type="number" 
              value={form.projects_count} 
              onChange={(e) => setForm({ ...form, projects_count: +e.target.value })} 
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude">
            <Input 
              type="number" 
              step="0.0001" 
              value={form.lat ?? ""} 
              onChange={(e) => setForm({ ...form, lat: e.target.value ? +e.target.value : null })} 
            />
          </Field>
          <Field label="Longitude">
            <Input 
              type="number" 
              step="0.0001" 
              value={form.lng ?? ""} 
              onChange={(e) => setForm({ ...form, lng: e.target.value ? +e.target.value : null })} 
            />
          </Field>
        </div>
      </CrudDrawer>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}