// main.js — the bootstrap: builds the game object, wires the canvas, the
// dialogue box, the inventory strip and the input, and runs the frame loop.
// URL modes: ?selftest=1 runs the scripted playthrough; ?shot=cover|dialogue|
// puzzle|ending stages a screenshot state.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GAME_TITLE, OBJECTIVES, LINES } from './config.js';
import { createInitialState, resetGame, floorYForScene } from './state.js';
import { createDialogueBox, showIntroDialogue } from './dialogue.js';
import { createInventoryStrip, toggleSelectedItem } from './inventory.js';
import { attachInput } from './input.js';
import { renderFrame } from './render.js';
import { teleportKeeper } from './walk.js';
import { runSelfTest } from './selftest.js';
import { applyShotPreset } from './shots.js';
import { ensureAudioContext, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const state = createInitialState();
const dialogueBox = createDialogueBox(document);
const params = new URLSearchParams(window.location.search);

const game = {
  canvas,
  ctx,
  state,
  dialogueVisible() {
    return dialogueBox.isVisible();
  },
  showDialogue(line) {
    dialogueBox.show(state, line);
    updateObjective();
  },
  advanceDialogue() {
    dialogueBox.hide(state);
  },
  refreshInventory() {
    inventoryStrip.render(state);
    updateObjective();
  },
  refreshMuteButton() {
    muteButton.textContent = isMuted() ? 'Suara: Mati' : 'Suara: Hidup';
  },
  setHoverLabel(label, point) {
    state.hoverLabel = label;
    state.hoverPoint = point;
  },
  goToScene(scene) {
    state.scene = scene;
    state.walkTarget = null;
    state.selectedItem = null;
    state.dialogue = null;
    dialogueBox.hide(state);
    // Enter at the natural doorway of the room.
    teleportKeeper(state, scene === 'lamp' ? 200 : 1040);
    updateObjective();
  },
  showEnding() {
    const overlay = document.getElementById('ending-overlay');
    const minutes = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
    document.getElementById('ending-stats').textContent =
      `Diselesaikan dalam ${state.stepsTaken} aksi · sekitar ${minutes} menit · tanpa satu pun kapal karam.`;
    overlay.classList.add('visible');
  },
};

const inventoryStrip = createInventoryStrip(document, (itemId) => {
  toggleSelectedItem(state, itemId);
  game.refreshInventory();
});

const muteButton = document.getElementById('mute-button');
const helpButton = document.getElementById('help-button');
const restartButton = document.getElementById('restart-button');
const helpOverlay = document.getElementById('help-overlay');

muteButton.addEventListener('click', () => {
  ensureAudioContext();
  setMuted(!isMuted());
  game.refreshMuteButton();
});
helpButton.addEventListener('click', () => {
  helpOverlay.classList.add('visible');
});
document.getElementById('help-close').addEventListener('click', () => {
  helpOverlay.classList.remove('visible');
});
restartButton.addEventListener('click', () => {
  resetGame(state);
  document.getElementById('ending-overlay').classList.remove('visible');
  game.refreshInventory();
  teleportKeeper(state, 300);
  showIntroDialogue(game);
});
document.getElementById('ending-restart').addEventListener('click', () => {
  resetGame(state);
  document.getElementById('ending-overlay').classList.remove('visible');
  game.refreshInventory();
  teleportKeeper(state, 300);
  showIntroDialogue(game);
});

function updateObjective() {
  const el = document.getElementById('objective');
  if (state.flags.won) el.textContent = OBJECTIVES.done;
  else if (state.flags.lampFilled) el.textContent = OBJECTIVES.lampFilled;
  else if (state.scene === 'lamp') el.textContent = OBJECTIVES.inLampRoom;
  else if (state.flags.hasKey) el.textContent = OBJECTIVES.hasKey;
  else if (state.flags.hasOil && state.flags.hasMatches) el.textContent = OBJECTIVES.hasOilAndMatches;
  else el.textContent = OBJECTIVES.start;
}

document.getElementById('game-title').textContent = GAME_TITLE;
updateObjective();
game.refreshInventory();
game.refreshMuteButton();
attachInput(game);

// Capture any runtime error for the self-test report.
window.addEventListener('error', (event) => {
  const el = document.getElementById('selftest');
  if (el) el.textContent += `\nERROR ${event.message}`;
});

// The frame loop.
let lastTime = performance.now();
function loop(nowMs) {
  const dtSeconds = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  renderFrame(game, nowMs, dtSeconds);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Modes from the URL.
const shot = params.get('shot');
if (shot) {
  applyShotPreset(game, shot);
} else if (params.get('selftest') === '1') {
  // Let the first frame paint, then play through the whole game.
  setTimeout(() => runSelfTest(game), 400);
} else {
  setTimeout(() => showIntroDialogue(game), 600);
}

// Expose the game for debugging in the console.
window.__game = game;
