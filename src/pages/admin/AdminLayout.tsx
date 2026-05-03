import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, FileText, Briefcase, Newspaper, Users, Image, Settings,
  MessageSquare, Tag, Building2, Trophy, Clock, BarChart3, Globe, LogOut, Home,
} from "lucide-react";

const NAV = [
  { group: "Overview", items: [
    { to: "/admin", end: true, icon: LayoutDashboard, label: "Dashboard" },
  ]},
  { group: "Content", items: [
    { to: "/admin/hero-slides", icon: Image, label: "Hero Slides" },
    { to: "/admin/projects", icon: Building2, label: "Projects" },
    { to: "/admin/services", icon: Briefcase, label: "Services" },
    { to: "/admin/posts", icon: Newspaper, label: "Blog Posts" },
    { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
  ]},
  { group: "Catalog", items: [
    { to: "/admin/taxonomies", icon: Tag, label: "Taxonomies" },
    { to: "/admin/team", icon: Users, label: "Team" },
    { to: "/admin/clients", icon: Trophy, label: "Clients" },
    { to: "/admin/timeline", icon: Clock, label: "Timeline" },
    { to: "/admin/stats", icon: BarChart3, label: "Stats" },
    { to: "/admin/countries", icon: Globe, label: "Countries" },
  ]},
  { group: "Submissions", items: [
    { to: "/admin/messages", icon: MessageSquare, label: "Messages" },
    { to: "/admin/applications", icon: Briefcase, label: "Applications" },
    { to: "/admin/comments", icon: MessageSquare, label: "Comments" },
    { to: "/admin/newsletter", icon: Users, label: "Newsletter" },
  ]},
  { group: "System", items: [
    { to: "/admin/media", icon: Image, label: "Media Library" },
    { to: "/admin/users", icon: Users, label: "Admins & Roles", superAdminOnly: true },
    { to: "/admin/settings", icon: Settings, label: "Settings", adminOnly: true },
  ]},
];

export default function AdminLayout() {
  const { user, isAdmin, isSuperAdmin, signOut } = useAuth();

  return (
    <div className="min-h-screen flex bg-muted">
      <aside className="w-60 bg-card border-r border-border flex flex-col">
        <div className="p-5 border-b border-border">
          <NavLink to="/" className="text-xl font-extrabold">MAS<span className="text-primary">.</span></NavLink>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">Admin Panel</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {NAV.map((g) => (
            <div key={g.group}>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground/70 px-2 mb-2">{g.group}</p>
              <ul className="space-y-0.5">
                {g.items
                  .filter((i: any) => (!i.adminOnly || isAdmin) && (!i.superAdminOnly || isSuperAdmin))
                  .map((i: any) => (
                  <li key={i.to}>
                    <NavLink
                      to={i.to}
                      end={i.end}
                      className={({ isActive }) =>
                        "flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors " +
                        (isActive ? "bg-primary/10 text-primary font-medium" : "text-foreground/80 hover:bg-muted")
                      }
                    >
                      <i.icon size={15} />
                      <span>{i.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-border space-y-2">
          <p className="text-xs text-muted-foreground truncate px-1">{user?.email}</p>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline" className="flex-1"><NavLink to="/"><Home size={14}/></NavLink></Button>
            <Button size="sm" variant="outline" className="flex-1" onClick={signOut}><LogOut size={14}/></Button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden min-w-0">
        <div className="p-6 md:p-8 max-w-7xl mx-auto"><Outlet /></div>
      </main>
    </div>
  );
}