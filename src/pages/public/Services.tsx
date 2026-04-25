import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import hero1 from "@/assets/hero-1.jpg";

export default function Services() {
  const [services, setServices] = useState<any[] | null>(null);

  useEffect(() => {
    supabase
      .from("services")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
      .then(({ data }) => setServices(data || []));
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="What We Do"
        title="End-to-end engineering services."
        subtitle="From concept to commissioning — comprehensive solutions across every discipline."
        image={hero1}
      />

      <section className="section-padding">
        <div className="container-page">
          {services === null ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-72 bg-muted" />)}
            </div>
          ) : services.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No services published yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((s) => (
                <Link
                  key={s.id}
                  to={`/services/${s.slug}`}
                  className="bg-background p-8 md:p-10 border border-border hover:border-primary hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col rounded-sm"
                >
                  {s.number && <p className="text-primary font-bold text-lg">{s.number}.</p>}
                  <h3 className="text-xl md:text-2xl font-bold mt-3 transition-colors group-hover:text-primary">{s.title}</h3>
                  {s.short_desc && (
                    <p className="mt-4 text-muted-foreground leading-relaxed flex-1">
                      {s.short_desc}
                    </p>
                  )}
                  <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary/80 group-hover:text-primary tracking-wide uppercase">
                    Learn more <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}