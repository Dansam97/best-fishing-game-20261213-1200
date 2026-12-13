// All drawing: the lake scene, angler and line, fish, HUD, log and shop panels.
import { VIEW, SPOTS, clockLabel } from './config.js';
import { currentSpot, currentRod, currentBait, currentPhase } from './state.js';
import { shopRows, dayWorthLine } from './shop.js';
import { drawSkyAndWater, drawSpotScenery } from './water.js';

const INK = '#f4ecd8';
const PANEL_X = VIEW.sceneWidth;

export function renderGame(ctx, state) {
  state.buttons = [];
  drawSkyAndWater(ctx, state);
  drawSpotScenery(ctx, state);
  drawFishShadows(ctx, state);
  drawDockAndAngler(ctx, state);
  drawLineAndBobber(ctx, state);
  drawHookedFish(ctx, state);
  drawSplashes(ctx, state);
  drawTopBar(ctx, state);
  drawSidePanel(ctx, state);
  drawMetersAndMessage(ctx, state);
  drawSpotButtons(ctx, state);
  if (state.landedCard && state.phase === 'idle') drawLandedCard(ctx, state);
  if (state.phase === 'bite') drawBiteAlert(ctx, state);
  if (state.phase === 'dayover') drawDayOverCard(ctx, state);
  if (state.helpOpen) drawHelpCard(ctx, state);
  if (state.paused) drawPausedCard(ctx, state);
}

