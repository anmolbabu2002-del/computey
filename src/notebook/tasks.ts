/** The notebook lessons: real cells, real libraries, a guide that looks at what your cells found out. */
import { type NbTask, all, near } from './task';

const SLEEP = 'day,hours,score\nMon,5,52\nTue,8,81\nWed,6,60\nThu,7,74\nFri,4,45\nSat,9,88\nSun,8,79\n';
export const NOTES: Record<string, NbTask> = {
  'code/the-notebook': {
    c: 'notebook', name: 'sleep.ipynb', files: { 'sleep.csv': SLEEP },
    cells: [{ md: '# Does sleep help?\nI wrote down how long I slept, and my score in a quiz the next day.' }, 'sleep = [5, 8, 6, 7, 4, 9, 8]\nprint("nights:", len(sleep))', ''],
    steps: [
      { say: 'A real notebook! This page already has one **cell** of code. Run it with the green **▶**.', hint: ['The green button left of the first cell.'], sol: 0, test: v => (Array.isArray(v.vars.sleep) ? null : 'Run the cell that makes sleep.'), good: 'The answer appears right below.' },
      { say: 'The empty cell is yours. Work out the **average** sleep: **sum(sleep) / len(sleep)**. No print needed!', hint: ['Tap the empty cell and type. The last line of a cell is shown by itself.', '`sum(sleep) / len(sleep)`'], sol: 'sum(sleep) / len(sleep)', test: v => (near(v.value, 6.714, .01) || /6\.71/.test(v.text) ? null : 'The answer should be about 6.7 hours.'), good: 'It still knew sleep from the cell above.', c: 'notebook-memory' },
      { say: 'Now the whole table. Load **sleep.csv** with pandas into **df**, and show it.', hint: ['`import pandas as pd`, then `df = pd.read_csv("sleep.csv")`', 'Write only `df` in the last line to see the table.'], sol: 'import pandas as pd\ndf = pd.read_csv("sleep.csv")\ndf', test: v => all([v.ask('len(df)') === 7, 'There’s no df with 7 rows yet.'], [v.tables.length > 0, 'Loaded! Now write df in the last line to see it.']), good: 'Tables look pretty in notebooks.' },
      { say: 'Do your eyes see a pattern? Plot **hours** against **score** as dots.', hint: ['`import matplotlib.pyplot as plt`', '`plt.scatter(df["hours"], df["score"])`'], sol: 'import matplotlib.pyplot as plt\nplt.scatter(df["hours"], df["score"])\nplt.xlabel("hours")\nplt.ylabel("score")\nplt.show()', test: v => (v.figs.length > 0 ? null : 'No picture yet. Try plt.scatter(…, …)'), good: 'More sleep, better score! Go to bed early tonight.' },
      { say: 'Now the famous **trap**. Tap **restart** (the round arrow on top). Then write **sleep** in a new cell and run it.', hint: ['After the restart, make a new cell with + code.', 'Type `sleep` and run only that cell.'], sol: 'sleep', restart: true, fails: true, test: v => (v.bad && v.vars.sleep === undefined ? null : 'It still knows sleep. Tap the round arrow on top first.'), good: 'NameError! The page is full, the memory is empty.', c: 'notebook-memory' },
      { say: 'And the cure: **Run all**, the button on top. It runs every cell from the first to the last.', hint: ['The button with the double arrow, top right.'], sol: '▶▶', test: v => (v.vars.sleep !== undefined && v.vars.df !== undefined ? null : ''), good: 'Everything is back. Your notebook survives a restart!', c: 'notebook-memory' },
    ],
    done: 'That is a **real notebook**. It’s saved as .ipynb, the same format Jupyter and Colab use.',
  },
};
