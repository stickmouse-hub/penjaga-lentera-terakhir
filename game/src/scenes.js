// scenes.js — what can be clicked in each room, where it is, where the
// keeper walks to use it, and what happens. The puzzle lives here: every
// hotspot's look, take, talk and use answers come from the story state.
import { LINES } from './config.js';
import {
  addItem,
  hasItem,
  setFlag,
} from './state.js';
import {
  playPickupChime,
  playDoorCreak,
  playLampIgnite,
  playMeow,
  playWrongThud,
} from './audio.js';

// A hotspot: a clickable rectangle on the canvas, a label for the cursor,
// a glint point for the pulsing marker, a walk-to point, and handlers.
export function hotspotsForScene(scene, state) {
  if (scene === 'cliff') return cliffHotspots(state);
  return lampRoomHotspots(state);
}

function cliffHotspots(state) {
  const list = [];
  if (!state.flags.hasOil) {
    list.push({
      id: 'oilCan',
      label: 'Kaleng Minyak',
      rect: { x: 604, y: 478, w: 84, h: 84 },
      glint: { x: 646, y: 500 },
      walkTo: { x: 640, y: 560 },
      onUse: (game) => takeItem(game, 'oil', 'hasOil', LINES.oilTake),
      onLook: (game) => game.showDialogue(LINES.oilLook),
    });
  }
  if (!state.flags.hasMatches) {
    list.push({
      id: 'matchbox',
      label: 'Kotak Korek',
      rect: { x: 786, y: 496, w: 100, h: 66 },
      glint: { x: 836, y: 516 },
      walkTo: { x: 830, y: 560 },
      onUse: (game) => takeItem(game, 'matches', 'hasMatches', LINES.matchesTake),
      onLook: (game) => game.showDialogue(LINES.matchesLook),
    });
  }
  list.push({
    id: 'sailor',
    label: 'Pak Darto',
    rect: { x: 96, y: 440, w: 150, h: 130 },
    glint: { x: 170, y: 470 },
    walkTo: { x: 260, y: 560 },
    onUse: (game) => talkToSailor(game),
    onLook: (game) => talkToSailor(game),
  });
  list.push({
    id: 'cat',
    label: 'Mochi si Kucing',
    rect: { x: state.catX - 44, y: 500, w: 90, h: 70 },
    glint: { x: state.catX, y: 516 },
    walkTo: { x: state.catX - 14, y: 560 },
    onUse: (game) => petTheCat(game),
    onLook: (game) => petTheCat(game),
  });
  list.push({
    id: 'door',
    label: state.flags.doorUnlocked ? 'Pintu Mercusuar (terbuka)' : 'Pintu Mercusuar',
    rect: { x: 1050, y: 440, w: 70, h: 122 },
    glint: { x: 1085, y: 470 },
    walkTo: { x: 1040, y: 560 },
    onUse: (game) => tryDoor(game),
    onLook: (game) =>
      game.showDialogue(
        state.flags.doorUnlocked ? LINES.walkToDoor : LINES.doorLocked,
      ),
  });
  list.push({
    id: 'lighthouse',
    label: 'Mercusuar',
    rect: { x: 1000, y: 120, w: 170, h: 330 },
    glint: { x: 1080, y: 200 },
    walkTo: { x: 980, y: 560 },
    onUse: (game) => game.showDialogue(LINES.windowLook),
    onLook: (game) =>
      game.showDialogue({
        speaker: 'Arka',
        text: 'Mercusuar Pulau Karang — sudah berdiri sejak kakekku muda. Lampunya yang terakhir masih bisa menyala, kalau aku cepat.',
      }),
  });
  return list;
}

