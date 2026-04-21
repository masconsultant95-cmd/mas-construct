import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Briefcase, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import NotFound from "@/pages/NotFound";

export default function JobDetail() {
  const { slug } = useParams();
  const [job, setJob] = useState<any | null | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", linkedin: "", cover_letter: "" });

  useEffect(() => {
    if (!slug) return;
    supabase.from("jobs").select("*, departments(name)").eq("slug", slug).eq("is_open", true).maybeSingle()
      .then(({ data }) => setJob(data || null));
  }, [slug]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setSubmitting(true);
    try {
      let cv_url: string | null = null;
      const file = fileRef.current?.files?.[0];
      if (file) {
        if (file.size > 8 * 1024 * 1024) {
          toast.error("CV must be under 8MB");
          setSubmitting(false);
          return;
        }
        const ext = file.name.split(".").pop();
        const path = `${job.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await supabase.storage.from("cvs").upload(path, file, { upsert: false });
        if (upErr) throw upErr;
        cv_url = path;
      }
      const { error } = await supabase.from("job_applications").insert({
        job_id: job.id, name: form.name, email: form.email, phone: form.phone || null,
        linkedin: form.linkedin || null, cover_letter: form.cover_letter || null, cv_url, status: "new",
      });
      if (error) throw error;
      toast.success("Application submitted! We'll be in touch.");
      setForm({ name: "", email: "", phone: "", linkedin: "", cover_letter: "" });
      if (fileRef.current) fileRef.current.value = "";
    } catch (err: any) {
      toast.error(err.message || "Could not submit application");
    } finally {
      setSubmitting(false);
    }
  };

  if (job === undefined) return <div className="pt-32 container-page"><Skeleton className="h-96 w-full" /></div>;
  if (job === null) return <NotFound />;

  return (
    <>
      <PageHeader eyebrow={job.departments?.name || "Open Position"} title={job.title} image={undefined} />

      <section className="section-padding">
        <div className="container-page">
          <Link to="/careers" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary mb-8">
            <ArrowLeft size={14} /> All Openings
          </Link>

          <div className="grid lg:grid-cols-3 gap-12">
            <article className="lg:col-span-2 space-y-8">
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {job.location && <span className="inline-flex items-center gap-2"><MapPin size={14} />{job.location}</span>}
                {job.type && <span className="inline-flex items-center gap-2"><Briefcase size={14} />{job.type}</span>}
                {job.closing_at && <span className="inline-flex items-center gap-2"><Calendar size={14} />Closes {new Date(job.closing_at).toLocaleDateString()}</span>}
              </div>

              {job.description && (
                <div>
                  <h2 className="text-2xl font-extrabold mb-4">About the role</h2>
                  <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: job.description }} />
                </div>
              )}
              {job.requirements && (
                <div>
                  <h2 className="text-2xl font-extrabold mb-4">What you'll bring</h2>
                  <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: job.requirements }} />
                </div>
              )}
              {job.benefits && (
                <div>
                  <h2 className="text-2xl font-extrabold mb-4">What we offer</h2>
                  <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: job.benefits }} />
                </div>
              )}
            </article>

            <aside>
              <form onSubmit={submit} className="bg-muted p-6 space-y-4 sticky top-24">
                <p className="eyebrow">Apply Now</p>
                <h3 className="text-xl font-extrabold">Submit your application</h3>
                <div>
                  <Label htmlFor="ap-name">Full name *</Label>
                  <Input id="ap-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="ap-email">Email *</Label>
                  <Input id="ap-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="ap-phone">Phone</Label>
                  <Input id="ap-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="ap-linkedin">LinkedIn URL</Label>
                  <Input id="ap-linkedin" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="ap-cv">CV / Resume (PDF, DOC, max 8MB)</Label>
                  <Input id="ap-cv" ref={fileRef} type="file" accept=".pdf,.doc,.docx" />
                </div>
                <div>
                  <Label htmlFor="ap-cl">Cover letter</Label>
                  <Textarea id="ap-cl" rows={4} value={form.cover_letter} onChange={(e) => setForm({ ...form, cover_letter: e.target.value })} />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Submitting…" : "Submit Application"}
                </Button>
              </form>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}