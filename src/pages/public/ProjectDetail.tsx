import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Briefcase, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState<any | null | undefined>(undefined);
  const [related, setRelated] = useState<any[]>([]);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data } = await supabase.from("projects").select("*, project_categories(name,slug)").eq("slug", slug).eq("is_published", true).maybeSingle();
      setProject(data || null);
      if (data?.category_id) {
        const { data: r } = await supabase.from("projects").select("id,slug,title,cover_image,location,year").eq("is_published", true).eq("category_id", data.category_id).neq("slug", slug).limit(3);
        setRelated(r || []);
      }
    })();
  }, [slug]);

  if (project === undefined) {
    return <div className="pt-32 container-page"><Skeleton className="h-96 w-full" /></div>;
  }
  if (project === null) return <NotFound />;

  const gallery = Array.isArray(project.gallery_json) ? project.gallery_json : [];

  return (
    <>
      <PageHeader eyebrow={project.project_categories?.name || "Project"} title={project.title} image={project.cover_image} />

      <section className="section-padding">
        <div className="container-page">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary mb-8">
            <ArrowLeft size={14} /> All Projects
          </Link>

          <div className="grid lg:grid-cols-3 gap-12">
            <article className="lg:col-span-2">
              {project.body ? (
                <div className="prose prose-lg max-w-none prose-headings:font-extrabold prose-a:text-primary" dangerouslySetInnerHTML={{ __html: project.body }} />
              ) : (
                <p className="text-muted-foreground">Project details coming soon.</p>
              )}
            </article>

            <aside>
              <div className="bg-muted p-6 space-y-5 sticky top-24">
                <p className="eyebrow">Project Details</p>
                {project.client && (
                  <Detail icon={User} label="Client" value={project.client} />
                )}
                {project.location && (
                  <Detail icon={MapPin} label="Location" value={project.location} />
                )}
                {project.year && (
                  <Detail icon={Calendar} label="Year" value={String(project.year)} />
                )}
                {project.scope && (
                  <Detail icon={Briefcase} label="Scope" value={project.scope} />
                )}
                {project.services && (
                  <Detail icon={Briefcase} label="Services" value={project.services} />
                )}
                {project.status && (
                  <Detail icon={Briefcase} label="Status" value={project.status} />
                )}
              </div>
            </aside>
          </div>

          {gallery.length > 0 && (
            <div className="mt-16">
              <p className="eyebrow mb-3">Gallery</p>
              <h2 className="text-3xl font-extrabold mb-8">Project visuals</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gallery.map((url: string, i: number) => (
                  <div key={i} className="aspect-[4/3] overflow-hidden bg-muted">
                    <img src={url} alt={`${project.title} ${i + 1}`} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-padding bg-muted">
          <div className="container-page">
            <p className="eyebrow mb-3">More Projects</p>
            <h2 className="section-title mb-12">Related work</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((p) => (
                <Link key={p.id} to={`/projects/${p.slug}`} className="group block">
                  <div className="aspect-[4/3] overflow-hidden bg-background">
                    {p.cover_image && <img src={p.cover_image} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                  </div>
                  <h3 className="mt-3 font-bold group-hover:text-primary">{p.title}</h3>
                  {p.location && <p className="text-sm text-muted-foreground">{p.location}{p.year ? ` · ${p.year}` : ""}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Detail({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon size={16} className="text-primary mt-1 shrink-0" />
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}