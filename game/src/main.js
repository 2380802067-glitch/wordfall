// Wordfall bootstrap: build the game, wire input, show the title screen.
// ?shot=title|howto|play|end renders a deterministic demo scene instead,
// used for the entry's screenshots.
import { Game } from "./game.js";
import { Renderer } from "./render.js";
import { wireInput } from "./input.js";
import { applyShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

const game = new Game(20261203);
const renderer = new Renderer(game);
game.onChange = () => renderer.render();
wireInput(game);

if (shot) {
  applyShot(game, shot);
} else {
  game.board.seed(14);
  renderer.render();
}

// Expose for headless play-testing via CDP.
window.__wordfall = game;
