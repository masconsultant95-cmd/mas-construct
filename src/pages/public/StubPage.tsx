import { PageHeader } from "@/components/site/PageHeader";
import { Card } from "@/components/ui/card";
import hero1 from "@/assets/hero-1.jpg";

export default function StubPage({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} image={hero1} />
      <section className="section-padding">
        <div className="container-page">
          <Card className="p-10 text-center max-w-xl mx-auto">
            <p className="eyebrow mb-3">Phase 3</p>
            <h2 className="text-2xl font-bold">Page coming together soon</h2>
            <p className="mt-3 text-muted-foreground">
              The {title} page will be wired up to your live database in Phase 3 of the build.
              The foundation, layout, and content schema are already in place.
            </p>
          </Card>
        </div>
      </section>
    </>
  );
}