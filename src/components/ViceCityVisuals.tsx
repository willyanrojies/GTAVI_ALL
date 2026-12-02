import React, { useEffect, useRef } from 'react';

/**
 * Unified Full-Page GTA 6 Tropical Sunset & Feathered Palm Trees Backdrop
 * with Scroll-Reactive Dynamic Gradient & Parallax:
 * - As the user scrolls down the page, the backdrop accompanies the scroll
 *   with smooth vertical parallax on the sky and palm layers, while a dynamic
 *   multi-stop gradient shifts the atmosphere from a bright golden-pink Vice City
 *   sunset at the top into a deeper twilight neon-indigo & magenta gradient further down.
 * - Performance-optimized: uses a demand-driven requestAnimationFrame loop and
 *   direct GPU-composited DOM transform/opacity updates (zero React re-renders
 *   and zero SVG gradient re-rasterization during scroll).
 */
export const ViceCityUnifiedBackdrop: React.FC = React.memo(function ViceCityUnifiedBackdrop() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const distantPalmsRef = useRef<SVGGElement | null>(null);
  const foregroundPalmsRef = useRef<SVGGElement | null>(null);
  const warmGlowRef = useRef<HTMLDivElement | null>(null);
  const twilightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    let currentY = window.scrollY || 0;
    let targetY = currentY;
    let maxScroll = Math.max(
      380,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const applyVisualTransforms = (y: number) => {
      const progress = Math.max(0, Math.min(1, y / maxScroll));

      // 1. Mid-scroll warm sunset flare (brightens around 25-45% scroll, then deepens into twilight night)
      const warmMidGlow = Math.sin(Math.min(1, progress) * Math.PI) * 0.36;
      // 2. Deep twilight darkening gradient as you scroll toward the bottom sections
      const deepTwilightAlpha = Math.min(0.82, Math.pow(progress, 1.05) * 0.78);
      // 3. Smooth vertical parallax shifts for sky & palm layers
      const skyShiftY = -Math.min(160, y * 0.12);
      const distantPalmsShiftY = -Math.min(95, y * 0.08);
      const foregroundPalmsShiftY = -Math.min(180, y * 0.16);

      if (containerRef.current) {
        containerRef.current.dataset.scrollProgress = progress.toFixed(2);
      }
      if (svgRef.current) {
        svgRef.current.style.transform = `translate3d(0, ${(skyShiftY * 0.45).toFixed(2)}px, 0) scale(1.04)`;
      }
      if (distantPalmsRef.current) {
        distantPalmsRef.current.style.transform = `translate3d(0, ${distantPalmsShiftY.toFixed(2)}px, 0)`;
      }
      if (foregroundPalmsRef.current) {
        foregroundPalmsRef.current.style.transform = `translate3d(0, ${foregroundPalmsShiftY.toFixed(2)}px, 0)`;
      }
      if (warmGlowRef.current) {
        warmGlowRef.current.style.opacity = warmMidGlow.toFixed(3);
        warmGlowRef.current.style.transform = `translate3d(0, ${(-progress * 14).toFixed(2)}%, 0)`;
      }
      if (twilightRef.current) {
        twilightRef.current.style.opacity = (0.22 + deepTwilightAlpha * 0.78).toFixed(3);
      }
    };

    const updateLoop = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) > 0.15) {
        currentY += diff * 0.18;
        applyVisualTransforms(currentY);
        rafId = window.requestAnimationFrame(updateLoop);
      } else {
        currentY = targetY;
        applyVisualTransforms(currentY);
        rafId = null;
      }
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateLoop);
      }
    };

    const handleScroll = () => {
      targetY = window.scrollY || 0;
      scheduleUpdate();
    };

    const handleResize = () => {
      maxScroll = Math.max(
        380,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetY = window.scrollY || 0;
      scheduleUpdate();
    };

    // Initial synchronous application
    applyVisualTransforms(currentY);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Helper to generate realistic feathered palm frond paths radiating from a crown center (cx, cy)
  const renderFeatheredPalm = (
    cx: number,
    cy: number,
    trunkPath: string,
    scale: number,
    color: string,
    opacity = 0.88
  ) => {
    return (
      <g opacity={opacity} fill={color}>
        {/* Slender curved palm trunk */}
        <path d={trunkPath} />
        {/* Feathered Palm Crown */}
        <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          {/* Central crown hub */}
          <ellipse cx="0" cy="0" rx="14" ry="11" />

          {/* Upper Left Arching Frond */}
          <path d="M0,0 C-45,-55 -120,-85 -210,-55 C-185,-42 -175,-28 -168,-45 C-152,-25 -140,-15 -135,-36 C-118,-14 -105,-8 -102,-28 C-85,-8 -72,-2 -70,-22 C-52,-4 -38,0 -36,-15 Z" />
          {/* Mid Left Drooping Frond */}
          <path d="M0,0 C-65,-25 -155,-20 -245,35 C-215,35 -200,48 -195,22 C-174,32 -162,45 -155,14 C-134,25 -122,38 -116,8 C-94,18 -82,30 -76,4 C-54,12 -40,22 -35,2 Z" />
          {/* Lower Left Frond */}
          <path d="M0,4 C-55,10 -125,45 -185,125 C-158,112 -145,125 -142,95 C-122,95 -108,108 -106,75 C-86,76 -75,88 -74,55 C-54,56 -42,66 -40,36 Z" />
          {/* Deep Lower Left Skirt Frond */}
          <path d="M-4,8 C-35,35 -75,85 -105,155 C-88,138 -76,144 -76,115 C-60,108 -50,115 -50,86 C-35,78 -26,85 -26,55 Z" />

          {/* Top Center-Left Frond */}
          <path d="M0,-4 C-25,-65 -75,-125 -145,-135 C-125,-115 -118,-100 -112,-115 C-95,-92 -88,-78 -82,-95 C-65,-72 -56,-58 -52,-75 C-35,-52 -25,-38 -22,-52 Z" />
          {/* Top Center-Right Frond */}
          <path d="M0,-4 C30,-70 85,-125 160,-125 C138,-108 128,-92 124,-108 C105,-86 95,-72 90,-90 C70,-68 60,-55 56,-72 C38,-50 28,-38 24,-52 Z" />

          {/* Upper Right Arching Frond */}
          <path d="M0,0 C55,-50 135,-75 225,-35 C195,-26 185,-12 180,-30 C160,-12 148,-2 144,-24 C124,-6 112,4 108,-18 C88,-2 75,8 72,-12 C52,2 38,8 35,-8 Z" />
          {/* Mid Right Drooping Frond */}
          <path d="M0,2 C70,-18 160,-5 245,58 C212,52 198,65 195,38 C172,44 158,56 154,26 C132,32 118,45 114,16 C92,22 78,34 74,10 C52,15 38,24 34,5 Z" />
          {/* Lower Right Frond */}
          <path d="M2,5 C58,15 128,55 182,138 C155,122 142,134 140,104 C120,102 106,114 105,82 C85,80 72,92 72,60 C52,58 40,68 38,40 Z" />
          {/* Deep Lower Right Skirt Frond */}
          <path d="M4,8 C38,38 78,92 102,162 C85,142 74,148 75,118 C58,110 48,118 48,88 C34,80 25,86 25,56 Z" />
        </g>
      </g>
    );
  };

  return (
    <div
      ref={containerRef}
      data-scroll-progress="0.00"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-[118%] -top-[4%] relative object-cover will-change-transform"
        style={{
          transform: 'translate3d(0, 0px, 0) scale(1.04)',
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Main GTA 6 Sunset Sky Gradient (Static defs so GPU caches the rasterized SVG texture) */}
          <linearGradient id="gta6UnifiedSky" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#1B466B" />
            <stop offset="18%" stopColor="#3F4282" />
            <stop offset="36%" stopColor="#7C4A88" />
            <stop offset="54%" stopColor="#C4568B" />
            <stop offset="72%" stopColor="#EB7172" />
            <stop offset="88%" stopColor="#F59B60" />
            <stop offset="100%" stopColor="#FBB368" />
          </linearGradient>

          {/* Top Teal-Green Tropical Atmosphere Wash */}
          <radialGradient id="gta6TealWash" cx="30%" cy="10%" r="65%">
            <stop offset="0%" stopColor="#358694" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#4A528F" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#090D20" stopOpacity="0" />
          </radialGradient>

          {/* Center-Bottom Golden Pink Sunset Glow */}
          <radialGradient id="gta6HorizonGlow" cx="50%" cy="74%" r="68%">
            <stop offset="0%" stopColor="#FFB86B" stopOpacity="0.6" />
            <stop offset="45%" stopColor="#F06C78" stopOpacity="0.38" />
            <stop offset="80%" stopColor="#A34890" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#090D20" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Continuous Seamless Sky Background */}
        <rect width="1600" height="1000" fill="url(#gta6UnifiedSky)" />
        <rect width="1600" height="1000" fill="url(#gta6TealWash)" />
        <rect width="1600" height="1000" fill="url(#gta6HorizonGlow)" />

        {/* DISTANT & MIDGROUND PALMS (Slower Parallax Layer) */}
        <g
          ref={distantPalmsRef}
          className="will-change-transform"
          style={{
            transform: 'translate3d(0, 0px, 0)',
          }}
        >
          {/* 2. Midground Left-Inner Palm */}
          {renderFeatheredPalm(
            375,
            385,
            'M 322 1180 Q 345 690 369 385 L 382 385 Q 360 690 342 1180 Z',
            0.92,
            '#5E3873',
            0.85
          )}

          {/* 3. Distant Small Left Palm */}
          {renderFeatheredPalm(
            195,
            505,
            'M 168 1180 Q 178 750 191 505 L 200 505 Q 189 750 182 1180 Z',
            0.55,
            '#6C407E',
            0.78
          )}

          {/* 5. Midground Right-Inner Palm */}
          {renderFeatheredPalm(
            1340,
            535,
            'M 1245 1180 Q 1295 760 1334 535 L 1346 535 Q 1310 760 1265 1180 Z',
            0.72,
            '#5E3873',
            0.84
          )}
        </g>

        {/* FOREGROUND PALM TREES (Faster Parallax Layer) */}
        <g
          ref={foregroundPalmsRef}
          className="will-change-transform"
          style={{
            transform: 'translate3d(0, 0px, 0)',
          }}
        >
          {/* 1. Large Foreground Left Palm */}
          {renderFeatheredPalm(
            165,
            215,
            'M -10 1180 Q 45 620 158 215 L 176 215 Q 72 620 22 1180 Z',
            1.35,
            '#4B2D63',
            0.92
          )}

          {/* 4. Large Foreground Right Palm */}
          {renderFeatheredPalm(
            1365,
            225,
            'M 1515 1180 Q 1445 610 1356 225 L 1375 225 Q 1472 610 1552 1180 Z',
            1.32,
            '#4B2D63',
            0.92
          )}
        </g>
      </svg>

      {/* Scroll-Reactive Dynamic Luminous Sunset Gradient Layer (brightens in mid-scroll, GPU-composited) */}
      <div
        ref={warmGlowRef}
        className="absolute -inset-y-24 inset-x-0 will-change-[opacity,transform]"
        style={{
          opacity: 0,
          transform: 'translate3d(0, 0%, 0)',
          background:
            'radial-gradient(circle at 50% 60%, rgba(255, 185, 81, 0.46) 0%, rgba(255, 77, 196, 0.32) 45%, transparent 80%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Scroll-Reactive Deepening Twilight Gradient Layer (gradually darkens into Vice City night indigo on scroll) */}
      <div
        ref={twilightRef}
        className="absolute inset-0 will-change-[opacity]"
        style={{
          opacity: 0.22,
          background:
            'linear-gradient(180deg, rgba(9, 13, 32, 0.72) 0%, rgba(20, 16, 48, 0.86) 48%, rgba(9, 11, 28, 0.96) 100%)',
        }}
      />
    </div>
  );
});

/**
 * Thematic card illustration backdrops for the Feature Cards:
 * 01 - Mapa Interativo (Roxo & Rosa: #7F4584, #BE5F8C)
 * 02 - Comandos Ocultos (Magenta & Coral: #A34890, #CC5E5A)
 * 03 - Guia GTA VI (Coral & Rosa: #CC5E5A, #E17E78, #BE5F8C)
 */
export const CardThematicArtwork: React.FC<{ variant: 'mapa' | 'comandos' | 'guia' }> =
  React.memo(function CardThematicArtwork({ variant }) {
    if (variant === 'mapa') {
      return (
        <svg
          viewBox="0 0 600 320"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 will-change-transform"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mapCardBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#090D20" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#222044" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#5A4078" stopOpacity="0.35" />
            </linearGradient>
            <radialGradient id="mapRadarGlow" cx="62%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#FF4DC4" stopOpacity="0.38" />
              <stop offset="45%" stopColor="#A34890" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#090D20" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="neonRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B689FF" />
              <stop offset="50%" stopColor="#FF4DC4" />
              <stop offset="100%" stopColor="#FFB951" />
            </linearGradient>
          </defs>
          <rect width="600" height="320" fill="url(#mapCardBg)" />
          <rect width="600" height="320" fill="url(#mapRadarGlow)" />

          {/* Stylized Vice City Perspective Radar Grid */}
          <g stroke="#B689FF" strokeWidth="1" fill="none" opacity="0.35">
            <line x1="0" y1="60" x2="600" y2="60" />
            <line x1="0" y1="120" x2="600" y2="120" />
            <line x1="0" y1="180" x2="600" y2="180" />
            <line x1="0" y1="240" x2="600" y2="240" />
            <line x1="120" y1="0" x2="120" y2="320" />
            <line x1="240" y1="0" x2="240" y2="320" />
            <line x1="360" y1="0" x2="360" y2="320" />
            <line x1="480" y1="0" x2="480" y2="320" />
          </g>

          {/* Coastal Peninsula & Islands */}
          <path
            d="M40 280 Q 110 210 145 140 T 230 50 L 295 75 Q 260 165 215 235 Z"
            fill="#222044"
            fillOpacity="0.45"
            stroke="#A34890"
            strokeWidth="1.75"
          />
          <path
            d="M355 260 Q 380 175 430 110 T 515 35 L 555 60 Q 495 155 450 265 Z"
            fill="#222044"
            fillOpacity="0.45"
            stroke="#FF4DC4"
            strokeWidth="1.75"
          />

          {/* Dynamic Neon GPS Route Path */}
          <path
            d="M125 225 C 190 130, 275 185, 345 145 S 425 115, 465 135"
            stroke="url(#neonRouteGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.4"
          />
          <path
            d="M125 225 C 190 130, 275 185, 345 145 S 425 115, 465 135"
            stroke="url(#neonRouteGrad)"
            strokeWidth="2.5"
            strokeDasharray="8 5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Animated/Glowing Radar Waypoint Nodes */}
          <circle
            cx="465"
            cy="135"
            r="26"
            stroke="#FF4DC4"
            strokeWidth="1.5"
            fill="none"
            opacity="0.65"
          />
          <circle
            cx="465"
            cy="135"
            r="14"
            stroke="#E17E78"
            strokeWidth="1.5"
            fill="#A34890"
            fillOpacity="0.5"
          />
          <circle cx="465" cy="135" r="5" fill="#FFB951" />

          <circle
            cx="195"
            cy="155"
            r="16"
            stroke="#B689FF"
            strokeWidth="1.5"
            fill="none"
            opacity="0.7"
          />
          <circle cx="195" cy="155" r="4.5" fill="#FF4DC4" />
        </svg>
      );
    }

    if (variant === 'comandos') {
      return (
        <svg
          viewBox="0 0 600 320"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 will-change-transform"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cmdCardBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#090D20" stopOpacity="0.35" />
              <stop offset="45%" stopColor="#222044" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#A34890" stopOpacity="0.35" />
            </linearGradient>
            <radialGradient id="cmdGlow" cx="70%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#CC5E5A" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#A34890" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#090D20" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="600" height="320" fill="url(#cmdCardBg)" />
          <rect width="600" height="320" fill="url(#cmdGlow)" />

          {/* Sleek Game Interface Matrix & Controller Input Geometry */}
          <g stroke="#BE5F8C" strokeWidth="1" opacity="0.4">
            <rect
              x="45"
              y="40"
              width="510"
              height="240"
              rx="12"
              fill="#090D20"
              fillOpacity="0.25"
            />
            <line x1="45" y1="80" x2="555" y2="80" />
          </g>

          {/* Stylized Input Sequence Blocks */}
          <g transform="translate(85, 115)">
            <rect
              x="0"
              y="0"
              width="56"
              height="56"
              rx="10"
              fill="#222044"
              fillOpacity="0.55"
              stroke="#A34890"
              strokeWidth="1.5"
            />
            <path d="M28 16 L38 34 L18 34 Z" fill="none" stroke="#E17E78" strokeWidth="2" />

            <rect
              x="76"
              y="0"
              width="56"
              height="56"
              rx="10"
              fill="#222044"
              fillOpacity="0.55"
              stroke="#BE5F8C"
              strokeWidth="1.5"
            />
            <circle cx="104" cy="28" r="10" fill="none" stroke="#CC5E5A" strokeWidth="2" />

            <rect
              x="152"
              y="0"
              width="56"
              height="56"
              rx="10"
              fill="#222044"
              fillOpacity="0.55"
              stroke="#CC5E5A"
              strokeWidth="1.5"
            />
            <rect
              x="171"
              y="19"
              width="18"
              height="18"
              fill="none"
              stroke="#BE5F8C"
              strokeWidth="2"
            />

            <rect
              x="228"
              y="0"
              width="56"
              height="56"
              rx="10"
              fill="#222044"
              fillOpacity="0.55"
              stroke="#E17E78"
              strokeWidth="1.5"
            />
            <path
              d="M247 19 L265 37 M265 19 L247 37"
              stroke="#E17E78"
              strokeWidth="2"
            />
          </g>

          {/* Abstract Signal Wave Lines */}
          <path
            d="M85 215 L 245 215 M 265 215 L 380 215"
            stroke="#CC5E5A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M85 235 L 320 235"
            stroke="#BE5F8C"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 600 320"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 will-change-transform"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="guideCardBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#090D20" stopOpacity="0.35" />
            <stop offset="45%" stopColor="#222044" stopOpacity="0.3" />
            <stop offset="80%" stopColor="#AC4868" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#CC5E5A" stopOpacity="0.35" />
          </linearGradient>
          <radialGradient id="guideSun" cx="75%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E17E78" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#CC5E5A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#222044" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="320" fill="url(#guideCardBg)" />
        <rect width="600" height="320" fill="url(#guideSun)" />

        {/* Art Deco Horizon & Vice City Emblem Silhouette */}
        <circle
          cx="435"
          cy="155"
          r="78"
          fill="#E17E78"
          fillOpacity="0.2"
          stroke="#E17E78"
          strokeWidth="1.5"
        />
        <circle
          cx="435"
          cy="155"
          r="52"
          fill="#CC5E5A"
          fillOpacity="0.18"
          stroke="#BE5F8C"
          strokeWidth="1"
        />

        {/* Art Deco Architectural Lines */}
        <g stroke="#E17E78" strokeWidth="1.5" fill="#222044" fillOpacity="0.45">
          <path d="M75 280 L75 145 L115 120 L155 145 L155 280 Z" />
          <path d="M175 280 L175 110 L235 110 L235 280 Z" />
          <path d="M190 110 L190 85 L220 85 L220 110 Z" />
          <path d="M255 280 L255 160 L315 160 L315 280 Z" />
        </g>

        {/* Horizon Divider */}
        <line
          x1="40"
          y1="280"
          x2="560"
          y2="280"
          stroke="#BE5F8C"
          strokeWidth="2"
          opacity="0.6"
        />
      </svg>
    );
  });

/**
 * Tropical Urban Presentation Artwork for the "VICE CITY ESTÁ ESPERANDO." section
 */
export const ViceCityTropicalPresentationArt: React.FC = React.memo(
  function ViceCityTropicalPresentationArt() {
    return (
      <div className="relative w-full h-full min-h-[360px] rounded-2xl overflow-hidden border border-[#5A4078]/60 bg-[#222044] shadow-2xl">
        <svg
          viewBox="0 0 800 540"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Ambiente urbano tropical de Vice City ao pôr do sol"
        >
          <defs>
            <linearGradient id="presSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#090D20" />
              <stop offset="28%" stopColor="#222044" />
              <stop offset="52%" stopColor="#5A4078" />
              <stop offset="72%" stopColor="#A34890" />
              <stop offset="88%" stopColor="#CC5E5A" />
              <stop offset="100%" stopColor="#E17E78" />
            </linearGradient>
            <linearGradient id="presSun" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E17E78" />
              <stop offset="50%" stopColor="#CC5E5A" />
              <stop offset="100%" stopColor="#A34890" />
            </linearGradient>
          </defs>

          <rect width="800" height="540" fill="url(#presSky)" />

          {/* Big Sunset Orb */}
          <circle cx="480" cy="260" r="130" fill="url(#presSun)" opacity="0.9" />
          <rect x="330" y="275" width="300" height="6" fill="#5A4078" opacity="0.7" />
          <rect x="330" y="295" width="300" height="10" fill="#222044" opacity="0.8" />
          <rect x="330" y="318" width="300" height="14" fill="#222044" opacity="0.9" />

          {/* Ocean Drive Art Deco Skyline Silhouette */}
          <path
            d="M0 370 L0 310 L55 310 L55 270 L115 270 L115 325 L160 325 L160 235 L230 235 L230 300 L285 300 L285 255 L350 255 L350 345 L580 345 L580 280 L645 280 L645 240 L710 240 L710 315 L765 315 L765 290 L800 290 L800 370 Z"
            fill="#222044"
          />

          {/* Neon-soft architectural trim lines in coral & violet pink */}
          <g stroke="#E17E78" strokeWidth="2" opacity="0.75">
            <line x1="172" y1="245" x2="172" y2="335" />
            <line x1="218" y1="245" x2="218" y2="335" />
            <line x1="658" y1="250" x2="698" y2="250" />
            <line x1="658" y1="265" x2="698" y2="265" />
          </g>

          {/* Waterfront Reflection */}
          <rect x="0" y="370" width="800" height="170" fill="#090D20" />
          <g opacity="0.65">
            <ellipse cx="480" cy="385" rx="120" ry="4" fill="#E17E78" />
            <ellipse cx="480" cy="402" rx="100" ry="3.5" fill="#CC5E5A" />
            <ellipse cx="480" cy="420" rx="80" ry="3" fill="#BE5F8C" />
            <ellipse cx="480" cy="440" rx="55" ry="2.5" fill="#A34890" />
          </g>

          {/* Tropical Palm Silhouettes along the Boulevard */}
          <g fill="#090D20">
            <path d="M125 540 Q 150 380 205 215 L 217 217 Q 168 380 148 540 Z" />
            <path d="M210 218 Q 130 180 75 230 Q 145 205 210 218 Z" />
            <path d="M210 218 Q 145 135 85 145 Q 155 162 210 218 Z" />
            <path d="M210 218 Q 210 120 250 95 Q 230 155 210 218 Z" />
            <path d="M210 218 Q 285 145 345 175 Q 275 172 210 218 Z" />
            <path d="M210 218 Q 295 200 350 255 Q 280 218 210 218 Z" />
          </g>
        </svg>

        {/* HUD-inspired discreet top framing bar */}
        <div className="absolute top-0 inset-x-0 p-5 bg-gradient-to-b from-[#090D20]/90 to-transparent flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 text-xs font-mono-num tracking-widest uppercase text-[#F4F4F8]/90">
            <span>VICE CITY</span>
            <span className="text-[#BE5F8C]" aria-hidden="true">
              ·
            </span>
            <span>LEONIDA</span>
          </div>
          <span className="text-xs font-mono-num tracking-wider text-[#E17E78]">
            HUB INICIAL
          </span>
        </div>

        {/* Bottom Sunset Palette Strip Overlay */}
        <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-[#090D20] via-[#090D20]/85 to-transparent">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="text-xs font-medium tracking-wider uppercase text-[#D1CFE2]">
              Atmosfera Visual · Pôr do Sol Tropical
            </span>
            <span className="text-xs font-mono-num text-[#E17E78]">
              GTA VI UNIVERSE
            </span>
          </div>
          <div className="h-2 w-full rounded-full overflow-hidden flex border border-[#5A4078]/50">
            <div className="flex-1 bg-[#090D20]" title="Azul-noite profundo #090D20" />
            <div className="flex-1 bg-[#222044]" title="Índigo escuro #222044" />
            <div className="flex-1 bg-[#5A4078]" title="Roxo ameixa #5A4078" />
            <div className="flex-1 bg-[#7F4584]" title="Roxo malva #7F4584" />
            <div className="flex-1 bg-[#A34890]" title="Magenta ameixa #A34890" />
            <div className="flex-1 bg-[#BE5F8C]" title="Rosa violeta #BE5F8C" />
            <div className="flex-1 bg-[#AC4868]" title="Rosa queimado #AC4868" />
            <div className="flex-1 bg-[#CC5E5A]" title="Coral queimado #CC5E5A" />
            <div className="flex-1 bg-[#E17E78]" title="Coral claro #E17E78" />
          </div>
        </div>
      </div>
    );
  }
);
