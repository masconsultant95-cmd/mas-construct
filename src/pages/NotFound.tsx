import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();
  useEffect(() => {
    console.error("404:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 dark-section">
      <div className="text-center max-w-md">
        <p className="eyebrow mb-4">Error 404</p>
        <h1 className="text-7xl md:text-9xl font-extrabold text-white tracking-tighter">404</h1>
        <p className="mt-4 text-white/70">The page you're looking for doesn't exist or has been moved.</p>
        <Button asChild className="mt-8"><Link to="/">Back to Home</Link></Button>
      </div>
    </div>
  );
};

export default NotFound;
