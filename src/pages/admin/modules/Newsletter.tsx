import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type N = { id: string; email: string; confirmed: boolean; created_at: string };

export default function Newsletter() {
  const [rows, setRows] = useState<N[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("newsletter_subs").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as N[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const toggleStatus = async (id: string, confirmed: boolean) => {
    const { error } = await supabase.from("newsletter_subs").update({ confirmed: !confirmed }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Status updated"); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("newsletter_subs").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Removed"); setDeleteId(null); load();
  };

  const exportCsv = () => {
    const csv = "email,confirmed,subscribed_at\n" + rows.map((r) => `${r.email},${r.confirmed},${r.created_at}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "newsletter.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <AdminPageHeader title="Newsletter" description={`${rows.length} subscribers`}
        actions={<Button variant="outline" size="sm" onClick={exportCsv}><Download size={14}/> Export CSV</Button>} />
      <DataTable
        rows={rows} loading={loading} empty="No subscribers yet."
        columns={[
          { key: "email", header: "Email" },
          { key: "confirmed", header: "Status", className: "w-32", render: (r) => <Badge variant={r.confirmed ? "default" : "outline"}>{r.confirmed ? "Confirmed" : "Pending"}</Badge> },
          { key: "created_at", header: "Subscribed", className: "w-40 text-xs text-muted-foreground", render: (r) => format(new Date(r.created_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (
          <div className="flex gap-1">
            <Button 
              size="sm" 
              variant="ghost" 
              className={r.confirmed ? "text-amber-600" : "text-emerald-600"}
              onClick={() => toggleStatus(r.id, r.confirmed)}
            >
              {r.confirmed ? "Set Pending" : "Confirm"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
          </div>
        )}
      />
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} title="Remove subscriber?" />
    </>
  );
}