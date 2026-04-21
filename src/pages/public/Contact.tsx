import { useEffect, useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/site/PageHeader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import hero1 from "@/assets/hero-1.jpg";

export default function Contact() {
  const [settings, setSettings] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });

  useEffect(() => {
    supabase.from("site_settings").select("contact_json").eq("id", 1).maybeSingle()
      .then(({ data }) => setSettings(data?.contact_json || {}));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from("contact_messages").insert({
      name: form.name, email: form.email, phone: form.phone || null,
      subject: form.subject || null, message: form.message, is_read: false,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not send message. Please try again.");
    } else {
      toast.success("Thanks! We'll get back to you within 24 hours.");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    }
  };

  const c = settings || {};
  const address = c.address || "11 ST-Mohamed Elnady, Nasr City, Cairo, Egypt";
  const email = c.email || "mas.cecenter@gmail.com";
  const phones = c.phones || ["+20 100 603 1438", "+20 2 227 00748"];

  return (
    <>
      <PageHeader eyebrow="Get in Touch" title="Let's talk." subtitle="Tell us about your project — our engineers will respond within one business day." image={hero1} />

      <section className="section-padding">
        <div className="container-page grid lg:grid-cols-3 gap-12">
          <div className="space-y-8">
            <div>
              <p className="eyebrow mb-3">Office</p>
              <h2 className="text-2xl font-extrabold mb-6">Reach us directly.</h2>
            </div>
            <ContactItem icon={MapPin} label="Address" lines={[address]} />
            <ContactItem icon={Mail} label="Email" lines={[email]} href={`mailto:${email}`} />
            <ContactItem icon={Phone} label="Phone" lines={Array.isArray(phones) ? phones : [phones]} />
          </div>

          <form onSubmit={submit} className="lg:col-span-2 bg-muted p-8 md:p-10 space-y-5">
            <h2 className="text-2xl font-extrabold">Send us a message</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="c-name">Name *</Label>
                <Input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="c-email">Email *</Label>
                <Input id="c-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="c-phone">Phone</Label>
                <Input id="c-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="c-subject">Subject</Label>
                <Input id="c-subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="c-message">Message *</Label>
              <Textarea id="c-message" rows={6} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? "Sending…" : <>Send Message <Send size={16} className="ml-2" /></>}
            </Button>
          </form>
        </div>
      </section>
    </>
  );
}

function ContactItem({ icon: Icon, label, lines, href }: { icon: any; label: string; lines: string[]; href?: string }) {
  const Wrap: any = href ? "a" : "div";
  return (
    <Wrap {...(href ? { href } : {})} className="flex gap-4 group">
      <div className="p-3 bg-primary/10 text-primary shrink-0 h-fit"><Icon size={18} /></div>
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
        {lines.map((l, i) => (
          <p key={i} className="font-semibold group-hover:text-primary transition-colors">{l}</p>
        ))}
      </div>
    </Wrap>
  );
}