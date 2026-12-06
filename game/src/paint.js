// paint.js — every picture in the game is drawn here, in code, with the
// canvas 2D API: no image files, no borrowed art. The coast at dusk, the
// lighthouse, the keeper, the sailor and the cat are all painted strokes.
import { CANVAS_WIDTH, CANVAS_HEIGHT, PALETTE, GROUND_Y } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- sky, sea and weather ----------------------------------------------

export function drawDuskSky(ctx, t, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 470);

  // Low sun, half-sunk into the horizon glow.
  const sunY = 392 + Math.sin(t * 0.0002) * 2;
  const sunGlow = ctx.createRadialGradient(880, sunY, 8, 880, sunY, 130);
  sunGlow.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sunGlow.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sunGlow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(700, 240, 360, 260);
  ctx.fillStyle = '#ffe9b0';
  ellipse(ctx, 880, sunY, 34, 34);

  // Early stars fading in at the top.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 173 + 41) % CANVAS_WIDTH;
    const sy = (i * 97 + 13) % 150;
    const tw = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.001 + i));
    ctx.globalAlpha = tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Storm clouds rolling in from the left; they darken as the storm grows.
  const cloudAlpha = 0.5 + storm * 0.45;
  ctx.fillStyle = `rgba(38, 32, 58, ${cloudAlpha})`;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 320 + t * 0.012 * (1 + i * 0.2)) % (CANVAS_WIDTH + 420)) - 210;
    const cy = 60 + i * 34;
    ellipse(ctx, cx, cy, 120, 26);
    ellipse(ctx, cx + 70, cy + 10, 90, 22);
    ellipse(ctx, cx - 80, cy + 12, 80, 20);
  }
}

export function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 440, 0, 520);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, CANVAS_WIDTH, 80);
  // Shimmering wave lines.
  ctx.strokeStyle = 'rgba(255, 210, 140, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 452 + i * 9;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 0.002 + i * 1.7) * 2.5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // A distant fishing boat, heading for the light.
  ctx.fillStyle = '#1a2233';
  ctx.beginPath();
  ctx.moveTo(150, 470);
  ctx.lineTo(210, 470);
  ctx.lineTo(200, 482);
  ctx.lineTo(160, 482);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(178, 448, 3, 24);
  ctx.beginPath();
  ctx.moveTo(181, 450);
  ctx.lineTo(205, 470);
  ctx.lineTo(181, 470);
  ctx.closePath();
  ctx.fill();
}

// ---- the cliff scene -----------------------------------------------------

export function drawCliffGround(ctx) {
  const g = ctx.createLinearGradient(0, 500, 0, CANVAS_HEIGHT);
  g.addColorStop(0, PALETTE.cliffLight);
  g.addColorStop(1, PALETTE.cliffDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.quadraticCurveTo(320, 488, 640, 508);
  ctx.quadraticCurveTo(960, 526, CANVAS_WIDTH, 500);
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.lineTo(0, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Grass tufts and pebbles.
  ctx.strokeStyle = 'rgba(140, 170, 110, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 67 + 23) % CANVAS_WIDTH;
    const y = 540 + ((i * 53) % 150);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 9);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 8);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 18; i++) {
    ellipse(ctx, (i * 149 + 60) % CANVAS_WIDTH, 560 + ((i * 71) % 140), 7, 4);
  }
}

