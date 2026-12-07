/**
 * Procedural texture generators for the project cards.
 * Draws high-fidelity, high-contrast, scalable canvas vector art
 * representing the distinct card styles from the reference screenshot.
 */

export function createNoisePattern(ctx: CanvasRenderingContext2D, width: number, height: number, opacity = 0.04) {
  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = Math.floor(Math.random() * 255);
    data[i] = noise;
    data[i + 1] = noise;
    data[i + 2] = noise;
    data[i + 3] = Math.floor(opacity * 255);
  }
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = width;
  tempCanvas.height = height;
  tempCanvas.getContext('2d')?.putImageData(imgData, 0, 0);
  ctx.drawImage(tempCanvas, 0, 0);
}

// 1. Center Card: Symmetrical Kaleidoscope Center on Blue Background
export function drawKaleidoscopeCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Bright Royal Blue Background
  ctx.fillStyle = '#1e29ff';
  ctx.fillRect(0, 0, w, h);

  // Subtle interior grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  const gridCount = 20;
  for (let i = 0; i <= gridCount; i++) {
    const x = (w * i) / gridCount;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();

    const y = (h * i) / gridCount;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Draw central black frame
  const fw = w * 0.72;
  const fh = h * 0.74;
  const fx = (w - fw) / 2;
  const fy = (h - fh) / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  // Black background inside frame
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(fx, fy, fw, fh);

  const cx = w / 2;
  const cy = h / 2;

  // Symmetrical shapes
  // 1. Surrounding concentric white/dark arcs
  ctx.lineWidth = 8;
  const arcRadius = Math.min(fw, fh) * 0.44;

  // Left arc drawing
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - arcRadius * 0.6, cy, arcRadius * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // Right arc drawing
  ctx.beginPath();
  ctx.arc(cx + arcRadius * 0.6, cy, arcRadius * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // 2. Colored wedges
  const colors = ['#f97316', '#06b6d4', '#ec4899', '#10b981'];
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, arcRadius * 0.6);
    grad.addColorStop(0, colors[(Math.floor(angle / (Math.PI / 4))) % colors.length]);
    grad.addColorStop(1, '#050505');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, arcRadius * 0.6, -Math.PI / 8, Math.PI / 8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 3. Central glowing diamond
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);

  // Outer orange diamond
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.rect(-arcRadius * 0.22, -arcRadius * 0.22, arcRadius * 0.44, arcRadius * 0.44);
  ctx.fill();

  // Inner black diamond
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.rect(-arcRadius * 0.15, -arcRadius * 0.15, arcRadius * 0.3, arcRadius * 0.3);
  ctx.fill();

  // Center white circle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, arcRadius * 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Arches and white outline overlays
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, arcRadius * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Symmetric white petal-shape curves
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - arcRadius * 0.3, cy, arcRadius * 0.4, -Math.PI/3, Math.PI/3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + arcRadius * 0.3, cy, arcRadius * 0.4, Math.PI - Math.PI/3, Math.PI + Math.PI/3);
  ctx.stroke();

  ctx.restore();

  // Vignette/Shading shadow
  const vignette = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.4, cx, cy, w * 0.65);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

