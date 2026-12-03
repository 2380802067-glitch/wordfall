// Wordfall game state: phases, scoring, combo streaks, the rain timer
// and the win/lose conditions. Rendering lives in render.js; input in
// input.js; this file only decides what happens when the player acts.
import { Board, COLS, ROWS } from "./board.js";
import { isWord } from "./words.js";
import { mulberry32 } from "./random.js";
import { SoundFX } from "./audio.js";

export const GAME_SECONDS = 120;
export const GOAL_SCORE = 400;
export const MIN_WORD = 3;

export const PHASE = { TITLE: "title", PLAYING: "playing", HOWTO: "howto", OVER: "over" };

export class Game {
  constructor(seed = (Date.now() % 2147483647) || 1) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.board = new Board(this.rng);
    this.sounds = new SoundFX();
    this.phase = PHASE.TITLE;
    this.score = 0;
    this.combo = 0; // consecutive valid words
    this.secondsLeft = GAME_SECONDS;
    this.level = 1;
    this.selection = []; // [{row, col, letter}] in click order
    this.found = []; // [{word, points}]
    this.bestWord = null;
    this.message = { text: "Spell a word of 3+ letters, then press Enter.", kind: "info" };
    this.rainTimer = null;
    this.clockTimer = null;
    this.elapsed = 0;
    this.onChange = null; // render callback
    this.onPhase = null; // overlay callback
    this.lastRainMs = this.rainIntervalMs();
  }

  rainIntervalMs() {
    // Rain speeds up as the game goes on: 1.6s, then 1.3s, then 1.0s.
    return this.level === 1 ? 1600 : this.level === 2 ? 1300 : 1000;
  }

  start() {
    this.board = new Board(this.rng);
    this.board.seed(14);
    this.score = 0;
    this.combo = 0;
    this.secondsLeft = GAME_SECONDS;
    this.level = 1;
    this.elapsed = 0;
    this.selection = [];
    this.found = [];
    this.bestWord = null;
    this.phase = PHASE.PLAYING;
    this.setMessage("Letters are falling — spell your first word!", "info");
    this.stopTimers();
    this.rainTimer = setInterval(() => this.rainTick(), this.rainIntervalMs());
    this.clockTimer = setInterval(() => this.clockTick(), 1000);
    this.emit();
  }

  stopTimers() {
    if (this.rainTimer) clearInterval(this.rainTimer);
    if (this.clockTimer) clearInterval(this.clockTimer);
    this.rainTimer = null;
    this.clockTimer = null;
  }

  rainTick() {
    if (this.phase !== PHASE.PLAYING) return;
    const placed = this.board.rainLetter();
    if (placed) this.sounds.drop();
    if (this.board.isToppedOut()) {
      this.endGame(false, "The pile crossed the danger line!");
      return;
    }
    this.emit();
  }

  clockTick() {
    if (this.phase !== PHASE.PLAYING) return;
    this.elapsed++;
    this.secondsLeft = Math.max(0, GAME_SECONDS - this.elapsed);
    const level = this.elapsed < 40 ? 1 : this.elapsed < 80 ? 2 : 3;
    if (level !== this.level) {
      this.level = level;
      clearInterval(this.rainTimer);
      this.rainTimer = setInterval(() => this.rainTick(), this.rainIntervalMs());
      this.setMessage(`Level ${level} — the rain is falling faster!`, "info");
    }
    if (this.secondsLeft <= 10 && this.secondsLeft > 0) this.sounds.tick();
    if (this.secondsLeft <= 0) {
      this.endGame(this.score >= GOAL_SCORE, this.score >= GOAL_SCORE
        ? "Time! You beat the goal — the well is yours."
        : "Time! You fell short of the goal this round.");
      return;
    }
    this.emit();
  }

  // --- selection -------------------------------------------------------
  selectedKeys() {
    return new Set(this.selection.map((s) => `${s.row},${s.col}`));
  }

  toggleTile(row, col) {
    if (this.phase !== PHASE.PLAYING) return;
    const letter = this.board.letterAt(row, col);
    if (!letter) return;
    const idx = this.selection.findIndex((s) => s.row === row && s.col === col);
    if (idx >= 0) {
      // Deselecting a tile drops every tile picked after it.
      this.selection = this.selection.slice(0, idx);
    } else {
      this.selection.push({ row, col, letter });
    }
    this.sounds.click();
    this.setMessage(this.selection.length
      ? `Keep going — ${this.selection.length} letter${this.selection.length > 1 ? "s" : ""} picked.`
      : "Spell a word of 3+ letters, then press Enter.", "info");
    this.emit();
  }

  selectLetter(letter) {
    const tile = this.board.findLetter(letter, this.selectedKeys());
    if (tile) this.toggleTile(tile.row, tile.col);
  }

  clearSelection() {
    this.selection = [];
    this.emit();
  }

  currentWord() {
    return this.selection.map((s) => s.letter).join("");
  }

  // --- spelling --------------------------------------------------------
  submitWord() {
    if (this.phase !== PHASE.PLAYING) return;
    const word = this.currentWord();
    if (word.length < MIN_WORD) {
      this.setMessage(`"${word || "…"}" is too short — words need ${MIN_WORD}+ letters.`, "bad");
      this.sounds.bad();
      this.combo = 0;
      this.emit();
      return;
    }
    if (!isWord(word)) {
      this.setMessage(`"${word}" is not in the word list — combo broken!`, "bad");
      this.sounds.bad();
      this.combo = 0;
      this.shakeSelection();
      this.emit();
      return;
    }
    const base = word.length * word.length * 10;
    this.combo += 1;
    const multiplier = this.combo >= 3 ? 2 : 1;
    const points = base * multiplier;
    this.score += points;
    this.found.push({ word, points });
    if (!this.bestWord || word.length > this.bestWord.length) this.bestWord = word;
    const cells = this.selection.slice();
    this.selection = [];
    this.board.popCells(cells);
    if (word.length >= 6 || multiplier === 2) this.sounds.great();
    else this.sounds.good();
    const praise = word.length >= 7 ? "LEGENDARY!" : word.length >= 6 ? "BRILLIANT!" : word.length >= 5 ? "GREAT WORD!" : "NICE!";
    this.setMessage(`${praise} ${word} scores ${points} points${multiplier === 2 ? " — combo ×2!" : ""} (${cells.length} tiles popped, pile drops).`, "good");
    this.emit();
  }

  shakeSelection() {
    // Rendered as a shake via a transient flag the renderer reads.
    this.shakeAt = Date.now();
  }

  endGame(won, reason) {
    this.stopTimers();
    this.phase = PHASE.OVER;
    this.endReason = reason;
    this.won = won;
    if (won) this.sounds.win();
    else this.sounds.lose();
    this.emit();
    if (this.onPhase) this.onPhase();
  }

  setMessage(text, kind) {
    this.message = { text, kind };
  }

  emit() {
    if (this.onChange) this.onChange();
  }

  // --- helpers for the HUD ---------------------------------------------
  timeText() {
    const m = Math.floor(this.secondsLeft / 60);
    const s = this.secondsLeft % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  static praiseFor(word) {
    if (word.length >= 7) return "LEGENDARY";
    if (word.length >= 6) return "BRILLIANT";
    if (word.length >= 5) return "GREAT";
    return "NICE";
  }
}

// Re-export board size for renderers that import from here.
export { COLS, ROWS };
