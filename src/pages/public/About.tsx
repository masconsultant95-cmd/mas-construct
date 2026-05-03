import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Linkedin, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Counter } from "@/components/site/Counter";
import { Button } from "@/components/ui/button";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";

export default function About() {
  const [team, setTeam] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    (async () => {
      const [t, tl, st, cl, cn] = await Promise.all([
        supabase.from("team_members").select("*").order("sort_order"),
        supabase.from("timeline_events").select("*").order("year", { ascending: true }),
        supabase.from("stats").select("*").order("sort_order"),
        supabase.from("clients").select("*").order("sort_order"),
        supabase.from("countries").select("*").order("name"),
      ]);
      setTeam(t.data || []);
      setTimeline(tl.data || []);
      setStats(st.data || []);
      setClients(cl.data || []);
      setCountries(cn.data || []);
    })();
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Our Story"
        title="Engineering excellence since 1999."
        subtitle="MAS Consulting Engineering Center is a regional leader in industrial engineering, delivering complex projects across 12 countries."
        image={hero1}
      />

      {/* INTRO */}
      <section className="section-padding">
        <div className="container-page grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="aspect-[4/3] overflow-hidden">
            <img src={hero2} alt="MAS engineering" className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div>
            <p className="eyebrow mb-3">Who We Are</p>
            <h2 className="section-title">Two decades shaping industries.</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              Established in October 1999 by Dr. Abd El-Rahman Aly, MAS has grown into a trusted partner
              for pharmaceutical, industrial, logistics and commercial mega-projects. Our multidisciplinary
              teams deliver design, engineering, supervision and specialized GMP services to the highest
              international standards.
            </p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              We combine technical depth with deep regional knowledge to navigate complex regulatory
              environments and deliver on time, on budget, at world-class quality.
            </p>
          </div>
        </div>
      </section>

      {/* STATS */}
      {stats.length > 0 && (
        <section className="section-padding dark-section">
          <div className="container-page">
            <SectionHeading eyebrow="By the Numbers" title="Our impact at a glance." light />
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((s) => (
                <div key={s.id}>
                  <p className="text-5xl md:text-6xl font-extrabold text-primary">
                    <Counter value={Number(s.value)} />{s.suffix || ""}
                  </p>
                  <p className="mt-2 text-white/70 text-sm uppercase tracking-widest">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TIMELINE */}
      {timeline.length > 0 && (
        <section className="section-padding">
          <div className="container-page">
            <SectionHeading eyebrow="Our Journey" title="Milestones along the way." />
            <div className="mt-12 relative border-l-2 border-primary/30 ml-4 md:ml-0 md:mx-auto md:max-w-3xl">
              {timeline.map((e, i) => (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="relative pl-8 pb-10 last:pb-0"
                >
                  <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-primary border-4 border-background" />
                  <p className="text-primary font-bold text-lg">{e.year}</p>
                  <h3 className="text-xl font-bold mt-1">{e.title}</h3>
                  {e.description && <p className="mt-2 text-muted-foreground">{e.description}</p>}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TEAM */}
      {team.length > 0 && (
        <section className="section-padding bg-muted">
          <div className="container-page">
            <SectionHeading eyebrow="Leadership" title="The people behind MAS." />
            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {team.map((m) => {
                const social = (m.social_json || {}) as Record<string, string>;
                return (
                  <div key={m.id} className="bg-background overflow-hidden group">
                    <div className="aspect-[4/5] overflow-hidden bg-muted">
                      {m.photo ? (
                        <img src={m.photo} alt={m.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-4xl font-extrabold">
                          {m.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-lg">{m.name}</h3>
                      {m.position && <p className="text-sm text-primary">{m.position}</p>}
                      {m.bio && <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{m.bio}</p>}
                      <div className="mt-4 flex gap-2">
                        {social.linkedin && (
                          <a href={social.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer" className="p-2 border border-border hover:border-primary hover:text-primary transition-colors"><Linkedin size={14} /></a>
                        )}
                        {social.email && (
                          <a href={`mailto:${social.email}`} aria-label="Email" className="p-2 border border-border hover:border-primary hover:text-primary transition-colors"><Mail size={14} /></a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CLIENTS */}
      {clients.length > 0 && (
        <section className="section-padding">
          <div className="container-page">
            <SectionHeading eyebrow="Trusted By" title="Clients we've engineered for." />
            <div className="mt-12 overflow-hidden relative">
              <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent z-10" />
              <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-background to-transparent z-10" />
              
              <motion.div 
                className="flex gap-6 w-max py-4"
                animate={isPaused ? { x: undefined } : { x: ["0%", "-50%"] }}
                transition={{ 
                  duration: 40, 
                  ease: "linear", 
                  repeat: Infinity 
                }}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                style={{ display: 'flex' }}
              >
                {[...clients, ...clients, ...clients].map((c, i) => (
                  <div 
                    key={`${c.id}-${i}`} 
                    className="w-[280px] flex-shrink-0 bg-background border border-border group hover:border-primary transition-all duration-300 rounded-sm overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[3/2] flex items-center justify-center p-8 bg-white border-b border-border">
                      {c.logo ? (
                        <img src={c.logo} alt={c.name} className="max-w-full max-h-full object-contain" loading="lazy" />
                      ) : (
                        <span className="text-xl font-bold text-muted-foreground">{c.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="p-4 bg-muted/30">
                      <h3 className="font-bold text-sm truncate text-foreground/90">{c.name}</h3>
                      {c.year && <p className="text-[10px] uppercase tracking-widest text-primary font-bold mt-1">Partnership since {c.year}</p>}
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* COUNTRIES - PREMIUM REDESIGN (GRID ONLY) */}
      {countries.length > 0 && (
        <section className="section-padding bg-[#0A0A0A] overflow-hidden relative">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="container-page relative z-10 text-center">
            <SectionHeading eyebrow="Global Presence" title="Markets we serve." light />
            
            <div className="mt-16 grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 text-left">
              {countries.map((c) => (
                <div 
                  key={c.id} 
                  className="bg-white/[0.03] backdrop-blur-md p-8 border border-white/10 hover:border-primary/50 hover:bg-white/[0.05] transition-all duration-500 group rounded-none relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  </div>
                  
                  <div className="flex items-end justify-between mb-6">
                    <span className="text-4xl font-black text-white/5 group-hover:text-primary/20 transition-colors tracking-tighter leading-none">{c.code}</span>
                    <span className="text-[10px] font-bold text-primary tracking-[0.2em] uppercase">{c.projects_count || 0} Projects</span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{c.name}</h3>
                  <div className="mt-4 h-0.5 w-8 bg-primary/30 group-hover:w-full transition-all duration-700" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 dark-section">
        <div className="container-page text-center max-w-2xl mx-auto">
          <h2 className="section-title text-white">Ready to build something exceptional?</h2>
          <Button asChild size="lg" className="mt-8">
            <Link to="/contact">Get in Touch <ArrowRight size={16} className="ml-1" /></Link>
          </Button>
        </div>
      </section>
    </>
  );
}