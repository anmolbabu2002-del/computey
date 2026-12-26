/** What is on the Studio's disk the first time you open it. */
import { rngOf } from '../engine/util';
import { cell, toIpynb } from '../notebook/nb';

const homes = () => { const r = rngOf(7), o = ['size,rooms,age,garden,price']; for (let i = 0; i < 60; i++) { const s = 38 + Math.round(r() * 130), a = Math.round(r() * 70), g = r() < .4 ? 1 : 0; o.push([s, Math.max(1, Math.round(s / 27 + r() * 1.4 - .7)), a, g, Math.round(48 + s * 2.35 - a * .7 + g * 26 + (r() + r() - 1) * 34)].join()); } return o.join('\n') + '\n'; };
const ice = () => { const r = rngOf(21), o = ['date,temperature,rain,sold'], t0 = Date.UTC(2026, 3, 1); for (let i = 0; i < 120; i++) { const d = new Date(t0 + i * 864e5), t = 15 + 9 * Math.sin((i - 20) / 120 * Math.PI) + (r() - .5) * 9, w = r() < .28 ? 1 : 0, end = [0, 6].includes(d.getUTCDay()) ? 1 : 0; o.push([d.toISOString().slice(0, 10), i % 37 === 11 ? '' : t.toFixed(1), w, Math.max(4, Math.round(t * 6.2 - 58 + end * 34 - w * 31 + (r() - .5) * 26))].join()); } return o.join('\n') + '\n'; };
const text = (s: string) => cell(s, 'text'), first = [
  text('# Welcome to your workshop\nThis is a real notebook. Tap a grey cell and press **▶** to run it. Change anything you like!'),
  cell('import pandas as pd\nimport matplotlib.pyplot as plt\n\nhomes = pd.read_csv("data/homes.csv")\nhomes.head()'),
  text('Sixty homes. `price` is in thousands. Does a bigger home cost more?'),
  cell('plt.scatter(homes["size"], homes["price"], c=homes["garden"])\nplt.xlabel("size")\nplt.ylabel("price")\nplt.show()'),
  text('Now let a model learn the price, and test it on homes it has never seen.'),
  cell('from sklearn.linear_model import LinearRegression\nfrom sklearn.model_selection import train_test_split\n\nX = homes[["size"]]\nX_train, X_test, y_train, y_test = train_test_split(X, homes["price"], random_state=0)\nmodel = LinearRegression().fit(X_train, y_train)\nmodel.score(X_test, y_test)'),
  text('**Your turn:** give it more columns, such as `["size", "age", "garden"]`. How close to 1 can you get?'), cell(''),
].map((c, i) => ({ ...c, id: `w${i}` }));
export const STARTER: Record<string, string> = {
  'welcome.ipynb': toIpynb(first), 'data/homes.csv': homes(), 'data/icecream.csv': ice(),
  'guess.py': 'import random\n\nsecret = random.randint(1, 100)\ntries = 0\nprint("I picked a number from 1 to 100.")\n\nwhile True:\n    guess = int(input("Your guess: "))\n    tries += 1\n    if guess < secret:\n        print("Higher!")\n    elif guess > secret:\n        print("Lower!")\n    else:\n        print("Yes!", tries, "tries.")\n        break\n',
  'README.md': '# My workshop\n\nThings I built while learning machine learning.\n\n- `welcome.ipynb`: my first notebook\n- `guess.py`: a game. Run it in the terminal: `python guess.py`\n- `data/`: tables to play with\n- `quests/`: programs from the Builds page\n',
};
