import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import hero1 from "@/assets/hero-1.jpg";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const activeCategory = params.get("category") || "all";
  const activeClient = params.get("client") || "all";
  const [projects, setProjects] = useState<any[] | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const [{ data: p }, { data: c }, { data: cl }] = await Promise.all([
        supabase.from("projects").select("*, project_categories(name,slug)").eq("is_published", true).order("sort_order"),
        supabase.from("project_categories").select("*").order("sort_order"),
        supabase.from("clients").select("id,name").order("name"),
      ]);
      setProjects(p || []);
      setCategories(c || []);
      setClients(cl || []);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!projects) return null;
    return projects.filter((p) => {
      const matchesCat = activeCategory === "all" || p.project_categories?.slug === activeCategory;
      const matchesClient = activeClient === "all" || p.client === activeClient;
      return matchesCat && matchesClient;
    });
  }, [projects, activeCategory, activeClient]);

  return (
    <>
      <PageHeader eyebrow="Portfolio" title="Selected projects." subtitle="Two decades of mega-projects across pharmaceutical, industrial, logistics and commercial sectors." image={hero1} />

      <section className="section-padding">
        <div className="container-page">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const newParams = new URLSearchParams(params);
                  newParams.delete("category");
                  setParams(newParams);
                }}
                className={cn("px-4 py-2 text-sm font-semibold transition-colors border", activeCategory === "all" ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground")}
              >
                All Projects
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    const newParams = new URLSearchParams(params);
                    newParams.set("category", c.slug);
                    setParams(newParams);
                  }}
                  className={cn("px-4 py-2 text-sm font-semibold transition-colors border", activeCategory === c.slug ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground")}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Client Filter Dropdown */}
            <div className="flex items-center gap-3 min-w-[220px]">
              <Filter size={14} className="text-muted-foreground" />
              <Select 
                value={activeClient} 
                onValueChange={(val) => {
                  const newParams = new URLSearchParams(params);
                  if (val === "all") newParams.delete("client");
                  else newParams.set("client", val);
                  setParams(newParams);
                }}
              >
                <SelectTrigger className="h-10 border-border bg-background">
                  <SelectValue placeholder="Filter by Client" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {activeClient !== "all" && (
            <div className="md:hidden flex items-center gap-2 mb-8 p-3 bg-muted rounded-sm w-fit border border-border/50">
              <span className="text-sm font-medium text-muted-foreground italic">Client:</span>
              <span className="text-sm font-bold">{activeClient}</span>
              <button 
                onClick={() => {
                  const newParams = new URLSearchParams(params);
                  newParams.delete("client");
                  setParams(newParams);
                }}
                className="ml-2 text-xs font-bold text-primary hover:underline"
              >
                Clear
              </button>
            </div>
          )}

          {filtered === null ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No projects found in this category.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => (
                <Link key={p.id} to={`/projects/${p.slug}`} className="group block">
                  <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                    {p.cover_image ? (
                      <img src={p.cover_image} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">No image</div>
                    )}
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors" />
                  </div>
                  <div className="mt-4">
                    {p.project_categories?.name && <p className="text-xs uppercase tracking-widest text-primary font-semibold">{p.project_categories.name}</p>}
                    <h3 className="mt-1 text-lg font-bold group-hover:text-primary transition-colors">{p.title}</h3>
                    {p.location && <p className="text-sm text-muted-foreground mt-1">{p.location}{p.year ? ` · ${p.year}` : ""}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}