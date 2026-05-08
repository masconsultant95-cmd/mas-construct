import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Download, Search, Filter, RotateCcw, Pencil, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type N = { id: string; email: string; confirmed: boolean; created_at: string };

export default function Newsletter() {
  const [rows, setRows] = useState<N[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editRow, setEditRow] = useState<N | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("newsletter_subs").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as N[]); 
    setLoading(false);
  };
  
  useEffect(() => { load(); }, []);

  const filteredRows = rows.filter(r => {
    const matchesSearch = r.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" 
      ? true 
      : statusFilter === "confirmed" ? r.confirmed === true : r.confirmed === false;
    return matchesSearch && matchesStatus;
  });

  const updateStatus = async (id: string, confirmed: boolean) => {
    setIsUpdating(true);
    console.log("[Newsletter] Updating status for", id, "to confirmed:", confirmed);
    
    const { error, data } = await supabase
      .from("newsletter_subs")
      .update({ confirmed: confirmed })
      .eq("id", id)
      .select();

    if (error) {
      console.error("[Newsletter] Update error:", error);
      toast.error(error.message);
    } else {
      console.log("[Newsletter] Update success:", data);
      toast.success("Subscriber updated successfully");
      setEditRow(null);
      await load();
    }
    setIsUpdating(false);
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
      <AdminPageHeader 
        title="Newsletter" 
        description={`${rows.length} subscribers total`}
        actions={<Button variant="outline" size="sm" onClick={exportCsv}><Download size={14} className="mr-2"/> Export CSV</Button>} 
      />
      
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-border shadow-sm items-end">
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground flex items-center gap-1.5">
            <Search size={10} /> Search Email
          </label>
          <input 
            type="text" 
            placeholder="Search subscribers..." 
            className="w-full h-10 px-4 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground flex items-center gap-1.5">
            <Filter size={10} /> Filter Status
          </label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 bg-white border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          {(searchTerm !== "" || statusFilter !== "all") && (
            <Button variant="ghost" size="sm" onClick={() => { setSearchTerm(""); setStatusFilter("all"); }} className="h-10">
              <RotateCcw size={14} className="mr-2" /> Reset
            </Button>
          )}
        </div>
      </div>

      <DataTable
        rows={filteredRows} 
        loading={loading} 
        empty="No subscribers match your search."
        columns={[
          { key: "email", header: "Email", render: (r) => <span className="font-medium">{r.email}</span> },
          { 
            key: "confirmed", 
            header: "Status", 
            className: "w-32", 
            render: (r) => (
              <Badge variant={r.confirmed ? "default" : "outline"} className={r.confirmed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ""}>
                {r.confirmed ? "Confirmed" : "Pending"}
              </Badge>
            ) 
          },
          { key: "created_at", header: "Subscribed", className: "w-40 text-xs text-muted-foreground", render: (r) => format(new Date(r.created_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => setEditRow(r)} title="Edit Subscriber">
              <Pencil size={14}/>
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10" title="Delete Subscriber">
              <Trash2 size={14}/>
            </Button>
          </div>
        )}
      />

      <Dialog open={!!editRow} onOpenChange={(v) => !v && !isUpdating && setEditRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Subscription</DialogTitle>
          </DialogHeader>
          {editRow && (
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Subscriber Email</label>
                <div className="p-4 bg-muted/50 rounded-xl text-sm font-medium border border-border">{editRow.email}</div>
              </div>
              
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block">Change Status</label>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant={editRow.confirmed ? "default" : "outline"} 
                    className={editRow.confirmed ? "bg-emerald-600 hover:bg-emerald-700" : "hover:border-emerald-200 hover:bg-emerald-50"}
                    disabled={isUpdating}
                    onClick={() => updateStatus(editRow.id, true)}
                  >
                    Set Confirmed
                  </Button>
                  <Button 
                    variant={!editRow.confirmed ? "default" : "outline"} 
                    disabled={isUpdating}
                    onClick={() => updateStatus(editRow.id, false)}
                  >
                    Set Pending
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">
                  Subscribers in "Pending" status will not receive automated newsletters.
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} title="Remove subscriber?" />
    </>
  );
}