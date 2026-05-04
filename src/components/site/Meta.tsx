import { Helmet } from "react-helmet-async";
import { useSettings } from "@/hooks/useSettings";

interface MetaProps {
  title?: string;
  description?: string;
  ogImage?: string;
}

export function Meta({ title, description, ogImage }: MetaProps) {
  const { settings } = useSettings();

  const finalTitle = title 
    ? `${title} | ${settings.brand_json.name}` 
    : settings.seo_json.title || `${settings.brand_json.name} | Engineering Excellence`;
    
  const finalDescription = description || settings.seo_json.description;
  const finalOgImage = ogImage || settings.seo_json.og_image;

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      
      {/* Favicon */}
      {settings.favicon_url && (
        <>
          <link rel="icon" href={settings.favicon_url} sizes={`${settings.brand_json.favicon_size || 32}x${settings.brand_json.favicon_size || 32}`} />
          <link rel="apple-touch-icon" href={settings.favicon_url} />
        </>
      )}
      
      {/* Open Graph */}
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      {finalOgImage && <meta property="og:image" content={finalOgImage} />}
      <meta property="og:type" content="website" />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      {finalOgImage && <meta name="twitter:image" content={finalOgImage} />}
    </Helmet>
  );
}
