import { motion } from 'motion/react';
import { ArrowDown, Menu } from 'lucide-react';
import { SiteSettings } from '../sanity/client';

interface HeroIntroProps {
  settings: SiteSettings;
  onEnter: () => void;
  onOpenMenu: () => void;
  inline?: boolean;
}

export default function HeroIntro({ settings, onEnter, onOpenMenu, inline = false }: HeroIntroProps) {
  const LINE_1 = settings.heroFirstName.split('');
  const LINE_2 = settings.heroLastName.split('');
  return (
    <motion.section
      initial={{ y: 0 }}
      animate={{ y: 0 }}
      exit={{ y: '-100%' }}
      transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      style={{ willChange: 'transform' }}
      onWheel={(e) => {
        if (!inline && e.deltaY > 15) {
          onEnter();
        }
      }}
      className={`${
        inline
          ? 'relative min-h-screen w-full bg-transparent justify-center'
          : 'fixed inset-0 z-[60] h-screen w-screen bg-[#0a0a0a] justify-between'
      } text-[#e8e6e1] flex flex-col px-6 sm:px-12 py-8 overflow-hidden select-none`}
    >
      {/* Evident warm ambient glows (bottom-left & top-right, desktop only) */}
      {!inline && (
        <>
          <div
            className="pointer-events-none absolute -bottom-36 -left-36 w-[620px] h-[620px] rounded-full opacity-60 blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(185, 58, 28, 0.65) 0%, rgba(120, 30, 15, 0.25) 45%, transparent 75%)',
            }}
          />
          <div
            className="pointer-events-none absolute -top-36 -right-36 w-[560px] h-[560px] rounded-full opacity-55 blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(185, 58, 28, 0.6) 0%, rgba(120, 30, 15, 0.22) 45%, transparent 75%)',
            }}
          />
        </>
      )}
      {/* Top Bar (desktop only) */}
      {!inline && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex justify-end items-center text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="hidden sm:inline">{settings.portfolioLabel}</span>
            <button
              onClick={onOpenMenu}
              className="p-2 text-neutral-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
          </div>
        </motion.div>
      )}

      {/* Giant Font-Reveal Name (centered on mobile/tablet, top on desktop) */}
      <h1
        className={`relative z-10 w-full flex flex-col leading-[0.88] tracking-[-0.04em] font-medium text-[16vw] sm:text-[13vw] text-[#e8e6e1] uppercase ${
          inline ? 'items-center text-center mb-8' : 'mt-2'
        }`}
      >
        <span className="overflow-hidden flex pr-4 sm:pr-6">
          {LINE_1.map((char, idx) => (
            <motion.span
              key={idx}
              initial={{ y: '115%' }}
              animate={{ y: '0%' }}
              transition={{
                duration: 0.85,
                delay: 0.25 + idx * 0.045,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block ${char === 'N' ? 'italic' : ''}`}
            >
              {char}
            </motion.span>
          ))}
        </span>
        <span className="overflow-hidden flex pr-4 sm:pr-6">
          {LINE_2.map((char, idx) => (
            <motion.span
              key={idx}
              initial={{ y: '115%' }}
              animate={{ y: '0%' }}
              transition={{
                duration: 0.85,
                delay: 0.45 + idx * 0.045,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block ${char === 'N' ? 'italic' : ''}`}
            >
              {char}
            </motion.span>
          ))}
        </span>
      </h1>

      {/* Bottom Group: HI THERE + Explore Work */}
      <div className={`relative z-10 flex flex-col gap-8 ${inline ? '' : 'mt-auto'}`}>
        {/* Middle Editorial Row */}
        <div className="flex flex-col lg:flex-row items-center lg:items-center justify-center lg:justify-between gap-3 lg:gap-6 text-center lg:text-left">
          <div className="overflow-hidden">
            <motion.span
              initial={{ y: '115%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="block text-xs tracking-[0.18em] uppercase text-neutral-300 max-w-xs leading-relaxed"
            >
              {settings.heroTagline}
            </motion.span>
          </div>

          {/* Horizontal Hairline (desktop) */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block flex-1 h-[1px] bg-neutral-800 origin-left mx-6"
          />

          <div className="overflow-hidden">
            <motion.div
              initial={{ y: '115%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-2 max-w-sm"
            >
              <span className="text-[11px] tracking-[0.2em] uppercase text-neutral-400">
                {settings.heroLocation}
              </span>
            </motion.div>
          </div>
        </div>

        {/* Bottom Enter Trigger (desktop only) */}
        {!inline && (
          <div className="flex justify-start">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              onClick={onEnter}
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>Explore Work</span>
              <ArrowDown size={14} className="animate-bounce" />
            </motion.button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
