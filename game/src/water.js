// Sky, far shore and water for each hour of the day; scenery per fishing spot.
import { VIEW, SKIES } from './config.js';
import { currentPhase, currentSpot } from './state.js';

export function drawSkyAndWater(ctx, state) {
  const sky = SKIES[currentPhase(state).id];
  const w = VIEW.sceneWidth;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.horizonY);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(0.62, sky.mid);
  grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, VIEW.horizonY);

  // Sun or moon with a soft halo.
  const sunX = currentPhase(state).id === 'night' ? 790 : 700;
  const halo = ctx.createRadialGradient(sunX, sky.sunY, 6, sunX, sky.sunY, 130);
  halo.addColorStop(0, sky.sun);
  halo.addColorStop(0.25, sky.sun + '55');
  halo.addColorStop(1, sky.sun + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sky.sunY - 140, 280, 280);
  ctx.fillStyle = sky.sun;
  ctx.beginPath();
  ctx.arc(sunX, sky.sunY, currentPhase(state).id === 'night' ? 24 : 34, 0, Math.PI * 2);
  ctx.fill();
  if (currentPhase(state).id === 'night') {
    ctx.fillStyle = sky.top;
    ctx.beginPath();
    ctx.arc(sunX + 13, sky.sunY - 6, 20, 0, Math.PI * 2);
    ctx.fill();
    drawStars(ctx, state);
  }

  drawFarShore(ctx, state, sky);

  // Water body with a sun glitter path.
  const water = ctx.createLinearGradient(0, VIEW.horizonY, 0, VIEW.height);
  water.addColorStop(0, sky.waterTop);
  water.addColorStop(1, sky.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, VIEW.horizonY, w, VIEW.height - VIEW.horizonY);
  ctx.fillStyle = sky.sun + '30';
  for (let i = 0; i < 46; i++) {
    const y = VIEW.horizonY + 8 + i * 9;
    const spread = 26 + i * 4.2;
    const x = sunX + Math.sin(state.time * 1.7 + i * 2.3) * spread * 0.55;
    const len = 14 + ((i * 37) % 40);
    ctx.fillRect(x - len / 2, y, len, 2.4);
  }
  // Gentle wave strokes.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const y = VIEW.horizonY + 22 + i * 16;
    const x = ((i * 173 + Math.sin(state.time * 0.8 + i) * 14) % (w + 80)) - 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 3.4, x + 46, y);
    ctx.stroke();
  }
}

function drawStars(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137.5) % VIEW.sceneWidth;
    const y = (i * 61.3) % 240;
    const tw = 0.5 + 0.5 * Math.sin(state.time * 2 + i * 1.7);
    ctx.globalAlpha = 0.25 + tw * 0.7;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawFarShore(ctx, state, sky) {
  const w = VIEW.sceneWidth;
  ctx.fillStyle = 'rgba(24,32,52,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizonY);
  ctx.lineTo(0, 238);
  ctx.quadraticCurveTo(180, 168, 380, 226);
  ctx.quadraticCurveTo(560, 150, 760, 214);
  ctx.quadraticCurveTo(880, 182, w, 232);
  ctx.lineTo(w, VIEW.horizonY);
  ctx.closePath();
  ctx.fill();
  // Pine silhouettes along the ridge.
  ctx.fillStyle = 'rgba(16,26,40,0.8)';
  for (let i = 0; i < 34; i++) {
    const x = 14 + i * 28 + ((i * 41) % 13);
    const ridgeY = 232 - Math.sin(i * 0.55) * 26 - ((i * 29) % 18);
    const h = 30 + ((i * 53) % 30);
    ctx.beginPath();
    ctx.moveTo(x, ridgeY - h);
    ctx.lineTo(x - 9, ridgeY);
    ctx.lineTo(x + 9, ridgeY);
    ctx.closePath();
    ctx.fill();
  }
  void sky;
}

// Spot scenery in the near water: reeds, rocks, or the lantern pier posts.
export function drawSpotScenery(ctx, state) {
  const spot = currentSpot(state).id;
  const phase = currentPhase(state).id;
  if (spot === 'reeds') {
    for (let i = 0; i < 46; i++) {
      const x = 396 + ((i * 61) % 560);
      const baseY = 560 + ((i * 37) % 140);
      const h = 52 + ((i * 43) % 66);
      const sway = Math.sin(state.time * 1.3 + i) * 4;
      ctx.strokeStyle = i % 3 ? 'rgba(62,102,58,0.85)' : 'rgba(96,130,66,0.9)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
      ctx.stroke();
      if (i % 5 === 0) {
        ctx.fillStyle = '#6b4a2f';
        ctx.fillRect(x + sway - 3, baseY - h - 16, 6, 20);
      }
    }
  } else if (spot === 'rocks') {
    const rocks = [[560, 636, 120, 52], [742, 586, 92, 40], [878, 660, 150, 62], [452, 676, 86, 38]];
    for (const [x, y, rw, rh] of rocks) {
      ctx.fillStyle = '#4d5766';
      ctx.beginPath();
      ctx.ellipse(x, y, rw / 2, rh / 2, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#68758a';
      ctx.beginPath();
      ctx.ellipse(x - rw * 0.14, y - rh * 0.24, rw * 0.3, rh * 0.26, -0.3, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, rw / 2 + 7, rh / 3.4, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  } else {
    // Lantern pier: posts marching into the lake, lanterns lit from dusk.
    const lit = phase === 'dusk' || phase === 'night' || phase === 'dawn';
    for (let i = 0; i < 5; i++) {
      const x = 560 + i * 96;
      const topY = 452 - i * 13;
      ctx.fillStyle = '#3d2c20';
      ctx.fillRect(x - 6, topY, 12, 660 - topY);
      ctx.fillRect(x - 16, topY - 6, 32, 8);
      if (lit) {
        const glow = ctx.createRadialGradient(x, topY - 22, 3, x, topY - 22, 62);
        glow.addColorStop(0, 'rgba(255,196,96,0.95)');
        glow.addColorStop(0.35, 'rgba(255,160,60,0.38)');
        glow.addColorStop(1, 'rgba(255,160,60,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x - 64, topY - 86, 128, 128);
        ctx.fillStyle = 'rgba(255,170,70,0.28)';
        ctx.fillRect(x - 7, 560, 14, 150);
      }
      ctx.fillStyle = lit ? '#ffd98a' : '#8a97a8';
      ctx.fillRect(x - 8, topY - 34, 16, 24);
      ctx.strokeStyle = '#2c2016';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 8, topY - 34, 16, 24);
    }
  }
}
