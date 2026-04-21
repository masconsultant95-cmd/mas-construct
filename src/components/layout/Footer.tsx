import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Linkedin, Facebook, Instagram, Twitter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function Footer() {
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

  return (
    <footer className="dark-section">
      <div className="container-page py-16 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link to="/" className="text-2xl font-extrabold tracking-tight">MAS<span className="text-primary">.</span></Link>
          <p className="mt-4 text-sm text-white/70 leading-relaxed">
            Engineering excellence since 1999 — delivering pharmaceutical, industrial,
            logistics, and commercial mega-projects across the Middle East and Africa.
          </p>
          <div className="flex gap-3 mt-6">
            <a href="#" aria-label="LinkedIn" className="p-2 border border-white/20 hover:border-primary hover:text-primary transition-colors"><Linkedin size={16}/></a>
            <a href="#" aria-label="Facebook" className="p-2 border border-white/20 hover:border-primary hover:text-primary transition-colors"><Facebook size={16}/></a>
            <a href="#" aria-label="Instagram" className="p-2 border border-white/20 hover:border-primary hover:text-primary transition-colors"><Instagram size={16}/></a>
            <a href="#" aria-label="Twitter" className="p-2 border border-white/20 hover:border-primary hover:text-primary transition-colors"><Twitter size={16}/></a>
          </div>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-primary mb-4">Office</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-2"><MapPin size={16} className="shrink-0 mt-0.5"/>11 ST-Mohamed Elnady, Nasr City, Cairo, Egypt</li>
            <li className="flex gap-2"><Mail size={16} className="shrink-0 mt-0.5"/>mas.cecenter@gmail.com</li>
            <li className="flex gap-2"><Phone size={16} className="shrink-0 mt-0.5"/>+20 100 603 1438</li>
            <li className="flex gap-2"><Phone size={16} className="shrink-0 mt-0.5"/>+20 2 227 00748</li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-primary mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-white/70">
            {[["About","/about"],["Services","/services"],["Projects","/projects"],["Careers","/careers"],["Blog","/blog"],["Contact","/contact"]].map(([l,h])=>(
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