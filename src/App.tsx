/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FeaturesSection } from './components/FeaturesSection';
import { HiddenCommandsView } from './components/HiddenCommandsView';
import { InteractiveMapView } from './components/InteractiveMapView';
import { ReservedModuleView } from './components/ReservedModuleView';
import { Footer } from './components/Footer';
import { TransitionSpinner } from './components/TransitionSpinner';
import { ViceCityUnifiedBackdrop } from './components/ViceCityVisuals';
import { NavItem, ReservedModuleKey } from './utils/hubNavigation';
import { preloadLeonidaMapAssets } from './utils/leonidaMapUtils';

type PortalView = 'hub' | 'comandos' | 'mapa' | 'guia';

export default function App() {
  const [currentView, setCurrentView] = useState<PortalView>('hub');
  const [selectedModule, setSelectedModule] =
    useState<ReservedModuleKey | null>(null);
  const [targetCheatId, setTargetCheatId] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimeoutRef = useRef<number | null>(null);

  // Preload the Leonida Map dataset & icon atlas in the background during idle time
  // so clicking "Mapa Interativo" opens with zero fetch/parse lag
  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadLeonidaMapAssets().catch(() => {
        // Handled gracefully inside InteractiveMapView if needed
      });
    }, 150);

    return () => {
      window.clearTimeout(timer);
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  const scrollToElement = useCallback((elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const transitionToView = useCallback(
    (nextView: PortalView, onAfterViewChange?: () => void) => {
      if (nextView === currentView && !isTransitioning) {
        onAfterViewChange?.();
        return;
      }

      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }

      setIsTransitioning(true);
      if (nextView !== 'mapa') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      transitionTimeoutRef.current = window.setTimeout(() => {
        setCurrentView(nextView);
        setIsTransitioning(false);
        if (onAfterViewChange) {
          window.setTimeout(onAfterViewChange, 40);
        }
      }, 180);
    },
    [currentView, isTransitioning]
  );

  const handleNavigate = useCallback(
    (item: NavItem) => {
      if (item.id === 'comandos') {
        setTargetCheatId(null);
        transitionToView('comandos');
        return;
      }
      if (item.id === 'mapa') {
        transitionToView('mapa');
        return;
      }
      const targetId = item.href.replace('#', '');
      if (currentView !== 'hub') {
        transitionToView('hub', () => {
          scrollToElement(targetId);
        });
      } else {
        scrollToElement(targetId);
      }
    },
    [currentView, scrollToElement, transitionToView]
  );

  const handleSelectReservedModule = useCallback(
    (key: ReservedModuleKey) => {
      setSelectedModule(key);
      if (key === 'comandos') {
        setTargetCheatId(null);
      }
      transitionToView(key);
    },
    [transitionToView]
  );

  const handleSelectCommandFromSearch = useCallback(
    (commandId: string) => {
      setSelectedModule('comandos');
      setTargetCheatId(commandId);
      transitionToView('comandos');
    },
    [transitionToView]
  );

  const handleBackToHub = useCallback(() => {
    setTargetCheatId(null);
    transitionToView('hub', () => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, [transitionToView]);

  return (
    <div className="relative min-h-screen bg-[#090D20] text-[#F4F4F8] flex flex-col selection:bg-[#A34890] selection:text-white">
      {/* Unified Continuous GTA 6 Tropical Sunset & Palms Background (Zero Divider Lines, paused when full-screen map is open) */}
      {currentView !== 'mapa' && <ViceCityUnifiedBackdrop />}

      {/* Top-Right Expandable Magnifying Glass Search Bar (Hidden inside full-screen Map view) */}
      {currentView !== 'mapa' && (
        <Header onSelectCommandId={handleSelectCommandFromSearch} />
      )}

      {/* Main Content: Animated Window Transition with Subtle Purple-to-Pink Loading Spinner */}
      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {isTransitioning ? (
            <TransitionSpinner key="view-transition-spinner" />
          ) : currentView === 'comandos' ? (
            <motion.div
              key="view-comandos"
              initial={{ opacity: 0, y: 14, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <HiddenCommandsView
                onBackToHub={handleBackToHub}
                targetCheatId={targetCheatId}
              />
            </motion.div>
          ) : currentView === 'mapa' ? (
            <motion.div
              key="view-mapa"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <InteractiveMapView onBackToHub={handleBackToHub} />
            </motion.div>
          ) : currentView === 'guia' ? (
            <motion.div
              key="view-guia"
              initial={{ opacity: 0, y: 14, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <ReservedModuleView
                moduleKey={currentView}
                onBackToHub={handleBackToHub}
              />
            </motion.div>
          ) : (
            <motion.div
              key="view-hub"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* 1. Hero Section */}
              <HeroSection />

              {/* 2. Features Section ("EXPLORE O UNIVERSO DE GTA VI") */}
              <FeaturesSection
                selectedModule={selectedModule}
                onSelectModule={handleSelectReservedModule}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Compact Footer (hidden inside full-screen Map view) */}
      {currentView !== 'mapa' && (
        <Footer
          onNavigate={handleNavigate}
          onSelectModule={handleSelectReservedModule}
        />
      )}
    </div>
  );
}
