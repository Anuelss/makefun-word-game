# Letterfall

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Anuelss/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Anuelss/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Letterfall** is a complete word game that runs in a desktop browser from
static files — no build step, no network requests, no libraries. Letters rain
from the sky and a target word hangs above the playfield with empty slots.
Move the net, catch only the letters that word still needs, and spell it
before the tide rises. A wrong letter splashes the tide up; a letter that
hits the ground raises it too. Golden letters are worth triple and pull the
tide back down. Finish the word for a combo bonus, then a longer word falls.
Ninety seconds — or the tide fills (10) — and the round is over.

## How it plays

- **Move** mouse or A / D (arrow keys work too) · **Pause** P · **Mute** M ·
  **Start / restart** Space or click
- **Catch** only the letters of the target word shown at the top. Each caught
  letter lights up its slot and scores its letter value (rare letters J, Q, X,
  Z are worth 4).
- **Wrong letter:** splashes the tide +1 and breaks the combo. **Missed
  letter:** a needed letter that reaches the ground raises the tide +1.
- **Golden letters** are worth triple points and pull the tide back down 1.
- **Complete a word:** bonus points × your combo (up to x5), the tide drops 1,
  and a longer target word appears. Every two words the letters fall faster.
- **Lose:** the round ends when the 90-second clock runs out or the tide
  reaches 10. The end screen shows the final score, words completed, best
  word and best combo. Space plays again, instantly.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

Screenshots are staged scenes (`?shot=start|play|end`) played forward by
the game's own rules from a fixed seed — real renders of the game's own code.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
