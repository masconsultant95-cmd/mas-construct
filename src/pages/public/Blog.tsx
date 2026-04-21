import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import hero3 from "@/assets/hero-3.jpg";
import { cn } from "@/lib/utils";

export default function Blog() {
  const [params, setParams] = useSearchParams();
  const activeCat = params.get("cat") || "all";
  const [posts, setPosts] = useState<any[] | null>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      const [{ data: p }, { data: c }] = await Promise.all([
        supabase.from("posts").select("*, blog_categories(name,slug)").eq("is_published", true).order("published_at", { ascending: false, nullsFirst: false }),
        supabase.from("blog_categories").select("*").order("name"),
      ]);
      setPosts(p || []);
      setCats(c || []);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!posts) return null;
    let out = posts;
    if (activeCat !== "all") out = out.filter((p) => p.blog_categories?.slug === activeCat);
    if (q.trim()) {
      const s = q.toLowerCase();
      out = out.filter((p) => p.title.toLowerCase().includes(s) || (p.excerpt || "").toLowerCase().includes(s));
    }
    return out;
  }, [posts, activeCat, q]);

  return (
    <>
      <PageHeader eyebrow="Insights" title="From the field." subtitle="Engineering perspectives, project stories, and industry insights from MAS." image={hero3} />

      <section className="section-padding">
        <div className="container-page">
          <div className="flex flex-col md:flex-row gap-4 mb-10 items-start md:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setParams({})}
                className={cn("px-4 py-2 text-sm font-semibold transition-colors border", activeCat === "all" ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground")}
              >
                All
              </button>
              {cats.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setParams({ cat: c.slug })}
                  className={cn("px-4 py-2 text-sm font-semibold transition-colors border", activeCat === c.slug ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground")}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles…" className="pl-10" />
            </div>
          </div>

          {filtered === null ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No posts found.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filtered.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="group block">
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    {p.featured_image ? (
                      <img src={p.featured_image} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">No image</div>
                    )}
                  </div>
                  <div className="mt-4">
                    {p.blog_categories?.name && <p className="text-xs uppercase tracking-widest text-primary font-semibold">{p.blog_categories.name}</p>}
                    <h3 className="mt-2 text-xl font-bold group-hover:text-primary transition-colors line-clamp-2">{p.title}</h3>
                    {p.excerpt && <p className="mt-2 text-muted-foreground line-clamp-3">{p.excerpt}</p>}
                    {p.published_at && (
                      <p className="mt-3 text-xs text-muted-foreground uppercase tracking-widest">
                        {new Date(p.published_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    )}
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