function lampRoomHotspots(state) {
  const list = [
    {
      id: 'lamp',
      label: state.flags.lampLit
        ? 'Lentera (menyala!)'
        : state.flags.lampFilled
          ? 'Lentera (terisi)'
          : 'Lentera',
      rect: { x: 730, y: 190, w: 180, h: 370 },
      glint: { x: 820, y: 290 },
      walkTo: { x: 760, y: 600 },
      onUse: (game) => useOnLamp(game, null),
      onLook: (game) =>
        game.showDialogue(
          state.flags.lampLit
            ? LINES.lampLit
            : state.flags.lampFilled
              ? LINES.lampLookFilled
              : LINES.lampLookEmpty,
        ),
    },
    {
      id: 'crank',
      label: 'Engkol Lensa',
      rect: { x: 1100, y: 260, w: 90, h: 110 },
      glint: { x: 1140, y: 300 },
      walkTo: { x: 1080, y: 600 },
      onUse: (game) => game.showDialogue(LINES.crankLook),
      onLook: (game) => game.showDialogue(LINES.crankLook),
    },
    {
      id: 'window',
      label: 'Jendela Badai',
      rect: { x: 150, y: 100, w: 300, h: 300 },
      glint: { x: 300, y: 140 },
      walkTo: { x: 330, y: 600 },
      onUse: (game) => game.showDialogue(LINES.windowLook),
      onLook: (game) => game.showDialogue(LINES.windowLook),
    },
    {
      id: 'stairs',
      label: 'Tangga Turun',
      rect: { x: 40, y: 480, w: 150, h: 130 },
      glint: { x: 115, y: 500 },
      walkTo: { x: 120, y: 600 },
      onUse: (game) => game.goToScene('cliff'),
      onLook: (game) =>
        game.showDialogue({
          speaker: 'Arka',
          text: 'Tangga batu turun ke tebing. Di luar, Pak Darto menunggu kabar.',
        }),
    },
  ];
  if (state.flags.lampLit && state.catScene === 'lamp') {
    list.push({
      id: 'catLamp',
      label: 'Mochi',
      rect: { x: 900, y: 540, w: 90, h: 70 },
      glint: { x: 944, y: 556 },
      walkTo: { x: 920, y: 600 },
      onUse: (game) => game.showDialogue(LINES.catAfterLamp),
      onLook: (game) => game.showDialogue(LINES.catAfterLamp),
    });
  }
  return list;
}

// ---- the story's verbs -----------------------------------------------------

function takeItem(game, itemId, flag, line) {
  const { state } = game;
  addItem(state, itemId);
  setFlag(state, flag);
  playPickupChime();
  game.showDialogue(line);
  game.refreshInventory();
}

function talkToSailor(game) {
  const { state } = game;
  if (state.flags.lampLit) {
    game.showDialogue(LINES.sailorAfterLamp);
    return;
  }
  if (!state.flags.metSailor) {
    setFlag(state, 'metSailor');
    game.showDialogue(LINES.sailorFirst);
    // He hands over the brass key with the first talk — the story's turn.
    if (!hasItem(state, 'brassKey')) {
      addItem(state, 'brassKey');
      setFlag(state, 'hasKey');
      game.refreshInventory();
    }
    playPickupChime();
    return;
  }
  game.showDialogue(LINES.sailorAfterKey);
}

function petTheCat(game) {
  const { state } = game;
  playMeow();
  if (state.flags.lampLit) {
    game.showDialogue(LINES.catAfterLamp);
    return;
  }
  if (!state.flags.metCat) {
    setFlag(state, 'metCat');
    game.showDialogue(LINES.catFirst);
    return;
  }
  game.showDialogue({
    speaker: 'Mochi',
    text: 'Meong! (Mochi mengikutimu selangkah, ekornya tegak — dia tidak mau ketinggalan.)',
  });
}

function tryDoor(game) {
  const { state } = game;
  if (state.flags.doorUnlocked) {
    playDoorCreak();
    game.goToScene('lamp');
    return;
  }
  if (state.selectedItem === 'brassKey') {
    setFlag(state, 'doorUnlocked');
    playDoorCreak();
    game.showDialogue(LINES.doorUnlocked);
    game.refreshInventory();
    // A beat later the keeper steps inside on his own.
    setTimeout(() => game.goToScene('lamp'), 1400);
    return;
  }
  if (state.selectedItem) {
    playWrongThud();
    game.showDialogue(LINES.wrongItemOnDoor);
    return;
  }
  playWrongThud();
  game.showDialogue(LINES.doorLocked);
}

// Using something (or nothing) on the great lamp.
function useOnLamp(game, _unused) {
  const { state } = game;
  const item = state.selectedItem;
  if (state.flags.lampLit) {
    game.showDialogue(LINES.lampLit);
    return;
  }
  if (item === 'oil' && !state.flags.lampFilled) {
    setFlag(state, 'lampFilled');
    playPickupChime();
    game.showDialogue(LINES.lampOilPoured);
    game.refreshInventory();
    return;
  }
  if (item === 'matches') {
    if (!state.flags.lampFilled) {
      playWrongThud();
      game.showDialogue(LINES.lampMatchesTooSoon);
      return;
    }
    setFlag(state, 'lampLit');
    setFlag(state, 'won');
    state.catScene = 'lamp';
    playLampIgnite();
    game.showDialogue(LINES.lampLit);
    game.refreshInventory();
    setTimeout(() => game.showEnding(), 1800);
    return;
  }
  if (item) {
    playWrongThud();
    game.showDialogue(LINES.wrongItemOnLamp);
    return;
  }
  game.showDialogue(
    state.flags.lampFilled ? LINES.lampLookFilled : LINES.lampLookEmpty,
  );
}
