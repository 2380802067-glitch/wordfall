// Keyboard and mouse input for Wordfall: clicking tiles, typing letters
// to pick matching tiles, Enter to spell, Esc to clear, R to restart.
import { PHASE } from "./game.js";

export function wireInput(game) {
  const well = document.getElementById("well");

  well.addEventListener("click", (event) => {
    const cell = event.target.closest(".cell");
    if (!cell || !cell.dataset.row) return;
    game.toggleTile(Number(cell.dataset.row), Number(cell.dataset.col));
  });

  document.getElementById("btn-spell").addEventListener("click", () => game.submitWord());
  document.getElementById("btn-clear").addEventListener("click", () => {
    game.clearSelection();
    game.setMessage("Selection cleared.", "info");
    game.emit();
  });
  document.getElementById("btn-help").addEventListener("click", () => {
    if (game.phase === PHASE.PLAYING) {
      game.stopTimers();
      game.phase = PHASE.HOWTO;
      game.emit();
    }
  });
  const soundBtn = document.getElementById("btn-sound");
  soundBtn.addEventListener("click", () => {
    game.sounds.enabled = !game.sounds.enabled;
    soundBtn.textContent = game.sounds.enabled ? "🔊 Sound on" : "🔇 Sound off";
    if (game.sounds.enabled) game.sounds.click();
  });

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.phase === PHASE.TITLE || game.phase === PHASE.HOWTO) {
      if (key === "Enter" || key === " ") {
        event.preventDefault();
        game.start();
      }
      return;
    }
    if (game.phase === PHASE.OVER) {
      if (key === "r" || key === "R" || key === "Enter") game.start();
      return;
    }
    if (game.phase !== PHASE.PLAYING) return;
    if (key === "Enter") {
      event.preventDefault();
      game.submitWord();
    } else if (key === "Escape") {
      game.clearSelection();
      game.setMessage("Selection cleared.", "info");
      game.emit();
    } else if (key === "Backspace") {
      event.preventDefault();
      game.selection = game.selection.slice(0, -1);
      game.emit();
    } else if (/^[a-zA-Z]$/.test(key)) {
      game.selectLetter(key.toUpperCase());
    }
  });
}
