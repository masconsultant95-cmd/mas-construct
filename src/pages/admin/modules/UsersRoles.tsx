import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Profile = { id: string; full_name: string | null };
type RoleRow = { id: string; user_id: string; role: "admin" | "editor" | "author" };
const ROLES: RoleRow["role"][] = ["admin", "editor", "author"];

export default function UsersRoles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [pickUser, setPickUser] = useState<string>("");
  const [pickRole, setPickRole] = useState<RoleRow["role"]>("editor");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const [p, r] = await Promise.all([
      supabase.from("profiles").select("id,full_name"),
      supabase.from("user_roles").select("*"),
    ]);
    setProfiles((p.data ?? []) as Profile[]);
    setRoles((r.data ?? []) as RoleRow[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const grouped = profiles.map((p) => ({
    ...p,
    roles: roles.filter((r) => r.user_id === p.id),
  }));

  const grant = async () => {
    if (!pickUser) { toast.error("Select a user"); return; }
    const { error } = await supabase.from("user_roles").insert({ user_id: pickUser, role: pickRole });
    if (error) return toast.error(error.message);
    toast.success("Role granted"); setOpen(false); load();
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("user_roles").delete().eq("id", deleteId);
    if (error) return toast.error(error.message);
    toast.success("Role revoked"); setDeleteId(null); load();
  };

  return (
    <>
      <AdminPageHeader title="Users & Roles" description="Grant admin / editor / author privileges."
        actions={<Button onClick={() => setOpen(true)}><Plus size={14}/> Grant role</Button>} />
      <DataTable
        rows={grouped as any} loading={loading} empty="No users yet."
        columns={[
          { key: "name", header: "User", render: (r: any) => <div><div className="font-medium">{r.full_name || "(no name)"}</div><div className="text-xs text-muted-foreground font-mono">{r.id.slice(0, 8)}…</div></div> },
          { key: "roles", header: "Roles", render: (r: any) => (
            <div className="flex flex-wrap gap-1">
              {r.roles.length === 0 ? <span className="text-xs text-muted-foreground">No roles</span> :
                r.roles.map((rr: RoleRow) => (
                  <Badge key={rr.id} variant={rr.role === "admin" ? "default" : "outline"} className="gap-1">
                    {rr.role}
                    <button onClick={() => setDeleteId(rr.id)} className="hover:text-destructive ml-1"><Trash2 size={10}/></button>
                  </Badge>
                ))}
            </div>
          )},
        ]}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Grant role</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">User</Label>
              <Select value={pickUser} onValueChange={setPickUser}>
                <SelectTrigger><SelectValue placeholder="Pick a user"/></SelectTrigger>
                <SelectContent>{profiles.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name || p.id.slice(0,8)}</SelectItem>)}</SelectContent>
              </Select></div>
            <div className="space-y-1.5"><Label className="text-xs">Role</Label>
              <Select value={pickRole} onValueChange={(v) => setPickRole(v as RoleRow["role"])}>
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select></div>
            <Button onClick={grant} className="w-full">Grant</Button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} title="Revoke role?" />
    </>
  );
}