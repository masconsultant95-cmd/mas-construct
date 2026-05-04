import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import masOwner from "@/assets/mas-owner.jpeg";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Counter } from "@/components/site/Counter";
import { supabase } from "@/integrations/supabase/client";

const FALLBACK_SLIDES = [
  { img: hero1, eyebrow: "Engineering Excellence", title: "Building the Industrial Future", sub: "Two decades delivering pharmaceutical, industrial and logistics mega-projects across the Middle East and Africa." },
  { img: hero2, eyebrow: "Pharmaceutical Expertise", title: "Precision Where It Matters Most", sub: "From cleanroom design to full facility commissioning — engineered to GMP standards." },
  { img: hero3, eyebrow: "Logistics & Warehousing", title: "Scale That Moves Industries", sub: "Aerial-view-grade infrastructure designed for tomorrow's supply chains." },
];

const FALLBACK_SERVICES = [
  { n: "01", t: "Design & Engineering", d: "Architectural, structural, MEP and process design across all industrial sectors." },
  { n: "02", t: "Management Services", d: "Project, cost, contract and risk management at every stage of delivery." },
  { n: "03", t: "Construction & Supervision", d: "On-site supervision and quality assurance from groundbreaking to handover." },
  { n: "04", t: "Specialized Services", d: "GMP cleanrooms, BIM, sustainability, fire safety and feasibility studies." },
];

const FALLBACK_EXPERTISE = [
  { t: "Pharmaceutical", slug: "pharmaceutical", image: null as string | null },
  { t: "Industrial", slug: "industrial", image: null },
  { t: "Office Building", slug: "office", image: null },
  { t: "Logistics & Warehousing", slug: "logistics", image: null },
  { t: "Malls & Retail", slug: "retail", image: null },
];

const FALLBACK_STATS = [
  { v: 150, s: "+", l: "Clients Served" },
  { v: 200, s: "+", l: "Projects Delivered" },
  { v: 25,  s: "",  l: "Years of Experience" },
  { v: 12,  s: "",  l: "Countries" },
];

