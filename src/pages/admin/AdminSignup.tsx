import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  fullName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(100),
});

export default function AdminSignup() {
  const { signUp } = useAuth();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error("Check your details (password ≥ 8 chars)"); return; }
    setLoading(true);
    const { error } = await signUp(parsed.data.email, parsed.data.password, parsed.data.fullName);
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Account created. You may need to confirm your email — then ask an admin to grant you access."); nav("/admin/login"); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-md p-8 shadow-sm">
        <Link to="/" className="text-2xl font-extrabold tracking-tight">MAS<span className="text-primary">.</span></Link>
        <h1 className="text-2xl font-bold mt-6">Create Account</h1>
        <p className="text-sm text-muted-foreground mt-1">An admin must grant your account access after signup.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label>Full name</Label><Input value={form.fullName} onChange={(e)=>setForm({...form,fullName:e.target.value})} required maxLength={100}/></div>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} required maxLength={255}/></div>
          <div><Label>Password</Label><Input type="password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} required minLength={8} maxLength={100}/></div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Creating…" : "Create Account"}</Button>
        </form>
        <div className="mt-4 text-xs text-center">
          <Link to="/admin/login" className="text-muted-foreground hover:text-primary">Already have an account? Sign in</Link>
        </div>
      </div>
    </div>
  );
}