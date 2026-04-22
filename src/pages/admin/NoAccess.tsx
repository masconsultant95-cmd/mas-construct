import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function NoAccess() {
  const { signOut, user, loading, isStaff } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isStaff) {
      navigate("/admin", { replace: true });
    }
  }, [isStaff, loading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold">No Access</h1>
        <p className="text-muted-foreground mt-3">
          Your account ({user?.email}) doesn't have permission to view this area.
          An administrator must assign you a role in the <code className="px-1 py-0.5 bg-card rounded text-xs">user_roles</code> table.
        </p>
        <div className="flex justify-center gap-3 mt-6">
          <Button asChild variant="outline"><Link to="/">Back to site</Link></Button>
          <Button onClick={signOut}>Sign out</Button>
        </div>
      </div>
    </div>
  );
}