import { useEffect, useRef } from 'react';
import { Project } from '../types';
import { X, Calendar, Folder, Hash, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { soundService } from './MuteButton';

interface ProjectDetailsModalProps {
  project: Project;
  onClose: () => void;
  unmutedState: boolean;
}

export default function ProjectDetailsModal({
  project,
  onClose,
  unmutedState,
}: ProjectDetailsModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Auto-render canvas texture inside the detail view as a beautiful hero element
  useEffect(() => {
    if (canvasRef.current) {
      const c = canvasRef.current;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, c.width, c.height);
        project.drawTexture(ctx, c.width, c.height);
      }
    }
  }, [project]);

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleClose = () => {
    if (unmutedState) {
      soundService.playTick();
    }
    onClose();
  };

  return (
    <motion.div
      id="project-detail-portal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-xl select-none"
      onClick={handleClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-[92vw] sm:w-[85vw] md:w-[68vw] max-w-4xl max-h-[82dvh] md:h-[90dvh] bg-[#0a0a0a]/95 border border-neutral-800/80 rounded-3xl shadow-2xl relative overflow-y-auto flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button at Top Right */}
        <button
          onClick={handleClose}
          className="sticky top-4 right-4 self-end z-30 mr-4 mt-4 -mb-14 w-10 h-10 flex items-center justify-center rounded-full bg-black/70 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-900 hover:border-neutral-700 backdrop-blur-md transition-all duration-200 cursor-pointer shrink-0"
          aria-label="Close panel"
        >
          <X size={18} />
        </button>

        {/* Warm orange ambient glow matching site theme */}
        <div
          className="pointer-events-none absolute -bottom-32 -left-32 w-[420px] h-[420px] rounded-full opacity-40 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(185, 58, 28, 0.55) 0%, rgba(120, 30, 15, 0.2) 45%, transparent 75%)',
          }}
        />

        {/* Decorative Grid Mesh */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#111115_1px,transparent_1px),linear-gradient(to_bottom,#111115_1px,transparent_1px)] bg-[size:16px_16px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-40" />

        {/* Hero Visual Block */}
        <div className="relative w-full h-56 sm:h-64 md:h-72 bg-neutral-900 border-b border-neutral-900 flex items-center justify-center overflow-hidden shrink-0">
          <canvas
            ref={canvasRef}
            width={512}
            height={360}
            className="w-full h-full object-cover opacity-90 brightness-95"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 to-transparent opacity-60" />
        </div>

        {/* Content body */}
        <div className="p-6 sm:p-8 md:p-10 relative flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="flex items-center gap-1.5 text-xs font-sans text-[#e86b47] bg-[#d94e28]/10 border border-[#d94e28]/25 px-3 py-1 rounded-full">
              <Calendar size={11} />
              {project.year}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-sans text-neutral-300 bg-neutral-900 border border-neutral-800 px-3 py-1 rounded-full">
              <Folder size={11} />
              {project.category}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-sans font-semibold tracking-tight text-white mb-4">
            {project.title}
          </h2>

          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-sans mb-6">
            {project.description}
          </p>

          {/* Technologies Used */}
          <div className="border-t border-neutral-900 pt-5">
            <h4 className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-neutral-400 mb-3 flex items-center gap-1.5">
              <Hash size={12} className="text-neutral-400" />
              Technologies Used
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              {project.tags.map((tag, tIdx) => (
                <span
                  key={tIdx}
                  className="text-xs font-sans text-neutral-300 bg-neutral-900 border border-neutral-800 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex justify-start">
            <a
              href={project.url || '#'}
              target={project.url ? '_blank' : undefined}
              rel={project.url ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full text-sm sm:text-base font-sans font-semibold bg-white text-black hover:bg-neutral-200 shadow-lg active:scale-95 transition-all duration-200"
            >
              <span>Visit Website</span>
              <ExternalLink size={18} />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
