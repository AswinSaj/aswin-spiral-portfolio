import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import MuteButton, { soundService } from './components/MuteButton';
import ProjectList from './components/ProjectList';
import HeroIntro from './components/HeroIntro';
import AboutScreen from './components/AboutScreen';
import ContactScreen from './components/ContactScreen';
import { Project } from './types';
import { usePortfolioData } from './sanity/client';
import { motion, AnimatePresence } from 'motion/react';
import { Menu } from 'lucide-react';

const ThreeCanvas = lazy(() => import('./components/ThreeCanvas'));
const MenuSidebar = lazy(() => import('./components/MenuSidebar'));
const ProjectDetailsModal = lazy(() => import('./components/ProjectDetailsModal'));

export default function App() {
  const { settings, projects } = usePortfolioData();
  const [showIntro, setShowIntro] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [aboutEnterFrom, setAboutEnterFrom] = useState<'top' | 'bottom'>('bottom');
  const [aboutExitTo, setAboutExitTo] = useState<'top' | 'bottom'>('top');
  const [showContact, setShowContact] = useState(false);
  const [scrollSwitchProgress, setScrollSwitchProgress] = useState<{ dir: 'up' | 'down'; progress: number }>({
    dir: 'down',
    progress: 0,
  });
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [viewMode, setViewMode] = useState<'spiral' | 'list'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024 ? 'list' : 'spiral'
  );
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isUnmuted, setIsUnmuted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Buttery-smooth inertial scroll physics state
  const [scrollOffset, setScrollOffset] = useState(0);
  const scrollOffsetTarget = useRef(0);
  const scrollOffsetCurrent = useRef(0);

  // Mouse drag states
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startX = useRef(0);
  const lastInteractionTime = useRef(Date.now());
  const scrollMeterRef = useRef(0);

  // Keep mobile & tablet (< 1024px) in continuous scroll list mode
  useEffect(() => {
    const handleResize = () => {
      const small = window.innerWidth < 1024;
      setIsMobileOrTablet(small);
      if (small) {
        setViewMode('list');
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Frame ticker to handle physics interpolation and auto-rotation
  useEffect(() => {
    let animId: number;

    const updatePhysics = () => {
      const now = Date.now();
      const timeSinceLastInteraction = now - lastInteractionTime.current;

      // Auto-rotate spiral gently if user is inactive (after 3 seconds of silence)
      if (viewMode === 'spiral' && !isDragging.current && timeSinceLastInteraction > 3000) {
        // Slow constant downward drift
        scrollOffsetTarget.current += 0.0016;
      }

      // Smooth interpolation (lerp) toward target
      const ease = 0.082; // damping coefficient
      scrollOffsetCurrent.current += (scrollOffsetTarget.current - scrollOffsetCurrent.current) * ease;

      setScrollOffset(scrollOffsetCurrent.current);
      animId = requestAnimationFrame(updatePhysics);
    };

    animId = requestAnimationFrame(updatePhysics);
    return () => cancelAnimationFrame(animId);
  }, [viewMode]);

  // Handle standard wheel scrolling
  const handleWheel = (e: React.WheelEvent) => {
    if (viewMode !== 'spiral' || showIntro || showAbout || showContact) return;
    lastInteractionTime.current = Date.now();

    // Purely scroll-based meter: fills up/down and switches when 100% full
    scrollMeterRef.current += e.deltaY;

    if (scrollMeterRef.current >= 3500) {
      scrollMeterRef.current = 0;
      setScrollSwitchProgress({ dir: 'down', progress: 0 });
      setShowContact(true);
      return;
    }

    if (scrollMeterRef.current <= -3500) {
      scrollMeterRef.current = 0;
      setScrollSwitchProgress({ dir: 'up', progress: 0 });
      setAboutEnterFrom('top');
      setShowAbout(true);
      return;
    }

    setScrollSwitchProgress({
      dir: scrollMeterRef.current < 0 ? 'up' : 'down',
      progress: Math.abs(scrollMeterRef.current) / 3500,
    });

    // Scale scroll speed based on device multiplier
    const speedMultiplier = 0.0015;
    scrollOffsetTarget.current += e.deltaY * speedMultiplier;
  };

  // Drag interaction handler (Pointer API supports touch + mouse seamlessly)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (viewMode !== 'spiral') return;
    const target = e.target as HTMLElement;
    // Don't intercept clicks on overlay controls or buttons
    if (target.closest('button') || target.closest('a') || target.id === 'top-left-smiley-sphere') return;

    isDragging.current = true;
    startY.current = e.clientY;
    startX.current = e.clientX;
    lastInteractionTime.current = Date.now();

    // Set standard dragging cursor
    document.body.style.cursor = 'grabbing';
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || viewMode !== 'spiral') return;
    lastInteractionTime.current = Date.now();

    const deltaY = e.clientY - startY.current;

    // Direct responsiveness mapping vertical drag to spiral rotation
    const dragMultiplier = 0.0060;
    scrollOffsetTarget.current += deltaY * dragMultiplier;

    startY.current = e.clientY;
    startX.current = e.clientX;
  };

  const handlePointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    document.body.style.cursor = 'auto';
  };

  // Sound feedback on select
  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    if (isUnmuted) {
      soundService.playChime(523.25); // C5 chime
    }
  };

  const handleModeSwitch = (mode: 'spiral' | 'list') => {
    if (isUnmuted) {
      soundService.playTick();
    }
    setViewMode(mode);
  };

  const handleMenuToggle = () => {
    if (isUnmuted) {
      soundService.playTick();
    }
    setIsMenuOpen(true);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isMobileOrTablet) {
    return (
      <div className="relative w-screen h-screen overflow-y-auto overflow-x-hidden bg-[#0a0a0a] text-white select-none">
        {/* Single Floating Sandwich Menu Button for Mobile & Tablet */}
        <button
          onClick={() => setIsMenuOpen(true)}
          className="fixed top-5 right-5 sm:top-8 sm:right-8 z-50 p-2 text-neutral-300 hover:text-white transition-colors cursor-pointer"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>

        {/* Continuous blended ambient glows across all mobile/tablet sections */}
        <div
          className="pointer-events-none fixed -bottom-36 -left-36 w-[520px] h-[520px] rounded-full opacity-50 blur-3xl z-0"
          style={{
            background: 'radial-gradient(circle, rgba(185, 58, 28, 0.6) 0%, rgba(120, 30, 15, 0.22) 45%, transparent 75%)',
          }}
        />
        <div
          className="pointer-events-none fixed -top-36 -right-36 w-[480px] h-[480px] rounded-full opacity-45 blur-3xl z-0"
          style={{
            background: 'radial-gradient(circle, rgba(185, 58, 28, 0.55) 0%, rgba(120, 30, 15, 0.2) 45%, transparent 75%)',
          }}
        />

        <div id="home-section" className="relative z-10">
          <HeroIntro
            inline
            settings={settings}
            onEnter={() => scrollToSection('about-section')}
            onOpenMenu={() => setIsMenuOpen(true)}
          />
        </div>

        <div id="about-section" className="relative z-10">
          <AboutScreen
            inline
            settings={settings}
            onBack={() => scrollToSection('home-section')}
            onNext={() => scrollToSection('works-section')}
            onOpenMenu={() => setIsMenuOpen(true)}
          />
        </div>

        <section id="works-section" className="relative z-10 min-h-screen w-full bg-transparent">
          <div className="px-6 pt-10 pb-2 text-center overflow-hidden">
            <motion.span
              initial={{ y: '100%', opacity: 0 }}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block text-base sm:text-xl font-semibold tracking-[0.22em] uppercase text-white"
            >
              WORKS
            </motion.span>
          </div>
          <ProjectList projects={projects} onSelectProject={handleSelectProject} unmuted={isUnmuted} />
        </section>

        <div id="contact-section" className="relative z-10">
          <ContactScreen
            inline
            settings={settings}
            onBack={() => scrollToSection('works-section')}
            onOpenMenu={() => setIsMenuOpen(true)}
          />
        </div>

        <MenuSidebar
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          onNavigate={(target) => {
            scrollToSection(`${target}-section`);
          }}
          unmutedState={isUnmuted}
        />

        <AnimatePresence>
          {selectedProject && (
            <ProjectDetailsModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
              unmutedState={isUnmuted}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative w-screen h-screen overflow-hidden bg-black text-white select-none tech-grid-bg transition-colors duration-500"
    >
      {/* Background radial atmosphere glow matching screen layout */}
      <div className="absolute inset-0 glow-center-radial pointer-events-none" />
      <div
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 -left-32 w-[620px] h-[620px] rounded-full opacity-60 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(185, 58, 28, 0.65) 0%, rgba(120, 30, 15, 0.25) 45%, transparent 75%)',
        }}
      />
      <div
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 -right-32 w-[620px] h-[620px] rounded-full opacity-60 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(185, 58, 28, 0.65) 0%, rgba(120, 30, 15, 0.25) 45%, transparent 75%)',
        }}
      />

      {/* Decorative Grain/Stardust Overlay from Immersive UI Theme */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03] stardust-overlay z-10" />

      {/* HEADER NAVIGATION HUD */}
      <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 md:px-12 py-5 sm:py-8 flex justify-between items-start bg-gradient-to-b from-black/40 to-transparent pointer-events-none">
        {/* Top-Left: About ↑ on same level as WORKS */}
        <div className="flex-1 flex justify-start items-center pt-1 pointer-events-auto">
          <button
            onClick={() => {
              setAboutEnterFrom('top');
              setShowAbout(true);
            }}
            className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            About ↑
          </button>
        </div>

        {/* Top-Center: WORKS label + Interactive MODE Selector (Spiral vs List on tablet/desktop) */}
        <div className="flex flex-col items-center gap-3 pointer-events-auto">
          <span className="text-base sm:text-xl font-semibold tracking-[0.22em] uppercase text-white">
            WORKS
          </span>
          <div className="hidden md:flex space-x-10 items-center">
            <button
              onClick={() => handleModeSwitch('spiral')}
              className={`text-xs sm:text-sm tracking-wide uppercase transition-all duration-300 cursor-pointer ${viewMode === 'spiral'
                ? 'font-medium text-white opacity-100'
                : 'font-light text-white opacity-40 hover:opacity-75'
                }`}
            >
              Spiral
            </button>

            <button
              onClick={() => handleModeSwitch('list')}
              className={`text-xs sm:text-sm tracking-wide uppercase transition-all duration-300 cursor-pointer ${viewMode === 'list'
                ? 'font-medium text-white opacity-100'
                : 'font-light text-white opacity-40 hover:opacity-75'
                }`}
            >
              List
            </button>
          </div>
        </div>

        {/* Top-Right: Sandwich Menu Button */}
        <div className="flex-1 flex justify-end items-center pointer-events-auto">
          <button
            onClick={handleMenuToggle}
            className="p-2 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </header>

      {/* CORE SCREEN CONTENTS */}
      <main className="w-full h-full">
        <AnimatePresence mode="wait">
          {viewMode === 'spiral' ? (
            <motion.div
              key="spiral-viewport"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="w-full h-full relative"
            >
              {/* Central WebGL Spiral Canvas (lazy-loaded) */}
              <Suspense fallback={null}>
                <ThreeCanvas
                  projects={projects}
                  scrollOffset={scrollOffset}
                  onSelectProject={handleSelectProject}
                  focusedProject={selectedProject}
                />
              </Suspense>

              {/* Vertical Screen-Switch Progress Bar */}
              <div
                className={`fixed right-5 sm:right-12 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 pointer-events-none transition-opacity duration-300 ${scrollSwitchProgress.progress > 0.01 ? 'opacity-100' : 'opacity-0'
                  }`}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                  {scrollSwitchProgress.dir === 'up' ? 'About ↑' : 'Contact ↓'}
                </span>
                <div className="w-[3px] h-32 rounded-full bg-neutral-800/80 overflow-hidden relative">
                  <div
                    className="w-full h-full bg-white rounded-full transition-transform duration-150 ease-out will-change-transform"
                    style={{
                      transform: `scaleY(${scrollSwitchProgress.progress})`,
                      transformOrigin: scrollSwitchProgress.dir === 'up' ? 'bottom' : 'top',
                    }}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="list-viewport"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              onWheel={(e) => {
                const el = e.currentTarget;
                if (el.scrollTop <= 0 && e.deltaY < -30) {
                  setAboutEnterFrom('top');
                  setShowAbout(true);
                } else if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2 && e.deltaY > 30) {
                  setShowContact(true);
                }
              }}
              className="w-full h-full overflow-y-auto"
            >
              <ProjectList projects={projects} onSelectProject={handleSelectProject} unmuted={isUnmuted} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* CORNER BADGES HUD FOOTER */}
      <footer className="fixed bottom-8 sm:bottom-12 left-6 sm:left-12 right-6 sm:right-12 z-40 flex justify-start items-end pointer-events-none select-none">
        {/* Bottom-Left: Contact trigger */}
        <div className="pointer-events-auto flex items-end">
          <button
            onClick={() => setShowContact(true)}
            className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            Contact ↓
          </button>
        </div>
      </footer>

      {/* GLOBAL FULL-SCREEN MENU */}
      <MenuSidebar
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNavigate={(target) => {
          if (target === 'home') {
            setShowAbout(false);
            setShowContact(false);
            setShowIntro(true);
          } else if (target === 'about') {
            setShowIntro(false);
            setShowContact(false);
            setShowAbout(true);
          } else if (target === 'works') {
            setShowIntro(false);
            setShowAbout(false);
            setShowContact(false);
          } else if (target === 'contact') {
            setShowIntro(false);
            setShowAbout(false);
            setShowContact(true);
          }
        }}
        unmutedState={isUnmuted}
      />

      {/* HERO INTRO SCREEN ABOVE PORTFOLIO */}
      <AnimatePresence>
        {showIntro && (
          <HeroIntro
            settings={settings}
            onEnter={() => {
              setAboutEnterFrom('bottom');
              setAboutExitTo('top');
              setShowIntro(false);
              setShowAbout(true);
            }}
            onOpenMenu={() => setIsMenuOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* ABOUT SCREEN BELOW HOME PAGE */}
      <AnimatePresence custom={aboutExitTo}>
        {showAbout && (
          <AboutScreen
            settings={settings}
            enterFrom={aboutEnterFrom}
            exitTo={aboutExitTo}
            onBack={() => {
              setAboutExitTo('bottom');
              setShowAbout(false);
              setShowIntro(true);
            }}
            onNext={() => {
              setAboutExitTo('top');
              setShowAbout(false);
            }}
            onOpenMenu={() => setIsMenuOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* CONTACT SCREEN AFTER 2 SPIRAL TURNS */}
      <AnimatePresence>
        {showContact && (
          <ContactScreen
            settings={settings}
            onBack={() => {
              setShowContact(false);
              scrollOffsetTarget.current = 1.85;
            }}
            onOpenMenu={() => setIsMenuOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* DETAILED PROJECT DISPLAY POPUP */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailsModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            unmutedState={isUnmuted}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
