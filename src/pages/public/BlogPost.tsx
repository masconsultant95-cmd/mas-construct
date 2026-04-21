import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import NotFound from "@/pages/NotFound";

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState<any | null | undefined>(undefined);
  const [comments, setComments] = useState<any[]>([]);
  const [related, setRelated] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", email: "", body: "" });
  const [submitting, setSubmitting] = useState(false);

  const loadComments = async (postId: string) => {
    const { data } = await supabase.from("comments").select("*").eq("post_id", postId).eq("status", "approved").order("created_at", { ascending: false });
    setComments(data || []);
  };

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data } = await supabase.from("posts").select("*, blog_categories(name,slug)").eq("slug", slug).eq("is_published", true).maybeSingle();
      setPost(data || null);
      if (data) {
        loadComments(data.id);
        const { data: r } = await supabase.from("posts").select("id,slug,title,featured_image,published_at").eq("is_published", true).neq("slug", slug).order("published_at", { ascending: false, nullsFirst: false }).limit(3);
        setRelated(r || []);
      }
    })();
  }, [slug]);

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    setSubmitting(true);
    const { error } = await supabase.from("comments").insert({
      post_id: post.id, name: form.name, email: form.email, body: form.body, status: "pending",
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not submit comment");
    } else {
      toast.success("Comment submitted for review");
      setForm({ name: "", email: "", body: "" });
    }
  };

  if (post === undefined) return <div className="pt-32 container-page"><Skeleton className="h-96 w-full" /></div>;
  if (post === null) return <NotFound />;

  return (
    <>
      <PageHeader eyebrow={post.blog_categories?.name || "Article"} title={post.title} subtitle={post.excerpt || undefined} image={post.featured_image} />

      <section className="section-padding">
        <div className="container-page max-w-3xl">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary mb-8">
            <ArrowLeft size={14} /> Back to Blog
          </Link>

          {post.published_at && (
            <p className="text-sm text-muted-foreground uppercase tracking-widest mb-6">
              {new Date(post.published_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
            </p>
          )}

          {post.body ? (
            <article className="prose prose-lg max-w-none prose-headings:font-extrabold prose-a:text-primary" dangerouslySetInnerHTML={{ __html: post.body }} />
          ) : (
            <p className="text-muted-foreground">No content yet.</p>
          )}

          {/* Comments */}
          <div className="mt-16 pt-12 border-t border-border">
            <h2 className="text-2xl font-extrabold mb-6">Comments ({comments.length})</h2>
            {comments.length === 0 ? (
              <p className="text-muted-foreground mb-8">Be the first to comment.</p>
            ) : (
              <div className="space-y-6 mb-12">
                {comments.map((c) => (
                  <div key={c.id} className="bg-muted p-5">
                    <div className="flex items-baseline justify-between">
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</p>
                    </div>
                    <p className="mt-2 text-foreground/80 whitespace-pre-line">{c.body}</p>
                  </div>
                ))}
              </div>
            )}

            <h3 className="text-xl font-extrabold mb-4">Leave a comment</h3>
            <form onSubmit={submitComment} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Input required type="email" placeholder="Email (not published)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <Textarea required placeholder="Your comment…" rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
              <Button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit Comment"}</Button>
              <p className="text-xs text-muted-foreground">Comments are reviewed before publishing.</p>
            </form>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-padding bg-muted">
          <div className="container-page">
            <p className="eyebrow mb-3">More Reading</p>
            <h2 className="section-title mb-12">Related articles</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {related.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="group block">
                  <div className="aspect-[4/3] overflow-hidden bg-background">
                    {p.featured_image && <img src={p.featured_image} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                  </div>
                  <h3 className="mt-3 font-bold group-hover:text-primary line-clamp-2">{p.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}