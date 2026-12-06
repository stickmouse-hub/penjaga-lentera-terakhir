// selftest.js — a scripted playthrough that drives the real hotspot handlers
// (no shortcuts through the puzzle logic): take oil, take matches, talk to
// the sailor, unlock the door, fill the lamp, light the lamp. It writes
// PASS/FAIL into document.title and into #selftest, so a headless browser
// run can prove the game is completable end to end.
import { hotspotsForScene } from './scenes.js';
import { teleportKeeper } from './walk.js';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findHotspot(game, id) {
  return hotspotsForScene(game.state.scene, game.state).find((h) => h.id === id);
}

function useHotspotNow(game, id, withItem) {
  const hotspot = findHotspot(game, id);
  if (!hotspot) throw new Error(`hotspot ${id} not found in scene ${game.state.scene}`);
  teleportKeeper(game.state, hotspot.walkTo.x);
  game.state.selectedItem = withItem || null;
  hotspot.onUse(game);
  game.state.selectedItem = null;
  game.refreshInventory();
}

export async function runSelfTest(game) {
  const results = [];
  const check = (name, ok) => {
    results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    if (!ok) throw new Error(name);
  };
  const report = (status) => {
    const text = `SELFTEST ${status}\n${results.join('\n')}`;
    const el = document.getElementById('selftest');
    if (el) el.textContent = text;
    document.title = `SELFTEST ${status}`;
  };
  try {
    const { state } = game;
    check('starts on the cliff scene', state.scene === 'cliff');
    check('starts with an empty inventory', state.inventory.length === 0);

    useHotspotNow(game, 'oilCan');
    check('oil can picked up', state.flags.hasOil && state.inventory.includes('oil'));
    useHotspotNow(game, 'matchbox');
    check('matches picked up', state.flags.hasMatches && state.inventory.includes('matches'));

    useHotspotNow(game, 'sailor');
    check('sailor gives the brass key', state.flags.hasKey && state.inventory.includes('brassKey'));
    check('sailor remembers the meeting', state.flags.metSailor === true);

    useHotspotNow(game, 'door', 'brassKey');
    check('door unlocks with the brass key', state.flags.doorUnlocked === true);
    game.goToScene('lamp');
    check('keeper enters the lamp room', state.scene === 'lamp');

    // The wrong order must be refused with a story reason, not a silent fail.
    useHotspotNow(game, 'lamp', 'matches');
    check('matches alone cannot light an empty lamp', state.flags.lampLit === false);

    useHotspotNow(game, 'lamp', 'oil');
    check('oil fills the lamp', state.flags.lampFilled === true);
    useHotspotNow(game, 'lamp', 'matches');
    check('matches light the filled lamp', state.flags.lampLit === true);
    check('win flag is set', state.flags.won === true);
    check('cat curls up by the lit lamp', state.catScene === 'lamp');

    game.showEnding();
    await sleep(50);
    check('ending screen appears', document.getElementById('ending-overlay').classList.contains('visible'));

    // Every hotspot in both scenes is inside the canvas and clickable.
    for (const scene of ['cliff', 'lamp']) {
      game.goToScene(scene);
      for (const h of hotspotsForScene(scene, state)) {
        const inside =
          h.rect.x >= 0 && h.rect.y >= 0 &&
          h.rect.x + h.rect.w <= 1280 && h.rect.y + h.rect.h <= 720;
        check(`hotspot ${h.id} inside the canvas`, inside);
      }
    }
    report('PASS');
  } catch (err) {
    results.push(`FAIL ${err.message}`);
    report('FAIL');
  }
}
