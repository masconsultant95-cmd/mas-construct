import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageField } from "@/components/admin/ImageField";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

type Settings = {
  id: number;
  logo_url: string | null;
  favicon_url: string | null;
  brand_json: any;
  contact_json: any;
  social_json: any;
  seo_json: any;
  toggles_json: any;
  integrations_json: any;
};

const DEFAULT: Omit<Settings, "id"> = {
  logo_url: null, favicon_url: null,
  brand_json: { 
    name: "MAS", 
    tagline: "", 
    logo_height: 40, 
    favicon_size: 32,
    show_title_with_logo: true 
  },
  contact_json: { email: "", phone: "", whatsapp: "", address: "" },
  social_json: { linkedin: "", twitter: "", facebook: "", instagram: "", youtube: "" },
  seo_json: { title: "", description: "", og_image: "" },
  toggles_json: { show_blog: true, show_careers: true, show_whatsapp: true },
  integrations_json: { ga_id: "", gtm_id: "" },
};

export default function Settings() {
  const [s, setS] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) toast.error(error.message);
    if (data) setS({ 
      ...DEFAULT, 
      ...data, 
      brand_json: { ...DEFAULT.brand_json, ...(data.brand_json as any) }, 
      contact_json: { ...DEFAULT.contact_json, ...(data.contact_json as any) }, 
      social_json: { ...DEFAULT.social_json, ...(data.social_json as any) }, 
      seo_json: { ...DEFAULT.seo_json, ...(data.seo_json as any) }, 
      toggles_json: { ...DEFAULT.toggles_json, ...(data.toggles_json as any) }, 
      integrations_json: { ...DEFAULT.integrations_json, ...(data.integrations_json as any) } 
    });
    else setS({ id: 1, ...DEFAULT });
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!s) return;
    setSaving(true);
    const { error } = await supabase.from("site_settings").upsert({ ...s, id: 1 });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Settings saved");
  };

  if (loading || !s) return <div className="flex justify-center py-20"><Loader2 className="animate-spin"/></div>;

  const update = (patch: Partial<Settings>) => setS({ ...s, ...patch });
  const updateJson = (key: keyof Settings, k: string, v: any) => setS({ ...s, [key]: { ...(s[key] as any), [k]: v } });

  return (
    <>
      <AdminPageHeader title="Site Settings" description="Brand, contact, social, SEO and features."
        actions={<Button onClick={save} disabled={saving}>{saving && <Loader2 size={14} className="animate-spin mr-1"/>}Save changes</Button>} />
      <Tabs defaultValue="brand">
        <TabsList className="mb-6">
          <TabsTrigger value="brand">Brand</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="toggles">Features</TabsTrigger>
        </TabsList>
        <TabsContent value="brand" className="space-y-6 max-w-2xl">
          <div className="grid md:grid-cols-2 gap-6">
            <ImageField label="Logo" value={s.logo_url} onChange={(v) => update({ logo_url: v })} />
            <ImageField label="Favicon" value={s.favicon_url} onChange={(v) => update({ favicon_url: v })} />
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <F label="Logo Height (px)">
              <Input type="number" value={s.brand_json.logo_height ?? 40} onChange={(e) => updateJson("brand_json", "logo_height", Number(e.target.value))} />
            </F>
            <F label="Favicon Size (px)">
              <Input type="number" value={s.brand_json.favicon_size ?? 32} onChange={(e) => updateJson("brand_json", "favicon_size", Number(e.target.value))} />
            </F>
          </div>

          <F label="Brand name"><Input value={s.brand_json.name ?? ""} onChange={(e) => updateJson("brand_json", "name", e.target.value)} /></F>
          <F label="Tagline"><Input value={s.brand_json.tagline ?? ""} onChange={(e) => updateJson("brand_json", "tagline", e.target.value)} /></F>
          
          <label className="flex items-center gap-3 p-4 border border-border rounded-lg bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
              checked={!!s.brand_json.show_title_with_logo} 
              onChange={(e) => updateJson("brand_json", "show_title_with_logo", e.target.checked)} 
            />
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Show title under logo</p>
              <p className="text-xs text-muted-foreground">Displays the brand name below the logo in header and footer.</p>
            </div>
          </label>
        </TabsContent>
        <TabsContent value="contact" className="space-y-5 max-w-2xl">
          <F label="Email"><Input type="email" value={s.contact_json.email ?? ""} onChange={(e) => updateJson("contact_json", "email", e.target.value)} /></F>
          <F label="Phone"><Input value={s.contact_json.phone ?? ""} onChange={(e) => updateJson("contact_json", "phone", e.target.value)} /></F>
          <F label="WhatsApp number"><Input value={s.contact_json.whatsapp ?? ""} onChange={(e) => updateJson("contact_json", "whatsapp", e.target.value)} placeholder="+1234567890" /></F>
          <F label="Address"><Textarea rows={3} value={s.contact_json.address ?? ""} onChange={(e) => updateJson("contact_json", "address", e.target.value)} /></F>
        </TabsContent>
        <TabsContent value="social" className="space-y-5 max-w-2xl">
          {(["linkedin","twitter","facebook","instagram","youtube"] as const).map((k) => (
            <F key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <Input value={s.social_json[k] ?? ""} onChange={(e) => updateJson("social_json", k, e.target.value)} placeholder="https://" />
            </F>
          ))}
        </TabsContent>
        <TabsContent value="seo" className="space-y-5 max-w-2xl">
          <F label="Default title"><Input value={s.seo_json.title ?? ""} onChange={(e) => updateJson("seo_json", "title", e.target.value)} /></F>
          <F label="Default description"><Textarea rows={3} value={s.seo_json.description ?? ""} onChange={(e) => updateJson("seo_json", "description", e.target.value)} /></F>
          <ImageField label="Open Graph image" value={s.seo_json.og_image ?? null} onChange={(v) => updateJson("seo_json", "og_image", v)} />
        </TabsContent>
        <TabsContent value="toggles" className="space-y-5 max-w-2xl">
          {(["show_blog","show_careers","show_whatsapp"] as const).map((k) => (
            <label key={k} className="flex items-center gap-3 p-3 border border-border rounded-md cursor-pointer">
              <input type="checkbox" checked={!!s.toggles_json[k]} onChange={(e) => updateJson("toggles_json", k, e.target.checked)} />
              <span className="text-sm">{k.replace("_", " ").replace(/^./, (c) => c.toUpperCase())}</span>
            </label>
          ))}
        </TabsContent>
      </Tabs>
    </>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}