import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, Environment } from '@react-three/drei';
import ProjectCard3D from './ProjectCard3D';
import { Project } from '../types';

interface ThreeCanvasProps {
  projects: Project[];
  scrollOffset: number;
  onSelectProject: (project: Project) => void;
  focusedProject: Project | null;
}

export default function ThreeCanvas({
  projects,
  scrollOffset,
  onSelectProject,
  focusedProject,
}: ThreeCanvasProps) {
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const checkTablet = () => {
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1100);
    };
    checkTablet();
    window.addEventListener('resize', checkTablet);
    return () => window.removeEventListener('resize', checkTablet);
  }, []);

  return (
    <div className="w-full h-full" id="spiral-3d-container">
      <Canvas
        className="w-full h-full select-none"
        gl={{ antialias: true, alpha: true, stencil: false, depth: true }}
      >
        <PerspectiveCamera
          makeDefault
          fov={isTablet ? 34 : 30}
          position={[0, 0.15, isTablet ? 9.2 : 7.8]}
        />
        
        {/* Ambient base glow */}
        <ambientLight intensity={0.75} color="#ffffff" />
        
        {/* Soft natural warm key light */}
        <directionalLight
          position={[4, 5, 6]}
          intensity={0.55}
          color="#ffffff"
          castShadow={false}
        />
        
        {/* Creative Blue core light mapping */}
        <pointLight
          position={[-4, -2, 4]}
          intensity={0.25}
          color="#1e3a8a"
        />

        {/* Soft Neon Pink rim light (matches dark futuristic gradients) */}
        <pointLight
          position={[3, -4, 2]}
          intensity={0.3}
          color="#db2777"
        />

        {/* 3D project cards list */}
        {projects.map((project, idx) => (
          <ProjectCard3D
            key={project.id}
            project={project}
            index={idx}
            totalCards={projects.length}
            scrollOffset={scrollOffset}
            onSelect={onSelectProject}
            focusedProject={focusedProject}
          />
        ))}

        {/* Embedded Environment maps for beautiful reflective metallic glimmers on cards */}
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
