import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, Trash2, Download, Search, Filter, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type A = { id: string; name: string; email: string; phone: string | null; linkedin: string | null; cover_letter: string | null; cv_url: string | null; status: string; created_at: string; job_id: string };
const STATUSES = ["new", "reviewing", "interview", "hired", "rejected"];

export default function JobApplications() {
  const [rows, setRows] = useState<A[]>([]);
  const [jobs, setJobs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<A | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const [appsRes, jobsRes] = await Promise.all([
      supabase.from("job_applications").select("*").order("created_at", { ascending: false }),
      supabase.from("jobs").select("id,title"),
    ]);
    if (appsRes.error) toast.error(appsRes.error.message);
    setRows((appsRes.data ?? []) as A[]);
    setJobs(Object.fromEntries((jobsRes.data ?? []).map((j: any) => [j.id, j.title])));
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("job_applications").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("job_applications").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  const downloadCv = async (path: string) => {
    try {
      let fileUrl = path;
      if (!path.startsWith("http")) {
        const { data, error } = await supabase.storage.from("cvs").createSignedUrl(path, 60);
        if (error) throw error;
        fileUrl = data.signedUrl;
      }
      const link = document.createElement("a");
      link.href = fileUrl;
      link.setAttribute("download", `CV-${view?.name || "applicant"}.pdf`);
      link.target = "_blank"; 
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Download initiated");
    } catch (err: any) {
      toast.error(`Download failed: ${err.message || "Unknown error"}`);
      window.open(path, "_blank");
    }
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const filteredRows = rows.filter(r => {
    const matchesSearch = r.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <AdminPageHeader title="Job Applications" description={`${rows.length} total applications`} />
      
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-border shadow-sm items-end">
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground flex items-center gap-1.5">
            <Search size={10} /> Search by Email
          </label>
          <input 
            type="text" 
            placeholder="Search email address..." 
            className="w-full h-10 px-4 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground flex items-center gap-1.5">
            <Filter size={10} /> Filter by Status
          </label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 bg-white border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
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
        rows={filteredRows} loading={loading} empty="No applications found."
        columns={[
          { key: "name", header: "Applicant", render: (r) => <div><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.email}</div></div> },
          { key: "job", header: "Job", render: (r) => <span className="text-sm">{jobs[r.job_id] ?? "—"}</span> },
          { key: "status", header: "Status", className: "w-32", render: (r) => <Badge variant={r.status === "hired" ? "default" : "outline"}>{r.status}</Badge> },
          { key: "created_at", header: "Applied", className: "w-32 text-xs text-muted-foreground", render: (r) => format(new Date(r.created_at), "MMM d, yyyy") },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => setView(r)}><Eye size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 size={14}/></Button>
        </>)}
      />

      <Dialog open={!!view} onOpenChange={(v) => !v && setView(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{view?.name}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap text-sm">
                <Badge variant="outline"><a href={`mailto:${view.email}`}>{view.email}</a></Badge>
                {view.phone && <Badge variant="outline">{view.phone}</Badge>}
                {view.linkedin && <Badge variant="outline"><a href={view.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></Badge>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Status:</span>
                <Select value={view.status} onValueChange={(v) => { setStatus(view.id, v); setView({ ...view, status: v }); }}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
                </Select>
                {view.cv_url && <Button size="sm" variant="outline" onClick={() => downloadCv(view.cv_url!)}><Download size={14} className="mr-2"/> Download CV</Button>}
              </div>
              {view.cover_letter && (<div className="border-t border-border pt-4">
                <div className="text-xs uppercase text-muted-foreground mb-2 font-bold tracking-widest">Cover letter</div>
                <div className="whitespace-pre-wrap text-sm leading-relaxed p-4 bg-muted/30 rounded-lg">{view.cover_letter}</div>
              </div>)}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}