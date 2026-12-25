# Acorn & Comet

A learning game for kindergarten and 2nd grade. Plain HTML, CSS and JavaScript: no build step, no accounts, no ads, no tracking, and nothing loaded from other sites.

**Two paths**

- **Acorn** (kindergarten): everything is read aloud, answers are pictures or big letters and numbers, and nothing can be lost.
- **Comet** (2nd grade): typed answers, clocks to set, coins to pay with, sentences to build and passages to read.

**How it changes.** Questions are made on the spot from numbers, word lists and story parts. A skill moves up a level after 4 right in a row and down after 3 misses in 5. The daily mix picks weak and not-seen-lately skills more often.

**The voice.** Everything the app says is recorded ahead of time in one warm voice, so it sounds the same on every computer and nothing is sent anywhere. Only words a grown-up types in are read by one of the computer's own voices.

**Grown-ups page.** Behind a multiplication question: what was practiced, what is hard, recent misses, levels, spelling words from school, your own quiz questions, voice, breaks and a backup code. Progress stays in the browser it was made in.

## Run it

```
npm start     # then open http://localhost:8080
npm test      # makes over 180,000 questions and works out each answer separately
```

It needs a web server (opening the file directly will not load the scripts). Pushing to `main` runs the tests and deploys to GitHub Pages (set Pages to deploy from GitHub Actions).

## Where things are

| File | What it holds |
| --- | --- |
| `js/skills-k.js`, `js/skills-g2.js` | The question makers, with their Common Core codes |
| `js/words.js` | Word lists |
| `js/movies.js` | Movie and character trivia, in our own words |
| `js/stories.js` | Reading passages and the story maker |
| `js/engine.js` | Saving, levels and the daily mix |
| `js/play.js`, `js/games.js` | Questions on screen, and the five games |
| `js/voice.js`, `js/lines.js` | Reading aloud, and which recordings a line needs |
| `voice/` | The recordings |
| `js/parents.js` | The grown-ups page |

## Changing what the app says

New words need new recordings. A test fails when some are missing. To record only what is new, see the top of `tools/voice/record.py`.

## Credits

The voice is made with [Kokoro](https://github.com/hexgrad/kokoro) (Apache License 2.0), voice "Heart".

The squirrel, the cat and the two worlds are original drawings. Small pictures are [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). Fonts are Andika and Grandstander (SIL Open Font License). See `licenses/`. Movie and character names belong to their owners and are used only as quiz answers.
