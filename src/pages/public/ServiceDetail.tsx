import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/NotFound";
import hero1 from "@/assets/hero-1.jpg";

export default function ServiceDetail() {
  const { slug } = useParams();
  const [service, setService] = useState<any | null | undefined>(undefined);
  const [related, setRelated] = useState<any[]>([]);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data } = await supabase.from("services").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
      setService(data || null);
      const { data: r } = await supabase.from("services").select("id,slug,title,short_desc,number").eq("is_published", true).neq("slug", slug).order("sort_order").limit(3);
      setRelated(r || []);
    })();
  }, [slug]);

  if (service === undefined) {
    return <div className="pt-32 container-page"><Skeleton className="h-96 w-full" /></div>;
  }
  if (service === null) return <NotFound />;

  return (
    <>
      <PageHeader eyebrow="Our Services" title={service.title} subtitle={service.short_desc || undefined} image={service.image || hero1} />

      <section className="section-padding">
        <div className="container-page grid lg:grid-cols-3 gap-12">
          <article className="lg:col-span-2">
            {service.body ? (
              <div className="prose prose-lg max-w-none prose-headings:font-extrabold prose-a:text-primary" dangerouslySetInnerHTML={{ __html: service.body }} />
            ) : (
              <p className="text-muted-foreground">More information coming soon.</p>
            )}
          </article>
          <aside className="lg:col-span-1">
            <div className="bg-muted p-8 sticky top-24">
              <p className="eyebrow mb-3">Get Started</p>
              <h3 className="text-2xl font-extrabold">Discuss your project</h3>
              <p className="mt-3 text-muted-foreground">
                Talk to our engineers about how {service.title.toLowerCase()} can support your goals.
              </p>
              <Button asChild className="mt-6 w-full"><Link to="/contact">Contact Us <ArrowRight size={14} className="ml-1" /></Link></Button>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-padding bg-muted">
          <div className="container-page">
            <p className="eyebrow mb-3">Related</p>
            <h2 className="section-title mb-12">Explore other services</h2>
            <div className="grid md:grid-cols-3 gap-px bg-border">
              {related.map((s) => (
                <Link key={s.id} to={`/services/${s.slug}`} className="bg-background p-8 hover:bg-foreground hover:text-background transition-colors group">
                  {s.number && <p className="text-primary font-bold">{s.number}.</p>}
                  <h3 className="text-xl font-bold mt-3">{s.title}</h3>
                  {s.short_desc && <p className="mt-2 text-sm text-muted-foreground group-hover:text-background/70 line-clamp-2">{s.short_desc}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}