import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundService } from './MuteButton';

interface MenuSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (target: 'home' | 'about' | 'works' | 'contact') => void;
  unmutedState: boolean;
}

export default function MenuSidebar({
  isOpen,
  onClose,
  onNavigate,
  unmutedState,
}: MenuSidebarProps) {
  const handleClose = () => {
    if (unmutedState) {
      soundService.playTick();
    }
    onClose();
  };

  const handleSelect = (target: 'home' | 'about' | 'works' | 'contact') => {
    if (unmutedState) {
      soundService.playTick();
    }
    onNavigate(target);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed inset-0 z-[70] bg-neutral-950/95 backdrop-blur-xl flex flex-col justify-between px-6 sm:px-12 py-8 overflow-hidden select-none"
        >
          {/* Warm ambient glows */}
          <div
            className="pointer-events-none absolute -bottom-36 -left-36 w-[560px] h-[560px] rounded-full opacity-55 blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(185, 58, 28, 0.6) 0%, rgba(120, 30, 15, 0.22) 45%, transparent 75%)',
            }}
          />
          <div
            className="pointer-events-none absolute -top-36 -right-36 w-[500px] h-[500px] rounded-full opacity-45 blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(185, 58, 28, 0.55) 0%, rgba(120, 30, 15, 0.2) 45%, transparent 75%)',
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex justify-between items-center">
            <div className="flex-1" />
            <span className="text-base sm:text-xl font-semibold tracking-[0.22em] uppercase text-white text-center">
              MENU
            </span>
            <div className="flex-1 flex justify-end">
              <button
                onClick={handleClose}
                className="w-10 h-10 flex items-center justify-center rounded-full border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* 4 Main Navigation Options */}
          <nav className="flex flex-col items-center justify-center gap-6 sm:gap-8 my-auto">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'about', label: 'About' },
                { id: 'works', label: 'Works' },
                { id: 'contact', label: 'Contact' },
              ] as const
            ).map((item, idx) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 + idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => handleSelect(item.id)}
                className="text-4xl sm:text-6xl md:text-7xl font-bold italic uppercase tracking-tight text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </motion.button>
            ))}
          </nav>

          {/* Bottom Bar */}
          <div className="flex justify-between items-center text-[11px] sm:text-xs tracking-[0.2em] uppercase text-neutral-500">
            <span>PORTFOLIO 2026</span>
            <span>ASWIN SAJAN</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
