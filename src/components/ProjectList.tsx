import { useState, useEffect, useRef } from 'react';
import { Project } from '../types';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import { soundService } from './MuteButton';

interface ProjectListProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  unmuted: boolean;
}

// Custom performant procedural thumbnail renderer
function ProjectMiniCanvas({ project }: { project: Project }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear and execute high fidelity custom drawing callback
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    project.drawTexture(ctx, canvas.width, canvas.height);
  }, [project]);

  return (
    <div className="relative group/canvas select-none">
      <canvas
        ref={canvasRef}
        width={640}
        height={400}
        className="w-[280px] h-[175px] sm:w-[360px] sm:h-[225px] md:w-[440px] md:h-[275px] rounded-[28px] border border-white/15 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.9)] object-cover pointer-events-none block transition-all duration-500"
      />
      {/* Subtle glass glare overlay */}
      <div className="absolute inset-0 rounded-[28px] bg-gradient-to-tr from-white/0 via-white/[0.04] to-white/0 pointer-events-none" />
    </div>
  );
}

export default function ProjectList({ projects, onSelectProject, unmuted }: ProjectListProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const springX = useSpring(cursorX, { stiffness: 180, damping: 24, mass: 0.6 });
  const springY = useSpring(cursorY, { stiffness: 180, damping: 24, mass: 0.6 });

  const handleMouseMove = (e: React.MouseEvent) => {
    cursorX.set(e.clientX);
    cursorY.set(e.clientY);
  };

  const handleHoverIn = (idx: number) => {
    setHoveredIndex(idx);
    if (unmuted) {
      soundService.playTick();
    }
  };

  const handleClickProject = (project: Project) => {
    if (unmuted) {
      soundService.playChime(587.33); // D5 chime
    }
    onSelectProject(project);
  };

  return (
    <div
      id="project-list-board"
      onMouseMove={handleMouseMove}
      className="w-full lg:min-h-screen flex flex-col justify-center items-center py-10 sm:py-16 lg:py-32 px-6 select-none bg-transparent"
    >
      {/* Centered Typography List */}
      <div className="flex flex-col items-center justify-center w-full max-w-5xl space-y-2">
        {projects.map((project, idx) => {
          const isHovered = hoveredIndex === idx;
          const isAnyHovered = hoveredIndex !== null;

          return (
            <div
              key={project.id}
              onMouseEnter={() => handleHoverIn(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => handleClickProject(project)}
              className="relative flex items-center justify-center w-full cursor-pointer py-5 min-h-[96px] sm:min-h-[112px] md:min-h-[128px] overflow-visible"
            >
              {/* Core typographic button title - stacked in front on Z-axis */}
              <motion.h2
                animate={{
                  opacity: isHovered ? 1.0 : isAnyHovered ? 0.22 : 0.85,
                  scale: isHovered ? 1.04 : 1.0,
                }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="relative z-20 text-4xl sm:text-5xl md:text-7xl font-sans font-light tracking-tight text-center text-white select-none capitalize transition-colors duration-200 pointer-events-none"
              >
                {project.title.toLowerCase()}
              </motion.h2>

              {/* Collapsible dynamically rendered projection card - layered below/behind the text on Z-axis */}
            </div>
          );
        })}
      </div>

      {/* Big Magnetic Cursor-Following Preview */}
      <AnimatePresence>
        {hoveredIndex !== null && (
          <motion.div
            key={projects[hoveredIndex].id}
            style={{
              x: springX,
              y: springY,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.72, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 hidden md:block"
          >
            <ProjectMiniCanvas project={projects[hoveredIndex]} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
