import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Linkedin, Facebook, Instagram, Twitter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { useSettings } from "@/hooks/useSettings";

export function Footer() {
  const { settings } = useSettings();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const { error } = await supabase.from("newsletter_subs").insert({ email, confirmed: false });
    setLoading(false);
    if (error) {
      toast.error(error.message.includes("duplicate") ? "Already subscribed" : "Could not subscribe");
    } else {
      toast.success("Thanks for subscribing!");
      setEmail("");
    }
  };

  const nav = [
    ["About","/about"],
    ["Services","/services"],
    ["Projects","/projects"],
    ...(settings.toggles_json.show_careers ? [["Careers","/careers"]] : []),
    ...(settings.toggles_json.show_blog ? [["Blog","/blog"]] : []),
    ["Contact","/contact"]
  ];

  const social = [
    { k: "linkedin", icon: Linkedin },
    { k: "facebook", icon: Facebook },
    { k: "instagram", icon: Instagram },
    { k: "twitter", icon: Twitter },
  ].filter(s => !!settings.social_json[s.k as keyof typeof settings.social_json]);

  return (
    <footer className="dark-section">
      <div className="container-page py-16 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1 flex flex-col items-center md:items-start">
          <Link to="/" className="flex flex-col items-center md:items-start gap-1 group text-center md:text-left">
            {settings.logo_url && (
               <img 
                 src={settings.logo_url} 
                 alt={settings.brand_json.name} 
                 style={{ height: `${(settings.brand_json.logo_height || 40) * 0.8}px` }} 
                 className="w-auto object-contain transition-transform group-hover:scale-105" 
               />
            )}
            
            {(settings.brand_json.show_title_with_logo || !settings.logo_url) && (
              <span className={cn(
                "font-bold tracking-tight leading-none text-white",
                settings.logo_url ? "text-[11px] uppercase tracking-wider mt-1 opacity-80" : "text-2xl"
              )}>
                {settings.brand_json.name}<span className="text-primary">.</span>
              </span>
            )}
          </Link>
          <p className="mt-4 text-sm text-white/70 leading-relaxed text-center md:text-left">
            {settings.brand_json.tagline || `Engineering excellence since 1999 — delivering pharmaceutical, industrial, logistics, and commercial mega-projects.`}
          </p>
          <div className="flex gap-3 mt-6">
            {social.map(({ icon: Icon, k }) => (
              <a 
                key={k} 
                href={settings.social_json[k as keyof typeof settings.social_json]} 
                aria-label={k} 
                target="_blank" 
                rel="noreferrer" 
                className="p-2 border border-white/20 hover:border-primary hover:text-primary transition-colors"
              >
                <Icon size={16}/>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-primary mb-4">Office</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-2"><MapPin size={16} className="shrink-0 mt-0.5"/>{settings.contact_json.address}</li>
            <li className="flex gap-2"><Mail size={16} className="shrink-0 mt-0.5"/>{settings.contact_json.email}</li>
            <li className="flex gap-2"><Phone size={16} className="shrink-0 mt-0.5"/>{settings.contact_json.phone}</li>
            {settings.contact_json.whatsapp && (
              <li className="flex gap-2"><Phone size={16} className="shrink-0 mt-0.5"/>{settings.contact_json.whatsapp} (WhatsApp)</li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-primary mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-white/70">
            {nav.map(([l,h])=>(
              <li key={h}><Link to={h} className="hover:text-primary transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-primary mb-4">Newsletter</h4>
          <p className="text-sm text-white/70 mb-4">Get insights and project updates straight to your inbox.</p>
          <form onSubmit={subscribe} className="flex gap-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
            />
            <Button type="submit" disabled={loading} size="sm">{loading ? "…" : "Join"}</Button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} MAS Consulting Engineering Center. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}