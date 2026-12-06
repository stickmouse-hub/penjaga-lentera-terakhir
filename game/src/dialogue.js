// dialogue.js — the dialogue box: one line at a time, speaker name on top,
// click or Enter to continue. The box is DOM (crisp text in screenshots)
// while the scene stays on canvas.
import { LINES } from './config.js';

export function createDialogueBox(document) {
  const box = document.getElementById('dialogue-box');
  const speakerEl = document.getElementById('dialogue-speaker');
  const textEl = document.getElementById('dialogue-text');
  const hintEl = document.getElementById('dialogue-hint');
  return {
    show(state, line) {
      state.dialogue = line;
      speakerEl.textContent = line.speaker;
      textEl.textContent = line.text;
      hintEl.textContent = 'Klik / Enter untuk lanjut';
      box.classList.add('visible');
    },
    hide(state) {
      state.dialogue = null;
      box.classList.remove('visible');
    },
    isVisible() {
      return box.classList.contains('visible');
    },
  };
}

export function showIntroDialogue(game) {
  game.showDialogue(LINES.intro);
}
