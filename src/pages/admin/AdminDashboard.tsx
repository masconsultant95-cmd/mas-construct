import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Building2, Newspaper, MessageSquare, Briefcase, Users, MailCheck } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ projects: 0, posts: 0, comments: 0, applications: 0, messages: 0, subs: 0 });

  useEffect(() => {
    (async () => {
      const head = { count: "exact" as const, head: true };
      const [p, b, c, j, m, n] = await Promise.all([
        supabase.from("projects").select("*", head),
        supabase.from("posts").select("*", head),
        supabase.from("comments").select("*", head).eq("status", "pending"),
        supabase.from("job_applications").select("*", head).eq("status", "new"),
        supabase.from("contact_messages").select("*", head).eq("is_read", false),
        supabase.from("newsletter_subs").select("*", head),
      ]);
      setStats({
        projects: p.count ?? 0, posts: b.count ?? 0, comments: c.count ?? 0,
        applications: j.count ?? 0, messages: m.count ?? 0, subs: n.count ?? 0,
      });
    })();
  }, []);

  const cards = [
    { label: "Projects", value: stats.projects, icon: Building2 },
    { label: "Blog Posts", value: stats.posts, icon: Newspaper },
    { label: "Pending Comments", value: stats.comments, icon: MessageSquare },
    { label: "New Applications", value: stats.applications, icon: Briefcase },
    { label: "Unread Messages", value: stats.messages, icon: MailCheck },
    { label: "Newsletter Subs", value: stats.subs, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back. Here's a quick overview of your site.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{c.label}</p>
              <c.icon size={18} className="text-primary" />
            </div>
            <p className="text-3xl font-bold mt-2">{c.value}</p>
          </Card>
        ))}
      </div>
      <Card className="p-6">
        <h2 className="text-lg font-semibold">Phase 1 complete ✅</h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Foundation is in place: design system, full database with RLS, storage buckets, layout, routing, and auth.
          The admin modules (Projects, Services, Posts, Pages, etc.) will be built in Phase 2 and the live public pages
          will be wired up to your data in Phase 3.
        </p>
        <p className="text-sm text-muted-foreground mt-4">
          <strong>To grant yourself admin access:</strong> open Cloud → Database → user_roles table and insert a row with your
          <code className="mx-1 px-1 py-0.5 bg-muted rounded text-xs">user_id</code> (find it in the auth.users table) and role = <code className="mx-1 px-1 py-0.5 bg-muted rounded text-xs">admin</code>.
        </p>
      </Card>
    </div>
  );
}