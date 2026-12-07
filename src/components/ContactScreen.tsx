import { motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { SiteSettings } from '../sanity/client';

interface ContactScreenProps {
  settings: SiteSettings;
  onBack: () => void;
  inline?: boolean;
}

export default function ContactScreen({ settings, onBack, inline = false }: ContactScreenProps) {
  return (
    <motion.section
      initial={inline ? false : { y: '100%' }}
      animate={{ y: 0 }}
      exit={inline ? undefined : { y: '100%' }}
      transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      style={{ willChange: 'transform' }}
      onWheel={(e) => {
        if (!inline && e.deltaY < -15) {
          onBack();
        }
      }}
      className={`${
        inline ? 'relative min-h-screen w-full' : 'fixed inset-0 z-[60] h-screen w-screen'
      } bg-[#0a0a0a] text-[#e8e6e1] flex flex-col justify-between px-6 sm:px-12 py-8 overflow-hidden select-none`}
    >
      {/* Warm bottom-left & top-right radial glows */}
      <div
        className="pointer-events-none absolute -bottom-32 -left-32 w-[520px] h-[520px] rounded-full opacity-45 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(185, 58, 28, 0.55) 0%, rgba(120, 30, 15, 0.2) 45%, transparent 75%)',
        }}
      />
      <div
        className="pointer-events-none absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-45 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(185, 58, 28, 0.55) 0%, rgba(120, 30, 15, 0.2) 45%, transparent 75%)',
        }}
      />

      {/* Top Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative z-10 flex justify-between items-center"
      >
        <span className="text-sm sm:text-[17px] font-medium tracking-wide uppercase text-white">
          CONTACT
        </span>
        <span className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400">
          {settings.portfolioLabel}
        </span>
      </motion.div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-10">
          {/* Left: Email & Phone */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6 text-xs sm:text-sm tracking-[0.15em] uppercase"
          >
            <div>
              <div className="text-neutral-500 text-[11px] mb-1">EMAIL</div>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-[#e8e6e1] hover:text-white transition-colors"
              >
                {settings.contactEmail}
              </a>
            </div>
            <div>
              <div className="text-neutral-500 text-[11px] mb-1">PHONE</div>
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                className="text-[#e8e6e1] hover:text-white transition-colors"
              >
                {settings.contactPhone}
              </a>
            </div>
          </motion.div>

          {/* Right: Location & Social */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6 text-xs sm:text-sm tracking-[0.15em] uppercase md:text-right"
          >
            <div>
              <div className="text-neutral-500 text-[11px] mb-1">LOCATION</div>
              <span className="text-[#e8e6e1]">{settings.contactLocation}</span>
            </div>
            <div>
              <div className="text-neutral-500 text-[11px] mb-1">SOCIAL</div>
              <a
                href={settings.contactSocialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e8e6e1] hover:text-white transition-colors"
              >
                {settings.contactSocialHandle}
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Hairline + Back Trigger */}
      <div className="relative z-10 flex flex-col gap-4">
        <div className="w-full h-[1px] bg-neutral-800/80" />
        <div className="flex justify-between items-center">
          <span className="text-[11px] tracking-[0.2em] uppercase text-neutral-500">
            GET IN TOUCH
          </span>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2.5 text-xs sm:text-base font-medium uppercase tracking-[0.2em] text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            <span>Back to Work</span>
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
