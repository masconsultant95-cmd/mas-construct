import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { AlertCircle, LogOut, Home } from "lucide-react";

export default function NoAccess() {
  const { signOut, user, loading, isStaff } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isStaff) {
      navigate("/admin", { replace: true });
    }
  }, [isStaff, loading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] px-4 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-amber-600/5 rounded-full blur-[120px]" />

      <div className="max-w-md w-full backdrop-blur-xl bg-white/5 border border-white/10 p-8 rounded-3xl shadow-2xl relative z-10 text-center">
        <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
          <AlertCircle className="w-8 h-8 text-amber-500" />
        </div>

        <h1 className="text-3xl font-bold text-white tracking-tight">Access Restricted</h1>
        
        <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/5 inline-block mx-auto mb-6">
          <p className="text-xs font-mono text-amber-200/80 uppercase tracking-widest mb-1">Authenticated As</p>
          <p className="text-sm font-semibold text-white">{user?.email}</p>
        </div>

        <p className="text-zinc-400 text-sm leading-relaxed mb-8">
          This account is authenticated but does not have administrative privileges. 
          Please contact a <span className="text-amber-500 font-medium whitespace-nowrap italic">Super Admin</span> to assign a role to your account.
        </p>

        <div className="grid grid-cols-2 gap-3 mt-8">
          <Button asChild variant="outline" className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white transition-all h-12">
            <Link to="/">
              <Home className="mr-2 w-4 h-4" />
              Back Home
            </Link>
          </Button>
          <Button 
            onClick={signOut} 
            className="rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold h-12 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
          >
            <LogOut className="mr-2 w-4 h-4" />
            Sign Out
          </Button>
        </div>

        <p className="mt-8 text-[10px] text-zinc-600 font-medium uppercase tracking-widest">
          Administrative Security Service
        </p>
      </div>
    </div>
  );
}