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
import { format } from "date-fns";

type P = { id: string; title: string; slug: string; is_published: boolean; published_at: string | null; updated_at: string };

export default function PostsList() {
  const [rows, setRows] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("posts").select("id,title,slug,is_published,published_at,updated_at").order("updated_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as P[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("posts").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Blog Posts" description="Articles and insights."
        actions={<Button asChild><Link to="/admin/posts/new"><Plus size={14}/> New post</Link></Button>} />
      <DataTable
        rows={rows} loading={loading} empty="No posts yet."
        onRowClick={(r) => nav(`/admin/posts/${r.id}`)}
        columns={[
          { key: "title", header: "Title", render: (r) => <div className="font-medium">{r.title}</div> },
          { key: "status", header: "Status", className: "w-32", render: (r) => <Badge variant={r.is_published ? "default" : "outline"}>{r.is_published ? "Published" : "Draft"}</Badge> },
          { key: "date", header: "Updated", className: "w-40 text-xs text-muted-foreground", render: (r) => format(new Date(r.updated_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (<>
          <Button asChild size="sm" variant="ghost"><a href={`/blog/${r.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14}/></a></Button>
          <Button asChild size="sm" variant="ghost"><Link to={`/admin/posts/${r.id}`}><Pencil size={14}/></Link></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}