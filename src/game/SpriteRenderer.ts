import {
  ActiveEnemy,
  ActivePowerUp,
  CannonDefinition,
  LevelDefinition,
  WorldTheme,
} from '../types/game';
import { POWERUP_INFO } from './GameData';

export function drawWorldBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  level: LevelDefinition,
  time: number,
  aimXNorm: number
) {
  const horizonY = height * 0.34;
  const parallaxX = (aimXNorm - 0.5) * -45;

  // 1. Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
  skyGrad.addColorStop(0, level.skyTop);
  skyGrad.addColorStop(1, level.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY + 40);

  // 2. Theme-Specific Sky & Far Backdrop
  ctx.save();
  if (level.theme === 'DINO_VALLEY') {
    const sunX = width * 0.78 + parallaxX * 0.25;
    const sunY = height * 0.13;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 75);
    sunGrad.addColorStop(0, '#fef08a');
    sunGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.45)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 75, 0, Math.PI * 2);
    ctx.fill();

    drawMountainRange(ctx, width, horizonY, parallaxX * 0.4, '#0369a1', 0.45, 75, 1.1);
    drawMountainRange(ctx, width, horizonY + 12, parallaxX * 0.7, '#0f766e', 0.65, 55, 1.7);
  } else if (level.theme === 'FROZEN_MOUNTAIN') {
    const auroraGrad = ctx.createLinearGradient(0, 20, width, horizonY * 0.8);
    auroraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
    auroraGrad.addColorStop(0.5, 'rgba(45, 212, 191, 0.28)');
    auroraGrad.addColorStop(1, 'rgba(168, 85, 247, 0.08)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY * 0.5);
    for (let x = 0; x <= width; x += 60) {
      const y = horizonY * 0.35 + Math.sin(x * 0.008 + time * 1.4) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    drawMountainRange(ctx, width, horizonY, parallaxX * 0.4, '#dbeafe', 0.5, 95, 1.3);
    drawMountainRange(ctx, width, horizonY + 14, parallaxX * 0.75, '#93c5fd', 0.75, 65, 2.0);
  } else if (level.theme === 'DRAGON_KINGDOM') {
    drawMountainRange(ctx, width, horizonY, parallaxX * 0.35, '#581c87', 0.55, 80, 1.2);
    const castleX = width * 0.5 + parallaxX * 0.55;
    drawCastleSilhouette(ctx, castleX, horizonY + 6);
  } else if (level.theme === 'LAVA_ISLAND') {
    drawMountainRange(ctx, width, horizonY, parallaxX * 0.35, '#7c2d12', 0.6, 70, 1.2);
    const volcX = width * 0.28 + parallaxX * 0.5;
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.moveTo(volcX - 110, horizonY + 12);
    ctx.lineTo(volcX - 28, horizonY - 78);
    ctx.lineTo(volcX + 28, horizonY - 78);
    ctx.lineTo(volcX + 110, horizonY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(volcX, horizonY - 76, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (level.theme === 'CRYSTAL_CAVE') {
    drawMountainRange(ctx, width, horizonY, parallaxX * 0.4, '#134e4a', 0.55, 85, 1.5);
    drawCrystalClusters(ctx, width, horizonY + 10, parallaxX * 0.7, time);
  }
  ctx.restore();

  // 3. 2.5D Perspective Ground Arena
  const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  if (level.theme === 'DINO_VALLEY') {
    groundGrad.addColorStop(0, '#4ade80');
    groundGrad.addColorStop(0.45, '#16a34a');
    groundGrad.addColorStop(1, '#14532d');
  } else if (level.theme === 'FROZEN_MOUNTAIN') {
    groundGrad.addColorStop(0, '#f0f9ff');
    groundGrad.addColorStop(0.5, '#bae6fd');
    groundGrad.addColorStop(1, '#0284c7');
  } else if (level.theme === 'DRAGON_KINGDOM') {
    groundGrad.addColorStop(0, '#f5d0fe');
    groundGrad.addColorStop(0.45, '#a855f7');
    groundGrad.addColorStop(1, '#4c1d95');
  } else if (level.theme === 'LAVA_ISLAND') {
    groundGrad.addColorStop(0, '#fdba74');
    groundGrad.addColorStop(0.5, '#c2410c');
    groundGrad.addColorStop(1, '#431407');
  } else {
    groundGrad.addColorStop(0, '#2dd4bf');
    groundGrad.addColorStop(0.45, '#0f766e');
    groundGrad.addColorStop(1, '#0f172a');
  }

  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // 4. 2.5D Perspective Grid Lines & Lane Guides
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;

  const vanishX = width * 0.5 + parallaxX * 0.9;
  const vanishY = horizonY;

  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 28, vanishY);
    ctx.lineTo(width * 0.5 + i * (width * 0.22), height);
    ctx.stroke();
  }

  const depthSteps = [0.18, 0.28, 0.4, 0.55, 0.72, 0.9];
  depthSteps.forEach((z) => {
    const y = horizonY + Math.pow(z, 1.35) * (height - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  });

  drawSideProps(ctx, width, height, horizonY, level.theme, parallaxX, time);
  ctx.restore();
}

function drawMountainRange(
  ctx: CanvasRenderingContext2D,
  width: number,
  baseY: number,
  offsetX: number,
  color: string,
  alpha: number,
  amp: number,
  freq: number
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, baseY + 20);
  for (let x = -40; x <= width + 40; x += 45) {
    const wx = x - offsetX;
    const peak =
      Math.sin(wx * 0.004 * freq) * amp * 0.6 +
      Math.cos(wx * 0.009 * freq) * amp * 0.4;
    ctx.lineTo(x, baseY - Math.abs(peak));
  }
  ctx.lineTo(width + 40, baseY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCastleSilhouette(ctx: CanvasRenderingContext2D, cx: number, baseY: number) {
  ctx.save();
  ctx.fillStyle = '#4c1d95';
  ctx.fillRect(cx - 55, baseY - 65, 110, 65);
  const spires = [-50, -20, 15, 45];
  spires.forEach((dx, idx) => {
    const h = idx === 1 || idx === 2 ? 95 : 75;
    ctx.fillRect(cx + dx - 10, baseY - h, 20, h);
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(cx + dx - 14, baseY - h);
    ctx.lineTo(cx + dx, baseY - h - 26);
    ctx.lineTo(cx + dx + 14, baseY - h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4c1d95';
  });
  ctx.restore();
}

function drawCrystalClusters(
  ctx: CanvasRenderingContext2D,
  width: number,
  baseY: number,
  offsetX: number,
  time: number
) {
  const positions = [0.15, 0.35, 0.65, 0.85];
  positions.forEach((p, idx) => {
    const cx = width * p + offsetX;
    const pulse = 0.75 + Math.sin(time * 2.5 + idx) * 0.25;
    ctx.save();
    ctx.fillStyle =
      idx % 2 === 0
        ? `rgba(45, 212, 191, ${pulse})`
        : `rgba(192, 132, 252, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(cx - 18, baseY);
    ctx.lineTo(cx - 6, baseY - 68);
    ctx.lineTo(cx + 8, baseY - 78);
    ctx.lineTo(cx + 20, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

function drawSideProps(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  theme: WorldTheme,
  parallaxX: number,
  time: number
) {
  const propDepths = [0.25, 0.52, 0.8];
  propDepths.forEach((z, idx) => {
    const y = horizonY + Math.pow(z, 1.35) * (height - horizonY);
    const scale = 0.4 + z * 0.75;
    const leftX = width * (0.09 - z * 0.05) + parallaxX * z;
    const rightX = width * (0.91 + z * 0.05) + parallaxX * z;

    [leftX, rightX].forEach((px, side) => {
      ctx.save();
      ctx.translate(px, y);
      ctx.scale(scale * (side === 0 ? 1 : -1), scale);

      if (theme === 'DINO_VALLEY' || theme === 'LAVA_ISLAND') {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(-8, -65, 16, 65, 8);
        ctx.fill();

        const sway = Math.sin(time * 2 + idx) * 0.08;
        ctx.rotate(sway);
        ctx.fillStyle = theme === 'DINO_VALLEY' ? '#22c55e' : '#f97316';
        for (let a = -2; a <= 2; a++) {
          ctx.save();
          ctx.rotate(a * 0.45);
          ctx.beginPath();
          ctx.ellipse(0, -72, 28, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        ctx.fillStyle = theme === 'FROZEN_MOUNTAIN' ? '#bae6fd' : '#c084fc';
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(-5, -64);
        ctx.lineTo(6, -74);
        ctx.lineTo(18, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(-2, -62);
        ctx.lineTo(4, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
  });
}

/**
 * Projects a normalized 2.5D enemy position (x in [-1, 1], z in [0.15, 1.0])
 * into screen coordinates and perspective scale.
 */
export function projectEnemyToScreen(
  enemy: ActiveEnemy,
  width: number,
  height: number
): { screenX: number; screenY: number; scale: number; groundY: number } {
  const horizonY = height * 0.34;
  const maxGroundY = height * 0.84;
  const depthFactor = Math.pow(Math.max(0.1, enemy.z), 1.35);
  const groundY = horizonY + depthFactor * (maxGroundY - horizonY);

  const laneHalfWidth = width * (0.18 + enemy.z * 0.31);
  const screenX = width * 0.5 + enemy.x * laneHalfWidth;

  const scale = 0.32 + enemy.z * 0.78;
  const flyLift = enemy.config.isFlying
    ? (75 + Math.sin(enemy.walkCycle * 1.5) * 18) * scale
    : 0;
  const jumpLift = enemy.yOffset * scale;

  const screenY = groundY - flyLift - jumpLift;
  return { screenX, screenY, scale, groundY };
}

/**
 * Renders detailed, semi-realistic anatomical Dinosaurs (Theropods, Ceratopsians,
 * Stegosaurs/Ankylosaurs, Sauropods) and Mythical Dragons with full 5-Stage Ice Statue Transformation!
 */
export function drawEnemyCharacter(
  ctx: CanvasRenderingContext2D,
  enemy: ActiveEnemy,
  width: number,
  height: number,
  time: number
) {
  const { screenX, screenY, scale, groundY } = projectEnemyToScreen(
    enemy,
    width,
    height
  );
  const r = enemy.config.baseRadius * scale;
  const freezeRatio = Math.min(1, enemy.freezeAmount / 100);

  ctx.save();

  // 1. Ground Shadow
  const shadowScale = Math.max(0.35, 1 - (groundY - screenY) / 260);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.beginPath();
  ctx.ellipse(
    screenX,
    groundY + r * 0.42,
    r * 1.15 * shadowScale,
    r * 0.3 * shadowScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.translate(screenX, screenY);

  // Shivering vibration when chilled/frozen or about to shatter!
  if (enemy.freezeStage === 'STATUE') {
    const shakeIntensity = enemy.statueTimer < 0.45 ? 4.5 : 1.5;
    ctx.translate(
      Math.sin(time * 55) * shakeIntensity,
      Math.cos(time * 48) * (shakeIntensity * 0.5)
    );
  } else if (freezeRatio > 0.25) {
    ctx.translate(Math.sin(time * 35) * freezeRatio * 2.2, 0);
  }

  const walkAnim = enemy.freezeStage === 'STATUE' ? 0 : enemy.walkCycle;
  const bounce =
    enemy.freezeStage === 'STATUE'
      ? 0
      : Math.abs(Math.sin(walkAnim * 3)) * r * 0.08;
  ctx.translate(0, -bounce);

  const primary = enemy.hitFlash > 0 ? '#ffffff' : enemy.config.primaryColor;
  const belly = enemy.hitFlash > 0 ? '#e0f2fe' : enemy.config.bellyColor;
  const accent = enemy.config.accentColor;

  // Slightly orient left/right based on horizontal motion while charging toward player
  const dir = enemy.vx >= 0 ? 1 : -1;

  ctx.save();
  ctx.scale(dir, 1);

  if (enemy.config.isFlying) {
    // ================= MYTHICAL DRAGON ANATOMY =================
    drawAnatomicalDragon(ctx, enemy, r, walkAnim, primary, belly, accent, freezeRatio);
  } else if (
    enemy.type === 'BABY_RAPTOR' ||
    enemy.type === 'SPEEDY_RAPTOR' ||
    enemy.type === 'TREX'
  ) {
    // ================= THEROPOD DINOSAUR (T-REX & RAPTORS) =================
    drawTheropodDinosaur(ctx, enemy, r, walkAnim, primary, belly, accent, freezeRatio);
  } else {
    // ================= ARMORED / SAUROPOD QUADRUPED DINOSAUR =================
    drawQuadrupedDinosaur(ctx, enemy, r, walkAnim, primary, belly, accent, freezeRatio);
  }

  ctx.restore();

  // 7. PROGRESSIVE FREEZE OVERLAY (Stages 2, 3, and 4)
  if (freezeRatio > 0.05) {
    // Frost mist & crystalline spikes growing across creature silhouette
    ctx.fillStyle = `rgba(125, 211, 252, ${freezeRatio * 0.42})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    const crystalCount = Math.floor(freezeRatio * 10);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = Math.max(1.2, 1.8 * scale);
    for (let i = 0; i < crystalCount; i++) {
      const ang = (i / 10) * Math.PI * 2 + 0.3;
      const cx = Math.cos(ang) * r * 0.88;
      const cy = Math.sin(ang) * r * 0.68;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(-r * 0.13, 0);
      ctx.lineTo(0, -r * (0.24 + freezeRatio * 0.28));
      ctx.lineTo(r * 0.13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 8. STAGE 4 — 100% FROZEN TRANSLUCENT ICE STATUE CASING!
  if (enemy.freezeStage === 'STATUE') {
    const iceW = r * 2.35;
    const iceH = r * 2.25;

    const auraGrad = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.75);
    auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.75, 0, Math.PI * 2);
    ctx.fill();

    const iceGrad = ctx.createLinearGradient(
      -iceW / 2,
      -iceH / 2,
      iceW / 2,
      iceH / 2
    );
    iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.68)');
    iceGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.52)');
    iceGrad.addColorStop(1, 'rgba(186, 230, 253, 0.78)');
    ctx.fillStyle = iceGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2.5, 3.5 * scale);

    ctx.beginPath();
    ctx.moveTo(-iceW * 0.38, -iceH * 0.5);
    ctx.lineTo(iceW * 0.38, -iceH * 0.5);
    ctx.lineTo(iceW * 0.52, -iceH * 0.1);
    ctx.lineTo(iceW * 0.44, iceH * 0.48);
    ctx.lineTo(-iceW * 0.44, iceH * 0.48);
    ctx.lineTo(-iceW * 0.52, -iceH * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular Ice Reflection Streaks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-iceW * 0.28, -iceH * 0.44);
    ctx.lineTo(-iceW * 0.08, -iceH * 0.44);
    ctx.lineTo(-iceW * 0.32, iceH * 0.38);
    ctx.lineTo(-iceW * 0.42, iceH * 0.38);
    ctx.closePath();
    ctx.fill();

    // Cracking Fracture Lines as Statue prepares to Shatter!
    if (enemy.statueTimer < 0.65) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.6);
      ctx.lineTo(0, -r * 0.1);
      ctx.lineTo(r * 0.5, -r * 0.35);
      ctx.moveTo(0, -r * 0.1);
      ctx.lineTo(-r * 0.35, r * 0.55);
      ctx.moveTo(0, -r * 0.1);
      ctx.lineTo(r * 0.55, r * 0.45);
      ctx.stroke();
    }
  }

  // 9. Floating Freeze Progress Bar above Enemy
  if (enemy.freezeAmount > 0 && enemy.freezeStage !== 'SHATTERED') {
    const barW = Math.max(58, r * 1.55);
    const barH = Math.max(8, 10 * scale);
    const barY = -r * 1.38;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(-barW / 2 - 2, barY - 2, barW + 4, barH + 4, 6);
    ctx.fill();

    const fillGrad = ctx.createLinearGradient(-barW / 2, 0, barW / 2, 0);
    fillGrad.addColorStop(0, '#38bdf8');
    fillGrad.addColorStop(
      1,
      enemy.freezeStage === 'STATUE' ? '#ffffff' : '#67e8f9'
    );
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    ctx.roundRect(-barW / 2, barY, barW * freezeRatio, barH, 4);
    ctx.fill();

    if (enemy.freezeStage === 'STATUE') {
      ctx.fillStyle = '#fef08a';
      ctx.font = `800 ${Math.round(
        12 * Math.max(0.8, scale)
      )}px 'Outfit', sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('FROZEN 100%!', 0, barY - 6);
    }
  }

  ctx.restore();
}

/**
 * Detailed Bipedal Theropod Dinosaur (T-Rex, Speedy Raptor, Baby Raptor)
 * Features muscular tail, articulated 3-clawed hind legs, reptilian torso with dorsal osteoderms,
 * small clawed arms, powerful elongated skull with brow ridge, slit-pupil eye, and sharp dinosaur teeth.
 */
function drawTheropodDinosaur(
  ctx: CanvasRenderingContext2D,
  enemy: ActiveEnemy,
  r: number,
  walkAnim: number,
  primary: string,
  belly: string,
  accent: string,
  freezeRatio: number
) {
  const isTRex = enemy.type === 'TREX';
  const headScale = isTRex ? 1.25 : 1.0;
  const legSwing = Math.sin(walkAnim * 3.5) * 0.32;
  const tailWag = Math.sin(walkAnim * 2.8) * r * 0.14;

  // 1. Back Hind Leg (Darker shaded for depth)
  drawDinoHindLeg(ctx, -r * 0.18, r * 0.2, r, -legSwing, accent, '#0f172a');

  // 2. Long Muscular Reptilian Tail
  ctx.fillStyle = primary;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(-r * 0.35, -r * 0.05);
  ctx.quadraticCurveTo(-r * 1.15, -r * 0.18 + tailWag, -r * 1.55, r * 0.05 + tailWag);
  ctx.quadraticCurveTo(-r * 1.05, r * 0.32 + tailWag, -r * 0.25, r * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Muscular Theropod Torso & Neck
  const bodyGrad = ctx.createLinearGradient(-r * 0.5, -r * 0.5, r * 0.5, r * 0.5);
  bodyGrad.addColorStop(0, primary);
  bodyGrad.addColorStop(1, accent);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.15);
  ctx.quadraticCurveTo(-r * 0.45, -r * 0.42, r * 0.15, -r * 0.52); // Muscular arched back
  ctx.quadraticCurveTo(r * 0.42, -r * 0.75, r * 0.52, -r * 0.45); // Thick S-neck
  ctx.quadraticCurveTo(r * 0.58, r * 0.15, r * 0.15, r * 0.36); // Chest
  ctx.quadraticCurveTo(-r * 0.3, r * 0.42, -r * 0.55, r * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ribbed Reptilian Belly Scutes
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.moveTo(-r * 0.25, r * 0.32);
  ctx.quadraticCurveTo(r * 0.25, r * 0.34, r * 0.42, -r * 0.18);
  ctx.quadraticCurveTo(r * 0.22, r * 0.12, -r * 0.25, r * 0.32);
  ctx.closePath();
  ctx.fill();

  // Dorsal Spine Ridges from Neck to Tail
  ctx.fillStyle = accent;
  for (let i = -4; i <= 2; i++) {
    const sx = i * r * 0.18;
    const sy = -r * 0.34 - (2 - Math.abs(i)) * r * 0.05;
    ctx.beginPath();
    ctx.moveTo(sx - r * 0.07, sy + r * 0.08);
    ctx.lineTo(sx, sy - r * 0.12);
    ctx.lineTo(sx + r * 0.07, sy + r * 0.08);
    ctx.closePath();
    ctx.fill();
  }

  // 4. Front Hind Leg (With thigh muscle, ankle, and 3 raptor talons)
  drawDinoHindLeg(ctx, r * 0.02, r * 0.24, r, legSwing, primary, accent);

  // 5. Clawed Forelimb (Short T-Rex arms or agile Raptor claws)
  ctx.save();
  ctx.translate(r * 0.36, -r * 0.05);
  ctx.rotate(Math.sin(walkAnim * 3) * 0.15);
  ctx.fillStyle = primary;
  ctx.beginPath();
  const armLen = isTRex ? r * 0.24 : r * 0.34;
  ctx.roundRect(0, 0, armLen, r * 0.11, r * 0.05);
  ctx.fill();
  ctx.stroke();
  // Claws
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(armLen, r * 0.02);
  ctx.lineTo(armLen + r * 0.1, r * 0.08);
  ctx.lineTo(armLen, r * 0.11);
  ctx.fill();
  ctx.restore();

  // 6. Sculpted Dinosaur Head & Jaws (Snout, Teeth, Brow Ridge, Reptile Eye)
  ctx.save();
  ctx.translate(r * 0.38, -r * 0.56);
  ctx.scale(headScale, headScale);

  const jawOpen = freezeRatio > 0.3 ? 0.22 : 0.08 + Math.abs(Math.sin(walkAnim * 2)) * 0.14;

  // Lower Hinged Jaw with Bottom Teeth
  ctx.save();
  ctx.rotate(jawOpen);
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, r * 0.06);
  ctx.lineTo(r * 0.52, r * 0.08);
  ctx.quadraticCurveTo(r * 0.48, r * 0.22, -r * 0.08, r * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inside Mouth
  ctx.fillStyle = freezeRatio > 0.3 ? '#38bdf8' : '#be123c';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.06);
  ctx.lineTo(r * 0.45, r * 0.08);
  ctx.lineTo(0, r * 0.14);
  ctx.closePath();
  ctx.fill();

  // Sharp Lower Teeth
  ctx.fillStyle = '#ffffff';
  for (let t = 0; t < 4; t++) {
    const tx = r * (0.08 + t * 0.09);
    ctx.beginPath();
    ctx.moveTo(tx, r * 0.07);
    ctx.lineTo(tx + r * 0.03, r * 0.0);
    ctx.lineTo(tx + r * 0.06, r * 0.07);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Upper Skull & Snout
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.08);
  ctx.quadraticCurveTo(-r * 0.22, -r * 0.32, r * 0.08, -r * 0.28); // Cranium
  ctx.lineTo(r * 0.56, -r * 0.16); // Snout bridge
  ctx.quadraticCurveTo(r * 0.64, -r * 0.02, r * 0.55, r * 0.08); // Nose tip
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp Upper Teeth
  ctx.fillStyle = '#ffffff';
  for (let t = 0; t < 5; t++) {
    const tx = r * (0.06 + t * 0.09);
    ctx.beginPath();
    ctx.moveTo(tx, r * 0.07);
    ctx.lineTo(tx + r * 0.035, r * 0.16);
    ctx.lineTo(tx + r * 0.07, r * 0.07);
    ctx.closePath();
    ctx.fill();
  }

  // Nostril
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(r * 0.48, -r * 0.06, r * 0.035, r * 0.02, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Reptilian Eye with Vertical Slit Pupil & Bony Brow Ridge
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(r * 0.12, -r * 0.11, r * 0.1, r * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Slit pupil
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(r * 0.13, -r * 0.11, r * 0.03, r * 0.075, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.1, -r * 0.14, r * 0.025, 0, Math.PI * 2);
  ctx.fill();

  // Fierce Brow Ridge
  ctx.strokeStyle = accent;
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.moveTo(-r * 0.02, -r * 0.2);
  ctx.lineTo(r * 0.24, -r * 0.15);
  ctx.stroke();

  ctx.restore();
}

function drawDinoHindLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  r: number,
  angle: number,
  color: string,
  clawColor: string
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, r * 0.045);

  // Muscular Thigh
  ctx.beginPath();
  ctx.ellipse(0, r * 0.18, r * 0.2, r * 0.26, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lower Shin & Ankle
  ctx.beginPath();
  ctx.roundRect(-r * 0.08, r * 0.34, r * 0.16, r * 0.28, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // 3-Toed Raptor/Dino Foot with Talons
  ctx.fillStyle = clawColor;
  for (let c = -1; c <= 1; c++) {
    ctx.beginPath();
    ctx.moveTo(c * r * 0.06, r * 0.58);
    ctx.lineTo(r * 0.22 + c * r * 0.06, r * 0.65);
    ctx.lineTo(c * r * 0.04, r * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Detailed Quadruped Dinosaur (Triceratops, Stegosaurus, Ankylosaurus, Mega Brachio)
 */
function drawQuadrupedDinosaur(
  ctx: CanvasRenderingContext2D,
  enemy: ActiveEnemy,
  r: number,
  walkAnim: number,
  primary: string,
  belly: string,
  accent: string,
  freezeRatio: number
) {
  const stride = Math.sin(walkAnim * 3.2) * r * 0.12;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, r * 0.045);

  // 1. Back Pair of Sturdy Legs
  drawQuadLeg(ctx, -r * 0.45 + stride, r * 0.22, r, accent);
  drawQuadLeg(ctx, r * 0.28 - stride, r * 0.22, r, accent);

  // 2. Heavy Sweeping Tail (with Club for Ankylosaurus or Spikes for Stegosaurus)
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, 0);
  ctx.quadraticCurveTo(-r * 1.15, r * 0.05, -r * 1.38, r * 0.22);
  ctx.quadraticCurveTo(-r * 1.0, r * 0.36, -r * 0.5, r * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (enemy.type === 'ANKYLOSAURUS') {
    // Heavy Bony Tail Club
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(-r * 1.38, r * 0.22, r * 0.2, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 3. Dorsal Plates (Stegosaurus) or Spiked Carapace (Ankylosaurus)
  if (enemy.type === 'STEGOSAURUS') {
    ctx.fillStyle = accent;
    for (let i = -3; i <= 2; i++) {
      const px = i * r * 0.22 - r * 0.08;
      const py = -r * 0.36 + Math.abs(i) * r * 0.05;
      ctx.beginPath();
      ctx.moveTo(px - r * 0.12, py + r * 0.15);
      ctx.lineTo(px - r * 0.06, py - r * 0.22);
      ctx.lineTo(px + r * 0.08, py - r * 0.26);
      ctx.lineTo(px + r * 0.14, py + r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // 4. Massive Quadruped Barrel Torso
  const torsoGrad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
  torsoGrad.addColorStop(0, primary);
  torsoGrad.addColorStop(0.75, accent);
  torsoGrad.addColorStop(1, belly);
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.ellipse(-r * 0.05, r * 0.06, r * 0.72, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Armored Osteoderm Scutes on Ankylosaurus / Triceratops
  if (enemy.type === 'ANKYLOSAURUS' || enemy.type === 'TRICERATOPS') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.ellipse(s * r * 0.22, -r * 0.1, r * 0.09, r * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Front Pair of Sturdy Elephantine Legs
  drawQuadLeg(ctx, -r * 0.35 - stride, r * 0.28, r, primary);
  drawQuadLeg(ctx, r * 0.38 + stride, r * 0.28, r, primary);

  // 6. Species-Specific Head & Neck
  if (enemy.type === 'MEGA_DINO') {
    // Towering Sauropod Brachiosaurus Long Neck & Crested Head
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.1);
    ctx.quadraticCurveTo(r * 0.65, -r * 0.65, r * 0.55, -r * 1.15);
    ctx.lineTo(r * 0.78, -r * 1.15);
    ctx.quadraticCurveTo(r * 0.88, -r * 0.55, r * 0.62, r * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brachio Head
    ctx.beginPath();
    ctx.ellipse(r * 0.78, -r * 1.12, r * 0.26, r * 0.18, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(r * 0.82, -r * 1.15, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(r * 0.83, -r * 1.15, r * 0.03, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.type === 'TRICERATOPS') {
    // Iconic Triceratops Armored Neck Frill + 3 Long Horns + Beak
    ctx.save();
    ctx.translate(r * 0.55, -r * 0.08);

    // Large Scalloped Bone Frill Crown
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(-r * 0.12, -r * 0.18, r * 0.28, r * 0.44, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Skull & Parrot Beak
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, -r * 0.24);
    ctx.lineTo(r * 0.45, -r * 0.05);
    ctx.lineTo(r * 0.52, r * 0.16); // Hooked beak
    ctx.lineTo(-r * 0.08, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Two Long Sweeping Brow Horns + Nasal Horn
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(r * 0.05, -r * 0.22);
    ctx.lineTo(r * 0.68, -r * 0.42);
    ctx.lineTo(r * 0.18, -r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.34, -r * 0.05);
    ctx.lineTo(r * 0.52, -r * 0.22);
    ctx.lineTo(r * 0.44, r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reptile Eye
    ctx.fillStyle = freezeRatio > 0.3 ? '#38bdf8' : '#facc15';
    ctx.beginPath();
    ctx.arc(r * 0.14, -r * 0.04, r * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(r * 0.15, -r * 0.04, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Stegosaurus / Ankylosaurus Sculpted Reptilian Head
    ctx.save();
    ctx.translate(r * 0.62, -r * 0.06);
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.ellipse(r * 0.12, 0, r * 0.28, r * 0.18, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(r * 0.18, -r * 0.04, r * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(r * 0.19, -r * 0.04, r * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawQuadLeg(
  ctx: CanvasRenderingContext2D,
  lx: number,
  ly: number,
  r: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(lx - r * 0.12, ly, r * 0.24, r * 0.38, r * 0.08);
  ctx.fill();
  ctx.stroke();

  // Elephantine Toenails
  ctx.fillStyle = '#fef08a';
  for (let t = -1; t <= 1; t++) {
    ctx.beginPath();
    ctx.arc(lx + t * r * 0.06, ly + r * 0.36, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Detailed Mythical Dragon & Mega Boss Dragon Renderer
 * Features articulated multi-spar bat-like dragon wings with wing claws,
 * serpentine neck & spiked tail, armored chest plates, horned dragon skull,
 * fangs, glowing slit-pupil eyes, and elemental breath wisps.
 */
function drawAnatomicalDragon(
  ctx: CanvasRenderingContext2D,
  enemy: ActiveEnemy,
  r: number,
  walkAnim: number,
  primary: string,
  belly: string,
  accent: string,
  freezeRatio: number
) {
  const isBoss = enemy.config.category === 'BOSS';
  const flap = Math.sin(walkAnim * 5.2);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, r * 0.042);

  // 1. Dual Articulated Bat-Like Dragon Wings (With Wing Bone Spars & Scalloped Membrane)
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.scale(side, 1);
    const wingAngle = -0.35 + flap * 0.48;
    ctx.translate(r * 0.1, -r * 0.22);
    ctx.rotate(wingAngle);

    // Main Wing Membrane
    const wingGrad = ctx.createLinearGradient(0, -r * 1.1, r * 1.5, r * 0.4);
    wingGrad.addColorStop(0, primary);
    wingGrad.addColorStop(1, accent);
    ctx.fillStyle = wingGrad;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.65, -r * 0.85); // Leading wing bone
    ctx.lineTo(r * 1.62, -r * 0.45); // Outer wing tip
    // Scalloped bat-wing webbing arches
    ctx.quadraticCurveTo(r * 1.25, -r * 0.05, r * 1.15, r * 0.25);
    ctx.quadraticCurveTo(r * 0.78, r * 0.05, r * 0.65, r * 0.35);
    ctx.quadraticCurveTo(r * 0.32, r * 0.15, 0, r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing Finger Bone Spars
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = Math.max(1.5, r * 0.035);
    ctx.beginPath();
    ctx.moveTo(r * 0.65, -r * 0.85);
    ctx.lineTo(r * 1.15, r * 0.25);
    ctx.moveTo(r * 0.65, -r * 0.85);
    ctx.lineTo(r * 0.65, r * 0.35);
    ctx.stroke();

    // Sharp Wing Thumb Claw at Apex
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(r * 0.6, -r * 0.84);
    ctx.lineTo(r * 0.72, -r * 1.05);
    ctx.lineTo(r * 0.72, -r * 0.8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  });

  // 2. Whipping Serpentine Dragon Tail with Spade Tip
  const tailWave = Math.sin(walkAnim * 3.5) * r * 0.22;
  ctx.fillStyle = primary;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.25);
  ctx.bezierCurveTo(
    -r * 0.75,
    r * 0.55,
    -r * 1.1,
    r * 0.1 + tailWave,
    -r * 1.48,
    r * 0.35 + tailWave
  );
  ctx.bezierCurveTo(
    -r * 1.05,
    r * 0.0 + tailWave,
    -r * 0.65,
    r * 0.35,
    -r * 0.1,
    r * 0.08
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp Arrow Spade on Tail Tip
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-r * 1.42, r * 0.32 + tailWave);
  ctx.lineTo(-r * 1.68, r * 0.22 + tailWave);
  ctx.lineTo(-r * 1.56, r * 0.48 + tailWave);
  ctx.closePath();
  ctx.fill();

  // 3. Muscular Dragon Torso & Overlapping Belly Armor Plates
  const bodyGrad = ctx.createLinearGradient(-r * 0.3, -r * 0.4, r * 0.4, r * 0.5);
  bodyGrad.addColorStop(0, primary);
  bodyGrad.addColorStop(1, accent);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.08, r * 0.46, r * 0.54, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Segmented Dragon Chest Scutes
  ctx.fillStyle = belly;
  for (let s = -2; s <= 2; s++) {
    ctx.beginPath();
    ctx.ellipse(
      r * 0.08,
      r * 0.08 + s * r * 0.14,
      r * 0.28 - Math.abs(s) * r * 0.03,
      r * 0.08,
      0.1,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
  }

  // 4. Clawed Dragon Talons (Rear & Front Legs)
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * r * 0.32, r * 0.42);
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.roundRect(-r * 0.1, 0, r * 0.2, r * 0.26, r * 0.06);
    ctx.fill();
    ctx.stroke();

    // 3 Sharp Dragon Talons
    ctx.fillStyle = '#fef08a';
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(c * r * 0.06, r * 0.24);
      ctx.lineTo(c * r * 0.08, r * 0.38);
      ctx.lineTo(c * r * 0.02, r * 0.26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });

  // 5. Sculpted Horned Dragon Head, Swept Horns, Snout & Glowing Eyes
  ctx.save();
  ctx.translate(r * 0.12, -r * 0.52);

  // Swept-Back Curved Dragon Horns
  ctx.fillStyle = '#fef08a';
  [-1, 1].forEach((hSide) => {
    ctx.beginPath();
    ctx.moveTo(hSide * r * 0.12, -r * 0.18);
    ctx.quadraticCurveTo(hSide * r * 0.48, -r * 0.55, hSide * r * 0.58, -r * 0.42);
    ctx.quadraticCurveTo(hSide * r * 0.35, -r * 0.25, hSide * r * 0.05, -r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Boss Crown Crest
  if (isBoss) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-r * 0.16, -r * 0.22);
    ctx.lineTo(0, -r * 0.58);
    ctx.lineTo(r * 0.16, -r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Dragon Skull & Elongated Snout Bridge
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-r * 0.26, -r * 0.05);
  ctx.quadraticCurveTo(-r * 0.28, -r * 0.32, 0, -r * 0.32);
  ctx.quadraticCurveTo(r * 0.28, -r * 0.32, r * 0.32, -r * 0.02);
  ctx.lineTo(r * 0.48, r * 0.14); // Snout
  ctx.quadraticCurveTo(0, r * 0.32, -r * 0.24, r * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp Dragon Fangs protruding from Upper Jaw
  ctx.fillStyle = '#ffffff';
  [-1, 1].forEach((fSide) => {
    ctx.beginPath();
    ctx.moveTo(r * 0.12 + fSide * r * 0.12, r * 0.18);
    ctx.lineTo(r * 0.14 + fSide * r * 0.12, r * 0.31);
    ctx.lineTo(r * 0.18 + fSide * r * 0.12, r * 0.18);
    ctx.closePath();
    ctx.fill();
  });

  // Flared Dragon Nostrils with Elemental Mist/Sparks
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(r * 0.32, r * 0.08, r * 0.035, 0, Math.PI * 2);
  ctx.arc(r * 0.18, r * 0.1, r * 0.035, 0, Math.PI * 2);
  ctx.fill();

  // Fierce Glowing Slit-Pupil Dragon Eyes
  [-1, 1].forEach((eSide) => {
    const ex = eSide * r * 0.13 + r * 0.04;
    const ey = -r * 0.08;
    ctx.fillStyle = freezeRatio > 0.3 ? '#67e8f9' : '#fef08a';
    ctx.beginPath();
    ctx.ellipse(ex, ey, r * 0.095, r * 0.075, eSide * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(ex, ey, r * 0.028, r * 0.068, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * Draws the Futuristic Water/Ice Cannon fixed at the bottom center of the screen,
 * smoothly rotated toward the aim target, with animated nozzles, recoil, and muzzle glow.
 */
export function drawWaterIceCannon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  aimX: number,
  aimY: number,
  cannon: CannonDefinition,
  cannonLevel: number,
  isFiring: boolean,
  recoil: number,
  time: number,
  showTrajectory: boolean
) {
  const pivotX = width * 0.5;
  const pivotY = height - 34;

  const dx = aimX - pivotX;
  const dy = Math.min(-35, aimY - pivotY);
  const angle = Math.atan2(dy, dx);

  if (showTrajectory) {
    ctx.save();
    ctx.strokeStyle = cannon.glowColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = -time * 90;
    ctx.globalAlpha = isFiring ? 0.55 : 0.32;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(aimX, aimY);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(pivotX, pivotY);

  const baseGrad = ctx.createLinearGradient(-75, -20, 75, 35);
  baseGrad.addColorStop(0, '#1e293b');
  baseGrad.addColorStop(0.5, '#334155');
  baseGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.arc(0, 14, 68, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = cannon.secondaryColor;
  ctx.stroke();

  const liquidPulse = 0.7 + Math.sin(time * 5) * 0.25;
  ctx.fillStyle = cannon.glowColor;
  ctx.globalAlpha = liquidPulse;
  ctx.beginPath();
  ctx.arc(0, 10, 42, Math.PI, 0);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.rotate(angle + Math.PI / 2);
  ctx.translate(0, recoil * 14);

  ctx.strokeStyle = cannon.secondaryColor;
  ctx.lineWidth = 6;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 26, -10);
    ctx.quadraticCurveTo(side * 38, -42, side * 22, -72);
    ctx.stroke();
  });

  const nozzleOffsets =
    cannon.spreadCount === 1
      ? [0]
      : cannon.spreadCount === 2
      ? [-14, 14]
      : [-20, 0, 20];

  nozzleOffsets.forEach((nx) => {
    const barrelGrad = ctx.createLinearGradient(nx - 12, -95, nx + 12, -20);
    barrelGrad.addColorStop(0, cannon.secondaryColor);
    barrelGrad.addColorStop(1, cannon.primaryColor);
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(nx - 11, -94, 22, 68, 8);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = cannon.glowColor;
    for (let rIdx = 0; rIdx < cannonLevel; rIdx++) {
      ctx.fillRect(nx - 12, -48 - rIdx * 14, 24, 5);
    }

    if (isFiring) {
      const muzzleGrad = ctx.createRadialGradient(nx, -98, 4, nx, -98, 34);
      muzzleGrad.addColorStop(0, '#ffffff');
      muzzleGrad.addColorStop(0.45, cannon.glowColor);
      muzzleGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = muzzleGrad;
      ctx.beginPath();
      ctx.arc(nx, -98, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const coreGrad = ctx.createRadialGradient(-8, -28, 5, 0, -20, 34);
  coreGrad.addColorStop(0, cannon.secondaryColor);
  coreGrad.addColorStop(1, cannon.primaryColor);
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(0, -22, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#e0f2fe';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -22, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws floating, rotating collectible Power-Up bubbles.
 */
export function drawPowerUpOrb(
  ctx: CanvasRenderingContext2D,
  powerUp: ActivePowerUp,
  width: number,
  height: number,
  time: number
) {
  const info = POWERUP_INFO[powerUp.type];
  const px = powerUp.x * width;
  const py = powerUp.y * height + Math.sin(time * 3.5 + powerUp.bobPhase) * 10;
  const radius = 32;

  ctx.save();
  ctx.translate(px, py);

  const auraGrad = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.6);
  auraGrad.addColorStop(0, info.glow);
  auraGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2);
  ctx.fill();

  const orbGrad = ctx.createRadialGradient(-10, -10, 4, 0, 0, radius);
  orbGrad.addColorStop(0, '#ffffff');
  orbGrad.addColorStop(0.35, info.color);
  orbGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 12px 'Outfit', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(info.name.toUpperCase(), 0, radius + 16);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 16px 'Outfit', sans-serif`;
  const shortSymbol =
    powerUp.type === 'SCORE_MULTIPLIER'
      ? '2X'
      : powerUp.type === 'SHIELD'
      ? 'SHIELD'
      : powerUp.type === 'CRYSTAL_BONUS'
      ? 'GEMS'
      : 'ICE';
  ctx.fillText(shortSymbol, 0, 6);

  ctx.restore();
}

/**
 * Draws the responsive Arcade Aim Reticle / Crosshair.
 */
export function drawAimReticle(
  ctx: CanvasRenderingContext2D,
  aimX: number,
  aimY: number,
  isFiring: boolean,
  color: string,
  time: number
) {
  ctx.save();
  ctx.translate(aimX, aimY);
  ctx.rotate(time * (isFiring ? 3.5 : 1.2));

  const r = isFiring ? 22 : 26;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -r - 7);
    ctx.lineTo(0, -r + 5);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