// 2. Right Card: Neon Orbits & Electronics
export function drawNeonOrbitsCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Dark slate-grey gradient background
  const gradBG = ctx.createRadialGradient(w/2, h/2, 20, w/2, h/2, w);
  gradBG.addColorStop(0, '#0f172a');
  gradBG.addColorStop(1, '#020617');
  ctx.fillStyle = gradBG;
  ctx.fillRect(0, 0, w, h);

  createNoisePattern(ctx, w, h, 0.03);

  const cx = w / 2;
  const cy = h / 2;

  // Draw background grid lines curving slightly (aesthetic tech lines)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.1)';
  ctx.lineWidth = 1;
  for (let i = -w; i < w * 2; i += 32) {
    ctx.beginPath();
    ctx.arc(cx, cy, Math.abs(i - cx), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw multiple tech-circles/orbital tracks
  ctx.lineWidth = 1.5;

  // Intersecting Cyan and Emerald neon loops
  ctx.save();
  ctx.translate(cx, cy);

  // Cyan loop rotated
  ctx.rotate(0.2);
  ctx.strokeStyle = '#22d3ee';
  ctx.beginPath();
  ctx.ellipse(-15, 0, 110, 80, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Emerald loop
  ctx.rotate(-0.4);
  ctx.strokeStyle = '#34d399';
  ctx.beginPath();
  ctx.ellipse(30, -10, 130, 90, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Small circle nodes on loops
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(30 + 130, -10, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(-15 - 110, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Main central circular orb with a dollar-sign or circular node pattern
  ctx.beginPath();
  ctx.arc(cx - 30, cy + 20, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Draw a bright $ sign icon inside
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', cx - 30, cy + 20);

  // Highlight points
  ctx.fillStyle = '#34d399';
  ctx.shadowColor = '#34d399';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(cx - 30 + 40, cy + 20 - 20, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0; // reset

  // Glowing tech text
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = '10px monospace';
  ctx.fillText('0xAA99 // SECURE', cx + 110, cy + 90);
}

// 3. Cyan Digital Glitch Card
export function drawCyanGlitchCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Gradient from sea foam to bright cyan
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#06b6d4');
  grad.addColorStop(1, '#0284c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Diagonal slash patterns
  ctx.fillStyle = '#06bcc4';
  ctx.beginPath();
  ctx.moveTo(w * 0.2, 0);
  ctx.lineTo(w * 0.4, 0);
  ctx.lineTo(w * 0.1, h);
  ctx.lineTo(-w * 0.1, h);
  ctx.fill();

  // Glitchy pixels
  ctx.fillStyle = '#ec4899'; // sharp magenta glitch
  ctx.fillRect(w * 0.62, h * 0.24, 45, 12);
  ctx.fillRect(w * 0.15, h * 0.65, 30, 8);
  ctx.fillRect(w * 0.4, h * 0.5, 12, 12);

  ctx.fillStyle = '#a855f7'; // Purple pixel blocks
  ctx.fillRect(w * 0.67, h * 0.28, 15, 30);
  ctx.fillRect(w * 0.5, h * 0.15, 60, 5);

  // White tech lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.45, h * 0.45);
  ctx.lineTo(w * 0.58, h * 0.45);
  ctx.lineTo(w * 0.6, h * 0.55);
  ctx.stroke();

  // Semi-transparent overlay grids
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  for (let grid = 20; grid < w; grid += 40) {
    ctx.beginPath();
    ctx.moveTo(grid, 0);
    ctx.lineTo(grid, h);
    ctx.stroke();
  }

  // Draw blurry abstract magenta/cyan circular spots (depth)
  ctx.save();
  ctx.filter = 'blur(16px)';
  ctx.fillStyle = 'rgba(236, 72, 153, 0.65)';
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.75, 45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle vignette
  const vignette = ctx.createRadialGradient(w/2, h/2, w*0.35, w/2, h/2, w*0.7);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

// 4. Dark purple soundwave / equalizer card
export function drawDarkSoundwaveCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Deep indigo/purple-black background
  const grad = ctx.createRadialGradient(w/2, h/2, 10, w/2, h/2, w);
  grad.addColorStop(0, '#1e1b4b'); // deep indigo
  grad.addColorStop(1, '#03001e'); // black-purple
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  createNoisePattern(ctx, w, h, 0.04);

  const cx = w / 2;
  const cy = h / 2;

  // Concentric glowing soundwaves (equalizer rings)
  ctx.lineWidth = 1;
  const ringCount = 8;
  for (let i = 1; i <= ringCount; i++) {
    const r = i * 18 + 12;

    const opac = 1.0 - (i / ringCount) * 0.8;
    ctx.strokeStyle = `rgba(168, 85, 247, ${opac})`;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.beginPath();
    // Simulate frequency amplitude peaks around the circle
    const segments = 120;
    for (let s = 0; s <= segments; s++) {
      const angle = (s / segments) * Math.PI * 2;
      // Procedural sound wave peaks
      const freq = Math.sin(angle * 7 + i) * Math.cos(angle * 2) * 5.5;
      const x = (r + freq) * Math.cos(angle);
      const y = (r + freq) * Math.sin(angle);

      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  // Central bright orb with magenta core
  const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 32);
  coreGrad.addColorStop(0, '#ffffff');
  coreGrad.addColorStop(0.3, '#ec4899'); // magenta
  coreGrad.addColorStop(0.8, '#a855f7'); // purple
  coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fill();

  // Floating code or tracking coordinates
  ctx.fillStyle = 'rgba(168, 85, 247, 0.6)';
  ctx.font = '9px monospace';
  ctx.fillText('FREQ : 88.4 MHz', 32, h - 32);
  ctx.fillText('WAVE : DYNAMIC', w - 110, h - 32);
}

// 5. Light Architectural Ink/Sketch Card
export function drawArchitecturalSketchCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Light charcoal/cream canvas paper background
  ctx.fillStyle = '#edd1bd'; // warm sand-cream paper
  ctx.fillRect(0, 0, w, h);

  // Subtle paper speckles and overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  for (let i = 0; i < 2000; i++) {
    const px = Math.random() * w;
    const py = Math.random() * h;
    ctx.fillRect(px, py, 1, 1);
  }

  const cx = w / 2;
  const cy = h / 2;

  // Let's draw a beautiful black sketchy tower
  ctx.strokeStyle = '#111827'; // Dark gray/black charcoal
  ctx.lineWidth = 1.5;

  ctx.save();
  ctx.translate(cx, cy + h * 0.1);

  // Draw perspective guidelines (thin)
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.1)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, h * 0.1);
  ctx.lineTo(w * 0.4, -h * 0.6);
  ctx.moveTo(w * 0.4, h * 0.1);
  ctx.lineTo(-w * 0.4, -h * 0.6);
  ctx.stroke();

  ctx.strokeStyle = '#111827';
  // Standard tower drawing
  ctx.beginPath();
  // Sketchy duplicate lines for character
  for (let offset = -1; offset <= 1; offset += 2) {
    // Base platform
    ctx.moveTo(-60 + offset, 0);
    ctx.lineTo(60 + offset, 0);
    ctx.lineTo(50 + offset, -15);
    ctx.lineTo(-50 + offset, -15);
    ctx.closePath();

    // Tower Level 1
    ctx.moveTo(-40 + offset, -15);
    ctx.lineTo(40 + offset, -15);
    ctx.lineTo(30 + offset, -65);
    ctx.lineTo(-30 + offset, -65);
    ctx.closePath();

    // Tower Level 2
    ctx.moveTo(-25 + offset, -65);
    ctx.lineTo(25 + offset, -65);
    ctx.lineTo(15 + offset, -110);
    ctx.lineTo(-15 + offset, -110);
    ctx.closePath();

    // Top spike
    ctx.moveTo(-4 + offset, -110);
    ctx.lineTo(4 + offset, -110);
    ctx.lineTo(0 + offset, -135);
    ctx.closePath();
  }
  ctx.stroke();

  // Add shaded cross-hatching
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.3)';
  ctx.lineWidth = 0.8;
  for (let l = -30; l <= 30; l += 4) {
    ctx.beginPath();
    ctx.moveTo(l, -15);
    ctx.lineTo(l - 12, -65);
    ctx.stroke();
  }

  ctx.restore();

  // Floating massive black ink-blot sun at the top center
  ctx.fillStyle = '#06070a';
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.22, 28, 0, Math.PI * 2);
  ctx.fill();

  // Add some sketchy concentric orbit lines in light charcoal
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.22, 45, 0, Math.PI * 2);
  ctx.stroke();
}

// 6. Blue Vector Character Card
export function drawBlueVectorCharacterCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Vibrant sky-blue base
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, w, h);

  // Gradient swooshes
  const gradBG = ctx.createLinearGradient(0, 0, w, h);
  gradBG.addColorStop(0, '#0284c7');
  gradBG.addColorStop(1, '#a7f3d0');
  ctx.fillStyle = gradBG;
  ctx.beginPath();
  ctx.arc(w, h, w * 0.75, Math.PI, Math.PI * 1.5);
  ctx.fill();

  const cx = w * 0.45;
  const cy = h * 0.55;

  // Draw flat-vector character styling
  // 1. Sleek corporate outline/vector body pointing
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  // Body torso
  ctx.ellipse(cx, cy + 40, 32, 50, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(cx, cy - 25, 14, 0, Math.PI * 2);
  ctx.fill();

  // Pointing arm
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 10);
  ctx.lineTo(cx + 60, cy - 20); // Arm points up to right
  ctx.stroke();

  // Small pointer hand dot
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.arc(cx + 60, cy - 20, 8, 0, Math.PI * 2);
  ctx.fill();

  // Draw grid chart the character is pointing at
  const gx = w * 0.65;
  const gy = h * 0.25;
  const gw = w * 0.28;
  const gh = h * 0.35;

  ctx.strokeStyle = 'rgba(30, 58, 138, 0.25)';
  ctx.lineWidth = 1.5;
  // Chart frame grid
  ctx.strokeRect(gx, gy, gw, gh);
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(gx, gy + (gh * i) / 4);
    ctx.lineTo(gx + gw, gy + (gh * i) / 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(gx + (gw * i) / 4, gy);
    ctx.lineTo(gx + (gw * i) / 4, gy + gh);
    ctx.stroke();
  }

  // Draw trend line on the grid
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(gx, gy + gh * 0.85);
  ctx.lineTo(gx + gw * 0.4, gy + gh * 0.45);
  ctx.lineTo(gx + gw * 0.72, gy + gh * 0.55);
  ctx.lineTo(gx + gw, gy + gh * 0.15);
  ctx.stroke();

  // Blue grid circular checkpoints
  ctx.fillStyle = '#05b0bf';
  ctx.beginPath();
  ctx.arc(gx + gw * 0.4, gy + gh * 0.45, 5, 0, Math.PI * 2);
  ctx.arc(gx + gw, gy + gh * 0.15, 6, 0, Math.PI * 2);
  ctx.fill();

  // Sparkle details in background
  ctx.fillStyle = '#1e3a8a';
  // Draw an 8-point aesthetic star
  drawStar(ctx, w * 0.25, h * 0.3, 14, 6, 8);
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, rOuter: number, rInner: number, points: number) {
  let angle = Math.PI / 2;
  const step = Math.PI / points;
  ctx.beginPath();
  ctx.moveTo(cx, cy - rOuter);
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    ctx.lineTo(x, y);
    angle += step;
  }
  ctx.closePath();
  ctx.fill();
}

