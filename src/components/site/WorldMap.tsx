import { useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { motion, AnimatePresence } from "framer-motion";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface Country {
  id: string;
  name: string;
  code: string | null;
  lat: number | null;
  lng: number | null;
  projects_count: number;
}

interface WorldMapProps {
  countries: Country[];
}

export function WorldMap({ countries }: WorldMapProps) {
  const [hovered, setHovered] = useState<Country | null>(null);

  const mappable = countries.filter((c) => c.lat != null && c.lng != null);

  return (
    <div className="relative w-full h-full bg-transparent group/map min-h-[500px]">
      <style>{`
        .map-container .rsm-geography:focus {
          outline: none;
        }
      `}</style>
      
      <ComposableMap
        projectionConfig={{
          scale: 160,
          rotate: [-10, 0, 0],
        }}
        className="w-full h-full map-container"
      >
        <ZoomableGroup center={[20, 10]} zoom={1.2} maxZoom={3}>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const isHighlighted = countries.some(
                  (c) => 
                    c.name.toLowerCase() === geo.properties.name.toLowerCase() ||
                    c.code?.toUpperCase() === geo.properties.ISO_A2?.toUpperCase()
                );
                
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={isHighlighted ? "hsl(var(--primary) / 0.15)" : "#1a1a1a"}
                    stroke={isHighlighted ? "hsl(var(--primary) / 0.4)" : "#333"}
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { outline: "none", fill: isHighlighted ? "hsl(var(--primary) / 0.25)" : "#222" },
                      pressed: { outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {mappable.map((c) => (
            <Marker key={c.id} coordinates={[c.lng!, c.lat!]}>
              {/* Outer Glow */}
              <motion.circle
                r={12}
                fill="hsl(var(--primary))"
                initial={{ opacity: 0.1, scale: 0.8 }}
                animate={{ 
                  opacity: [0.05, 0.2, 0.05],
                  scale: [0.8, 1.4, 0.8]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              {/* Pulsing Ring */}
              <motion.circle
                r={6}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth={1}
                initial={{ opacity: 0.6, scale: 1 }}
                animate={{ opacity: 0, scale: 4 }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeOut"
                }}
              />

              {/* Solid Core */}
              <circle
                r={4}
                fill="hsl(var(--primary))"
                className="cursor-pointer"
                onMouseEnter={() => setHovered(c)}
                onMouseLeave={() => setHovered(null)}
              />
              
              {/* Invisible Hit Area */}
              <circle
                r={15}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHovered(c)}
                onMouseLeave={() => setHovered(null)}
              />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>

      {/* Premium Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50"
          >
            <div className="bg-[#0a0a0a]/90 border border-primary/20 rounded-2xl p-6 shadow-2xl backdrop-blur-md min-w-[240px] text-center">
              <div className="inline-flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-bold text-primary tracking-[0.2em] uppercase">
                  {hovered.code || "REGIONAL"}
                </span>
              </div>
              <h4 className="text-white text-2xl font-black mb-1">{hovered.name}</h4>
              <div className="h-0.5 w-8 bg-primary/30 mx-auto my-4" />
              <div className="flex flex-col items-center">
                <span className="text-primary font-black text-4xl leading-none mb-1">
                  {hovered.projects_count}
                </span>
                <span className="text-white/40 text-[9px] uppercase tracking-[0.2em] font-bold">
                  Projects Engineered
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Legend/Overlay */}
      <div className="absolute bottom-4 right-4 pointer-events-none text-right">
        <p className="text-white/30 text-[10px] font-medium tracking-widest uppercase">
          Drag to Pan • Scroll to Zoom
        </p>
      </div>
    </div>
  );
}
