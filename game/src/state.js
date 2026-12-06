// state.js — the single source of truth for a play session: which scene
// the player is in, where the keeper stands, what the inventory holds, and
// which story flags are set. Nothing else in the game mutates these directly.
import { GROUND_Y, LAMP_ROOM_FLOOR_Y } from './config.js';

export function createInitialState() {
  return {
    scene: 'cliff', // 'cliff' | 'lamp'
    keeper: { x: 300, y: GROUND_Y, facing: 1, walking: false },
    walkTarget: null, // {x, afterArrive} | null
    inventory: [], // item ids, in pickup order
    selectedItem: null, // item id the player is holding up to use
    flags: {
      hasOil: false,
      hasMatches: false,
      hasKey: false,
      doorUnlocked: false,
      lampFilled: false,
      lampLit: false,
      metSailor: false,
      metCat: false,
      won: false,
    },
    // Where the cat is: 'cliff' (by the boat) or 'lamp' (curled by the lamp).
    catScene: 'cliff',
    catX: 344, // the cat's spot on the cliff; shots may move it into view
    dialogue: null, // {speaker, text} currently shown, or null
    dialogueQueue: [],
    startedAt: Date.now(),
    stepsTaken: 0,
    showHotspotLabels: false, // H key / shot mode turns the labels on
    muted: false,
    shotMode: null, // 'cover' | 'dialogue' | 'puzzle' | 'ending' | null
  };
}

export function floorYForScene(scene) {
  return scene === 'lamp' ? LAMP_ROOM_FLOOR_Y : GROUND_Y;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}

export function resetGame(state) {
  const fresh = createInitialState();
  fresh.shotMode = state.shotMode;
  Object.keys(fresh).forEach((key) => {
    state[key] = fresh[key];
  });
}