function text(ctx, str, x, y, size, color, align, bold) {
  ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function drawFishShape(ctx, species, x, y, lengthPx, angle, silhouette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const L = lengthPx, H = L * 0.34;
  const body = silhouette || species.body;
  const belly = silhouette || species.belly;
  const fin = silhouette || species.fin;
  // Forked tail.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.66, -H * 0.72);
  ctx.quadraticCurveTo(-L * 0.56, 0, -L * 0.66, H * 0.72);
  ctx.closePath();
  ctx.fill();
  // Body.
  const bodyPath = new Path2D();
  bodyPath.moveTo(-L * 0.46, 0);
  bodyPath.quadraticCurveTo(-L * 0.1, -H * 0.78, L * 0.3, -H * 0.42);
  bodyPath.quadraticCurveTo(L * 0.52, -H * 0.12, L * 0.52, 0);
  bodyPath.quadraticCurveTo(L * 0.52, H * 0.16, L * 0.28, H * 0.46);
  bodyPath.quadraticCurveTo(-L * 0.12, H * 0.8, -L * 0.46, 0);
  ctx.fillStyle = body;
  ctx.fill(bodyPath);
  ctx.save();
  ctx.clip(bodyPath);
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(L * 0.02, H * 0.62, L * 0.5, H * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!silhouette) drawFishPattern(ctx, species, L, H);
  ctx.restore();
  // Dorsal and pectoral fins.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.52);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.05, L * 0.2, -H * 0.44);
  ctx.quadraticCurveTo(0, -H * 0.34, -L * 0.18, -H * 0.52);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.12, H * 0.3);
  ctx.quadraticCurveTo(L * 0.02, H * 0.85, -L * 0.14, H * 0.78);
  ctx.quadraticCurveTo(-L * 0.02, H * 0.4, L * 0.12, H * 0.3);
  ctx.fill();
  // Gill curve and eye.
  ctx.strokeStyle = 'rgba(20,26,34,0.45)';
  ctx.lineWidth = Math.max(1.4, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#14202c';
  ctx.beginPath();
  ctx.arc(L * 0.38, -H * 0.14, Math.max(2.2, L * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(L * 0.395, -H * 0.18, Math.max(0.9, L * 0.016), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFishPattern(ctx, species, L, H) {
  ctx.save();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(146,84,26,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.34 + i * L * 0.17, -H, L * 0.07, H * 2);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(24,38,44,0.5)';
    for (let i = 0; i < 16; i++) {
      const x = -L * 0.4 + ((i * 37) % 80) / 100 * L;
      const y = -H * 0.5 + ((i * 53) % 70) / 100 * H;
      ctx.beginPath();
      ctx.arc(x, y, L * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(40,54,30,0.5)';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(-L * 0.36 + i * L * 0.13 + (row % 2) * L * 0.06, -H * 0.42 + row * H * 0.3, L * 0.07, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'band') {
    ctx.fillStyle = 'rgba(52,76,112,0.65)';
    ctx.fillRect(-L * 0.05, -H, L * 0.13, H * 2);
  } else if (species.pattern === 'glowdots') {
    ctx.fillStyle = '#b8ffd8';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.4 + i * L * 0.11, H * 0.18, L * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'koi') {
    ctx.fillStyle = '#e86a2e';
    const patches = [[-0.28, -0.2, 0.2], [0.02, 0.14, 0.26], [0.3, -0.24, 0.18], [-0.05, -0.42, 0.15]];
    for (const [px, py, pr] of patches) {
      ctx.beginPath();
      ctx.ellipse(px * L, py * H * 1.6, pr * L, pr * H * 1.15, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c23b2e';
    ctx.beginPath();
    ctx.ellipse(L * 0.14, -H * 0.3, L * 0.09, H * 0.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function rodTipPoint(state) {
  const cast = state.cast;
  if (state.phase === 'charging' && cast) {
    return { x: 438 - cast.power * 66, y: 306 - cast.power * 58 };
  }
  if (state.phase === 'reeling' && cast) {
    const bend = 26 + cast.tension * 64;
    return { x: 438 - bend * 0.35, y: 306 + bend * 0.72 };
  }
  if (state.phase === 'bite') return { x: 446, y: 330 };
  return { x: 438, y: 306 };
}

function drawDockAndAngler(ctx, state) {
  // Dock planks and posts.
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(0, VIEW.dockY, 336, 16);
  ctx.fillStyle = '#6e5040';
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 42 + 2, VIEW.dockY + 2, 38, 5);
  ctx.fillStyle = '#3d2c20';
  for (const x of [26, 150, 300]) ctx.fillRect(x, VIEW.dockY + 14, 14, 190);
  // Bucket of bait and a creel for the catch.
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath();
  ctx.moveTo(96, VIEW.dockY);
  ctx.lineTo(104, VIEW.dockY - 34);
  ctx.lineTo(140, VIEW.dockY - 34);
  ctx.lineTo(148, VIEW.dockY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8845a';
  roundRect(ctx, 160, VIEW.dockY - 30, 54, 30, 5, '#a8845a', '#6e5636');
  text(ctx, 'bait', 122, VIEW.dockY - 42, 15, INK, 'center', true);

  // Angler silhouette: boots, coat, hat, arms to the rod grip.
  const ax = 258, feetY = VIEW.dockY;
  ctx.strokeStyle = '#1d2735';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, feetY - 62); ctx.lineTo(ax - 14, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, feetY - 62); ctx.lineTo(ax + 18, feetY - 4); ctx.stroke();
  ctx.fillStyle = '#274b5c';
  ctx.beginPath();
  ctx.moveTo(ax - 21, feetY - 58);
  ctx.quadraticCurveTo(ax - 26, feetY - 128, ax - 4, feetY - 142);
  ctx.quadraticCurveTo(ax + 24, feetY - 138, ax + 22, feetY - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath();
  ctx.arc(ax + 4, feetY - 158, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(ax - 20, feetY - 172, 50, 7);
  ctx.fillRect(ax - 9, feetY - 188, 28, 18);
  ctx.strokeStyle = '#274b5c';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(ax + 12, feetY - 128);
  ctx.quadraticCurveTo(ax + 40, feetY - 104, 306, 392);
  ctx.stroke();

  // The rod itself, bending with the fight.
  const tip = rodTipPoint(state);
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(292, 402);
  ctx.quadraticCurveTo(372, 338, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244,236,216,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(300, 394);
  ctx.quadraticCurveTo(376, 332, tip.x, tip.y);
  ctx.stroke();
  // Reel spool.
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath();
  ctx.arc(310, 400, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawLineAndBobber(ctx, state) {
  const cast = state.cast;
  if (!cast) return;
  const tip = rodTipPoint(state);
  ctx.strokeStyle = 'rgba(250,246,230,0.92)';
  ctx.lineWidth = 2;
  if (state.phase === 'flying') {
    const t = cast.flight;
    const x = cast.from.x + (cast.to.x - cast.from.x) * t;
    const y = cast.from.y + (cast.to.y - cast.from.y) * t - Math.sin(t * Math.PI) * 150;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) - 40, x, y);
    ctx.stroke();
    drawBobber(ctx, x, y, 0);
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const b = cast.bobber;
    const bobY = b.y + Math.sin(state.time * 2.2) * 2.4 + b.dip * 13;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, bobY) + 46, b.x, bobY);
    ctx.stroke();
    // Ripple rings around the bobber.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 3; i++) {
      const r = 12 + ((state.time * 22 + i * 17) % 44);
      ctx.globalAlpha = 0.55 - r / 110;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 4, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    drawBobber(ctx, b.x, bobY, b.dip);
  } else if (state.phase === 'reeling') {
    const fx = cast.fishX, fy = cast.fishY - cast.leap * 58;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = 54 - cast.tension * 46;
    ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) + sag, fx + 26, fy - 8);
    ctx.stroke();
  }
}

function drawBobber(ctx, x, y, dip) {
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8402e';
  ctx.beginPath();
  ctx.arc(x, y, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 1.6, y - 22 + dip * 6, 3.2, 14);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.arc(x, y - 24 + dip * 6, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawFishShadows(ctx, state) {
  const cast = state.cast;
  if (!cast || (state.phase !== 'waiting' && state.phase !== 'bite')) return;
  for (const s of cast.shadows) {
    const x = cast.bobber.x + Math.cos(s.angle) * s.radius;
    const y = cast.bobber.y + 16 + Math.sin(s.angle) * s.radius * 0.32;
    const heading = s.angle + (s.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
    drawFishShape(ctx, cast.species, x, y, 74 * s.size, heading * 0.22, 'rgba(10,24,34,0.42)');
  }
}

function drawHookedFish(ctx, state) {
  const cast = state.cast;
  if (!cast || state.phase !== 'reeling') return;
  const leapY = cast.leap * 58;
  const wiggle = Math.sin(state.time * 11) * 0.16;
  const angle = -0.42 * cast.leap + wiggle + (cast.fishMood === 'running' ? 0.3 : 0);
  const lengthPx = 92 * cast.species.length * (0.82 + Math.min(0.5, cast.kg * 0.09));
  // Foam ring where the fish breaks the surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cast.fishX, cast.fishY + 8, lengthPx * 0.52, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawFishShape(ctx, cast.species, cast.fishX, cast.fishY - leapY, lengthPx, angle, null);
  if (cast.progress > 0.45) {
    const label = cast.species.name.toUpperCase() + '  ·  ' + cast.kg.toFixed(2) + ' kg';
    ctx.font = 'bold 25px Georgia, serif';
    const w = ctx.measureText(label).width + 34;
    roundRect(ctx, cast.fishX - w / 2, cast.fishY - leapY - 96, w, 40, 9, 'rgba(16,22,34,0.82)', '#ffd98a');
    text(ctx, label, cast.fishX, cast.fishY - leapY - 68, 25, '#ffd98a', 'center', true);
  }
}

function drawSplashes(ctx, state) {
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (const p of state.splashParticles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(13,18,30,0.78)';
  ctx.fillRect(0, 0, VIEW.sceneWidth, 80);
  text(ctx, 'EMBERLAKE ANGLER', 18, 40, 30, '#ffd98a', 'left', true);
  const caught = 'CAUGHT ' + state.log.length + '  ·  ' + state.totalKg.toFixed(2) + ' kg  ·  ' +
    state.coins + ' coins';
  text(ctx, caught, VIEW.sceneWidth - 16, 40, 26, '#a8e6b0', 'right', true);
  const spot = currentSpot(state);
  const phase = currentPhase(state);
  text(ctx, spot.name + ' (' + spot.depth + ')  ·  ' + phase.name + '  ' +
    clockLabel(state.minutes) + '  ·  ' + currentRod(state).name + ' + ' + currentBait(state).name,
    18, 68, 18, '#c9d6ea', 'left', true);
}

function drawSidePanel(ctx, state) {
  ctx.fillStyle = '#141b2a';
  ctx.fillRect(PANEL_X, 0, VIEW.width - PANEL_X, VIEW.height);
  ctx.fillStyle = '#1d2739';
  ctx.fillRect(PANEL_X, 0, 3, VIEW.height);
  // Tabs.
  for (const [tab, label] of [['log', 'CATCH LOG'], ['shop', 'GEAR SHOP']]) {
    const x = PANEL_X + (tab === 'log' ? 14 : 162);
    const active = state.panelTab === tab;
    roundRect(ctx, x, 14, 132, 42, 9, active ? '#c96f2e' : '#26334a', active ? '#ffd98a' : '#3c4c68');
    text(ctx, label, x + 66, 42, 19, active ? '#fff6e0' : '#b9c6da', 'center', true);
    state.buttons.push({ x, y: 14, w: 132, h: 42, action: 'tab', data: tab });
  }
  if (state.panelTab === 'log') drawLogPanel(ctx, state);
  else drawShopPanel(ctx, state);
}

function drawLogPanel(ctx, state) {
  text(ctx, 'What the day was worth', PANEL_X + 18, 92, 20, '#ffd98a', 'left', true);
  if (state.log.length === 0) {
    text(ctx, 'Nothing landed yet.', PANEL_X + 18, 130, 18, '#93a5bd');
    text(ctx, 'Dawn and dusk bite hardest;', PANEL_X + 18, 158, 17, '#93a5bd');
    text(ctx, 'long casts find rarer fish.', PANEL_X + 18, 182, 17, '#93a5bd');
  }
  const entries = state.log.slice(-8).reverse();
  entries.forEach((entry, i) => {
    const y = 126 + i * 58;
    roundRect(ctx, PANEL_X + 14, y - 30, 280, 50, 8, i === 0 ? '#22344f' : '#1a2436', '#2e405e');
    text(ctx, entry.name, PANEL_X + 26, y - 6, 20, INK, 'left', true);
    text(ctx, '+' + entry.coins + 'c', PANEL_X + 282, y - 6, 20, '#a8e6b0', 'right', true);
    text(ctx, entry.kg.toFixed(2) + ' kg · ' + clockLabel(entry.minutes) + ' · ' + entry.spotName,
      PANEL_X + 26, y + 14, 15, '#93a5bd');
  });
  const footY = 622;
  ctx.fillStyle = '#0f1622';
  ctx.fillRect(PANEL_X + 10, footY - 34, 288, 112);
  text(ctx, 'DAY ' + state.day + ' TOTAL', PANEL_X + 22, footY - 6, 17, '#ffd98a', 'left', true);
  wrapText(ctx, dayWorthLine(state), PANEL_X + 22, footY + 20, 264, 21, 17, INK);
}

function drawShopPanel(ctx, state) {
  text(ctx, 'Sell fish, buy better gear', PANEL_X + 18, 92, 20, '#ffd98a', 'left', true);
  text(ctx, 'You hold ' + state.coins + ' coins', PANEL_X + 18, 118, 17, '#a8e6b0', 'left', true);
  shopRows(state).forEach((row, i) => {
    const y = 134 + i * 84;
    const item = row.item;
    const afford = row.owned || state.coins >= item.price;
    roundRect(ctx, PANEL_X + 14, y, 280, 76, 9,
      row.equipped ? '#2c4632' : '#1a2436', row.equipped ? '#a8e6b0' : '#2e405e');
    text(ctx, (row.kind === 'rod' ? 'ROD · ' : 'BAIT · ') + item.name, PANEL_X + 26, y + 27, 15.5, INK, 'left', true);
    const tag = row.equipped ? 'IN USE' : row.owned ? 'EQUIP' : item.price + 'c';
    text(ctx, tag, PANEL_X + 282, y + 27, 15, afford ? '#ffd98a' : '#e08a7a', 'right', true);
    wrapText(ctx, item.blurb, PANEL_X + 26, y + 50, 252, 18, 14.5, '#93a5bd');
    state.buttons.push({ x: PANEL_X + 14, y, w: 280, h: 76, action: 'shop', data: row });
  });
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color) {
  ctx.font = size + 'px Georgia, serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      yy += lineHeight;
      line = word;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function drawMetersAndMessage(ctx, state) {
  const cast = state.cast;
  if (state.phase === 'charging' && cast) {
    drawMeter(ctx, 236, 600, 500, 26, cast.power, '#ffd94a', 'CAST POWER — release to throw');
  }
  if (state.phase === 'reeling' && cast) {
    const moodLabel = cast.fishMood === 'running' ? 'IT RUNS — EASE OFF!'
      : cast.fishMood === 'warning' ? 'THRASHING…' : 'CALM — REEL!';
    drawMeter(ctx, 236, 562, 500, 24, cast.progress, '#6bc8e8', 'FISH TO THE DOCK');
    const tensionColor = cast.tension > 0.78 ? '#ff5a3c' : cast.tension > 0.55 ? '#ffb26b' : '#a8e6b0';
    drawMeter(ctx, 236, 612, 500, 24, cast.tension, tensionColor, 'LINE TENSION — ' + moodLabel);
  }
  if (state.time < state.messageUntil && state.message) {
    ctx.font = 'bold 23px Georgia, serif';
    const w = Math.min(920, ctx.measureText(state.message).width + 44);
    roundRect(ctx, (VIEW.sceneWidth - w) / 2, 92, w, 44, 11, 'rgba(13,18,30,0.85)', 'rgba(255,217,138,0.65)');
    text(ctx, state.message, VIEW.sceneWidth / 2, 122, 23, INK, 'center', true);
  }
}

function drawMeter(ctx, x, y, w, h, value, color, label) {
  // Label sits above the bar on a dark chip, readable over any water.
  ctx.font = 'bold 17px Georgia, serif';
  const chipW = ctx.measureText(label).width + 24;
  roundRect(ctx, x + (w - chipW) / 2, y - 27, chipW, 24, 7, 'rgba(13,18,30,0.82)', null);
  text(ctx, label, x + w / 2, y - 9, 17, INK, 'center', true);
  roundRect(ctx, x, y, w, h, 8, 'rgba(13,18,30,0.82)', 'rgba(244,236,216,0.5)');
  const fillW = Math.max(0, Math.min(1, value)) * (w - 6);
  if (fillW > 2) roundRect(ctx, x + 3, y + 3, fillW, h - 6, 6, color, null);
}

function drawSpotButtons(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * 232, y = 664, w = 220, h = 44;
    const active = state.spotIndex === i;
    roundRect(ctx, x, y, w, h, 10, active ? '#c96f2e' : 'rgba(20,27,42,0.88)', active ? '#ffd98a' : '#3c4c68');
    text(ctx, spot.key + '  ' + spot.name, x + w / 2, y + 29, 19, active ? '#fff6e0' : '#c9d6ea', 'center', true);
    state.buttons.push({ x, y, w, h, action: 'spot', data: i });
  });
  const hint = 'SPACE/mouse cast+reel · B shop · P pause · M ' + (state.muted ? 'unmute' : 'mute');
  ctx.font = 'bold 16px Georgia, serif';
  const hintW = ctx.measureText(hint).width + 22;
  roundRect(ctx, VIEW.sceneWidth - 14 - hintW, 632, hintW, 26, 8, 'rgba(13,18,30,0.78)', null);
  text(ctx, hint, VIEW.sceneWidth - 25, 651, 16, 'rgba(244,236,216,0.95)', 'right', true);
}

function drawBiteAlert(ctx, state) {
  const cast = state.cast;
  const pulse = 1 + Math.sin(state.time * 18) * 0.16;
  ctx.save();
  ctx.translate(cast.bobber.x, cast.bobber.y - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, '!', 0, 16, 44, '#fff6e0', 'center', true);
  ctx.restore();
  const labelX = Math.max(190, Math.min(VIEW.sceneWidth - 190, cast.bobber.x));
  text(ctx, 'HOOK IT — TAP NOW!', labelX, cast.bobber.y - 122, 30, '#ffd94a', 'center', true);
}

function drawLandedCard(ctx, state) {
  const card = state.landedCard;
  const x = 286, y = 150, w = 400, h = 238;
  roundRect(ctx, x, y, w, h, 16, 'rgba(16,24,38,0.94)', '#ffd98a');
  text(ctx, 'LANDED!', x + w / 2, y + 44, 30, '#ffd98a', 'center', true);
  drawFishShape(ctx, card.species, x + w / 2, y + 116, 120 * card.species.length, -0.06, null);
  text(ctx, card.name + '  ·  ' + card.kg.toFixed(2) + ' kg', x + w / 2, y + 188, 27, INK, 'center', true);
  text(ctx, 'Sold at the dock for ' + card.coins + ' coins', x + w / 2, y + 220, 20, '#a8e6b0', 'center', true);
}

function drawDayOverCard(ctx, state) {
  const x = 196, y = 132, w = 580, h = 330;
  roundRect(ctx, x, y, w, h, 18, 'rgba(16,24,38,0.95)', '#ffd98a');
  text(ctx, 'DAY ' + state.day + ' AT EMBERLAKE', x + w / 2, y + 54, 34, '#ffd98a', 'center', true);
  wrapText(ctx, dayWorthLine(state), x + 48, y + 104, w - 96, 30, 23, INK);
  text(ctx, 'Rod: ' + currentRod(state).name + '   ·   Bait: ' + currentBait(state).name,
    x + w / 2, y + 196, 21, '#b9c6da', 'center');
  text(ctx, 'Coins in pocket: ' + state.coins, x + w / 2, y + 232, 23, '#a8e6b0', 'center', true);
  roundRect(ctx, x + w / 2 - 150, y + 258, 300, 48, 11, '#c96f2e', '#ffd98a');
  text(ctx, 'PRESS R — NEW DAY', x + w / 2, y + 290, 22, '#fff6e0', 'center', true);
  state.buttons.push({ x: x + w / 2 - 150, y: y + 258, w: 300, h: 48, action: 'newday', data: null });
}

function drawHelpCard(ctx, state) {
  const x = 176, y = 104, w = 620, h = 430;
  roundRect(ctx, x, y, w, h, 18, 'rgba(16,24,38,0.96)', '#ffd98a');
  text(ctx, 'HOW TO FISH EMBERLAKE', x + w / 2, y + 50, 30, '#ffd98a', 'center', true);
  const lines = [
    'Hold SPACE or the mouse: charge the cast. Release to throw.',
    'Far water, dawn and dusk, and better bait find rarer fish.',
    'Nibbles tease — hook with a tap only when the bobber dives.',
    'Hold to reel while the fish is calm. When it thrashes, then',
    'runs, ease off or tension snaps the line. Reading beats mashing.',
    'Keys 1/2/3 change shore. B opens the gear shop, L the log.',
    'Sold fish buy rods and bait that cast farther and bite faster.',
    'P pauses, M mutes, R starts a new day, H closes this card.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 44, y + 102 + i * 38, 21, INK));
}

function drawPausedCard(ctx, state) {
  roundRect(ctx, 356, 286, 260, 92, 14, 'rgba(16,24,38,0.92)', '#ffd98a');
  text(ctx, 'PAUSED', 486, 330, 34, '#ffd98a', 'center', true);
  text(ctx, 'Press P to fish on', 486, 360, 18, INK, 'center');
  void state;
}
