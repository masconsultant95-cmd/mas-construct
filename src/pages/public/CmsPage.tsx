import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/NotFound";
import hero1 from "@/assets/hero-1.jpg";

/** Renders a CMS-managed page by slug (e.g. privacy-policy, terms). */
export default function CmsPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const [page, setPage] = useState<any | null | undefined>(undefined);

  useEffect(() => {
    supabase.from("pages").select("*").eq("slug", slug).maybeSingle()
      .then(({ data }) => setPage(data || null));
  }, [slug]);

  if (page === undefined) return <div className="pt-32 container-page"><Skeleton className="h-96 w-full" /></div>;

  // If no DB page, render a graceful default with the fallback title.
  const title = page?.title || fallbackTitle;
  const sections: any = page?.sections_json || {};
  const html = sections?.body || sections?.content || "";

  if (page === null) {
    return (
      <>
        <PageHeader title={title} image={hero1} />
        <section className="section-padding">
          <div className="container-page max-w-3xl">
            <p className="text-muted-foreground">This page hasn't been published yet. Please check back soon.</p>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader title={title} image={page.hero_image || hero1} />
      <section className="section-padding">
        <div className="container-page max-w-3xl">
          {html ? (
            <article className="prose prose-lg max-w-none prose-headings:font-extrabold prose-a:text-primary" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <p className="text-muted-foreground">Content coming soon.</p>
          )}
        </div>
      </section>
    </>
  );
}