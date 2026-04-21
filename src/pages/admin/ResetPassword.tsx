import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function ResetPassword() {
  const nav = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Supabase handles the recovery hash automatically; user is signed in temporarily.
    supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be ≥ 8 characters"); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Password updated"); nav("/admin/login"); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-md p-8 shadow-sm">
        <h1 className="text-2xl font-bold">Set New Password</h1>
        {!ready && <p className="text-sm text-muted-foreground mt-2">Validating reset link…</p>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label>New password</Label><Input type="password" required minLength={8} maxLength={100} value={password} onChange={(e)=>setPassword(e.target.value)} /></div>
          <Button type="submit" disabled={loading || !ready} className="w-full">{loading ? "Updating…" : "Update password"}</Button>
        </form>
      </div>
    </div>
  );
}