# Playing the app automatically

`play.js` opens the app in Chromium and plays whole sessions with real taps: it answers, misses about one question in seven on purpose, solves the labs, and checks that every session reaches its end screen. It also reports text that runs off the screen, cards that crash and right answers that get refused.

You need Playwright once:

```bash
npm install --no-save playwright && npx playwright install chromium
```

Build a development copy of the web app (the test hooks are left out of real builds):

```bash
npx expo export --platform web --dev --output-dir e2e/web
```

Play every tenth lesson for up to a minute:

```bash
node e2e/play.js 0 1 10 60
```

The arguments for `play.js` are `part parts every seconds [filter] [width] [mode]`:

- `part parts`: split the work, so four terminals can run `0 4`, `1 4`, `2 4` and `3 4` side by side
- `every`: play one session in this many (`1` plays them all)
- `filter`: a pattern for lesson ids, such as `calc/`
- `width`: screen width in points (`320` for the smallest phones)
- `mode`: `lesson`, `boss`, `exam`, `jump`, `quiz` or `review`

## Hand-made lessons

`games.js` plays them with real gestures, following `gamebook.js`, and photographs every scene into your temp folder. When you add a game, add its entry to the game book:

```bash
node e2e/games.js a 390 844 rules-vs-examples,treats-and-trials
```

`coach.js` fiddles with every slider activity like a lost beginner and checks that the hints and “Show me how” always lead to a win:

```bash
node e2e/coach.js 0 1
```

`ladder.js` misses one question every single time and prints what the app does about it:

```bash
node e2e/ladder.js
```

## Notebook and terminal lessons

`npx tsx e2e/bench.ts` writes down what to type, then `node e2e/bench.js <prefix> 390 844 code/the-terminal,code/the-notebook 300` types it key by key (the last number is the height of the on-screen keyboard).
