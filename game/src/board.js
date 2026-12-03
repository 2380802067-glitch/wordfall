// The letter well: a grid of columns into which letters rain.
// Rows are counted from the top (row 0) down to the floor.
// A column fills from the bottom up; when any column reaches row 0
// the pile has crossed the danger line and the game is over.
import { randomLetter } from "./words.js";

export const COLS = 7;
export const ROWS = 9;

export class Board {
  constructor(rng) {
    this.rng = rng;
    // grid[row][col] holds a letter string or null.
    this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.justDropped = []; // [row, col] of the newest tile, for animation
  }

  // Drop one letter into the lowest free cell of a random column.
  // Returns the placed cell {row, col, letter} or null when full.
  rainLetter() {
    const order = [];
    for (let c = 0; c < COLS; c++) order.push(c);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const col of order) {
      for (let row = ROWS - 1; row >= 0; row--) {
        if (!this.grid[row][col]) {
          const letter = randomLetter(this.rng);
          this.grid[row][col] = letter;
          this.justDropped = [{ row, col }];
          return { row, col, letter };
        }
      }
    }
    return null;
  }

  // Seed the well with a starting scatter of letters.
  seed(count) {
    for (let i = 0; i < count; i++) this.rainLetter();
    this.justDropped = [];
  }

  letterAt(row, col) {
    return this.grid[row][col];
  }

  // Remove the given cells, then let every column collapse downward.
  popCells(cells) {
    for (const { row, col } of cells) this.grid[row][col] = null;
    for (let col = 0; col < COLS; col++) {
      let write = ROWS - 1;
      for (let row = ROWS - 1; row >= 0; row--) {
        if (this.grid[row][col]) {
          this.grid[write][col] = this.grid[row][col];
          if (write !== row) this.grid[row][col] = null;
          write--;
        }
      }
    }
  }

  // Highest occupied row in the whole well (ROWS when empty).
  topRow() {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (this.grid[row][col]) return row;
      }
    }
    return ROWS;
  }

  // True when the pile has reached the top row.
  isToppedOut() {
    return this.topRow() <= 0;
  }

  tileCount() {
    let n = 0;
    for (const row of this.grid) for (const cell of row) if (cell) n++;
    return n;
  }

  // All currently occupied cells, as {row, col, letter}.
  allTiles() {
    const out = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (this.grid[row][col]) out.push({ row, col, letter: this.grid[row][col] });
      }
    }
    return out;
  }

  // Find the first unselected tile carrying this letter (for keyboard play).
  findLetter(letter, selectedKeys) {
    for (let row = ROWS - 1; row >= 0; row--) {
      for (let col = 0; col < COLS; col++) {
        const key = `${row},${col}`;
        if (this.grid[row][col] === letter && !selectedKeys.has(key)) {
          return { row, col, letter };
        }
      }
    }
    return null;
  }
}
