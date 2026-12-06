// walk.js — the keeper walks where the player clicks, at a steady pace,
// then does the thing he walked there for. One update per frame, driven by
// the main loop's delta time.
import { WALK_SPEED_PX_PER_SEC } from './config.js';
import { floorYForScene } from './state.js';
import { playStep } from './audio.js';

export function startWalking(state, x, afterArrive) {
  const floorY = floorYForScene(state.scene);
  state.walkTarget = { x: Math.max(60, Math.min(1220, x)), y: floorY, afterArrive };
  state.keeper.facing = x >= state.keeper.x ? 1 : -1;
  state.keeper.walking = true;
}

export function updateWalking(state, dtSeconds, nowMs) {
  const target = state.walkTarget;
  if (!target) return;
  const keeper = state.keeper;
  const distance = target.x - keeper.x;
  const step = WALK_SPEED_PX_PER_SEC * dtSeconds;
  if (Math.abs(distance) <= step) {
    keeper.x = target.x;
    keeper.y = target.y;
    keeper.walking = false;
    state.walkTarget = null;
    const done = target.afterArrive;
    if (done) done();
    return;
  }
  keeper.x += Math.sign(distance) * step;
  keeper.y = target.y;
  keeper.facing = distance > 0 ? 1 : -1;
  // Footstep ticks, throttled by distance.
  if (Math.floor(keeper.x / 46) !== Math.floor((keeper.x - Math.sign(distance) * step) / 46)) {
    playStep();
  }
}

export function teleportKeeper(state, x) {
  state.keeper.x = x;
  state.keeper.y = floorYForScene(state.scene);
  state.keeper.walking = false;
  state.walkTarget = null;
}
