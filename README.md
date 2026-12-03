# Wordfall

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/2380802067-glitch/wordfall/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/2380802067-glitch/wordfall/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordfall** is a word game with a twist: letters rain into a well and never stop falling — you spell words by clicking letters in order, and every real word pops its tiles, drops the pile, and scores. Reach 400 points in 2 minutes to win; if the pile crosses the danger line, the rain wins. Built for the make.fun "Build a Word Game People Want to Play" bounty.

## How to play

1. **Rain.** A new letter drops into a random column every second or two. The well fills from the bottom up, and the rain speeds up as the clock runs down.
2. **Spell.** Click tiles in the order you want them — the number on each tile shows its place in your word. Vowels are blue, consonants are gold. You can also type letters on the keyboard.
3. **Pop.** Press Enter or **SPELL IT!** A real word pops its tiles, the pile collapses down, and you score **length² × 10** points.
4. **Combo.** Three good words in a row doubles every score. One bad guess breaks the streak.
5. **Win or lose.** Score **400+ in 2:00** to win. If any column reaches the top row, the flood wins.

## Run it locally

```sh
node serve.ts
# then open http://127.0.0.1:8901/ in desktop Chrome
```

No install, no build step, no network — the game is plain static files under `game/`. Keyboard: `A–Z` pick a letter, `Enter` spell it, `Backspace` undo the last letter, `Esc` clear, `R` play again.

Deterministic demo scenes for screenshots: `?shot=title`, `?shot=howto`, `?shot=play`, `?shot=end`.

## Files

- `game/index.html` + `game/styles.css` — page and look
- `game/src/main.js` — bootstrap
- `game/src/game.js` — phases, scoring, combo, timer, win/lose
- `game/src/board.js` — the letter well: rain, popping, gravity
- `game/src/words.js` — the dictionary (~1,770 common words) and letter bag
- `game/src/render.js` — DOM rendering and the title / how-to / results screens
- `game/src/input.js` — mouse and keyboard input
- `game/src/audio.js` — WebAudio synthesized sound effects (no audio files)
- `game/src/random.js` — seeded RNG for reproducible demo scenes
- `game/src/shots.js` — deterministic demo scenes for screenshots
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `serve.ts` — tiny static server for local play-testing

<sub>Entered on [make.fun](https://make.fun/?ref=50qck2hy&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
