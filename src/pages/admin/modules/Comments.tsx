import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type C = { id: string; name: string; email: string; body: string; status: string; created_at: string; post_id: string };

export default function Comments() {
  const [rows, setRows] = useState<(C & { posts: { title: string, slug: string } | null })[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"pending" | "approved" | "all">("pending");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    let q = supabase.from("comments").select("*, posts(title, slug)").order("created_at", { ascending: false });
    if (tab !== "all") q = q.eq("status", tab);
    const { data, error } = await q;
    if (error) toast.error(error.message);
    setRows((data ?? []) as any); setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [tab]);

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("comments").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`Marked ${status}`); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("comments").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Comments" description="Moderate blog comments." />
      <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
        <TabsList className="mb-4">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>
      <DataTable
        rows={rows} loading={loading} empty="No comments here."
        columns={[
          { key: "name", header: "Author", render: (r) => <div><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.email}</div></div> },
          { 
            key: "post", 
            header: "Blog Post", 
            render: (r) => (
              <div className="flex items-center gap-2 group">
                <div className="text-sm font-medium text-primary truncate max-w-[180px]">{r.posts?.title || "—"}</div>
                {r.posts?.slug && (
                  <a 
                    href={`/blog/${r.posts.slug}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-primary transition-colors"
                    title="View Post"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ) 
          },
          { key: "body", header: "Comment", render: (r) => <div className="text-sm line-clamp-2 max-w-md">{r.body}</div> },
          { key: "status", header: "Status", className: "w-28", render: (r) => <Badge variant={r.status === "approved" ? "default" : "outline"}>{r.status}</Badge> },
          { key: "created_at", header: "Date", className: "w-32 text-xs text-muted-foreground", render: (r) => format(new Date(r.created_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (<>
          {r.status !== "approved" && <Button size="sm" variant="ghost" onClick={() => setStatus(r.id, "approved")}><Check size={14}/></Button>}
          {r.status !== "rejected" && <Button size="sm" variant="ghost" onClick={() => setStatus(r.id, "rejected")}><X size={14}/></Button>}
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}