// 7. Apricot Abstract Warm Card
export function drawApricotWarmCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Warm yellow-orange apricot gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fef08a'); // soft yellow
  grad.addColorStop(0.5, '#fed7aa'); // apricot
  grad.addColorStop(1, '#fdba74'); // soft orange
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Large flowing organic glass wave
  ctx.fillStyle = 'rgba(3, 105, 161, 0.45)'; // Cool sky blue element for contrast
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.bezierCurveTo(w * 0.3, h * 0.3, w * 0.6, h * 0.8, w, h * 0.45);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Another overlapping semi-transparent white glassy panel
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  ctx.bezierCurveTo(w * 0.4, h * 0.85, w * 0.7, h * 0.45, w, h * 0.65);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Floating dark contrasting geometric shape
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(w * 0.75, h * 0.3, 30, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cross grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.75, h * 0.1);
  ctx.lineTo(w * 0.75, h * 0.5);
  ctx.moveTo(w * 0.6, h * 0.3);
  ctx.lineTo(w * 0.9, h * 0.3);
  ctx.stroke();
}

// 8. Glowing Portal Dark Orange/Purple Card
export function drawPurplePortalCard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#020205';
  ctx.fillRect(0, 0, w, h);

  createNoisePattern(ctx, w, h, 0.05);

  const cx = w / 2;
  const cy = h / 2;

  // Deep radial glow with layers
  const radialGlow = ctx.createRadialGradient(cx, cy, 5, cx - 10, cy - 10, 180);
  radialGlow.addColorStop(0, '#ffffff');
  radialGlow.addColorStop(0.18, '#fb923c'); // bright orange
  radialGlow.addColorStop(0.42, '#db2777'); // deep pink
  radialGlow.addColorStop(0.72, '#3b82f6'); // bright violet-blue
  radialGlow.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.fillStyle = radialGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 180, 0, Math.PI * 2);
  ctx.fill();

  // Center black hole/portal core
  ctx.fillStyle = '#030008';
  ctx.beginPath();
  ctx.arc(cx, cy, 45, 0, Math.PI * 2);
  ctx.fill();

  // Glowing tech details
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();

  // Ring orbit node
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + 62 * Math.cos(-Math.PI / 4), cy + 62 * Math.sin(-Math.PI / 4), 4, 0, Math.PI * 2);
  ctx.fill();

  // Add random tiny starry dots (space feel)
  ctx.fillStyle = '#ffffff';
  for (let s = 0; s < 40; s++) {
    const rx = Math.random() * w;
    const ry = Math.random() * h;
    const opacity = Math.random() * 0.7 + 0.1;
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.fillRect(rx, ry, Math.random() * 2, Math.random() * 2);
  }
}

