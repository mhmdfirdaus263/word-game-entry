[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mhmdfirdaus263/word-game-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mhmdfirdaus263/word-game-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Letterstorm

**Catch the falling letters. Bank real words. Do not get buried.**

Letterstorm is an arcade word game for the browser. Letter tiles rain down
six lanes and stack up where they land. You catch tiles out of the air —
type their letter, or click them — and line them up in your word tray.
Press ENTER to bank a real word of 3 or more letters and score its tile
values × its length × your combo multiplier.

The twist is the pile: every tile you miss becomes part of a growing stack,
and if any stack reaches the DANGER line at the top, you are buried and the
run ends. Banking is also your shovel — each banked word melts the pile
(3–4 letters melt 1 tile, 5–6 melt 2, 7+ melt 3), so long words are both
points and survival. The storm helps a little: it often deals a letter that
can finish the word you are already building. Gold tiles pay double, and a
rare bomb tile blasts the tallest stack outright. Every 5 banked words the
storm speeds up a level.

## Play it

No install, no network. Serve the `game/` folder with any static file
server and open it in a desktop browser — this repo ships one:

```sh
node serve.ts            # then open http://127.0.0.1:8090/
```

## Controls

| Input | What it does |
| --- | --- |
| `A`–`Z` | Catch the lowest falling tile with that letter |
| Mouse click | Catch the clicked tile (clicking a tray tile removes it) |
| `Enter` / `Space` | Bank the tray as a word |
| `Backspace` | Drop the last tray letter |
| `Esc` | Clear the tray |
| `P` | Pause / resume |
| `M` | Mute / unmute |
| `R` | Restart on the game-over screen |

## How it is put together

Everything is hand-written vanilla JavaScript on a single canvas — no
library, no assets, no build step. All art is drawn in code and all sound
is synthesized with WebAudio.

```text
game/
  index.html        the page: canvas, styles, screen-reader status line
  src/
    dictionary.js   the built-in word bank (~2,300 common words), tile
                    values, the weighted letter bag, prefix lookup
    field.js        the six lanes: falling tiles, landed piles, pile melts
    input.js        keyboard and mouse, translated into game verbs
    audio.js        WebAudio sound effects (catch, bank, bomb, level, …)
    render.js       every drawing: field, tray, panel, screens, effects
    main.js         the rules and the frame loop: catching, banking,
                    combos, levels, game over, screenshot poses
main.ts             the hand-in: copies game/ + screenshots/ to /output
                    and writes dossier.json via vendor/makefun-game.ts
vendor/             the kit's dossier library, unchanged
screenshots/        four real renders of the game (title, mid-game, a
                    banked word, the buried screen), posed with
                    ?shot=…&seed=… and captured in headless Chrome
```

Scoring, in one line: a banked word pays
`sum of tile values (gold counts double) × word length × combo`, the combo
climbs with each quick successive bank (up to ×6) and resets when it cools
off or a non-word is banked.

## License

MIT — see [LICENSE](LICENSE). Letterstorm, its word bank, art and sounds
are original to this entry.

