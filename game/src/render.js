// render.js — one frame of the game: the painted scene for the current room,
// the characters standing in it, the pulsing hotspot glints, and the keeper
// walking through it. The main loop in main.js calls renderFrame every frame.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { hotspotsForScene } from './scenes.js';
import {
  drawDuskSky,
  drawSea,
  drawCliffGround,
  drawLighthouse,
  drawBoatAndCrates,
  drawKeeper,
  drawSailor,
  drawCat,
  drawOilCan,
  drawMatchbox,
  drawLampRoom,
  drawGreatLamp,
  drawHotspotGlint,
} from './paint.js';
import { updateWalking } from './walk.js';

export function renderFrame(game, nowMs, dtSeconds) {
  const { ctx, state } = game;
  updateWalking(state, dtSeconds, nowMs);
  const storm = state.flags.lampLit ? 0.25 : 0.55 + Math.min(0.45, (nowMs - state.startedAt) / 240000);

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (state.scene === 'cliff') {
    renderCliffScene(game, nowMs, storm);
  } else {
    renderLampRoomScene(game, nowMs);
  }
  renderHotspotGlints(game, nowMs);
  renderHoverLabel(game);
}

function renderCliffScene(game, nowMs, storm) {
  const { ctx, state } = game;
  drawDuskSky(ctx, nowMs, storm);
  drawSea(ctx, nowMs);
  drawCliffGround(ctx);
  drawBoatAndCrates(ctx);
  drawLighthouse(ctx, nowMs, state.flags.lampLit);
  // Takeable items still lying where the player left them.
  if (!state.flags.hasOil) drawOilCan(ctx, 646, 516, 1.15);
  if (!state.flags.hasMatches) drawMatchbox(ctx, 836, 522, 1.1);
  // The sailor by his boat, the cat beside him.
  drawSailor(ctx, 170, 545, nowMs);
  if (state.catScene === 'cliff') drawCat(ctx, state.catX, 552, nowMs, true);
  // The keeper, drawn last so he walks in front of the scenery.
  drawKeeper(ctx, state.keeper.x, state.keeper.y, state.keeper.facing, state.keeper.walking, nowMs);
}

function renderLampRoomScene(game, nowMs) {
  const { ctx, state } = game;
  drawLampRoom(ctx, nowMs, state);
  drawGreatLamp(ctx, nowMs, state);
  if (state.catScene === 'lamp') drawCat(ctx, 944, 592, nowMs, true);
  drawKeeper(ctx, state.keeper.x, state.keeper.y, state.keeper.facing, state.keeper.walking, nowMs);
}

function renderHotspotGlints(game, nowMs) {
  const { ctx, state } = game;
  const hotspots = hotspotsForScene(state.scene, state);
  const labelled = state.showHotspotLabels || state.shotMode !== null;
  for (const hotspot of hotspots) {
    drawHotspotGlint(ctx, hotspot, nowMs, labelled);
  }
}

function renderHoverLabel(game) {
  const { ctx, state } = game;
  if (!state.hoverLabel || !state.hoverPoint) return;
  const label = state.hoverLabel;
  const { x, y } = state.hoverPoint;
  ctx.save();
  ctx.font = 'bold 15px sans-serif';
  const w = ctx.measureText(label).width + 20;
  const lx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, x + 14));
  const ly = Math.max(8, y - 18);
  ctx.fillStyle = 'rgba(36, 31, 46, 0.92)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 10, ly + 15);
  ctx.restore();
}
