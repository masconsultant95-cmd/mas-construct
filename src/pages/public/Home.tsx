import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Factory, Truck, ShoppingBag, FlaskConical } from "lucide-react";
import { motion } from "framer-motion";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import { SectionHeading } from "@/components/site/SectionHeading";

const SLIDES = [
  { img: hero1, eyebrow: "Engineering Excellence", title: "Building the Industrial Future", sub: "Two decades delivering pharmaceutical, industrial and logistics mega-projects across the Middle East and Africa." },
  { img: hero2, eyebrow: "Pharmaceutical Expertise", title: "Precision Where It Matters Most", sub: "From cleanroom design to full facility commissioning — engineered to GMP standards." },
  { img: hero3, eyebrow: "Logistics & Warehousing", title: "Scale That Moves Industries", sub: "Aerial-view-grade infrastructure designed for tomorrow's supply chains." },
];

const SERVICES = [
  { n: "01", t: "Design & Engineering", d: "Architectural, structural, MEP and process design across all industrial sectors." },
  { n: "02", t: "Management Services", d: "Project, cost, contract and risk management at every stage of delivery." },
  { n: "03", t: "Construction & Supervision", d: "On-site supervision and quality assurance from groundbreaking to handover." },
  { n: "04", t: "Specialized Services", d: "GMP cleanrooms, BIM, sustainability, fire safety and feasibility studies." },
];

const EXPERTISE = [
  { t: "Pharmaceutical", icon: FlaskConical, slug: "pharmaceutical" },
  { t: "Industrial", icon: Factory, slug: "industrial" },
  { t: "Office Building", icon: Building2, slug: "office" },
  { t: "Logistics & Warehousing", icon: Truck, slug: "logistics" },
  { t: "Malls & Retail", icon: ShoppingBag, slug: "retail" },
];

const STATS = [
  { v: 150, s: "+", l: "Clients Served" },
  { v: 200, s: "+", l: "Projects Delivered" },
  { v: 25,  s: "",  l: "Years of Experience" },
  { v: 12,  s: "",  l: "Countries" },
];

export default function Home() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      {/* HERO SLIDER */}
      <section className="relative h-[100vh] min-h-[600px] overflow-hidden bg-foreground">
        {SLIDES.map((s, i) => (
          <div key={i} className={"absolute inset-0 transition-opacity duration-1000 " + (i === idx ? "opacity-100" : "opacity-0")}>
            <img src={s.img} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
          </div>
        ))}
        <div className="container-page relative h-full flex items-end pb-24 md:pb-32">
          <motion.div key={idx} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <p className="eyebrow mb-4">{SLIDES[idx].eyebrow}</p>
            <h1 className="text-4xl md:text-7xl font-extrabold text-white leading-[1.05] tracking-tight">{SLIDES[idx].title}</h1>
            <p className="mt-5 text-white/80 text-lg max-w-xl">{SLIDES[idx].sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/projects">View Projects <ArrowRight size={16} className="ml-1"/></Link></Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white/40 hover:bg-white hover:text-foreground">
                <Link to="/contact">Contact Us</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`}
              className={"h-1.5 transition-all " + (i === idx ? "w-10 bg-primary" : "w-4 bg-white/40")} />
          ))}
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="section-padding">
        <div className="container-page grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="aspect-[4/3] bg-muted overflow-hidden">
            <img src={hero2} alt="MAS engineering work" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" loading="lazy" />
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
          <div className="grid sm:grid-cols-2 gap-px bg-border">
            {SERVICES.map((s) => (
              <motion.div key={s.n}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="bg-background p-8 md:p-10 hover:bg-foreground hover:text-background transition-colors duration-300 group">
                <p className="text-primary font-bold text-lg">{s.n}.</p>
                <h3 className="text-xl md:text-2xl font-bold mt-3">{s.t}</h3>
                <p className="mt-3 text-muted-foreground group-hover:text-background/70 leading-relaxed">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERTISE TILES */}
      <section className="section-padding">
        <div className="container-page">
          <SectionHeading eyebrow="Our Expertise" title="Sectors we engineer for." />
          <div className="mt-12 grid grid-cols-2 md:grid-cols-5 gap-px bg-border">
            {EXPERTISE.map((e) => (
              <Link key={e.slug} to={`/projects?category=${e.slug}`} className="group bg-background relative aspect-[4/5] overflow-hidden">
                <img src={hero1} alt={e.t} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/60 to-transparent" />
                <div className="relative h-full flex flex-col justify-between p-5 text-white">
                  <e.icon size={22} className="text-primary" />
                  <h3 className="font-bold text-lg leading-tight">{e.t}</h3>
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
          {STATS.map((s) => (
            <div key={s.l}>
              <p className="text-5xl md:text-6xl font-extrabold text-primary">{s.v}{s.s}</p>
              <p className="mt-2 text-white/70 text-sm uppercase tracking-widest">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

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