// 9. Smiling Logo Sphere Texture Map
export function drawSmileyLogo(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Vibrant emerald shiny base
  ctx.fillStyle = '#0b3a25';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;

  // Outer glossy shading simulated directly on texture
  const baseGlow = ctx.createRadialGradient(cx, cy - h * 0.1, w * 0.1, cx, cy, w * 0.5);
  baseGlow.addColorStop(0, '#52e690'); // neon light mint
  baseGlow.addColorStop(0.4, '#10b981'); // emerald
  baseGlow.addColorStop(0.85, '#057850'); // dark medium forest
  baseGlow.addColorStop(1, '#01281a'); // pitch dark green
  ctx.fillStyle = baseGlow;
  ctx.fillRect(0, 0, w, h);

  // Smiley eyes: two cute horizontal pills or big circles
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  // Lift eyes slightly
  ctx.arc(cx - 22, cy - 8, 12, 0, Math.PI * 2);
  ctx.arc(cx + 22, cy - 8, 12, 0, Math.PI * 2);
  ctx.fill();

  // Mouth: giant crescent smile
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Draw an arc centered in the lower area
  ctx.arc(cx, cy + 10, 26, 0.08 * Math.PI, 0.92 * Math.PI, false);
  ctx.stroke();

  // Cute white reflex/glimmer on eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 25, cy - 12, 4, 0, Math.PI * 2);
  ctx.arc(cx + 19, cy - 12, 4, 0, Math.PI * 2);
  ctx.fill();
}
