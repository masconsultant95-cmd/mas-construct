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

type J = { id: string; title: string; slug: string; location: string | null; type: string | null; is_open: boolean; posted_at: string };

export default function JobsList() {
  const [rows, setRows] = useState<J[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("jobs").select("id,title,slug,location,type,is_open,posted_at").order("posted_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as J[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("jobs").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Jobs" description="Open positions on careers page."
        actions={<Button asChild><Link to="/admin/jobs/new"><Plus size={14}/> New job</Link></Button>} />
      <DataTable
        rows={rows} loading={loading} empty="No jobs yet."
        onRowClick={(r) => nav(`/admin/jobs/${r.id}`)}
        columns={[
          { key: "title", header: "Title", render: (r) => <div className="font-medium">{r.title}</div> },
          { key: "location", header: "Location", className: "text-muted-foreground" },
          { key: "type", header: "Type", className: "w-28 text-muted-foreground text-xs" },
          { key: "status", header: "Status", className: "w-24", render: (r) => <Badge variant={r.is_open ? "default" : "outline"}>{r.is_open ? "Open" : "Closed"}</Badge> },
        ]}
        actions={(r) => (<>
          <Button asChild size="sm" variant="ghost"><a href={`/careers/${r.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14}/></a></Button>
          <Button asChild size="sm" variant="ghost"><Link to={`/admin/jobs/${r.id}`}><Pencil size={14}/></Link></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}