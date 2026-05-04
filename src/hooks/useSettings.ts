import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type SiteSettings = {
  id: number;
  logo_url: string | null;
  favicon_url: string | null;
  brand_json: { 
    name: string; 
    tagline: string; 
    logo_height?: number; 
    favicon_size?: number;
    show_title_with_logo?: boolean;
  };
  contact_json: { email: string; phone: string; whatsapp: string; address: string };
  social_json: { linkedin: string; twitter: string; facebook: string; instagram: string; youtube: string };
  seo_json: { title: string; description: string; og_image: string };
  toggles_json: { show_blog: boolean; show_careers: boolean; show_whatsapp: boolean };
};

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  logo_url: null,
  favicon_url: null,
  brand_json: { 
    name: "MAS", 
    tagline: "", 
    logo_height: 40, 
    favicon_size: 32,
    show_title_with_logo: true 
  },
  contact_json: { email: "mas.cecenter@gmail.com", phone: "+20 100 603 1438", whatsapp: "", address: "11 ST-Mohamed Elnady, Nasr City, Cairo, Egypt" },
  social_json: { linkedin: "", twitter: "", facebook: "", instagram: "", youtube: "" },
  seo_json: { title: "MAS Consulting Engineering Center", description: "Engineering Excellence Since 1999", og_image: "" },
  toggles_json: { show_blog: true, show_careers: true, show_whatsapp: true },
};

export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (data) {
        const brand = typeof data.brand_json === 'object' && data.brand_json !== null ? data.brand_json : {};
        setSettings({
          ...DEFAULT_SETTINGS,
          ...data,
          brand_json: { ...DEFAULT_SETTINGS.brand_json, ...(brand as any) },
          contact_json: { ...DEFAULT_SETTINGS.contact_json, ...(data.contact_json as any) },
          social_json: { ...DEFAULT_SETTINGS.social_json, ...(data.social_json as any) },
          seo_json: { ...DEFAULT_SETTINGS.seo_json, ...(data.seo_json as any) },
          toggles_json: { ...DEFAULT_SETTINGS.toggles_json, ...(data.toggles_json as any) },
        });
      }
      setLoading(false);
    })();
  }, []);

  return { settings, loading };
}
