import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Briefcase } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import hero2 from "@/assets/hero-2.jpg";

export default function Careers() {
  const [jobs, setJobs] = useState<any[] | null>(null);

  useEffect(() => {
    supabase
      .from("jobs")
      .select("*, departments(name)")
      .eq("is_open", true)
      .order("posted_at", { ascending: false })
      .then(({ data }) => setJobs(data || []));
  }, []);

  const grouped = (jobs || []).reduce((acc: Record<string, any[]>, j) => {
    const dept = j.departments?.name || "General";
    (acc[dept] = acc[dept] || []).push(j);
    return acc;
  }, {});

  return (
    <>
      <PageHeader eyebrow="Join Us" title="Build the future with MAS." subtitle="Join a team of engineers shaping industries across the Middle East and Africa." image={hero2} />

      <section className="section-padding">
        <div className="container-page">
          {jobs === null ? (
            <div className="space-y-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16">
              <h2 className="text-2xl font-extrabold mb-3">No open positions right now</h2>
              <p className="text-muted-foreground">Check back soon — we're growing fast.</p>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(grouped).map(([dept, items]) => (
                <div key={dept}>
                  <h2 className="text-2xl font-extrabold mb-6 pb-3 border-b border-border">{dept}</h2>
                  <ul className="divide-y divide-border">
                    {(items as any[]).map((j: any) => (
                      <li key={j.id}>
                        <Link to={`/careers/${j.slug}`} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 py-6 group hover:bg-muted px-4 -mx-4 transition-colors">
                          <div>
                            <h3 className="text-lg font-bold group-hover:text-primary">{j.title}</h3>
                            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1 text-sm text-muted-foreground">
                              {j.location && <span className="inline-flex items-center gap-1"><MapPin size={13} />{j.location}</span>}
                              {j.type && <span className="inline-flex items-center gap-1"><Briefcase size={13} />{j.type}</span>}
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                            View role <ArrowRight size={14} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}