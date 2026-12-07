import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Menu } from 'lucide-react';
import { SiteSettings } from '../sanity/client';

interface AboutScreenProps {
  settings: SiteSettings;
  onBack: () => void;
  onNext: () => void;
  onOpenMenu: () => void;
  enterFrom?: 'top' | 'bottom';
  exitTo?: 'top' | 'bottom';
  inline?: boolean;
}

export default function AboutScreen({
  settings,
  onBack,
  onNext,
  onOpenMenu,
  enterFrom = 'bottom',
  exitTo = 'top',
  inline = false,
}: AboutScreenProps) {
  return (
    <motion.section
      onWheel={(e) => {
        if (inline) return;
        const el = e.currentTarget;
        if (el.scrollTop <= 0 && e.deltaY < -5) {
          onBack();
        } else if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2 && e.deltaY > 5) {
          onNext();
        }
      }}
      initial={inline ? false : { y: enterFrom === 'top' ? '-100%' : '100%' }}
      animate={{ y: 0 }}
      exit={inline ? undefined : { y: exitTo === 'bottom' ? '100%' : '-100%' }}
      transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      style={{ willChange: 'transform' }}
      className={`${inline
        ? 'relative w-full bg-transparent py-8 sm:py-12'
        : 'fixed inset-0 z-[55] h-screen w-screen overflow-y-auto bg-[#0a0a0a]'
        } text-[#e8e6e1] overflow-x-hidden select-none`}
    >
      {/* Warm ambient glows (desktop only) */}
      {!inline && (
        <>
          <div
            className="pointer-events-none fixed -bottom-36 -left-36 w-[560px] h-[560px] rounded-full opacity-55 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(185, 58, 28, 0.6) 0%, rgba(120, 30, 15, 0.22) 45%, transparent 75%)',
            }}
          />
          <div
            className="pointer-events-none fixed -top-36 -right-36 w-[500px] h-[500px] rounded-full opacity-45 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(185, 58, 28, 0.55) 0%, rgba(120, 30, 15, 0.2) 45%, transparent 75%)',
            }}
          />
        </>
      )}

      <div
        className={`relative z-10 flex flex-col px-5 sm:px-8 md:px-12 w-full ${inline ? 'gap-6 py-2' : 'min-h-screen justify-between py-5 sm:py-8'
          }`}
      >
        {/* Top Bar (Full width to screen extremes) */}
        <div className="flex justify-between items-center w-full">
          <div className="flex-1 flex justify-start">
            {!inline && (
              <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <span>Home</span>
                <ArrowUp size={13} />
              </button>
            )}
          </div>
          <span className="text-base sm:text-xl font-semibold tracking-[0.22em] uppercase text-white text-center">
            ABOUT
          </span>
          <div className="flex-1 flex justify-end items-center">
            {!inline && (
              <button
                onClick={onOpenMenu}
                className="p-2 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            )}
          </div>
        </div>

        {/* Bio Statement (sized to match timeline content) */}
        <div className={`${inline ? 'my-2' : 'my-10 sm:my-14'} max-w-5xl w-full mx-auto`}>
          <motion.p
            initial={{ y: 18, opacity: 0 }}
            animate={inline ? undefined : { y: 0, opacity: 1 }}
            whileInView={inline ? { y: 0, opacity: 1 } : undefined}
            viewport={inline ? { once: true, amount: 0.05 } : undefined}
            transition={{ duration: 0.75, delay: inline ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-xl font-normal leading-relaxed text-neutral-300 max-w-3xl"
          >
            {settings.aboutBio}
          </motion.p>
        </div>

        {/* Static Orange-Lit Timeline */}
        <div className={`relative pl-8 sm:pl-12 ${inline ? 'my-2' : 'my-8'} flex-1 flex flex-col justify-center max-w-5xl w-full mx-auto`}>
          {/* Static orange gradient line */}
          <div className="absolute left-2 sm:left-3 top-2 bottom-2 w-[2px] rounded-full bg-gradient-to-b from-[#d94e28] via-[#e86b47] to-[#d94e28]/40 shadow-[0_0_12px_rgba(217,78,40,0.4)]" />

          <div className="flex flex-col gap-10 sm:gap-14 py-2">
            {settings.timeline.map((item, idx) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, x: -16 }}
                animate={inline ? undefined : { opacity: 1, x: 0 }}
                whileInView={inline ? { opacity: 1, x: 0 } : undefined}
                viewport={inline ? { once: true, amount: 0.05 } : undefined}
                transition={{ duration: 0.55, delay: (inline ? 0 : 0.25) + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8"
              >
                {/* Static orange node dot */}
                <span className="absolute -left-[29px] sm:-left-[41px] top-1.5 w-3 h-3 rounded-full border bg-[#d94e28] border-[#e86b47] shadow-[0_0_12px_rgba(217,78,40,0.7)]" />

                <span className="text-sm sm:text-base font-medium tracking-[0.2em] text-[#e86b47] w-20 shrink-0">
                  {item.year}
                </span>
                <span className="text-base sm:text-xl font-normal text-neutral-200">
                  {item.title}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Trigger to Works (desktop only) */}
        {!inline && (
          <div className="pt-8 flex justify-start">
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>Explore Work</span>
              <ArrowDown size={14} className="animate-bounce" />
            </button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