export function drawLighthouse(ctx, t, lampLit) {
  const baseX = 1010;
  const baseY = 560;
  // Shadow on the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, baseX + 70, baseY + 6, 130, 14);
  // Tower: white with red bands, slightly tapered.
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(baseX + 22, 170);
  ctx.lineTo(baseX + 118, 170);
  ctx.lineTo(baseX + 140, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(baseX + 8, 470);
  ctx.lineTo(baseX + 14, 400);
  ctx.lineTo(baseX + 126, 400);
  ctx.lineTo(baseX + 132, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(baseX + 17, 300);
  ctx.lineTo(baseX + 21, 240);
  ctx.lineTo(baseX + 119, 240);
  ctx.lineTo(baseX + 123, 300);
  ctx.closePath();
  ctx.fill();
  // Gallery railing and lamp room.
  ctx.fillStyle = '#2b2333';
  ctx.fillRect(baseX + 14, 158, 112, 14);
  for (let i = 0; i < 7; i++) ctx.fillRect(baseX + 20 + i * 16, 138, 3, 22);
  ctx.fillStyle = '#3a3040';
  roundRect(ctx, baseX + 30, 96, 80, 46, 6);
  ctx.fill();
  // The lamp glass: dark before lighting, gold after.
  const lampGlow = ctx.createRadialGradient(baseX + 70, 118, 4, baseX + 70, 118, lampLit ? 90 : 30);
  lampGlow.addColorStop(0, lampLit ? 'rgba(255, 220, 130, 1)' : 'rgba(90, 90, 110, 0.9)');
  lampGlow.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(baseX - 20, 30, 180, 180);
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#4a4a5e';
  roundRect(ctx, baseX + 38, 102, 64, 34, 4);
  ctx.fill();
  // Roof cap.
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(baseX + 26, 98);
  ctx.lineTo(baseX + 70, 62);
  ctx.lineTo(baseX + 114, 98);
  ctx.closePath();
  ctx.fill();
  // Door at the base.
  ctx.fillStyle = '#3a2a22';
  roundRect(ctx, baseX + 48, 462, 44, 98, 20);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ellipse(ctx, baseX + 84, 512, 4, 4);
  // The beam, once the lamp is lit.
  if (lampLit) {
    const beam = ctx.createLinearGradient(baseX + 70, 118, 300, 100);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    ctx.fillStyle = beam;
    const sway = Math.sin(t * 0.0004) * 40;
    ctx.beginPath();
    ctx.moveTo(baseX + 70, 108);
    ctx.lineTo(240, 40 + sway);
    ctx.lineTo(240, 190 + sway);
    ctx.lineTo(baseX + 70, 128);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawBoatAndCrates(ctx) {
  // Beached wooden boat where Pak Darto sits.
  ctx.fillStyle = '#5a3a28';
  ctx.beginPath();
  ctx.moveTo(90, 540);
  ctx.quadraticCurveTo(170, 585, 270, 545);
  ctx.lineTo(258, 560);
  ctx.quadraticCurveTo(170, 600, 102, 556);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5238';
  ctx.fillRect(120, 528, 110, 8);
  // Crate holding the oil can.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(618, 516, 56, 44);
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 3;
  ctx.strokeRect(618, 516, 56, 44);
  ctx.beginPath();
  ctx.moveTo(618, 516);
  ctx.lineTo(674, 560);
  ctx.moveTo(674, 516);
  ctx.lineTo(618, 560);
  ctx.stroke();
  // Bench holding the matchbox.
  ctx.fillStyle = '#6a4a30';
  ctx.fillRect(790, 528, 90, 10);
  ctx.fillRect(800, 538, 8, 24);
  ctx.fillRect(862, 538, 8, 24);
}

// ---- characters ----------------------------------------------------------

export function drawKeeper(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 0.02) * 3 : Math.sin(t * 0.002) * 1;
  const legSwing = walking ? Math.sin(t * 0.02) * 10 : 0;
  ctx.save();
  ctx.translate(x, y + bob * 0.3);
  ctx.scale(facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 2, 26, 6);
  // Legs.
  ctx.strokeStyle = '#232030';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Coat: deep blue, flared.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.quadraticCurveTo(-18, -40, -16, -32);
  ctx.lineTo(16, -32);
  ctx.quadraticCurveTo(18, -40, 14, -72);
  ctx.quadraticCurveTo(0, -78, -14, -72);
  ctx.closePath();
  ctx.fill();
  // Yellow scarf, fluttering.
  ctx.fillStyle = PALETTE.keeperScarf;
  ctx.fillRect(-10, -74, 20, 7);
  const flutter = Math.sin(t * 0.006) * 4;
  ctx.beginPath();
  ctx.moveTo(8, -72);
  ctx.lineTo(26 + flutter, -66);
  ctx.lineTo(24 + flutter, -60);
  ctx.lineTo(6, -66);
  ctx.closePath();
  ctx.fill();
  // Arm.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -66);
  ctx.lineTo(20, -48);
  ctx.stroke();
  // Head + keeper's cap.
  ctx.fillStyle = '#e8b98d';
  ellipse(ctx, 0, -84, 11, 12);
  ctx.fillStyle = '#2f5d8a';
  ctx.beginPath();
  ctx.arc(0, -88, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -90, 28, 4);
  ctx.restore();
}

export function drawSailor(ctx, x, y, t) {
  const breathe = Math.sin(t * 0.0016) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 2, 34, 7);
  // Seated body, striped shirt.
  ctx.fillStyle = PALETTE.sailorShirt;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -44 - breathe, -12, -52);
  ctx.quadraticCurveTo(8, -56, 20, -40);
  ctx.quadraticCurveTo(28, -18, 24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a4a5a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.lineTo(22, -38);
  ctx.moveTo(-26, -20);
  ctx.lineTo(24, -24);
  ctx.stroke();
  // Legs stretched out.
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(44, 2);
  ctx.moveTo(10, -2);
  ctx.lineTo(38, 10);
  ctx.stroke();
  // Beard + face + cap.
  ctx.fillStyle = '#e8b98d';
  ellipse(ctx, -6, -62, 12, 13);
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(-4, -52, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sailorCap;
  ctx.beginPath();
  ctx.arc(-6, -68, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-20, -70, 28, 5);
  ctx.restore();
}

export function drawCat(ctx, x, y, t, sitting) {
  ctx.save();
  ctx.translate(x, y);
  const tailSway = Math.sin(t * 0.004) * 6;
  // Tail.
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -12);
  ctx.quadraticCurveTo(-30, -26, -24 + tailSway, -38);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.catOrange;
  ellipse(ctx, 0, -12, 18, 11);
  // Stripes.
  ctx.strokeStyle = '#a86a28';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -20);
  ctx.lineTo(-6, -10);
  ctx.moveTo(0, -21);
  ctx.lineTo(2, -10);
  ctx.moveTo(8, -20);
  ctx.lineTo(10, -10);
  ctx.stroke();
  // Head + ears.
  ellipse(ctx, 16, -20, 9, 8);
  ctx.beginPath();
  ctx.moveTo(10, -26);
  ctx.lineTo(12, -34);
  ctx.lineTo(16, -27);
  ctx.moveTo(18, -27);
  ctx.lineTo(22, -34);
  ctx.lineTo(24, -26);
  ctx.closePath();
  ctx.fill();
  // Closed happy eye.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(18, -21, 3, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

// ---- small items -----------------------------------------------------------

export function drawOilCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b8452f';
  roundRect(ctx, -14, -26, 28, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#8a2f1e';
  ctx.fillRect(-14, -26, 28, 6);
  ctx.strokeStyle = '#5a1f12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -20);
  ctx.lineTo(24, -30);
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(-4, -32, 10, 7);
  ctx.restore();
}

export function drawMatchbox(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3a5a8a';
  roundRect(ctx, -16, -10, 32, 20, 3);
  ctx.fill();
  ctx.fillStyle = '#f7efdd';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOREK', 0, 3);
  ctx.fillStyle = '#d98a3d';
  ctx.fillRect(-16, -4, 32, 3);
  // One match leaning out.
  ctx.strokeStyle = '#e8c98d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(16, -24);
  ctx.stroke();
  ctx.fillStyle = '#b8452f';
  ellipse(ctx, 16, -25, 3, 3);
  ctx.restore();
}

export function drawBrassKey(ctx, x, y, scale = 1, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-8, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(18, 0);
  ctx.moveTo(12, 0);
  ctx.lineTo(12, 7);
  ctx.moveTo(17, 0);
  ctx.lineTo(17, 7);
  ctx.stroke();
  ctx.restore();
}

// ---- the lamp room ---------------------------------------------------------

export function drawLampRoom(ctx, t, state) {
  // Stone walls, warm from the lamp's own glow.
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  g.addColorStop(0, '#3a2f45');
  g.addColorStop(1, '#241f2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 620; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const x = (i * 211 + 40) % CANVAS_WIDTH;
    ctx.beginPath();
    ctx.moveTo(x, 90 + (i % 2) * 70);
    ctx.lineTo(x, 160 + (i % 2) * 70);
    ctx.stroke();
  }
  // Big round window with the storm outside.
  ctx.fillStyle = '#101828';
  ellipse(ctx, 300, 250, 150, 150);
  const sky = ctx.createLinearGradient(300, 110, 300, 390);
  sky.addColorStop(0, '#2a2f55');
  sky.addColorStop(1, '#c96a3b');
  ctx.fillStyle = sky;
  ellipse(ctx, 300, 250, 138, 138);
  ctx.fillStyle = 'rgba(30, 26, 50, 0.85)';
  ellipse(ctx, 240, 180, 90, 26);
  ellipse(ctx, 330, 210, 110, 30);
  ellipse(ctx, 280, 300, 100, 24);
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const rx = 190 + i * 19;
    const ry = 140 + ((i * 47 + Math.floor(t / 90)) % 200);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 16);
    ctx.stroke();
  }
  // Window frame.
  ctx.strokeStyle = '#4a3a2e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(300, 250, 148, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(300, 102);
  ctx.lineTo(300, 398);
  ctx.moveTo(152, 250);
  ctx.lineTo(448, 250);
  ctx.stroke();
  // Wooden floor.
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(0, 600, CANVAS_WIDTH, 120);
  ctx.fillStyle = '#6a4e32';
  for (let x = 0; x < CANVAS_WIDTH; x += 90) ctx.fillRect(x, 600, 4, 120);
  // Stairs down, bottom left.
  ctx.fillStyle = '#3a2c20';
  for (let i = 0; i < 5; i++) ctx.fillRect(60, 600 - i * 18, 120 - i * 14, 18);
  // Crank on the right wall.
  ctx.fillStyle = '#8a7a5a';
  ctx.fillRect(1130, 300, 14, 60);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(1137, 300, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1137, 300);
  ctx.lineTo(1160, 278);
  ctx.stroke();
  // Chart and oil rag on a side table, clear of the stairs.
  ctx.fillStyle = '#6a4a30';
  ctx.fillRect(520, 520, 110, 12);
  ctx.fillRect(530, 532, 8, 68);
  ctx.fillRect(612, 532, 8, 68);
  ctx.fillStyle = '#f7efdd';
  ctx.fillRect(536, 500, 70, 20);
  ctx.strokeStyle = '#2f5d8a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(540, 515);
  ctx.lineTo(600, 508);
  ctx.stroke();
}

