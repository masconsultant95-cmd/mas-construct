import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) toast.error(error.message);
    else toast.success("Check your email for the reset link.");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-md p-8 shadow-sm">
        <Link to="/" className="text-2xl font-extrabold tracking-tight">MAS<span className="text-primary">.</span></Link>
        <h1 className="text-2xl font-bold mt-6">Reset Password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label>Email</Label><Input type="email" required maxLength={255} value={email} onChange={(e)=>setEmail(e.target.value)} /></div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Sending…" : "Send reset link"}</Button>
        </form>
        <div className="mt-4 text-xs text-center">
          <Link to="/admin/login" className="text-muted-foreground hover:text-primary">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}