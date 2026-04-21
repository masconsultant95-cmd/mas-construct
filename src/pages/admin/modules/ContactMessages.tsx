import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Mail, MailOpen, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type M = { id: string; name: string; email: string; phone: string | null; subject: string | null; message: string; is_read: boolean; created_at: string };

export default function ContactMessages() {
  const [rows, setRows] = useState<M[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<M | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as M[]); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const toggleRead = async (m: M) => {
    const { error } = await supabase.from("contact_messages").update({ is_read: !m.is_read }).eq("id", m.id);
    if (error) return toast.error(error.message);
    load();
  };

  const openView = async (m: M) => {
    setView(m);
    if (!m.is_read) await supabase.from("contact_messages").update({ is_read: true }).eq("id", m.id).then(() => load());
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("contact_messages").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Contact Messages" description={`${rows.filter((r) => !r.is_read).length} unread of ${rows.length}`} />
      <DataTable
        rows={rows} loading={loading} empty="No messages yet."
        columns={[
          { key: "status", header: "", className: "w-8", render: (r) => !r.is_read ? <Mail size={14} className="text-primary" /> : <MailOpen size={14} className="text-muted-foreground" /> },
          { key: "name", header: "From", render: (r) => <div><div className={!r.is_read ? "font-semibold" : ""}>{r.name}</div><div className="text-xs text-muted-foreground">{r.email}</div></div> },
          { key: "subject", header: "Subject", render: (r) => <span className={!r.is_read ? "font-semibold" : ""}>{r.subject ?? "—"}</span> },
          { key: "created_at", header: "Date", className: "w-36 text-xs text-muted-foreground", render: (r) => format(new Date(r.created_at), "MMM d, yyyy HH:mm") },
        ]}
        actions={(r) => (<>
          <Button size="sm" variant="ghost" onClick={() => openView(r)}><Eye size={14}/></Button>
          <Button size="sm" variant="ghost" onClick={() => toggleRead(r)}>{r.is_read ? <Mail size={14}/> : <MailOpen size={14}/>}</Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteId(r.id)}><Trash2 size={14}/></Button>
        </>)}
      />
      <Dialog open={!!view} onOpenChange={(v) => !v && setView(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{view?.subject ?? "Message"}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 text-sm">
                <Badge variant="outline">{view.name}</Badge>
                <Badge variant="outline"><a href={`mailto:${view.email}`}>{view.email}</a></Badge>
                {view.phone && <Badge variant="outline">{view.phone}</Badge>}
                <Badge variant="outline">{format(new Date(view.created_at), "PPpp")}</Badge>
              </div>
              <div className="border-t border-border pt-4 whitespace-pre-wrap text-sm leading-relaxed">{view.message}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </>
  );
}