import React, { useCallback, useEffect, useRef, useState } from 'react';

const RAW_LOGO_PATH =
  '/assets/aistudio/Gemini_Generated_Image_puavl9puavl9puav_c96db392.jfif';

interface ProcessedLogoAssets {
  baseLogoUrl: string;
  edgesMaskUrl: string;
  glassMaskUrl: string;
  aspectRatio: number;
}

let cachedAssets: ProcessedLogoAssets | null = null;
let processingPromise: Promise<ProcessedLogoAssets | null> | null = null;

/**
 * Processes the uploaded transparent-glass neon logo:
 * 1. Flood-fills and removes 100% of the outer dark checkerboard background.
 * 2. Replaces inner dark checkerboard squares inside the glass letters ("VI", "ALL",
 *    "grand theft auto") with a clean, smooth translucent smoked-glass tint so the
 *    Vice City sunset & palms shine cleanly through the glass.
 * 3. Extracts an exact pixel mask of the glowing neon borders (`edgesMaskUrl`) and
 *    glass interior (`glassMaskUrl`) to power the real-time mouse-tracking neon glow.
 */
function processGlassNeonLogo(src: string): Promise<ProcessedLogoAssets | null> {
  if (cachedAssets) {
    return Promise.resolve(cachedAssets);
  }
  if (processingPromise) {
    return processingPromise;
  }

  processingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;
        // Downscale to crisp Retina resolution (~960px wide) for fast one-time processing
        const maxDim = 960;
        const scale = natW > maxDim ? maxDim / natW : 1;
        const w = Math.round(natW * scale);
        const h = Math.round(natH * scale);

        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = w;
        srcCanvas.height = h;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) {
          resolve(null);
          return;
        }

        srcCtx.drawImage(img, 0, 0, w, h);
        const srcData = srcCtx.getImageData(0, 0, w, h).data;

        const baseCanvas = document.createElement('canvas');
        baseCanvas.width = w;
        baseCanvas.height = h;
        const baseCtx = baseCanvas.getContext('2d');

        const edgesCanvas = document.createElement('canvas');
        edgesCanvas.width = w;
        edgesCanvas.height = h;
        const edgesCtx = edgesCanvas.getContext('2d');

        const glassCanvas = document.createElement('canvas');
        glassCanvas.width = w;
        glassCanvas.height = h;
        const glassCtx = glassCanvas.getContext('2d');

        if (!baseCtx || !edgesCtx || !glassCtx) {
          resolve(null);
          return;
        }

        const baseImgData = baseCtx.createImageData(w, h);
        const edgesImgData = edgesCtx.createImageData(w, h);
        const glassImgData = glassCtx.createImageData(w, h);

        const baseOut = baseImgData.data;
        const edgesOut = edgesImgData.data;
        const glassOut = glassImgData.data;

        // Helper: checkerboard pixels are dark & low-saturation (chroma <= 18, maxCh <= 54)
        const isCheckerOrDark = (idx: number) => {
          const r = srcData[idx];
          const g = srcData[idx + 1];
          const b = srcData[idx + 2];
          const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
          const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
          const chroma = mx - mn;
          return mx <= 54 && chroma <= 18;
        };

        // Flood-fill from all 4 outer edges to isolate the outer background
        const isOuterBg = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueueIfOuter = (x: number, y: number) => {
          const pos = y * w + x;
          if (isOuterBg[pos]) return;
          if (isCheckerOrDark(pos * 4)) {
            isOuterBg[pos] = 1;
            queue[tail++] = pos;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueueIfOuter(x, 0);
          enqueueIfOuter(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueueIfOuter(0, y);
          enqueueIfOuter(w - 1, y);
        }

        while (head < tail) {
          const pos = queue[head++];
          const x = pos % w;
          const y = (pos - x) / w;
          if (x > 0) enqueueIfOuter(x - 1, y);
          if (x < w - 1) enqueueIfOuter(x + 1, y);
          if (y > 0) enqueueIfOuter(x, y - 1);
          if (y < h - 1) enqueueIfOuter(x, y + 1);
        }

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const pos = y * w + x;
            const idx = pos * 4;

            if (isOuterBg[pos]) {
              baseOut[idx + 3] = 0;
              edgesOut[idx + 3] = 0;
              glassOut[idx + 3] = 0;
              continue;
            }

            const r = srcData[idx];
            const g = srcData[idx + 1];
            const b = srcData[idx + 2];
            const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
            const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
            const chroma = mx - mn;

            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;

            glassOut[idx] = 255;
            glassOut[idx + 1] = 255;
            glassOut[idx + 2] = 255;
            glassOut[idx + 3] = 255;

            const neonEnergy = Math.max(
              0,
              Math.min(1, Math.max((mx - 42) / 115, (chroma - 14) / 70))
            );

            if (neonEnergy <= 0.04) {
              baseOut[idx] = 20;
              baseOut[idx + 1] = 16;
              baseOut[idx + 2] = 48;
              baseOut[idx + 3] = 58;
              edgesOut[idx + 3] = 0;
            } else {
              const boost = 1 + 0.12 * neonEnergy;
              baseOut[idx] = Math.min(255, Math.round(r * boost));
              baseOut[idx + 1] = Math.min(255, Math.round(g * boost));
              baseOut[idx + 2] = Math.min(255, Math.round(b * boost));
              baseOut[idx + 3] = Math.min(
                255,
                Math.round(58 + 197 * Math.pow(neonEnergy, 0.72))
              );

              const edgeAlpha = Math.min(
                255,
                Math.round(255 * Math.pow(neonEnergy, 0.85))
              );
              edgesOut[idx] = 255;
              edgesOut[idx + 1] = 255;
              edgesOut[idx + 2] = 255;
              edgesOut[idx + 3] = edgeAlpha;
            }
          }
        }

        baseCtx.putImageData(baseImgData, 0, 0);
        edgesCtx.putImageData(edgesImgData, 0, 0);
        glassCtx.putImageData(glassImgData, 0, 0);

        const pad = 10;
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW =
          maxX > minX ? Math.min(w - cropX, maxX - minX + pad * 2) : w;
        const cropH =
          maxY > minY ? Math.min(h - cropY, maxY - minY + pad * 2) : h;

        const cropToDataUrl = (source: HTMLCanvasElement) => {
          const out = document.createElement('canvas');
          out.width = cropW;
          out.height = cropH;
          const outCtx = out.getContext('2d');
          if (!outCtx) return source.toDataURL('image/png');
          outCtx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
          return out.toDataURL('image/png');
        };

        const result: ProcessedLogoAssets = {
          baseLogoUrl: cropToDataUrl(baseCanvas),
          edgesMaskUrl: cropToDataUrl(edgesCanvas),
          glassMaskUrl: cropToDataUrl(glassCanvas),
          aspectRatio: cropW / cropH,
        };

        cachedAssets = result;
        resolve(result);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  return processingPromise;
}

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = React.memo(function BrandLogo({
  className = 'h-24 sm:h-32 w-auto',
  alt = 'Grand Theft Auto VI ALL',
}) {
  const [assets, setAssets] = useState<ProcessedLogoAssets | null>(cachedAssets);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const specularRef = useRef<HTMLDivElement | null>(null);
  const sweepRef = useRef<HTMLDivElement | null>(null);
  const borderTraceRef = useRef<HTMLDivElement | null>(null);

  // Smooth interactive pointer state for neon borders that follow the mouse near the logo
  const targetPointerRef = useRef({ x: 50, y: 50, proximity: 0 });
  const currentPointerRef = useRef({ x: 50, y: 50, proximity: 0 });
  const sweepStartRef = useRef<number | null>(null);
  const wakeupLoopRef = useRef<(() => void) | null>(null);

  const triggerReflectionSweep = useCallback(() => {
    sweepStartRef.current = performance.now();
    if (containerRef.current) {
      containerRef.current.dataset.sweepActive = 'true';
    }
    wakeupLoopRef.current?.();
  }, []);

  useEffect(() => {
    let mounted = true;
    processGlassNeonLogo(RAW_LOGO_PATH).then((processed) => {
      if (mounted && processed) {
        setAssets(processed);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Periodic 15-second autonomous gradient reflection sweep (plus initial sweep shortly after load)
  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      triggerReflectionSweep();
    }, 1200);

    const intervalId = window.setInterval(() => {
      triggerReflectionSweep();
    }, 15000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, [triggerReflectionSweep]);

  // Demand-driven 60fps animation loop for both mouse proximity and the 15s reflection sweep
  // Automatically pauses when the pointer is idle and no sweep is running (0% idle CPU/GPU)
  useEffect(() => {
    let rafId: number | null = null;
    const SWEEP_DURATION_MS = 1850;
    let cachedRect: DOMRect | null = null;

    const refreshRect = () => {
      if (containerRef.current) {
        cachedRect = containerRef.current.getBoundingClientRect();
      }
    };

    const applyLightingToDOM = (
      xPct: number,
      yPct: number,
      proximity: number,
      sweepActive: boolean,
      sweepProgress: number
    ) => {
      const sweepIntensity = sweepActive ? Math.sin(sweepProgress * Math.PI) : 0;
      const sweepCenterXPct = -25 + sweepProgress * 150;
      const sweepCenterYPct = 35 + sweepProgress * 30;

      const effectiveProximity = Math.max(proximity, sweepIntensity * 0.92);
      const activeLightXPct =
        proximity >= sweepIntensity * 0.75 ? xPct : sweepCenterXPct;
      const activeLightYPct =
        proximity >= sweepIntensity * 0.75 ? yPct : sweepCenterYPct;

      const xStr = activeLightXPct.toFixed(1);
      const yStr = activeLightYPct.toFixed(1);

      if (auraRef.current) {
        auraRef.current.style.opacity = (0.36 + effectiveProximity * 0.46).toFixed(3);
        auraRef.current.style.background = `radial-gradient(circle 220px at ${xStr}% ${yStr}%, rgba(255, 77, 196, 0.56) 0%, rgba(255, 185, 81, 0.36) 38%, rgba(163, 72, 144, 0.26) 68%, transparent 100%)`;
      }

      if (specularRef.current) {
        specularRef.current.style.opacity = (0.25 * effectiveProximity).toFixed(3);
        if (effectiveProximity > 0.01) {
          specularRef.current.style.background = `radial-gradient(circle 190px at ${xStr}% ${yStr}%, rgba(255, 255, 255, 0.78) 0%, rgba(255, 185, 81, 0.28) 38%, rgba(255, 77, 196, 0.16) 68%, transparent 100%)`;
        }
      }

      if (sweepRef.current) {
        if (sweepActive && sweepIntensity > 0.005) {
          const scX = sweepCenterXPct;
          sweepRef.current.style.opacity = (0.75 * sweepIntensity).toFixed(3);
          sweepRef.current.style.background = `linear-gradient(112deg, transparent ${(scX - 28).toFixed(1)}%, rgba(255, 77, 196, 0.18) ${(scX - 14).toFixed(1)}%, rgba(255, 185, 81, 0.65) ${(scX - 5).toFixed(1)}%, rgba(255, 255, 255, 0.96) ${scX.toFixed(1)}%, rgba(255, 77, 196, 0.72) ${(scX + 6).toFixed(1)}%, rgba(163, 72, 144, 0.18) ${(scX + 15).toFixed(1)}%, transparent ${(scX + 28).toFixed(1)}%)`;
        } else {
          sweepRef.current.style.opacity = '0';
        }
      }

      if (borderTraceRef.current) {
        borderTraceRef.current.style.opacity = Math.min(
          1,
          0.18 + effectiveProximity * 0.95
        ).toFixed(3);
        borderTraceRef.current.style.background = `radial-gradient(circle 185px at ${xStr}% ${yStr}%, #FFFFFF 0%, #FFE066 18%, #FF4DC4 45%, #A34890 74%, transparent 100%)`;
      }
    };

    const animate = (now: number) => {
      const cur = currentPointerRef.current;
      const tgt = targetPointerRef.current;

      const lerp = 0.18;
      const nextX = cur.x + (tgt.x - cur.x) * lerp;
      const nextY = cur.y + (tgt.y - cur.y) * lerp;
      const nextProx = cur.proximity + (tgt.proximity - cur.proximity) * 0.16;

      const pointerMoving =
        Math.abs( tgt.x - nextX ) > 0.06 ||
        Math.abs( tgt.y - nextY ) > 0.06 ||
        Math.abs( tgt.proximity - nextProx ) > 0.003;

      currentPointerRef.current = {
        x: pointerMoving ? nextX : tgt.x,
        y: pointerMoving ? nextY : tgt.y,
        proximity: pointerMoving ? nextProx : tgt.proximity,
      };

      let sweepActive = false;
      let sweepProgress = 0;

      if (sweepStartRef.current !== null) {
        const elapsed = now - sweepStartRef.current;
        if (elapsed >= SWEEP_DURATION_MS) {
          sweepStartRef.current = null;
          if (containerRef.current) {
            containerRef.current.dataset.sweepActive = 'false';
          }
        } else {
          sweepActive = true;
          const rawT = Math.max(0, Math.min(1, elapsed / SWEEP_DURATION_MS));
          sweepProgress =
            rawT < 0.5
              ? 4 * rawT * rawT * rawT
              : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        }
      }

      applyLightingToDOM(
        currentPointerRef.current.x,
        currentPointerRef.current.y,
        currentPointerRef.current.proximity,
        sweepActive,
        sweepProgress
      );

      if (pointerMoving || sweepActive) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    };

    const ensureLoopRunning = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    wakeupLoopRef.current = ensureLoopRunning;
    refreshRect();

    const handleMouseMove = (e: MouseEvent) => {
      if (!cachedRect || cachedRect.width === 0) {
        refreshRect();
      }
      const rect = cachedRect;
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const clampedX = Math.max(rect.left, Math.min(e.clientX, rect.right));
      const clampedY = Math.max(rect.top, Math.min(e.clientY, rect.bottom));
      const dist = Math.hypot(e.clientX - clampedX, e.clientY - clampedY);

      const maxProximityRadius = 260;
      const proximity = Math.max(0, 1 - dist / maxProximityRadius);

      // If pointer is far outside the 260px radius and already settled at 0, skip work
      if (proximity === 0 && targetPointerRef.current.proximity === 0) {
        return;
      }

      const relXPct = ((e.clientX - rect.left) / rect.width) * 100;
      const relYPct = ((e.clientY - rect.top) / rect.height) * 100;

      targetPointerRef.current = {
        x: Math.max(-35, Math.min(135, relXPct)),
        y: Math.max(-35, Math.min(135, relYPct)),
        proximity,
      };
      ensureLoopRunning();
    };

    const handleMouseLeave = () => {
      if (targetPointerRef.current.proximity !== 0) {
        targetPointerRef.current.proximity = 0;
        ensureLoopRunning();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', refreshRect, { passive: true });
    window.addEventListener('resize', refreshRect, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    // Run once initially
    ensureLoopRunning();

    return () => {
      wakeupLoopRef.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', refreshRect);
      window.removeEventListener('resize', refreshRect);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [assets]);

  const edgeMaskCss = assets?.edgesMaskUrl
    ? {
        WebkitMaskImage: `url(${assets.edgesMaskUrl})`,
        maskImage: `url(${assets.edgesMaskUrl})`,
        WebkitMaskSize: '100% 100%',
        maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
      }
    : undefined;

  const glassMaskCss = assets?.glassMaskUrl
    ? {
        WebkitMaskImage: `url(${assets.glassMaskUrl})`,
        maskImage: `url(${assets.glassMaskUrl})`,
        WebkitMaskSize: '100% 100%',
        maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
      }
    : undefined;

  return (
    <div
      ref={containerRef}
      onMouseEnter={triggerReflectionSweep}
      data-sweep-active="false"
      className="relative inline-flex items-center justify-center select-none group cursor-pointer"
    >
      {/* 1. Ambient & Interactive Vice City Neon Aura behind the glass logo */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full blur-2xl will-change-[opacity]"
        style={{
          opacity: 0.36,
          background:
            'radial-gradient(circle 220px at 50% 50%, rgba(255, 77, 196, 0.56) 0%, rgba(255, 185, 81, 0.36) 38%, rgba(163, 72, 144, 0.26) 68%, transparent 100%)',
        }}
      />

      {/* 2. Base Transparent Glass Logo with Static Cached Site Neon Edge Drop-Shadow */}
      <img
        src={assets ? assets.baseLogoUrl : RAW_LOGO_PATH}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        decoding="async"
        className={`relative z-10 object-contain select-none ${className}`}
        style={{
          filter:
            'drop-shadow(0 0 12px rgba(255, 77, 196, 0.55)) drop-shadow(0 0 22px rgba(163, 72, 144, 0.42)) drop-shadow(0 6px 20px rgba(9, 13, 32, 0.72))',
        }}
      />

      {/* 3. Subtle Glass Specular Reflection tracking the mouse across the transparent glass letters */}
      {assets && (
        <div
          ref={specularRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 will-change-[opacity]"
          style={{
            ...glassMaskCss,
            opacity: 0,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* 4. Diagonal Gradient Reflection Sweep across the Glass Body (Triggers on Hover & Every 15 Seconds) */}
      {assets && (
        <div
          ref={sweepRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-25 will-change-[opacity]"
          style={{
            ...glassMaskCss,
            opacity: 0,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* 5. Mouse-Following & 15s Sweep Neon Border Trace Highlight (strictly masked to the logo's neon borders) */}
      {assets && (
        <div
          ref={borderTraceRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 will-change-[opacity]"
          style={{
            ...edgeMaskCss,
            opacity: 0.18,
            background:
              'radial-gradient(circle 185px at 50% 50%, #FFFFFF 0%, #FFE066 18%, #FF4DC4 45%, #A34890 74%, transparent 100%)',
            mixBlendMode: 'screen',
            filter:
              'drop-shadow(0 0 8px rgba(255, 77, 196, 0.9)) drop-shadow(0 0 16px rgba(255, 185, 81, 0.8))',
          }}
        />
      )}
    </div>
  );
});
