import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { Project } from '../types';

interface ProjectCard3DProps {
  project: Project;
  index: number;
  totalCards: number;
  scrollOffset: number;
  onSelect: (project: Project) => void;
  focusedProject: Project | null;
}

export default function ProjectCard3D({
  project,
  index,
  totalCards,
  scrollOffset,
  onSelect,
  focusedProject,
}: ProjectCard3DProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const textureRef = useRef<THREE.CanvasTexture>(null);
  const [hovered, setHovered] = useState(false);

  // Generate high fidelity Canvas texture procedurally with beautiful rounded corners
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 360;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Clear with transparent background
      ctx.clearRect(0, 0, c.width, c.height);
      
      // Setup a rounded rectangle clipping path
      const r = 26; // Smooth border-radius
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(c.width - r, 0);
      ctx.quadraticCurveTo(c.width, 0, c.width, r);
      ctx.lineTo(c.width, c.height - r);
      ctx.quadraticCurveTo(c.width, c.height, c.width - r, c.height);
      ctx.lineTo(r, c.height);
      ctx.quadraticCurveTo(0, c.height, 0, c.height - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.closePath();
      
      // Apply clipping mask
      ctx.clip();
      
      // Draw high fidelity texture inside clipped region
      project.drawTexture(ctx, c.width, c.height);

      if (project.imageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(0, 0, c.width, c.height, 44);
          ctx.clip();
          ctx.drawImage(img, 0, 0, c.width, c.height);
          ctx.restore();
          if (textureRef.current) {
            textureRef.current.needsUpdate = true;
          }
        };
        img.src = project.imageUrl;
      }
      
      ctx.restore();
      
      // Draw a subtle glossy borders stroke to highlight the rounded card shapes
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(r, 2);
      ctx.lineTo(c.width - r, 2);
      ctx.quadraticCurveTo(c.width - 2, 2, c.width - 2, r);
      ctx.lineTo(c.width - 2, c.height - r);
      ctx.quadraticCurveTo(c.width - 2, c.height - 2, c.width - r, c.height - 2);
      ctx.lineTo(r, c.height - 2);
      ctx.quadraticCurveTo(2, c.height - 2, 2, c.height - r);
      ctx.lineTo(2, r);
      ctx.quadraticCurveTo(2, 2, r, 2);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }
    return c;
  }, [project]);

  // Handle hover effect cursor change
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  // Create bent geometry - reduced by 20% from original dimensions (width: 1.536, height: 1.024)
  const bentGeometry = useMemo(() => {
    const width = 1.536;
    const height = 1.024;
    const geom = new THREE.PlaneGeometry(width, height, 32, 2);
    const pos = geom.attributes.position;
    
    // Cylindrical bend along X axis: bend corners backward
    for (let i = 0; i < pos.count; i++) {
       const x = pos.getX(i);
       const normalizedX = x / (width / 2);
       // Bend formula (parabolic retreat in Z)
       const bendAmount = 0.1024;
       const z = -Math.abs(bendAmount * (normalizedX * normalizedX));
       pos.setZ(i, z);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Update position, rotation, and aesthetic depth rendering in the spiral
  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // 1. Compute parametric angle theta on the infinite spiral with modulo wrapping
    const angleSpacing = (Math.PI * 2) / 8.8; // Spacing representing 75px layout separation
    const totalSpan = totalCards * angleSpacing;
    const thetaBase = index * angleSpacing;

    // Wrap the card offset within the total span
    let wrappedTheta = (thetaBase + scrollOffset) % totalSpan;
    if (wrappedTheta < 0) {
      wrappedTheta += totalSpan;
    }
    // Center the active cards range relative to the viewport front focal point
    if (wrappedTheta > totalSpan / 2) {
      wrappedTheta -= totalSpan;
    }

    const theta = wrappedTheta;

    // 2. Define Spiral Geometry
    const radius = 2.8; // Cylindrical radius
    const verticalPitch = -0.75; // Expanded vertical pitch so the spiral reaches top-to-bottom
    
    // Position cards on 3D cylindrical spiral
    const targetX = radius * Math.sin(theta);
    const targetZ = radius * Math.cos(theta);
    const targetY = theta * verticalPitch + 0.15;

    // Rotate cards around cylinder Axis so they face directly outward
    const targetRotationY = theta;
    
    // Small extra tilt for style (sleek spiral slant)
    const targetRotationX = -0.05 * Math.sin(theta);
    const targetRotationZ = 0.03 * Math.cos(theta);

    // Detect large wrap/jump to prevent card from sliding across screen during boundary transition
    const currentX = meshRef.current.position.x;
    const currentY = meshRef.current.position.y;
    const currentZ = meshRef.current.position.z;
    const isWrapping = Math.abs(targetX - currentX) > 4.5 || Math.abs(targetY - currentY) > 2.5 || Math.abs(targetZ - currentZ) > 4.5;

    if (isWrapping) {
      meshRef.current.position.set(targetX, targetY, targetZ);
      meshRef.current.rotation.set(targetRotationX, targetRotationY, targetRotationZ);
    } else {
      // Linear damping to smooth movement
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.1;
      meshRef.current.position.z += (targetZ - meshRef.current.position.z) * 0.1;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.1;

      meshRef.current.rotation.y += (targetRotationY - meshRef.current.rotation.y) * 0.1;
      meshRef.current.rotation.x += (targetRotationX - meshRef.current.rotation.x) * 0.1;
      meshRef.current.rotation.z += (targetRotationZ - meshRef.current.rotation.z) * 0.1;
    }

    // 3. Focal calculations based on distance to front center (theta % 2PI near 0)
    const wrappedThetaForFocus = Math.atan2(Math.sin(theta), Math.cos(theta));
    const distToCenter = Math.abs(wrappedThetaForFocus); // 0 is exactly front

    // Animate material properties and scale based on focal distance
    const isFocused = distToCenter < angleSpacing * 0.55;
    
    // Scale animation - DO NOT scale/zoom when hovered as requested
    const baseScale = 1.0;
    const focalScale = isFocused ? 1.15 : 0.75;
    const finalScale = baseScale * focalScale;

    meshRef.current.scale.x += (finalScale - meshRef.current.scale.x) * 0.12;
    meshRef.current.scale.y += (finalScale - meshRef.current.scale.y) * 0.12;
    meshRef.current.scale.z += (finalScale - meshRef.current.scale.z) * 0.12;

    // Opacity / Visibility Fading: front elements are 100% lit
    // Back elements are heavily dimmed / dark
    const maxDist = Math.PI;
    const normalizedDist = distToCenter / maxDist; // [0, 1]
    
    // Fast fade out as we go back
    let targetOpacity = THREE.MathUtils.lerp(1.0, 0.05, Math.pow(normalizedDist, 1.8));

    // Reduce opacity when hovered as requested
    if (hovered) {
      targetOpacity *= 0.6;
    }

    // Edge boundary fade-out: smoothly fade card to absolute 0 opacity as it approaches the wrap boundary
    const edgeFadeStart = (totalSpan / 2) * 0.75;
    let edgeOpacity = 1.0;
    if (Math.abs(theta) > edgeFadeStart) {
      const excess = Math.abs(theta) - edgeFadeStart;
      const range = (totalSpan / 2) - edgeFadeStart;
      edgeOpacity = Math.max(0, 1 - excess / range);
    }
    
    targetOpacity *= edgeOpacity;

    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    if (mat) {
      mat.opacity += (targetOpacity - mat.opacity) * 0.12;
      // Darken back elements to simulate natural depth of field and contrast
      const lightFactor = THREE.MathUtils.lerp(1.0, 0.15, Math.pow(normalizedDist, 1.5)) * edgeOpacity;
      mat.color.setRGB(lightFactor, lightFactor, lightFactor);
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={bentGeometry}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
    >
      <meshBasicMaterial
        transparent
        side={THREE.DoubleSide}
      >
        <canvasTexture
          ref={textureRef}
          attach="map"
          image={canvas}
          colorSpace={THREE.SRGBColorSpace}
          minFilter={THREE.LinearMipmapLinearFilter}
          magFilter={THREE.LinearFilter}
          generateMipmaps={true}
        />
      </meshBasicMaterial>
      <Text
        position={[0, -0.58, 0.05]}
        fontSize={0.038}
        fontWeight={700}
        color="#a3a3a3"
        anchorX="center"
        anchorY="top"
        maxWidth={1.6}
        letterSpacing={0.04}
      >
        {project.title.toUpperCase()}
      </Text>
    </mesh>
  );
}
