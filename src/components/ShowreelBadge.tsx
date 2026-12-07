import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function GlowingTorus() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Gradient donut texture
  const donutTexture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 128, 128);
      grad.addColorStop(0, '#facc15'); // vibrant yellow
      grad.addColorStop(0.5, '#4ade80'); // lime green
      grad.addColorStop(1, '#10b981'); // emerald
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const elapsedRef = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    elapsedRef.current += delta;
    const rotationSpeed = hovered ? 2.5 : 1.0;
    meshRef.current.rotation.y = elapsedRef.current * rotationSpeed;
    meshRef.current.rotation.x = elapsedRef.current * (rotationSpeed * 0.4);

    const scale = hovered ? 1.2 : 1.0;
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
      {/* Torus: radius 1.2, tube thickness 0.45, 32 radial segments, 32 tubular segments */}
      <torusGeometry args={[1.0, 0.45, 24, 48]} />
      <meshStandardMaterial
        map={donutTexture}
        roughness={0.08}
        metalness={0.3}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

export default function ShowreelBadge() {
  return (
    <div
      id="bottom-left-showreel-badge"
      className="relative w-36 h-36 flex items-center justify-center select-none"
    >
      {/* Floating 3D Donut Core */}
      <div className="absolute w-[84px] h-[84px] z-10">
        <Canvas gl={{ antialias: true, alpha: true }} className="w-full h-full">
          <ambientLight intensity={1.4} />
          <directionalLight position={[1, 2, 3]} intensity={2.2} />
          <pointLight position={[-2, -2, 1]} intensity={0.5} color="#eab308" />
          <GlowingTorus />
        </Canvas>
      </div>

      {/* Spinning Circular Text around Donut */}
      {/* The path circles the donut at an angle of bottom-left corner */}
      <svg
        className="absolute w-full h-full animate-[spin_10s_linear_infinite]"
        viewBox="0 0 144 144"
      >
        <defs>
          {/* Path representing a perfect circle centered at (72, 72) with radius 56 */}
          <path
            id="textCirclePath"
            d="M 72, 72 m -56, 0 a 56,56 0 1,1 112,0 a 56,56 0 1,1 -112,0"
          />
        </defs>
        <text className="fill-white font-mono font-medium text-[8px] uppercase tracking-[0.2em]">
          <textPath href="#textCirclePath" startOffset="0%">
            showreel • 2025 • showreel • 2025 • showreel • 2025 • showreel • 2025 •
          </textPath>
        </text>
      </svg>
    </div>
  );
}
