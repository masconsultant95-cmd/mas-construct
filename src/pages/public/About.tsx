import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Linkedin, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Counter } from "@/components/site/Counter";
import { WorldMap } from "@/components/site/WorldMap";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import masOwner from "@/assets/mas-owner.jpeg";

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
            <img src={masOwner} alt="MAS engineering" className="w-full h-full object-cover" loading="lazy" />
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

      {/* CLIENTS - PROFESSIONAL LOGO WALL */}
      {clients.length > 0 && (
        <section className="section-padding bg-white border-t border-muted">
          <div className="container-page">
            <SectionHeading eyebrow="Trusted By" title="Clients we've engineered for." />
            
            <div className="mt-16 overflow-hidden relative">
              {/* Soft Gradient Masks */}
              <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent z-10" />
              <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent z-10" />
              
              <TooltipProvider delayDuration={100}>
                <motion.div 
                  className="flex gap-16 w-max items-center py-8"
                  animate={isPaused ? { x: undefined } : { x: ["0%", "-50%"] }}
                  transition={{ 
                    duration: 30, 
                    ease: "linear", 
                    repeat: Infinity 
                  }}
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                >
                  {[...clients, ...clients].map((c, i) => (
                    <Tooltip key={`${c.id}-${i}`}>
                      <TooltipTrigger asChild>
                        <Link 
                          to={`/projects?client=${encodeURIComponent(c.name)}`}
                          className="w-[180px] h-[100px] flex-shrink-0 flex items-center justify-center group cursor-pointer relative"
                        >
                          {c.logo ? (
                            <img 
                              src={c.logo} 
                              alt={c.name} 
                              className="max-w-full max-h-full object-contain filter grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" 
                              loading="lazy" 
                            />
                          ) : (
                            <span className="text-xl font-bold text-muted-foreground/30 group-hover:text-primary transition-colors">{c.name}</span>
                          )}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="bg-primary/90 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg translate-y-4 group-hover:translate-y-0 transition-transform">
                              VIEW PROJECTS
                            </div>
                          </div>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent className="bg-black text-white border-white/10 px-4 py-3 rounded-xl shadow-2xl">
                        <div className="text-center">
                          <p className="font-bold text-base">{c.name}</p>
                          {c.year && (
                            <p className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold mt-1">
                              Partnership since {c.year}
                            </p>
                          )}
                          <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-white/50 uppercase tracking-widest font-bold">
                            Click to see projects
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </motion.div>
              </TooltipProvider>
            </div>
          </div>
        </section>
      )}

      {/* GLOBAL PRESENCE - PROFESSIONAL MAP SECTION */}
      {countries.length > 0 && (
        <section className="section-padding bg-[#070707] overflow-hidden relative border-t border-white/5">
          {/* Subtle Grid Pattern Overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
          
          <div className="container-page relative z-10">
            <div className="flex flex-col lg:flex-row gap-16 items-center">
              {/* Left Side: Content & Stats */}
              <div className="lg:w-1/3 text-left">
                <div className="inline-flex items-center gap-2 mb-6">
                  <div className="w-10 h-[1px] bg-primary" />
                  <span className="eyebrow !mb-0 text-primary">Global Presence</span>
                </div>
                <h2 className="section-title text-white mb-8">Engineering excellence across borders.</h2>
                <p className="text-white/60 mb-12 text-lg leading-relaxed">
                  MAS Industrial serves as a global partner for mega-infrastructure projects, 
                  bringing technical precision to diverse markets across the Middle East, Africa, and beyond.
                </p>
                
                <div className="grid grid-cols-2 gap-8 p-8 bg-white/[0.02] border border-white/10 rounded-2xl backdrop-blur-sm">
                  <div>
                    <p className="text-4xl font-black text-primary mb-1">
                      <Counter value={countries.length} />
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Active Markets</p>
                  </div>
                  <div>
                    <p className="text-4xl font-black text-primary mb-1">
                      <Counter value={countries.reduce((sum, c) => sum + (c.projects_count || 0), 0)} />
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Total Projects</p>
                  </div>
                </div>

                <div className="mt-12 flex items-center gap-4 group cursor-pointer">
                  <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                    <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                  </div>
                  <span className="text-sm font-bold text-white/70 group-hover:text-white transition-colors">Live project tracking active</span>
                </div>
              </div>

              {/* Right Side: Professional Map */}
              <div className="lg:w-2/3 w-full relative">
                <div className="bg-gradient-to-b from-white/[0.02] to-transparent p-4 rounded-[2rem] border border-white/5">
                  <WorldMap countries={countries} />
                </div>
                
                {/* Floating Map Labels */}
                <div className="absolute top-8 left-8 p-4 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl hidden md:block">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-[10px] font-bold text-white/80 tracking-widest uppercase">Project Hubs</span>
                  </div>
                </div>
              </div>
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