export function drawGreatLamp(ctx, t, state) {
  const x = 820;
  const baseY = 560; // raised so the whole lamp clears the dialogue box
  const lit = state.flags.lampLit;
  const filled = state.flags.lampFilled;
  // Glow halo.
  if (lit) {
    const flicker = 0.85 + Math.sin(t * 0.01) * 0.06 + Math.sin(t * 0.037) * 0.04;
    const halo = ctx.createRadialGradient(x, 290, 10, x, 290, 340 * flicker);
    halo.addColorStop(0, 'rgba(255, 215, 130, 0.75)');
    halo.addColorStop(1, 'rgba(255, 215, 130, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 360, -40, 720, 700);
  }
  // Pedestal.
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(x - 70, 500, 140, 60);
  ctx.fillStyle = '#5a4838';
  ctx.fillRect(x - 80, 488, 160, 14);
  // Brass tank.
  ctx.fillStyle = '#8a6a2a';
  ellipse(ctx, x, 480, 62, 16);
  ctx.fillStyle = '#a8842f';
  ctx.fillRect(x - 62, 400, 124, 84);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(x - 62, 400, 124, 10);
  // Oil level window.
  ctx.fillStyle = filled || lit ? '#3a2a10' : '#d8c9a0';
  roundRect(ctx, x - 40, 430, 80, 16, 6);
  ctx.fill();
  if (filled || lit) {
    ctx.fillStyle = '#7a5a1a';
    ctx.fillRect(x - 36, 434, 72, 8);
  }
  // Glass chimney + flame, framed in brass.
  ctx.fillStyle = 'rgba(220, 230, 240, 0.35)';
  roundRect(ctx, x - 24, 290, 48, 112, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 24, 290);
  ctx.lineTo(x - 24, 402);
  ctx.moveTo(x + 24, 290);
  ctx.lineTo(x + 24, 402);
  ctx.stroke();
  if (lit) {
    const flameH = 52 + Math.sin(t * 0.013) * 6;
    const fg = ctx.createLinearGradient(0, 400, 0, 400 - flameH);
    fg.addColorStop(0, '#ff9a3c');
    fg.addColorStop(0.6, '#ffd97a');
    fg.addColorStop(1, '#fff3c0');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(x, 400 - flameH);
    ctx.quadraticCurveTo(x + 18, 380, x + 10, 400);
    ctx.quadraticCurveTo(x, 408, x - 10, 400);
    ctx.quadraticCurveTo(x - 18, 380, x, 400 - flameH);
    ctx.fill();
  } else if (filled) {
    // A wet wick, waiting for fire.
    ctx.strokeStyle = '#2b2018';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x, 380);
    ctx.stroke();
  }
  // Lens rings above.
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x, 260 - i * 18, 46 + i * 8, Math.PI, 0);
    ctx.stroke();
  }
  // Light beams through the window when lit.
  if (lit) {
    ctx.fillStyle = 'rgba(255, 225, 150, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x, 340);
    ctx.lineTo(300, 180);
    ctx.lineTo(300, 330);
    ctx.lineTo(x, 380);
    ctx.closePath();
    ctx.fill();
  }
}

// ---- hotspot feedback ------------------------------------------------------

export function drawHotspotGlint(ctx, hotspot, t, labelled) {
  const pulse = 0.55 + Math.sin(t * 0.004) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  const { x, y } = hotspot.glint;
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  if (labelled) {
    ctx.save();
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(hotspot.label).width + 18;
    const lx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, x - w / 2));
    const ly = y - 34;
    ctx.fillStyle = 'rgba(36, 31, 46, 0.88)';
    roundRect(ctx, lx, ly, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#f7efdd';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hotspot.label, lx + w / 2, ly + 14);
    ctx.restore();
  }
}
