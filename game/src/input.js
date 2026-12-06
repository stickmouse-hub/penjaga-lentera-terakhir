// input.js — mouse and keyboard: hover tells the player what answers back
// (pointer cursor + a floating label), a click walks the keeper there first
// and only then acts, so walking and using answer at once. Number keys pick
// inventory items; H shows every hotspot label; M mutes; Esc puts an item down.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { hotspotsForScene } from './scenes.js';
import { startWalking } from './walk.js';
import { ensureAudioContext, playClickBlip, setMuted, isMuted } from './audio.js';
import { toggleSelectedItem } from './inventory.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

export function hotspotAt(point, hotspots) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (
      point.x >= h.rect.x &&
      point.x <= h.rect.x + h.rect.w &&
      point.y >= h.rect.y &&
      point.y <= h.rect.y + h.rect.h
    ) {
      return h;
    }
  }
  return null;
}

export function attachInput(game) {
  const { canvas, state } = game;
  let hovered = null;

  function currentHotspots() {
    return hotspotsForScene(state.scene, state);
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const hit = hotspotAt(point, currentHotspots());
    hovered = hit;
    canvas.style.cursor = hit ? 'pointer' : 'default';
    game.setHoverLabel(hit ? hit.label : null, point);
  });

  canvas.addEventListener('mouseleave', () => {
    hovered = null;
    game.setHoverLabel(null, null);
  });

  canvas.addEventListener('click', (event) => {
    ensureAudioContext();
    playClickBlip();
    if (game.dialogueVisible()) {
      game.advanceDialogue();
      return;
    }
    const point = canvasPoint(canvas, event);
    const hit = hotspotAt(point, currentHotspots());
    if (hit) {
      // Walk to the hotspot, then act — never teleport, never wait idly.
      startWalking(state, hit.walkTo.x, () => {
        state.stepsTaken += 1;
        if (state.selectedItem) {
          hit.onUse(game);
          state.selectedItem = null;
          game.refreshInventory();
        } else {
          hit.onUse(game);
        }
      });
      return;
    }
    // Empty ground: just walk there.
    startWalking(state, point.x, null);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      if (game.dialogueVisible()) {
        game.advanceDialogue();
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Escape') {
      state.selectedItem = null;
      game.refreshInventory();
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      state.showHotspotLabels = !state.showHotspotLabels;
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      setMuted(!isMuted());
      game.refreshMuteButton();
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= state.inventory.length) {
      toggleSelectedItem(state, state.inventory[digit - 1]);
      game.refreshInventory();
    }
  });
}
