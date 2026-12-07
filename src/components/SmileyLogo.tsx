import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { drawSmileyLogo } from '../utils/proceduralTextures';

function SmilingSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Generate smiley face texture
  const canvasTexture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      drawSmileyLogo(ctx, c.width, c.height);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const elapsedRef = useRef(0);

  // Soft rotation and hovering reactive animation
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    elapsedRef.current += delta;

    // Fast rotation when hovered, slow organic wobbling when idle
    const rotationSpeed = hovered ? 3.0 : 0.8;
    meshRef.current.rotation.y += rotationSpeed * delta;
    meshRef.current.rotation.x = Math.sin(elapsedRef.current * 1.5) * 0.15;

    // Gentle bounce
    const scale = hovered ? 1.15 : 1.0;
    meshRef.current.scale.x += (scale - meshRef.current.scale.x) * 0.15;
    meshRef.current.scale.y += (scale - meshRef.current.scale.y) * 0.15;
    meshRef.current.scale.z += (scale - meshRef.current.scale.z) * 0.15;
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[1.25, 48, 48]} />
      <meshStandardMaterial
        map={canvasTexture}
        roughness={0.06}
        metalness={0.25}
        bumpScale={0.05}
      />
    </mesh>
  );
}

export default function SmileyLogo() {
  const [clickActive, setClickActive] = useState(false);

  return (
    <div
      id="top-left-smiley-sphere"
      className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-visible select-none cursor-pointer filter drop-shadow-[0_4px_12px_rgba(16,185,129,0.35)] transition-transform duration-300 active:scale-95"
      onClick={() => {
        setClickActive(true);
        setTimeout(() => setClickActive(false), 800);
      }}
    >
      <Canvas
        gl={{ antialias: true, alpha: true }}
        className="w-full h-full"
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[2, 3, 4]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-2, -3, 2]} intensity={0.6} color="#34d399" />
        <SmilingSphere />
      </Canvas>

      {/* Ripple particles on click */}
      {clickActive && (
        <span className="absolute inset-0 block rounded-full border border-emerald-400 animate-ping opacity-60 pointer-events-none" />
      )}
    </div>
  );
}
