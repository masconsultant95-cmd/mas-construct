import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Shield, UserPlus, Mail, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

type AdminEntry = {
  id: string;
  email: string | null;
  full_name: string | null;
  roles: RoleRow[];
};

type RoleRow = { id: string; user_id: string; role: "super_admin" | "admin" };

export default function UsersRoles() {
  const { isSuperAdmin } = useAuth();
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog States
  const [openCreate, setOpenCreate] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminEntry | null>(null);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);

  const [editRole, setEditRole] = useState<"super_admin" | "admin">("admin");
  const [editPassword, setEditPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-admins", {
        body: { action: "list_admins" }
      });
      if (error || data?.error) throw error || data.error;
      setAdmins(data.admins || []);
    } catch (error: any) {
      console.error("[UsersRoles] Load error", error);
      toast.error("Failed to load administrators");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => { load(); }, []);

  const createAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setCreating(true);
    const { data, error } = await supabase.functions.invoke("manage-admins", {
      body: { action: "create_admin", email, password }
    });
    setCreating(false);
    if (error || data?.error) {
      toast.error(error?.message || data?.error || "Failed to create admin");
    } else {
      toast.success("Admin created successfully");
      setOpenCreate(false);
      setEmail("");
      setPassword("");
      load();
    }
  };

  const handleUpdateRole = async () => {
    if (!editingAdmin) return;
    setSaving(true);
    const { data, error } = await supabase.functions.invoke("manage-admins", {
      body: { action: "update_role", userId: editingAdmin.id, role: editRole }
    });
    setSaving(false);
    if (error || data?.error) {
      toast.error(error?.message || data?.error);
    } else {
      toast.success("Role updated");
      setEditingAdmin(null);
      load();
    }
  };

  const handleResetPassword = async () => {
    if (!editingAdmin || !editPassword) return;
    setSaving(true);
    const { data, error } = await supabase.functions.invoke("manage-admins", {
      body: { action: "update_password", userId: editingAdmin.id, password: editPassword }
    });
    setSaving(false);
    if (error || data?.error) {
      toast.error(error?.message || data?.error);
    } else {
      toast.success("Password updated");
      setEditingAdmin(null);
      setEditPassword("");
    }
  };

  const deleteUser = async () => {
    if (!deleteUserId) return;
    const { data, error } = await supabase.functions.invoke("manage-admins", {
      body: { action: "delete_admin", userId: deleteUserId }
    });
    if (error || data?.error) {
      toast.error(error?.message || data?.error);
    } else {
      toast.success("User deleted");
      setDeleteUserId(null);
      load();
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <Shield size={48} className="text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold">Access Restricted</h2>
        <p className="text-muted-foreground max-w-sm">Only Super Admins can manage users and roles.</p>
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader 
        title="Admins & Roles" 
        description="Manage system administrators and their privilege levels."
        actions={
          <Button onClick={() => setOpenCreate(true)}><UserPlus size={14} className="mr-2"/> Create Admin</Button>
        } 
      />

      <DataTable
        rows={admins as any} loading={loading} empty="No administrators yet."
        columns={[
          { 
            key: "user", 
            header: "User", 
            render: (r: AdminEntry) => (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm shrink-0">
                  <Mail size={18} />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{r.email}</div>
                  <div className="text-[10px] text-muted-foreground/60 font-mono truncate">{r.id}</div>
                </div>
              </div>
            ) 
          },
          { 
            key: "role", 
            header: "Current Role", 
            render: (r: AdminEntry) => {
              const role = r.roles[0]?.role || "none";
              return (
                <Badge variant={role === "super_admin" ? "default" : "secondary"} className="uppercase text-[10px] tracking-widest font-bold px-3 py-1">
                  {role.replace("_", " ")}
                </Badge>
              );
            }
          },
          {
            key: "actions",
            header: "",
            render: (r: AdminEntry) => (
              <div className="flex justify-end gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors" 
                  onClick={() => {
                    setEditingAdmin(r);
                    setEditRole(r.roles[0]?.role || "admin");
                  }}
                  title="Edit Admin"
                >
                  <Edit2 size={14}/>
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-destructive hover:text-white hover:bg-destructive transition-colors" 
                  onClick={() => setDeleteUserId(r.id)}
                  title="Delete User"
                >
                  <Trash2 size={14}/>
                </Button>
              </div>
            )
          }
        ]}
      />

      {/* Create New Admin Dialog */}
      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Create New Administrator</DialogTitle>
            <DialogDescription>
              Create an account with email and password.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={createAdmin} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Initial Password</Label>
              <Input id="password" type="password" placeholder="Minimum 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            <Button type="submit" className="w-full mt-2" disabled={creating}>
              {creating ? "Creating..." : "Create Account"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Admin Dialog */}
      <Dialog open={!!editingAdmin} onOpenChange={(v) => !v && setEditingAdmin(null)}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Edit Administrator</DialogTitle>
            <DialogDescription>
              Manage settings for {editingAdmin?.email}
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="role" className="pt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="role">Update Role</TabsTrigger>
              <TabsTrigger value="password">Reset Password</TabsTrigger>
            </TabsList>
            
            <TabsContent value="role" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Assigned Role</Label>
                <Select value={editRole} onValueChange={(v) => setEditRole(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground mt-2">
                  Super Admins have full control over user management and system settings.
                </p>
              </div>
              <Button onClick={handleUpdateRole} className="w-full" disabled={saving}>
                {saving ? "Saving Changes..." : "Save Role"}
              </Button>
            </TabsContent>
            
            <TabsContent value="password" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input 
                  type="password" 
                  placeholder="Minimum 6 characters" 
                  value={editPassword} 
                  onChange={(e) => setEditPassword(e.target.value)} 
                  required 
                  minLength={6} 
                />
              </div>
              <Button onClick={handleResetPassword} className="w-full" disabled={saving || !editPassword}>
                {saving ? "Updating..." : "Update Password"}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <ConfirmDelete 
        open={!!deleteUserId} 
        onOpenChange={(v) => !v && setDeleteUserId(null)} 
        onConfirm={deleteUser} 
        title="Delete account permanently?" 
        description="This will remove the user from auth and delete their administrative roles. This cannot be undone."
      />
    </>
  );
}