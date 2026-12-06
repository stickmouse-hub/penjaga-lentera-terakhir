// shots.js — the four screenshot states, set through the game's own state
// (never by editing a picture): the cover shows the cliff at its best —
// painted scene, keeper, sailor and cat, three labelled hotspots, a dialogue
// line, and two objects in the inventory — and the other shots show the
// dialogue, the lamp puzzle and the ending.
import { LINES } from './config.js';
import { addItem, setFlag } from './state.js';
import { teleportKeeper } from './walk.js';

export function applyShotPreset(game, shot) {
  const { state } = game;
  state.shotMode = shot;
  state.showHotspotLabels = true;

  if (shot === 'cover') {
    // The cover: mid-story, two objects carried, the sailor mid-sentence.
    // The keeper stands right of the dialogue box, the cat on the boat's rim.
    addItem(state, 'oil');
    addItem(state, 'matches');
    setFlag(state, 'hasOil');
    setFlag(state, 'hasMatches');
    state.catX = 100;
    teleportKeeper(state, 1180);
    game.showDialogue(LINES.sailorFirst);
    game.refreshInventory();
    return;
  }

  if (shot === 'dialogue') {
    addItem(state, 'oil');
    setFlag(state, 'hasOil');
    state.catX = 100;
    teleportKeeper(state, 1180);
    game.showDialogue(LINES.sailorAfterKey);
    game.refreshInventory();
    return;
  }

  if (shot === 'puzzle') {
    addItem(state, 'oil');
    addItem(state, 'matches');
    addItem(state, 'brassKey');
    setFlag(state, 'hasOil');
    setFlag(state, 'hasMatches');
    setFlag(state, 'hasKey');
    setFlag(state, 'doorUnlocked');
    setFlag(state, 'lampFilled');
    game.goToScene('lamp');
    teleportKeeper(state, 180);
    state.selectedItem = 'matches';
    game.showDialogue(LINES.lampLookFilled);
    game.refreshInventory();
    return;
  }

  if (shot === 'ending') {
    addItem(state, 'oil');
    addItem(state, 'matches');
    addItem(state, 'brassKey');
    setFlag(state, 'hasOil');
    setFlag(state, 'hasMatches');
    setFlag(state, 'hasKey');
    setFlag(state, 'doorUnlocked');
    setFlag(state, 'lampFilled');
    setFlag(state, 'lampLit');
    setFlag(state, 'won');
    state.stepsTaken = 6; // the six steps of the puzzle chain
    state.catScene = 'lamp';
    game.goToScene('lamp');
    teleportKeeper(state, 180);
    game.refreshInventory();
    game.showEnding();
  }
}
