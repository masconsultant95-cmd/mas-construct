import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(100),
});

export default function AdminLogin() {
  const { signIn } = useAuth();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) { toast.error("Check email & password"); return; }
    setLoading(true);
    const { error } = await signIn(parsed.data.email, parsed.data.password);
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Signed in"); nav("/admin"); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-md p-8 shadow-sm">
        <Link to="/" className="text-2xl font-extrabold tracking-tight">MAS<span className="text-primary">.</span></Link>
        <h1 className="text-2xl font-bold mt-6">Admin Sign In</h1>
        <p className="text-sm text-muted-foreground mt-1">Access the content management dashboard.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required maxLength={255} />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required maxLength={100} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Signing in…" : "Sign In"}</Button>
        </form>
        <div className="mt-4 flex justify-between text-xs">
          <Link to="/admin/forgot-password" className="text-muted-foreground hover:text-primary">Forgot password?</Link>
          <Link to="/admin/signup" className="text-muted-foreground hover:text-primary">Create account</Link>
        </div>
      </div>
    </div>
  );
}