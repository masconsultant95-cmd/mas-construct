import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useSettings } from "@/hooks/useSettings";

export function Header() {
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const overHero = !scrolled;

  const NAV = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/services", label: "Services" },
    { to: "/projects", label: "Projects" },
    ...(settings.toggles_json.show_careers ? [{ to: "/careers", label: "Careers" }] : []),
    ...(settings.toggles_json.show_blog ? [{ to: "/blog", label: "Blog" }] : []),
    { to: "/contact", label: "Contact" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled 
          ? "bg-background/90 backdrop-blur-md border-b border-border shadow-sm" 
          : "bg-gradient-to-b from-black/50 via-black/20 to-transparent",
      )}
    >
      <div className="container-page flex items-center justify-between h-20 md:h-24">
        <Link to="/" className={cn("flex flex-col items-center gap-1 group", overHero ? "text-white" : "text-foreground")}>
          {settings.logo_url && (
            <img 
              src={settings.logo_url} 
              alt={settings.brand_json.name} 
              style={{ height: `${settings.brand_json.logo_height || 40}px` }} 
              className="w-auto block transition-transform group-hover:scale-105" 
            />
          )}
          
          {(settings.brand_json.show_title_with_logo || !settings.logo_url) && (
            <span className={cn(
              "font-bold tracking-tight leading-none text-center",
              settings.logo_url ? "text-[11px] md:text-[13px] uppercase tracking-[0.1em] mt-1" : "text-xl md:text-2xl"
            )}>
              {settings.brand_json.name}<span className="text-primary">.</span>
            </span>
          )}
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {NAV.map((n) => {
            const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  overHero ? "text-white/90" : "text-foreground",
                  active && "text-primary",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link to="/contact">Contact Us</Link>
          </Button>
          <button
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
            className={cn("lg:hidden p-2", overHero ? "text-white" : "text-foreground")}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-background border-t border-border">
          <nav className="container-page py-4 flex flex-col gap-1">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="py-3 px-2 text-foreground hover:text-primary border-b border-border/50 last:border-0"
              >
                {n.label}
              </Link>
            ))}
            <Button asChild className="mt-3">
              <Link to="/contact">Contact Us</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}