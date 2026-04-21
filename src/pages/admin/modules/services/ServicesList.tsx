import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type S = { id: string; title: string; slug: string; is_published: boolean; is_featured: boolean; sort_order: number; updated_at: string };

export default function ServicesList() {
  const [rows, setRows] = useState<S[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("services").select("id,title,slug,is_published,is_featured,sort_order,updated_at").order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as S[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("services").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Services" description="What you offer."
        actions={<Button asChild><Link to="/admin/services/new"><Plus size={14}/> New service</Link></Button>} />
      <DataTable
        rows={rows} loading={loading} empty="No services yet."
        onRowClick={(r) => nav(`/admin/services/${r.id}`)}
        columns={[
          { key: "title", header: "Title", render: (r) => <div className="font-medium">{r.title}</div> },
          { key: "slug", header: "Slug", className: "font-mono text-xs text-muted-foreground" },
          { key: "status", header: "Status", className: "w-32", render: (r) => <div className="flex gap-1">
            <Badge variant={r.is_published ? "default" : "outline"}>{r.is_published ? "Published" : "Draft"}</Badge>
            {r.is_featured && <Badge variant="secondary">Featured</Badge>}
          </div>},
          { key: "sort_order", header: "Order", className: "w-16" },
        ]}
        actions={(r) => (<>
          <Button asChild size="sm" variant="ghost"><a href={`/services/${r.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14}/></a></Button>
          <Button asChild size="sm" variant="ghost"><Link to={`/admin/services/${r.id}`}><Pencil size={14}/></Link></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}