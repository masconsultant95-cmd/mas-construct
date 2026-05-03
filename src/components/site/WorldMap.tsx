import { useState } from "react";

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

/* Equirectangular projection: maps lat/lng to SVG x/y coords */
function project(lat: number, lng: number): { x: number; y: number } {
  const x = (lng + 180) / 360 * 1000;
  const y = (90 - lat) / 180 * 500;
  return { x, y };
}

/* Simplified continent outlines for subtle background (equirectangular, viewBox 1000x500) */
const CONTINENTS = [
  // North America
  "M 30,70 L 80,55 L 140,48 L 200,52 L 260,58 L 300,68 L 320,80 L 310,100 L 300,125 L 290,145 L 280,160 L 265,175 L 255,182 L 240,188 L 222,208 L 215,215 L 205,218 L 200,210 L 180,205 L 165,195 L 155,175 L 140,155 L 120,135 L 90,110 L 60,90 L 35,78 Z",
  // Central America
  "M 215,215 L 225,220 L 235,228 L 248,232 L 258,235 L 262,230 L 268,228 L 275,230 L 278,235 L 268,240 L 258,238 L 245,240 L 235,235 L 225,230 L 218,225 Z",
  // South America
  "M 268,240 L 290,232 L 310,228 L 335,235 L 360,240 L 380,248 L 395,255 L 400,270 L 398,290 L 390,310 L 378,330 L 365,345 L 348,360 L 335,375 L 325,390 L 318,400 L 310,395 L 305,380 L 298,360 L 292,340 L 288,315 L 282,290 L 275,268 L 270,252 Z",
  // Europe
  "M 465,145 L 470,135 L 478,120 L 485,108 L 492,95 L 500,85 L 510,75 L 525,68 L 540,65 L 555,62 L 570,65 L 580,72 L 590,80 L 598,90 L 605,100 L 608,112 L 605,125 L 598,135 L 590,142 L 580,148 L 568,150 L 555,148 L 540,150 L 528,148 L 515,145 L 505,142 L 495,140 L 480,142 Z",
  // Africa
  "M 465,155 L 480,150 L 500,148 L 520,150 L 540,155 L 555,158 L 568,162 L 580,168 L 592,178 L 600,190 L 608,205 L 615,220 L 618,235 L 615,252 L 608,268 L 600,282 L 590,298 L 578,312 L 568,325 L 558,338 L 550,348 L 545,340 L 538,325 L 530,310 L 522,295 L 515,278 L 508,262 L 502,248 L 495,235 L 488,220 L 480,205 L 472,192 L 465,178 L 462,165 Z",
  // Asia
  "M 608,112 L 620,100 L 640,88 L 660,78 L 690,68 L 720,60 L 750,55 L 780,52 L 810,55 L 840,60 L 870,58 L 900,62 L 930,68 L 955,72 L 970,80 L 972,95 L 968,110 L 955,120 L 940,128 L 920,135 L 900,140 L 880,142 L 860,148 L 840,155 L 820,160 L 800,168 L 785,178 L 775,188 L 760,198 L 745,205 L 730,210 L 715,215 L 700,218 L 685,212 L 670,205 L 658,195 L 648,185 L 638,175 L 628,165 L 618,155 L 612,140 L 610,125 Z",
  // India subcontinent
  "M 685,212 L 700,218 L 710,228 L 715,240 L 712,255 L 705,268 L 695,275 L 685,270 L 678,258 L 672,245 L 668,232 L 672,220 Z",
  // Southeast Asia
  "M 775,188 L 790,195 L 800,205 L 808,215 L 815,225 L 818,235 L 812,242 L 805,248 L 795,245 L 788,238 L 782,228 L 778,218 L 775,208 Z",
  // Australia
  "M 818,295 L 845,288 L 870,285 L 895,288 L 915,295 L 925,305 L 928,318 L 925,332 L 918,342 L 905,350 L 890,355 L 872,355 L 855,352 L 840,345 L 828,335 L 820,322 L 816,310 Z",
  // Middle East / Arabian Peninsula
  "M 592,178 L 608,170 L 620,168 L 632,172 L 642,178 L 648,188 L 645,198 L 638,205 L 628,210 L 618,212 L 608,208 L 600,200 L 595,190 Z",
  // Japan / Korea
  "M 900,140 L 908,135 L 918,132 L 925,138 L 922,148 L 915,155 L 905,158 L 898,152 Z",
];

export function WorldMap({ countries }: WorldMapProps) {
  const [hovered, setHovered] = useState<Country | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const mappable = countries.filter((c) => c.lat != null && c.lng != null);

  return (
    <div className="relative w-full">
      {/* Inline CSS for pulse animation */}
      <style>{`
        @keyframes map-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.7); }
        }
        @keyframes map-ring {
          0% { opacity: 0.6; transform: scale(1); }
          100% { opacity: 0; transform: scale(3); }
        }
        .map-dot {
          animation: map-pulse 2.5s ease-in-out infinite;
        }
        .map-ring {
          animation: map-ring 2.5s ease-out infinite;
        }
      `}</style>

      <svg
        viewBox="0 0 1000 500"
        className="w-full h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Continent outlines */}
        {CONTINENTS.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="white"
            opacity={0.06}
            stroke="white"
            strokeWidth={0.5}
            strokeOpacity={0.1}
          />
        ))}

        {/* Country dots */}
        {mappable.map((c, i) => {
          const pos = project(c.lat!, c.lng!);
          return (
            <g key={c.id}>
              {/* Pulse ring */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={5}
                fill="none"
                stroke="#d4a017"
                strokeWidth={1.5}
                className="map-ring"
                style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${pos.x}px ${pos.y}px` }}
              />
              {/* Glow */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={12}
                fill="#d4a017"
                opacity={0.08}
                className="map-dot"
                style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${pos.x}px ${pos.y}px` }}
              />
              {/* Dot */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={5}
                fill="#d4a017"
                className="map-dot cursor-pointer"
                style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${pos.x}px ${pos.y}px` }}
                onMouseEnter={() => {
                  setHovered(c);
                  setTooltipPos(pos);
                }}
                onMouseLeave={() => setHovered(null)}
              />
              {/* Invisible larger hit area */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={18}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => {
                  setHovered(c);
                  setTooltipPos(pos);
                }}
                onMouseLeave={() => setHovered(null)}
              />
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {hovered && (
        <div
          className="absolute pointer-events-none z-20 transition-all duration-200"
          style={{
            left: `${tooltipPos.x / 10}%`,
            top: `${tooltipPos.y / 5}%`,
            transform: "translate(-50%, -120%)",
          }}
        >
          <div className="bg-[#1a1a2e] border border-white/10 rounded-lg px-5 py-3 shadow-2xl text-center min-w-[140px]">
            <p className="text-white/70 text-xs uppercase tracking-widest">{hovered.code || ""}</p>
            <p className="text-white font-bold text-base mt-0.5">{hovered.name}</p>
            <p className="text-primary font-extrabold text-lg mt-1">
              {hovered.projects_count} {hovered.projects_count === 1 ? "Project" : "Projects"}
            </p>
          </div>
          {/* Arrow */}
          <div className="flex justify-center -mt-px">
            <div className="w-3 h-3 bg-[#1a1a2e] border-r border-b border-white/10 rotate-45 -translate-y-1.5" />
          </div>
        </div>
      )}
    </div>
  );
}
