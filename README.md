<p align="center"><img src="assets/icon.png" width="112" alt="Computey, a smiling pink axolotl" /></p>
<h1 align="center">Computey</h1>
<p align="center"><b>Learn machine learning from absolute zero to expert, 1% at a time.</b></p>

A playful mobile app that starts with “what is a program?” and ends with transformers, diffusion, reinforcement learning, MLOps, safety and reading research papers. Every step is tiny, you touch every idea with your own hands, and the app keeps testing you so that nothing you learned slips away.

![The learning path and three lessons that are games: a slingshot, a puppy and a planet of aliens](docs/img/screens-1.png)
![A hands-on lab with a hint, a boss fight, a new sticker and the album in dark mode](docs/img/screens-2.png)

## What’s inside

- **18 worlds, 91 units, 542 lessons, 1,731 ideas.** All the maths, all the code, all the models. The whole list is in [docs/CURRICULUM.md](docs/CURRICULUM.md).
- **Lessons that are little games.** You bounce guests at a cat party, sling cannonballs to learn what training is, teach a puppy with treats, lasso aliens into clusters. 531 of the 542 lessons are hand-made this way, one game each, through all eighteen worlds. The other 11, in the second half of World 17, still use cards and questions.
- **The real tools, not toys.** You write Python in a real code editor, explore data in a real notebook (cells, shared memory, tables, plots, `.ipynb`), and type real commands into a real terminal: files, pipes, `python train.py`, `pip`, environments, and git with branches and merge conflicts. NumPy, pandas, matplotlib, scikit-learn and PyTorch are re-created inside the app, offline, and compared with the originals in tests.
- **You can’t get stuck.** Miss something and you see why. Miss it again and the idea is taught once more, then asked in an easier way. A third miss shows the answer and moves on; the idea returns another day. Hands-on activities give hints, can show you how, and never cost a heart.
- **An expert exit, not just quizzes.** 266 lessons end with real work in a real tool. Each of the 16 worlds with code closes with a **master test**: three whole programs from an empty page, checked by hidden tests, from an interview classic to backpropagation, a Transformer block, diffusion, PPO, ring all-reduce and a doubly robust estimate. 48 programs earn 16 seals and a certificate.
- **2,714 hand-written exercises**, plus generators that make new numbers every time.
- **144 hands-on labs of 59 different kinds.** Fit a line, roll down a loss valley, run k-means and backprop by hand, slide a convolution kernel, tune a decision threshold, train a robot.
- **Animated pictures** drawn for the idea they explain, in light and dark mode.
- **Playgrounds** with real algorithms running on your phone: a neural net builder, a digit reader (97% accurate, trained on real handwriting), Q-learning, a tiny language model and more.
- **Become employable:** 14 portfolio projects, 30 key papers with reading guides, 40 interview questions and a formula vault.
- **XP, levels, streaks, gems, hearts, quests, leagues, 19 achievements, outfits**, a sticker to win in every single lesson, original sound effects and Axi, an axolotl who turns up for the big moments.
- **Yours:** no account, no ads, no tracking, no purchases. Works offline. Hearts can be switched off.

## How it makes you remember

Computey keeps a memory model of every single idea (based on [FSRS](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm), a modern spaced-repetition algorithm) and tests you all the time:

| When | What happens |
|---|---|
| The next lesson | Ideas from the last lesson **echo** back once |
| Every lesson | Up to 4 **flashbacks** to the ideas closest to fading |
| Every 4 lessons | A surprise **pop quiz** mixing old and new |
| End of every unit | A **boss fight**: 75% to pass |
| End of every world | A **world exam**: 80% to pass, including older worlds |
| After the world exam | The **master test**: three programs from an empty page |
| Any time | **Memory workouts**, a mistake notebook and a 60-second lightning round |
| When too much has faded | The **rust gate**: new lessons wait until you have refreshed |

The same idea is asked in a different way each time. In a simulated learner who does three lessons a day, about 91% of all ideas are still remembered at the end of the course, against about 50% without the reviews (`npm test` runs that simulation).

## Get it on your phone

**Android, no computer needed.** Every change on `main` builds an app file. Open [Releases](../../releases) on your phone and tap `computey.apk`. It is signed with a debug key, so Android will ask you to allow the install.

**iPhone or Android with a computer.** You need [Node.js](https://nodejs.org) 22.13 or newer and the free **Expo Go** app on your phone.

```bash
npm install
```

```bash
npm start
```

Scan the QR code with your phone’s camera (iPhone) or Expo Go (Android). Press `w` to open it in a browser instead.

**App stores.** Change `ios.bundleIdentifier` and `android.package` in `app.json` to a name you own, then use [EAS Build and Submit](https://docs.expo.dev/build/introduction/).

## For developers

```bash
npm run typecheck
```

```bash
npm test
```

The tests check every exercise in the course (answerable, right length, no give-aways, every lab winnable), the memory model, session building and all the reward rules. [`e2e/`](e2e/README.md) plays whole lessons with real taps.

Built with Expo SDK 58, React Native, TypeScript, React Navigation, Zustand and react-native-svg. See [AGENTS.md](AGENTS.md) for how the code is organised and how to write a lesson.

## Credits

Started from the Expo blank template (MIT, © 650 Industries). Fonts: Fredoka, Nunito and JetBrains Mono (SIL Open Font License). The digit reader was trained on the public UCI / scikit-learn handwritten digits. All sounds, pictures, characters and lesson texts were made for this app. Computey is not affiliated with Duolingo.
