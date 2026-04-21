import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Pencil, Trash2, Search, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type P = { id: string; title: string; slug: string; client: string | null; year: number | null; is_published: boolean; is_featured: boolean; sort_order: number; cover_image: string | null };

export default function ProjectsList() {
  const [rows, setRows] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("projects").select("id,title,slug,client,year,is_published,is_featured,sort_order,cover_image").order("sort_order");
    if (error) toast.error(error.message);
    setRows((data ?? []) as P[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("projects").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  const filtered = rows.filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase()) || (r.client ?? "").toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <AdminPageHeader title="Projects" description="Portfolio entries."
        actions={<Button asChild><Link to="/admin/projects/new"><Plus size={14}/> New project</Link></Button>} />
      <div className="relative mb-4 max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search by title or client…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      <DataTable
        rows={filtered} loading={loading} empty="No projects yet."
        onRowClick={(r) => nav(`/admin/projects/${r.id}`)}
        columns={[
          { key: "cover", header: "", className: "w-16", render: (r) => r.cover_image ? <img src={r.cover_image} alt={r.title} className="w-12 h-10 rounded object-cover"/> : <div className="w-12 h-10 rounded bg-muted"/> },
          { key: "title", header: "Title", render: (r) => <div><div className="font-medium">{r.title}</div>{r.client && <div className="text-xs text-muted-foreground">{r.client}</div>}</div> },
          { key: "year", header: "Year", className: "w-20" },
          { key: "status", header: "Status", className: "w-32", render: (r) => <div className="flex gap-1 flex-wrap">
            <Badge variant={r.is_published ? "default" : "outline"}>{r.is_published ? "Published" : "Draft"}</Badge>
            {r.is_featured && <Badge variant="secondary">★</Badge>}
          </div>},
        ]}
        actions={(r) => (<>
          <Button asChild size="sm" variant="ghost"><a href={`/projects/${r.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14}/></a></Button>
          <Button asChild size="sm" variant="ghost"><Link to={`/admin/projects/${r.id}`}><Pencil size={14}/></Link></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}