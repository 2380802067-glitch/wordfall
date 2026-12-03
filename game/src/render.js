// Renders the game state into the DOM: the letter well, the HUD panel,
// the feedback line, and the title / how-to / results overlay screens.
import { COLS, ROWS, PHASE, GOAL_SCORE } from "./game.js";

const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export class Renderer {
  constructor(game) {
    this.game = game;
    this.well = document.getElementById("well");
    this.cells = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const div = document.createElement("div");
        div.className = "cell";
        div.dataset.row = row;
        div.dataset.col = col;
        this.well.appendChild(div);
        this.cells.push(div);
      }
    }
    this.overlay = document.getElementById("overlay");
    this.card = document.getElementById("overlay-card");
    this.lastPoppedAt = 0;
  }

  render() {
    this.renderWell();
    this.renderHud();
    this.renderOverlay();
  }

  renderWell() {
    const g = this.game;
    const selected = g.selectedKeys();
    const orderOf = new Map(g.selection.map((s, i) => [`${s.row},${s.col}`, i + 1]));
    for (let i = 0; i < this.cells.length; i++) {
      const cell = this.cells[i];
      const row = Math.floor(i / COLS);
      const col = i % COLS;
      const letter = g.board.letterAt(row, col);
      const key = `${row},${col}`;
      cell.classList.remove("tile", "vowel", "selected", "shake");
      cell.innerHTML = "";
      if (letter) {
        cell.classList.add("tile");
        if (VOWELS.has(letter)) cell.classList.add("vowel");
        cell.textContent = letter;
        if (selected.has(key)) {
          cell.classList.add("selected");
          const badge = document.createElement("span");
          badge.className = "order";
          badge.textContent = orderOf.get(key);
          cell.appendChild(badge);
        }
        if (g.shakeAt && Date.now() - g.shakeAt < 350 && selected.has(key)) {
          cell.classList.add("shake");
        }
      } else {
        cell.textContent = "";
      }
    }
  }

  renderHud() {
    const g = this.game;
    document.getElementById("score").textContent = g.score;
    document.getElementById("goal").textContent = `goal ${GOAL_SCORE}`;
    const timeEl = document.getElementById("time");
    timeEl.textContent = g.timeText();
    timeEl.parentElement.classList.toggle("hot", g.secondsLeft <= 10 && g.phase === "playing");
    document.getElementById("combo").textContent = `×${Math.max(1, g.combo >= 3 ? 2 : 1)}`;
    document.getElementById("combo-note").textContent =
      g.combo >= 3 ? `${g.combo} in a row — double points!` : g.combo > 0 ? `${g.combo} in a row` : "spell in a row";
    document.getElementById("level-note").textContent =
      `Level ${g.level} · rain every ${(g.rainIntervalMs() / 1000).toFixed(1)}s`;

    const wordEl = document.getElementById("current-word");
    wordEl.innerHTML = "";
    const word = g.currentWord();
    if (!word) {
      const ph = document.createElement("span");
      ph.className = "placeholder";
      ph.textContent = "click letters in the well…";
      wordEl.appendChild(ph);
    } else {
      for (const ch of word) {
        const s = document.createElement("span");
        s.className = "wletter";
        s.textContent = ch;
        wordEl.appendChild(s);
      }
    }

    const fb = document.getElementById("feedback");
    fb.textContent = g.message.text;
    fb.className = g.message.kind;

    const list = document.getElementById("found-list");
    list.innerHTML = "";
    document.getElementById("found-count").textContent = g.found.length;
    if (!g.found.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "No words yet — the rain waits for no one.";
      list.appendChild(li);
    } else {
      for (const f of g.found.slice(-12)) {
        const li = document.createElement("li");
        li.textContent = f.word;
        const pts = document.createElement("b");
        pts.textContent = `+${f.points}`;
        li.appendChild(pts);
        list.appendChild(li);
      }
    }
  }

  renderOverlay() {
    const g = this.game;
    if (g.phase === PHASE.PLAYING) {
      this.overlay.classList.add("hidden");
      return;
    }
    this.overlay.classList.remove("hidden");
    if (g.phase === PHASE.TITLE) this.card.innerHTML = this.titleHtml();
    else if (g.phase === PHASE.HOWTO) this.card.innerHTML = this.howtoHtml();
    else if (g.phase === PHASE.OVER) this.card.innerHTML = this.endHtml();
    this.wireOverlayButtons();
  }

  titleHtml() {
    return `
      <h1>💧 WORDFALL</h1>
      <p class="sub">Letters rain. Words save you.</p>
      <ul class="rules">
        <li>🌧️ <b>Letters rain</b> into the well, faster as the clock runs down.</li>
        <li>👆 <b>Click letters in order</b> to spell a word of 3+ letters, then hit <b>SPELL IT!</b></li>
        <li>💥 A real word <b>pops its tiles</b> — the pile drops and you score <b>length² × 10</b> points.</li>
        <li>🔥 Spell <b>3 words in a row</b> without a miss and every word scores <b>double</b>.</li>
        <li>🏆 Reach <b>${GOAL_SCORE} points in 2 minutes</b> to win — but if the pile crosses the <b>danger line</b>, it's over.</li>
      </ul>
      <p class="keys"><kbd>Click</kbd> pick a letter &nbsp; <kbd>A–Z</kbd> type a letter &nbsp; <kbd>Enter</kbd> spell it &nbsp; <kbd>Esc</kbd> clear</p>
      <button class="cta" data-action="start">▶ START PLAYING</button>
      <button class="cta secondary" data-action="howto">How to play</button>`;
  }

  howtoHtml() {
    return `
      <h2>❓ HOW TO PLAY</h2>
      <p class="sub">The twist: the letters never stop falling.</p>
      <ul class="rules">
        <li><b>1 · Rain.</b> A new letter drops into a random column every second or two. The well fills from the bottom up.</li>
        <li><b>2 · Spell.</b> Click tiles in the order you want them — the number on each tile shows its place in your word. Vowels are blue, consonants are gold.</li>
        <li><b>3 · Pop.</b> Press <b>Enter</b> or <b>SPELL IT!</b> A real word pops its tiles, the pile collapses down, and you score <b>length² × 10</b>.</li>
        <li><b>4 · Combo.</b> Three good words in a row doubles every score. One bad guess breaks the streak.</li>
        <li><b>5 · Win or lose.</b> Score <b>${GOAL_SCORE}+ in 2:00</b> to win. If any column reaches the top row, the flood wins.</li>
        <li><b>Tip:</b> long words clear the most tiles — a 6-letter word drops the pile by six.</li>
      </ul>
      <p class="keys"><kbd>Click</kbd> pick a letter &nbsp; <kbd>A–Z</kbd> type a letter &nbsp; <kbd>Enter</kbd> spell it &nbsp; <kbd>Esc</kbd> clear &nbsp; <kbd>Backspace</kbd> undo last letter</p>
      <button class="cta" data-action="start">▶ PLAY NOW</button>
      <button class="cta secondary" data-action="back">Back</button>`;
  }

  endHtml() {
    const g = this.game;
    const badge = g.won
      ? `<div class="win-badge">🏆 YOU BEAT THE RAIN!</div>`
      : `<div class="lose-badge">🌊 THE RAIN WON THIS TIME</div>`;
    const best = g.bestWord
      ? `<p class="best-word">Best word: <b>${g.bestWord}</b> (${g.bestWord.length} letters)</p>`
      : `<p class="best-word">No words found — the well filled up fast!</p>`;
    return `
      <h2>${g.won ? "☀️ ROUND COMPLETE" : "☔ ROUND OVER"}</h2>
      ${badge}
      <div class="big-score">${g.score}</div>
      <p class="sub">${g.endReason || ""} Goal was ${GOAL_SCORE} points in 2:00.</p>
      <div class="result-grid">
        <div class="stat"><label>WORDS FOUND</label><b>${g.found.length}</b><small>spelled &amp; popped</small></div>
        <div class="stat"><label>BEST STREAK</label><b>×${Math.max(1, g.combo >= 3 ? 2 : 1)}</b><small>combo multiplier</small></div>
        <div class="stat"><label>TILES POPPED</label><b>${g.found.reduce((n, f) => n + f.word.length, 0)}</b><small>letters cleared</small></div>
      </div>
      ${best}
      <p class="keys">Press <kbd>R</kbd> or click below to play again — a fresh rain, a fresh well.</p>
      <button class="cta" data-action="start">↻ PLAY AGAIN</button>`;
  }

  wireOverlayButtons() {
    const g = this.game;
    this.card.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "start") {
          g.start();
        } else if (action === "howto") {
          g.phase = PHASE.HOWTO;
          g.emit();
        } else if (action === "back") {
          g.phase = PHASE.TITLE;
          g.emit();
        }
      });
    });
  }
}
