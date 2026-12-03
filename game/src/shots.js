// Deterministic demo scenes for screenshots (?shot=title|howto|play|end).
// Each scene seeds the well with a fixed layout so the screenshots are
// stable, readable renders of the real game — no mockups, no fake DOM.
import { PHASE, GOAL_SCORE } from "./game.js";
import { Board } from "./board.js";

function placeLetters(game, rows) {
  // rows: array of strings, top row first; "." means empty.
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch !== ".") game.board.grid[r][c] = ch;
    }
  }
}

const PLAY_BOARD = [
  ".......",
  ".......",
  ".......",
  "....R..",
  "T..A...",
  "R.E.I..",
  "A.P.NB.",
  "I.L.NOW",
  "N.S.TAR",
];

const END_BOARD = [
  ".......",
  ".......",
  ".......",
  "..Q....",
  "Z...J..",
  ".X..K..",
  "Q..Z...",
  "J.X.K.Q",
  "Z.Q.J.X",
];

export function applyShot(game, shot) {
  game.stopTimers();
  if (shot === "title") {
    game.phase = PHASE.TITLE;
    game.board.seed(14);
  } else if (shot === "howto") {
    game.phase = PHASE.HOWTO;
    game.board.seed(14);
  } else if (shot === "play") {
    game.phase = PHASE.PLAYING;
    game.board = new Board(game.rng);
    placeLetters(game, PLAY_BOARD);
    // The player has picked R-A-I-N-B-O-W across the well.
    game.selection = [
      { row: 3, col: 4, letter: "R" },
      { row: 4, col: 3, letter: "A" },
      { row: 5, col: 4, letter: "I" },
      { row: 6, col: 4, letter: "N" },
      { row: 6, col: 5, letter: "B" },
      { row: 7, col: 5, letter: "O" },
      { row: 7, col: 6, letter: "W" },
    ];
    game.score = 320;
    game.combo = 3;
    game.secondsLeft = 83;
    game.elapsed = 37;
    game.level = 1;
    game.found = [
      { word: "RAIN", points: 160 },
      { word: "STAR", points: 160 },
    ];
    game.bestWord = "RAIN";
    game.setMessage("RAINBOW is ready — press Enter to pop 7 tiles!", "good");
  } else if (shot === "end") {
    game.phase = PHASE.OVER;
    game.board = new Board(game.rng);
    placeLetters(game, END_BOARD);
    game.score = 1300;
    game.combo = 4;
    game.secondsLeft = 0;
    game.won = true;
    game.endReason = "Time! You beat the goal — the well is yours.";
    game.found = [
      { word: "RAIN", points: 160 },
      { word: "STAR", points: 160 },
      { word: "RAINBOW", points: 980 },
    ];
    game.bestWord = "RAINBOW";
  }
  game.emit();
}
