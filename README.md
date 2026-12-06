# Penjaga Lentera Terakhir

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/stickmouse-hub/penjaga-lentera-terakhir/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/stickmouse-hub/penjaga-lentera-terakhir/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

Entry for the make.fun bounty **"Make the best point and click game"**
(`best-point-and-click-game-20261206-2000`, $100 USDC, 50 places paid, ends 8 Dec 2026 03:00 WIB).

A complete, original point-and-click adventure in Bahasa Indonesia, played
offline in a desktop browser from static files. No libraries, no network
requests, all art painted in code on canvas, all sound synthesized with
WebAudio.

## The story

Dusk on Pulau Karang. A storm is coming tonight, and Arka, keeper of the
island's last lighthouse, must light the great lamp before dark — or the
fishing boats will never find their way home. His cat Mochi and Pak Darto,
a stranded fisherman, help him get there.

## How to play

```sh
# serve game/ locally, then open http://localhost:8080
node serve.ts
```

- **Click the ground** — Arka walks there.
- **Click a person or object** — Arka walks over, then talks, takes, or uses it.
- **Click an item in your inventory** — then click where to use it.
- **1–3** pick an inventory item · **Esc** put an item down · **H** show every
  hotspot label · **M** mute.

## The puzzle chain

1. Take the **oil can** from the crate.
2. Take the **box of matches** from the bench.
3. Talk to **Pak Darto** — he remembers the keeper's father, and hands over
   the **brass key** to the lamp room.
4. Use the **brass key** on the lighthouse door and climb up.
5. Pour the **oil** into the great lamp.
6. Strike a **match** — the Last Lantern lights, the storm breaks, and the
   boats come home.

Wrong combinations are answered with story reasons, not silence: matches
refuse an empty lamp, the door refuses anything but its key, and both NPCs
change what they say as the story moves — Pak Darto cheers when the lamp
lights, and Mochi curls up beside its warmth.

## Structure

```
game/
  index.html        the page: canvas, dialogue box, inventory strip
  styles.css        the frame around the painted canvas
  src/
    config.js       constants, palette, dialogue lines, puzzle chain
    state.js        the single source of truth for a play session
    paint.js        every picture: sky, sea, lighthouse, characters, lamp
    scenes.js       hotspots and what each one does, per room
    dialogue.js     the dialogue box
    inventory.js    the inventory strip and its hand-drawn icons
    input.js        mouse + keyboard: hover, walk-to, use
    walk.js         the keeper's walk
    render.js       one frame: scene, characters, hotspot glints
    audio.js        WebAudio: wind bed, clicks, chimes, the lamp igniting
    selftest.js     scripted playthrough (?selftest=1)
    shots.js        screenshot states (?shot=cover|dialogue|puzzle|ending)
    main.js         bootstrap and the frame loop
main.ts             the entry program: copies game/ + screenshots/ to /output
                    and writes /output/dossier.json
vendor/
  makefun-game.ts   the kit's dossier library, unchanged
screenshots/       4 real renders of the game in headless Chrome
```

## Self-test

```sh
# serves game/ on :8123, then runs the scripted playthrough in headless Chrome
python3 -m http.server 8123 --directory game
google-chrome --headless=new --dump-dom \
  "http://localhost:8123/index.html?selftest=1" | grep SELFTEST
# -> SELFTEST PASS (23 checks: full puzzle chain, win state, ending screen)
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game/, out/screenshots/ and out/dossier.json; run it twice —
# both runs produce byte-identical output.
```

## License

MIT — see [LICENSE](LICENSE).
