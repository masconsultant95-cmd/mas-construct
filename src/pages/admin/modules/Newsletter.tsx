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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type N = { id: string; email: string; confirmed: boolean; created_at: string };

export default function Newsletter() {
  const [rows, setRows] = useState<N[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "confirmed" | "pending">("all");
  const [editRow, setEditRow] = useState<N | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("newsletter_subs").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as N[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filteredRows = rows.filter(r => {
    const matchesSearch = r.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" 
      ? true 
      : statusFilter === "confirmed" ? r.confirmed : !r.confirmed;
    return matchesSearch && matchesStatus;
  });

  const updateStatus = async (id: string, confirmed: boolean) => {
    const { error } = await supabase.from("newsletter_subs").update({ confirmed }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Subscriber updated"); setEditRow(null); load();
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
      
      <div className="mb-6 flex flex-wrap items-end gap-4 bg-white p-4 rounded-xl border border-border shadow-sm">
        <div className="flex-1 min-w-[200px]">
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 block">Search Email</label>
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full h-10 px-4 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-40">
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 block">Filter Status</label>
          <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
            <SelectTrigger className="h-10 bg-white"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        rows={filteredRows} loading={loading} empty="No subscribers found."
        columns={[
          { key: "email", header: "Email" },
          { key: "confirmed", header: "Status", className: "w-32", render: (r) => <Badge variant={r.confirmed ? "default" : "outline"}>{r.confirmed ? "Confirmed" : "Pending"}</Badge> },
          { key: "created_at", header: "Subscribed", className: "w-40 text-xs text-muted-foreground", render: (r) => format(new Date(r.created_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => setEditRow(r)}>Edit</Button>
            <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 size={14}/></Button>
          </div>
        )}
      />

      <Dialog open={!!editRow} onOpenChange={(v) => !v && setEditRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Subscriber</DialogTitle>
          </DialogHeader>
          {editRow && (
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Email Address</label>
                <div className="p-3 bg-muted rounded-lg text-sm font-medium">{editRow.email}</div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Subscription Status</label>
                <div className="flex gap-2">
                  <Button 
                    variant={editRow.confirmed ? "default" : "outline"} 
                    className="flex-1"
                    onClick={() => updateStatus(editRow.id, true)}
                  >
                    Confirmed
                  </Button>
                  <Button 
                    variant={!editRow.confirmed ? "default" : "outline"} 
                    className="flex-1"
                    onClick={() => updateStatus(editRow.id, false)}
                  >
                    Pending
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} title="Remove subscriber?" />
    </>
  );
}