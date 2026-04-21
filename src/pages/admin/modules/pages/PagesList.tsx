import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type P = { id: string; title: string; slug: string; updated_at: string };

export default function PagesList() {
  const [rows, setRows] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("pages").select("id,title,slug,updated_at").order("title");
    if (error) toast.error(error.message);
    setRows((data ?? []) as P[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("pages").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Pages" description="Static pages: Home, About, Contact, Privacy, etc."
        actions={<Button asChild><Link to="/admin/pages/new"><Plus size={14}/> New page</Link></Button>} />
      <DataTable
        rows={rows} loading={loading} empty="No pages yet."
        onRowClick={(r) => nav(`/admin/pages/${r.id}`)}
        columns={[
          { key: "title", header: "Title", render: (r) => <div className="font-medium">{r.title}</div> },
          { key: "slug", header: "Slug", className: "font-mono text-xs text-muted-foreground" },
          { key: "updated_at", header: "Updated", className: "w-40 text-xs text-muted-foreground", render: (r) => format(new Date(r.updated_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (<>
          <Button asChild size="sm" variant="ghost"><Link to={`/admin/pages/${r.id}`}><Pencil size={14}/></Link></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}