export default function Home() {
  const [idx, setIdx] = useState(0);
  const [services, setServices] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const [s, st, pr, hs, cat] = await Promise.all([
        supabase.from("services").select("id,slug,title,short_desc,number").eq("is_published", true).order("sort_order").limit(4),
        supabase.from("stats").select("*").order("sort_order"),
        supabase.from("projects").select("id,slug,title,cover_image,location,year,project_categories(name)").eq("is_published", true).eq("is_featured", true).order("sort_order").limit(6),
        supabase.from("hero_slides").select("*").eq("is_active", true).order("sort_order"),
        supabase.from("project_categories").select("id,slug,name,image,sort_order").order("sort_order"),
      ]);
      setServices(s.data || []);
      setStats(st.data || []);
      setProjects(pr.data || []);
      setHeroSlides(hs.data || []);
      setCategories(cat.data || []);
    })();
  }, []);

  const liveSlides = heroSlides.length > 0
    ? heroSlides.map((s) => ({ img: s.image, eyebrow: s.eyebrow || "", title: s.title, sub: s.subtitle || "" }))
    : FALLBACK_SLIDES;

  const liveExpertise = categories.length > 0
    ? categories.map((c) => ({ t: c.name, slug: c.slug, image: c.image }))
    : FALLBACK_EXPERTISE;

  const liveServices = services.length > 0
    ? services.map((s, i) => ({ slug: s.slug, n: s.number || String(i + 1).padStart(2, "0"), t: s.title, d: s.short_desc || "" }))
    : FALLBACK_SERVICES.map((s) => ({ slug: null, ...s }));
  const liveStats = stats.length > 0
    ? stats.map((s) => ({ v: s.value, s: s.suffix || "", l: s.label }))
    : FALLBACK_STATS;

  useEffect(() => {
    const count = liveSlides.length;
    if (count <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % count), 6000);
    return () => clearInterval(t);
  }, [liveSlides.length]);

  return (
    <>
      {/* HERO SLIDER */}
      <section className="relative h-[100vh] min-h-[600px] overflow-hidden bg-foreground">
        {liveSlides.map((s, i) => (
          <div key={i} className={"absolute inset-0 transition-opacity duration-1000 " + (i === idx % liveSlides.length ? "opacity-100" : "opacity-0")}>
            <img src={s.img} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
          </div>
        ))}
        <div className="container-page relative h-full flex items-end pb-24 md:pb-32">
          <motion.div key={idx} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <p className="eyebrow mb-4">{liveSlides[idx % liveSlides.length].eyebrow}</p>
            <h1 className="text-4xl md:text-7xl font-extrabold text-white leading-[1.05] tracking-tight">{liveSlides[idx % liveSlides.length].title}</h1>
            <p className="mt-5 text-white/80 text-lg max-w-xl">{liveSlides[idx % liveSlides.length].sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/projects">View Projects <ArrowRight size={16} className="ml-1"/></Link></Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white/40 hover:bg-white hover:text-foreground">
                <Link to="/contact">Contact Us</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {liveSlides.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`}
              className={"h-1.5 transition-all " + (i === idx % liveSlides.length ? "w-10 bg-primary" : "w-4 bg-white/40")} />
          ))}
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="section-padding">
        <div className="container-page grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="aspect-[4/3] bg-muted overflow-hidden">
            <img src={masOwner} alt="MAS engineering work" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" loading="lazy" />
          </div>
          <div>
            <p className="eyebrow mb-3">About Us</p>
            <h2 className="section-title">A Journey of Over Two Decades</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              Established in October 1999 by Dr. Abd El-Rahman Aly, MAS Consulting Engineering Center has grown
              into a regional leader in industrial engineering, delivering complex pharmaceutical, manufacturing,
              office, logistics and commercial projects across 12 countries.
            </p>
            <Button asChild className="mt-8" variant="outline"><Link to="/about">About Us <ArrowRight size={16} className="ml-1"/></Link></Button>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section-padding bg-muted">
        <div className="container-page">
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div>
              <p className="eyebrow mb-3">MAS Services</p>
              <h2 className="section-title">End-to-end engineering solutions, refined over 25 years.</h2>
            </div>
            <div className="flex md:items-end md:justify-end">
              <Button asChild variant="default"><Link to="/services">Our Services <ArrowRight size={16} className="ml-1"/></Link></Button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {liveServices.map((s) => {
              const Wrap: any = s.slug ? Link : "div";
              const props = s.slug ? { to: `/services/${s.slug}` } : {};
              return (
                <motion.div key={s.t}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <Wrap {...props} className="block bg-background p-8 md:p-10 border border-border hover:border-primary hover:shadow-lg transition-all duration-300 group h-full rounded-sm">
                    <p className="text-primary font-bold text-lg">{s.n}.</p>
                    <h3 className="text-xl md:text-2xl font-bold mt-3 group-hover:text-primary transition-colors">{s.t}</h3>
                    {s.d && <p className="mt-3 text-muted-foreground leading-relaxed">{s.d}</p>}
                  </Wrap>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EXPERTISE TILES */}
      <section className="section-padding">
        <div className="container-page">
          <SectionHeading eyebrow="Our Expertise" title="Sectors we engineer for." />
          <div className={`mt-12 grid grid-cols-2 gap-4 ${liveExpertise.length <= 5 ? "md:grid-cols-5" : "md:grid-cols-4 lg:grid-cols-5"}`}>
            {liveExpertise.map((e) => (
              <Link key={e.slug} to={`/projects?category=${e.slug}`} className="group bg-background relative aspect-[4/5] overflow-hidden rounded-sm border border-border hover:border-primary transition-all">
                <img src={e.image || hero1} alt={e.t} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-50 group-hover:scale-110 transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/40 to-transparent" />
                <div className="relative h-full flex flex-col justify-end p-5 text-white">
                  <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{e.t}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STATS DARK */}
      <section className="section-padding dark-section">
        <div className="container-page grid md:grid-cols-2 gap-12 mb-12">
          <div>
            <p className="eyebrow mb-3">Facts in Numbers</p>
            <h2 className="section-title text-white">Our Global Presence</h2>
          </div>
          <p className="text-white/70 md:self-end">Across the Middle East, Gulf and Africa, MAS has delivered mega-projects that shape industries — from vaccine cities to logistics hubs.</p>
        </div>
        <div className="container-page grid grid-cols-2 md:grid-cols-4 gap-8">
          {liveStats.map((s) => (
            <div key={s.l}>
              <p className="text-5xl md:text-6xl font-extrabold text-primary">
                <Counter value={Number(s.v) || 0} />{s.s}
              </p>
              <p className="mt-2 text-white/70 text-sm uppercase tracking-widest">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      {projects.length > 0 && (
        <section className="section-padding bg-muted">
          <div className="container-page">
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div>
                <p className="eyebrow mb-3">Featured Work</p>
                <h2 className="section-title">Recent projects.</h2>
              </div>
              <div className="flex md:items-end md:justify-end">
                <Button asChild variant="default"><Link to="/projects">All Projects <ArrowRight size={16} className="ml-1"/></Link></Button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((p) => (
                <Link key={p.id} to={`/projects/${p.slug}`} className="group block">
                  <div className="aspect-[4/3] overflow-hidden bg-background">
                    {p.cover_image && <img src={p.cover_image} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                  </div>
                  <div className="mt-4">
                    {p.project_categories?.name && <p className="text-xs uppercase tracking-widest text-primary font-semibold">{p.project_categories.name}</p>}
                    <h3 className="mt-1 text-lg font-bold group-hover:text-primary">{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA BANNER */}

      {/* CTA BANNER */}
      <section className="relative py-24 md:py-32 dark-section overflow-hidden">
        <img src={hero1} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" loading="lazy" />
        <div className="container-page relative text-center max-w-3xl mx-auto">
          <p className="eyebrow mb-3">Let's Build</p>
          <h2 className="section-title text-white">Have a project in mind? Let's engineer it together.</h2>
          <Button asChild size="lg" className="mt-8"><Link to="/contact">Start a Conversation <ArrowRight size={16} className="ml-1"/></Link></Button>
        </div>
      </section>
    </>
  );
}