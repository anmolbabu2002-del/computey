# Working on Computey

An Expo SDK 58 / React Native app that teaches machine learning from zero to expert. TypeScript, no backend, no accounts: everything lives on the phone.

## Ground rules

- Expo changes every SDK release. Check the docs for the version in `package.json` (`https://docs.expo.dev/versions/v58.0.0/`) before using an Expo API.
- Navigation is **React Navigation** (native stack + bottom tabs) in `App.tsx`, with typed routes in `src/nav.ts`. The app does not use Expo Router.
- `ios/` and `android/` are generated. Configure native behaviour in `app.json`, never by hand.
- Install packages with `npx expo install <package>` so versions match the SDK.
- Before you finish: `npm run typecheck` and `npm test`.

## Where things live

| Path | What |
|---|---|
| `src/content/w01.ts` … `w18.ts`, `more1.ts` … `more4.ts` | The curriculum, one file per world plus lessons merged in later |
| `src/content/dsl.ts` | The little language lessons are written in (`learn`, `mc`, `num`, `lab`, …) |
| `src/content/gens.ts` | Question generators: fresh numbers every time |
| `src/engine/memory.ts` | The spaced-repetition model (FSRS) |
| `src/engine/session.ts` | Builds lessons, flashbacks, quizzes, bosses, exams and decides what is unlocked |
| `src/engine/ml.ts` | Real ML algorithms used by the labs |
| `src/labs/` | Hands-on activities. `src/exercises/`: the question types |
| `src/play/` | Hand-made lessons: one small game per lesson, registered in `src/play/index.ts`. `kit.tsx` has the shared hands (drag, swipe, burst…), `host.tsx` runs a game |
| `src/py/` | A Python interpreter with small versions of NumPy, pandas, matplotlib, scikit-learn and PyTorch. `kernel.ts` is the memory of a notebook |
| `src/editor/`, `src/notebook/`, `src/shell/` | The real code editor, notebook and terminal (with git). Each has a `tasks.ts` with the guided lessons and a `Lab.tsx`/`Coder.tsx` that runs them after a game; `src/play/code.ts` joins them to lessons |
| `src/studio/` | Files, builds (`quests.ts`), guided AI systems (`systems/`) and the master tests (`masters1.ts`, `masters2.ts`: three programs per world, empty page, hidden tests) |
| `src/engine/help.ts`, `src/labs/coach.tsx` | What happens after repeated misses; hints and demos for hands-on activities |
| `src/visuals/` | Pictures (`index.tsx`), animated scenes (`scenes.tsx`), shared drawing tools (`base.tsx`) |
| `src/store/` | All saved state, XP, streaks, hearts, quests |
| `src/screens/` | The screens |

## Writing lessons

- One small idea per card, then use it straight away. Never three cards in a row.
- Every new term (`learn`) needs at least one question tied to it with `on('Term', …)`, because reviews are drawn from those.
- Say it like a friend would. Short sentences, a picture or animation, an example from daily life.
- Pick the exercise that suits the idea. If the idea can be touched, build or reuse a lab.
- `tests/content.test.ts` enforces lengths, unique ids, answerable questions and winnable labs, and names the lesson that breaks a rule.
- After changing content run `npm run curriculum` to refresh `docs/CURRICULUM.md`.

## Making a hand-made lesson

- Start from the idea: what would you *do* with your hands to feel it? Build that. Never reuse another lesson's activity, look or flow.
- Report every challenge with `g.ok('Concept id', key)` / `g.no(…)`; each of the lesson's concepts must be practised (`tests/play.test.ts` checks).
- A miss never ends anything: react, explain in one line, make the next try easier. Show the hand after a few idle seconds.
- One short line of text on screen at a time. Must work at 320×568 and 390×844.

## Lessons with a real tool

- Never fake a tool with buttons. If a lesson is about code, a notebook or a terminal, the learner types into the real one.
- A step's `test` looks at what happened (variables, files, output), never at the exact words typed: every correct way must count.
- `sol` is typed by the tests and by "Show me how", so it must really work. `e2e/bench.js` types every notebook and terminal lesson in a browser.

## Playing the app automatically

`e2e/play.js` plays whole sessions with real taps in a browser. See `e2e/README.md`.
