/** The terminal lessons. Every step looks at what really happened to the files, never only at the words typed. */
import { type TermTask, changed, commits, has, repo, used } from './task';

const CATS = 'name,mood,age\nMilo,sleepy,3\nLuna,playful,1\nTiger,sleepy,9\nCoco,hungry,4\nBella,sleepy,12\nSimba,playful,2\n';
const TRAIN = `rows = open("cats.csv").read().split("\\n")[1:-1]
right = 0
for row in rows:
    name, mood, age = row.split(",")
    guess = "sleepy" if int(age) > 2 else "playful"
    right += guess == mood
print("cats:", len(rows))
print("accuracy:", round(right / len(rows), 2))
`;
const LINE = `import argparse

p = argparse.ArgumentParser()
p.add_argument("--lr", type=float, default=0.01)
args = p.parse_args()

w = 0.0
for step in range(20):
    slope = 2 * (w - 5)
    w = w - args.lr * slope

loss = (w - 5) ** 2
print("lr", args.lr, "loss", round(loss, 3))
`;
const lossOf = (s: string) => { const m = /loss (-?[\d.e+-]+)/.exec(s); return m ? Number(m[1]) : NaN; };

const NIGHT = `import os, time

key = os.environ.get("API_KEY")
if not key:
    print("No API_KEY! I can't download the photos.")
    raise SystemExit(1)

print("photos downloaded", flush=True)
for epoch in range(1, 7):
    time.sleep(3600)
    print(f"epoch {epoch} of 6  loss {1.8 / epoch:.2f}", flush=True)
open("model.pt", "w").write("a very smart model")
print("finished! saved model.pt")
`;
export const FAR = { 'gpu-box': { user: 'ana', gpu: 'RTX 4090', files: { 'train.py': NIGHT, 'photos/readme.txt': '80,000 photos of cats\n' } } };
const runs = (v: { sh: { work: { state: string; cmd: string; safe: boolean }[] } }) => v.sh.work.find(x => x.state === 'Running' && /train/.test(x.cmd));

export const TERMS: Record<string, TermTask> = {
  'code/a-computer-far-away': {
    c: 'ssh', name: 'your laptop', files: { 'notes.txt': 'The strong computer is called gpu-box. My name there: ana\n' }, hosts: FAR, hello: 'Your laptop. No graphics card inside.\n',
    steps: [
      { say: 'A strong computer waits in the cellar of your lab. Dig a tunnel to it: `ssh ana@gpu-box`', hint: ['`ssh`, a space, then name@computer', '`ssh ana@gpu-box`'], sol: ['ssh ana@gpu-box'], test: v => (v.sh.far === 'gpu-box' ? null : 'You’re still on your laptop.'), good: 'You’re in! Look at the new prompt.' },
      { say: 'Everything you type now happens **over there**. Look around with `ls`, then look at its graphics card with `nvidia-smi`.', hint: ['`ls` first', '`nvidia-smi`'], sol: ['ls', 'nvidia-smi'], test: v => (v.sh.far && used(v, /^nvidia-smi/) ? null : used(v, /^ls/) ? 'Good. And now the graphics card: nvidia-smi' : 'Try ls, then nvidia-smi.'), good: 'A graphics card, cool and bored.' },
      { c: 'environment-variable', say: 'Try the training: `python train.py`. It will complain! It needs a secret key.', hint: ['`python train.py`'], sol: ['python train.py'], test: v => (v.sh.far && /No API_KEY/.test(v.out) ? null : 'Run train.py on the far computer.'), good: 'The secret isn’t in the code. Very good!' },
      { c: 'environment-variable', say: 'Give it the secret, **outside** the code: `export API_KEY=sesame`', hint: ['No spaces around the `=`', '`export API_KEY=sesame`'], sol: ['export API_KEY=sesame'], test: v => (v.sh.far && v.sh.env.API_KEY ? null : 'There is no API_KEY yet. Check it with: env'), good: 'The key is set, and no file knows it.' },
      { c: 'background-job', say: 'Training takes **six hours**. Start it so that it survives when you leave: `nohup python train.py > log.txt &`', hint: ['`nohup` = keep going when I’m gone. `&` = in the background.', '`nohup python train.py > log.txt &`'], sol: ['nohup python train.py > log.txt &'], test: v => { const j = runs(v); return j ? (j.safe ? null : 'It runs, but it would die when you leave. Kill it with kill %1, and start it with nohup in front.') : /&\s*$/.test(v.cmd) ? 'Check the names: train.py, log.txt' : 'The & at the end sends it to the background.'; }, good: 'It works, and you can keep typing.' },
      { c: 'background-job', say: 'Peek at what it wrote so far: `tail log.txt`', hint: ['`tail log.txt`'], sol: ['tail log.txt'], test: v => (used(v, /^(tail|cat|head)\b.*log\.txt/) && v.code === 0 ? null : 'The log is a file: tail log.txt'), good: 'It has only just begun.' },
      { say: 'Go home: `exit`. Then close your eyes for eight hours: `sleep 8h`', hint: ['First `exit`', 'Then `sleep 8h`'], sol: ['exit', 'sleep 8h'], test: v => (!v.sh.far && used(v, /^sleep/) ? null : v.sh.far ? 'You’re still on gpu-box. exit brings you home.' : 'Good night! sleep 8h'), good: 'Good morning! Did it survive?' },
      { c: 'background-job', say: 'Log in again and read `log.txt`. Did your model learn while you slept?', hint: ['`ssh ana@gpu-box`', '`tail log.txt`'], sol: ['ssh ana@gpu-box', 'tail log.txt'], test: v => (/finished!/.test(v.out) ? null : v.sh.far ? 'Now look into the log: tail log.txt' : 'First the tunnel: ssh ana@gpu-box'), good: 'Six epochs, while you were dreaming!' },
    ], done: 'You trained on a big machine **while you slept**. That’s how researchers work, every single night.',
  },
  'code/the-terminal': {
    c: 'terminal', name: 'me@laptop', files: { 'todo.txt': 'find the cat data\ntrain the model\n', 'downloads/cats.csv': CATS, 'downloads/song.mp3': '~~~', 'project/train.py': TRAIN },
    steps: [
      { say: 'No mouse, no icons: only you and the prompt. Type **ls** and press Enter to **l**i**s**t what is here.', hint: ['Tap the dark window, type `ls`, press Enter.'], sol: ['ls'], test: v => (used(v, /^ls\b/) && v.code === 0 ? null : 'Two letters: l and s.'), good: 'Blue names are folders.' },
      { say: 'Walk into the **downloads** folder with **cd** (change directory).', hint: ['`cd` and then the name of the folder.', 'The Tab key finishes long names for you!'], sol: ['cd downloads'], test: v => (v.sh.cwd === 'downloads' ? null : 'The mouse isn’t in downloads yet.'), good: 'See? The prompt shows where you are.', c: 'working-folder' },
      { say: 'Look inside **cats.csv** with **cat**. (No joke: it’s short for con**cat**enate.)', hint: ['`cat` and then the name of the file.'], sol: ['cat cats.csv'], test: v => (/Milo/.test(v.out) ? null : 'Type cat, a space, then cats.csv.'), good: 'Six cats and their moods.' },
      { say: 'The program that learns from them is in **project**, next door. **..** means one folder **up**. Go there!', hint: ['First `cd ..`, then `cd project`.', 'Or both at once: `cd ../project`'], sol: ['cd ../project'], test: v => (v.sh.cwd === 'project' ? null : v.sh.cwd === '' ? 'Good, one up. Now into project.' : 'You’re still somewhere else.'), good: 'One step up, one step down.', c: 'working-folder' },
      { say: 'Start the program: **python train.py**', hint: ['Type `python train.py`. Something will go wrong, and that’s the plan.'], sol: ['python train.py'], test: v => (/FileNotFoundError|accuracy/.test(v.out) ? null : 'The program is called train.py.'), good: 'An error! Read its last line.', c: 'working-folder' },
      { say: 'It looks for cats.csv in **this** folder, but the file is still in downloads. **Move** it here: mv *what* *where*', hint: ['The file is at `../downloads/cats.csv`, and a dot means “here”.', '`mv ../downloads/cats.csv .`'], sol: ['mv ../downloads/cats.csv .'], test: v => (has(v.sh, 'project/cats.csv') ? null : 'cats.csv isn’t in this folder yet.'), good: 'Moved! (cp would have made a copy.)' },
      { say: 'Try the program again. (The **up arrow** brings back earlier commands.)', hint: ['`python train.py`'], sol: ['python train.py'], test: v => (/accuracy/.test(v.out) ? null : 'Start train.py once more.'), good: 'You just ran a model like the pros do.' },
      { say: 'How many cats are **sleepy**? **grep** finds the lines, and a **pipe** | hands them to **wc -l**, which counts them.', hint: ['On the left of the pipe: `grep sleepy cats.csv`', '`grep sleepy cats.csv | wc -l`'], sol: ['grep sleepy cats.csv | wc -l'], test: v => (v.cmd.includes('|') && v.out.trim() === '3' ? null : v.cmd.includes('|') ? 'Close! It should answer 3.' : /sleepy/.test(v.out) ? 'You see the lines. Now pipe them: | wc -l' : 'Join the two commands with |'), good: 'Two small tools, one new trick.', c: 'pipe' },
      { say: 'Last one: keep the result. An arrow **>** sends the answer into a file: **python train.py > result.txt**', hint: ['Nothing appears on the screen: it all went into the file.'], sol: ['python train.py > result.txt'], test: v => (Object.keys(v.sh.files).some(k => k !== 'project/train.py' && /accuracy: /.test(v.sh.files[k])) ? null : 'The answer isn’t in a file yet. Use > and a file name.'), good: 'Saved for later. Type cat to check it!', c: 'pipe' },
    ], done: 'You **drove a computer** with nothing but words. Every ML server in the world works like this.',
  },
  'code/programs-with-settings': {
    c: 'command-line-argument', name: 'me@gpu-server', files: { 'train.py': LINE },
    steps: [
      { say: 'This little program looks for the number **5** by walking downhill. Run it: **python train.py**', hint: ['`python train.py`'], sol: ['python train.py'], test: v => (Number.isFinite(lossOf(v.out)) ? null : 'Start train.py with python.'), good: 'Loss 11: it never got there. Steps too small!', c: 'script' },
      { say: 'What can you change without touching the code? Ask with **--help**', hint: ['`python train.py --help`'], sol: ['python train.py --help'], test: v => (/--lr/.test(v.out) ? null : 'Add --help after the name of the program.'), good: 'There’s one setting: --lr, the size of a step.' },
      { say: 'Give it bigger steps: learning rate **0.1**', hint: ['Name of the setting, a space, then the value.', '`python train.py --lr 0.1`'], sol: ['python train.py --lr 0.1'], test: v => (lossOf(v.out) < .5 ? null : Number.isFinite(lossOf(v.out)) ? 'It ran, but not with 0.1.' : 'The setting is called --lr'), good: 'From 11 down to almost nothing!' },
      { say: 'Greedy? Try steps of **1.1** and watch the loss.', hint: ['`python train.py --lr 1.1`'], sol: ['python train.py --lr 1.1'], test: v => (lossOf(v.out) > 100 ? null : 'Use --lr 1.1 this time.'), good: 'Boom! It jumped over the valley, further every time.' },
      { say: 'You want a second setting: **how many steps**. Open the file: **nano train.py**. Add **--steps** (a whole number, default 20) and use **args.steps** in the loop.', hint: ['Copy the line with `--lr`, change the name to `--steps`, float to `int`, and the default to `20`.', 'Then change `range(20)` to `range(args.steps)`, and tap Save.'], sol: ['python train.py --steps 1'],
        edit: f => { f['train.py'] = f['train.py'].replace('args = p.parse', 'p.add_argument("--steps", type=int, default=20)\nargs = p.parse').replace('range(20)', 'range(args.steps)'); },
        test: v => { const s = v.sh.files['train.py'] ?? ''; if (!/add_argument\(\s*["']--steps["']/.test(s)) return 'There’s no --steps setting in the file yet.'; if (!/range\(\s*args\.steps\s*\)/.test(s)) return 'The loop still ignores it: range(args.steps)'; if (!/--steps["'][^\n]*type\s*=\s*int/.test(s)) return 'Add type=int, or the 200 stays a piece of text.'; return null; }, good: 'Your own setting. That’s how real training scripts look.', c: 'command-line-argument' },
      { say: 'Tiny steps, but more of them: **--lr 0.01 --steps 100**. Send the answer into **long.log**', hint: ['The arrow `>` sends the answer into a file.', '`python train.py --lr 0.01 --steps 100 > long.log`'], sol: ['python train.py --lr 0.01 --steps 100 > long.log'], test: v => { const s = v.sh.files['long.log']; return s === undefined ? 'There’s no long.log yet. End with > long.log' : lossOf(s) < 1 ? null : `long.log says loss ${lossOf(s) || '?'}. Give it 100 steps.`; }, good: 'Patience helps too.', c: 'log-file' },
      { say: 'Now the bold one: **--lr 0.4** into **bold.log**. Then compare both files at once: `grep loss *.log`', hint: ['`python train.py --lr 0.4 > bold.log`', 'The star means “any name”: `grep loss *.log`'], sol: ['python train.py --lr 0.4 > bold.log', 'grep loss *.log'], test: v => (v.sh.files['bold.log'] === undefined ? 'First make bold.log.' : used(v, /grep\s+.*\.log/) && /bold\.log/.test(v.out) && /long\.log/.test(v.out) ? null : 'Good, both logs exist. Now: grep loss *.log'), good: 'Bold wins: 0.0 after only 20 steps!', c: 'log-file' },
    ], done: 'One program, many experiments: that is how **every** big model is tuned.',
  },
  'code/git-save-points': {
    c: 'git', name: 'me@laptop: cats', cwd: 'cats', files: { 'cats/train.py': 'epochs = 5\nprint("training for", epochs, "rounds")\n', 'cats/notes.md': '# Cat classifier\n', 'cats/key.txt': 'sk-very-secret-12345\n' },
    steps: [
      { say: 'Switch the time machine on for this folder: **git init**', hint: ['Two words: `git init`'], sol: ['git init'], test: v => (repo(v.sh) ? null : 'The time machine is still off.'), good: 'From now on git watches this folder.' },
      { say: 'What does git see? Ask it: **git status**', hint: ['`git status`'], sol: ['git status'], test: v => (used(v, /^git status/) ? null : 'Ask with git status.'), good: 'Three files it doesn’t know yet.' },
      { say: 'Careful, **key.txt** holds a **password**! Tell git to look away: write its name into the file **.gitignore**', hint: ['`echo` prints a word, and `>` puts it into a file.', '`echo key.txt > .gitignore`'], sol: ['echo key.txt > .gitignore'], test: v => (!changed(v.sh).fresh.includes('key.txt') && !changed(v.sh).staged.some(s => s[1] === 'key.txt') ? null : 'Git can still see key.txt.'), good: 'Secrets stay home. Robots search GitHub for keys!' },
      { say: 'Put all the other files on the **list** for your first save point: **git add .** (the dot means: everything here)', hint: ['`git add .`'], sol: ['git add .'], test: v => (changed(v.sh).staged.some(s => s[1] === 'train.py') ? null : 'train.py isn’t on the list yet.'), good: 'On the list, but not saved yet.', c: 'commit' },
      { say: 'Now make the save point, with a **message** for future you: **git commit -m "First model"**', hint: ['The message goes between quotes.', '`git commit -m "First model"`'], sol: ['git commit -m "First model"'], test: v => (commits(v.sh) >= 1 ? null : 'No save point yet. Don’t forget -m and the quotes.'), good: 'Your first commit!', c: 'commit' },
      { say: 'Change something: open **train.py** with **nano train.py**, make it **50** rounds, and save.', hint: ['`nano train.py`, then change the 5 into 50 and tap Save.'], sol: ['cat train.py'], edit: f => { f['cats/train.py'] = f['cats/train.py'].replace(/epochs = \d+/, 'epochs = 50'); }, test: v => (changed(v.sh).work.some(s => s[1] === 'train.py') ? (/epochs\s*=\s*50\b/.test(v.sh.files['cats/train.py'] ?? '') ? null : 'Changed, but epochs should be 50.') : 'train.py is still the same.'), good: 'Git noticed. It always does.' },
      { say: 'What exactly did you change? **git diff** shows it line by line.', hint: ['`git diff`'], sol: ['git diff'], test: v => (used(v, /^git diff/) && /@@/.test(v.out) ? null : 'Ask with git diff, before you commit.'), good: 'Red went out, green came in.', c: 'diff' },
      { say: 'Good change. Save it too! **-am** adds and commits in one go.', hint: ['`git commit -am "Train longer"`'], sol: ['git commit -am "Train longer"'], test: v => (commits(v.sh) >= 2 && !changed(v.sh).work.length ? null : 'There’s still an unsaved change.'), good: 'Two save points to go back to.', c: 'commit' },
      { say: 'Now be brave. **Delete** your program: **rm train.py**', hint: ['Really! `rm train.py`'], sol: ['rm train.py'], test: v => (has(v.sh, 'cats/train.py') ? 'It’s still there. Trust me: rm train.py' : null), good: 'Gone. Your heart should beat faster now…' },
      { say: 'Turn back time: **git restore train.py**', hint: ['`git restore train.py`'], sol: ['git restore train.py'], test: v => (/50/.test(v.sh.files['cats/train.py'] ?? '') ? null : 'train.py is still gone.'), good: 'Back from the dead, with all 50 rounds!' },
      { say: 'Admire your history: **git log --oneline**', hint: ['`git log --oneline`'], sol: ['git log --oneline'], test: v => (used(v, /^git log/) ? null : 'Ask with git log.'), good: 'Every version, for ever.', c: 'commit' },
    ], done: 'With **git** you can try wild ideas without fear. Nothing you saved is ever lost.',
  },
  'code/branches-and-teams': {
    c: 'branch', name: 'me@laptop: cats', cwd: 'cats', files: { 'cats/model.py': 'layers = 2\nwidth = 32\nprint(layers * width, "neurons")\n' },
    before: ['git init', 'git add .', 'git commit -m "Small model"', 'git switch -c faster', "sed -i 's/layers = 2/layers = 1/' model.py", 'git commit -am "Fewer layers"', 'git switch main'],
    steps: [
      { say: 'main works. You want to try something wild without breaking it. Make a **branch** called **bigger**: **git switch -c bigger**', hint: ['`-c` means create.', '`git switch -c bigger`'], sol: ['git switch -c bigger'], test: v => (repo(v.sh)?.head === 'bigger' ? null : repo(v.sh)?.refs.bigger ? 'The branch exists. Now switch to it.' : 'You’re still on ' + repo(v.sh)?.head + '.'), good: 'A parallel world, only for your idea.' },
      { say: 'Here you may do anything! Open **model.py** and give it **8** layers. Then commit it.', hint: ['`nano model.py`: layers = 8, then Save.', '`git commit -am "Eight layers"`'], sol: ['git commit -am "Eight layers"'], edit: f => { f['cats/model.py'] = f['cats/model.py'].replace(/layers = \d+/, 'layers = 8'); }, test: v => { const s = v.sh.files['cats/model.py'] ?? ''; return !/layers\s*=\s*8\b/.test(s) ? 'model.py needs layers = 8.' : commits(v.sh) < 2 || changed(v.sh).work.length ? 'Changed! Now commit it: git commit -am "Eight layers"' : null; }, good: 'Saved, but only in this world.' },
      { say: 'Go back to **main** and look at model.py with **cat**.', hint: ['`git switch main`, then `cat model.py`'], sol: ['git switch main', 'cat model.py'], test: v => (repo(v.sh)?.head !== 'main' ? 'First: git switch main' : /layers/.test(v.out) ? null : 'You’re on main. Now: cat model.py'), good: 'Still 2 layers here. main never noticed a thing.' },
      { say: 'Your idea works great! Bring it home: **git merge bigger**', hint: ['Stand on main and type `git merge bigger`'], sol: ['git merge bigger'], test: v => (/layers = 8/.test(v.sh.files['cats/model.py'] ?? '') && repo(v.sh)?.head === 'main' ? null : 'main still has the old model.'), good: 'Two worlds, one again.' },
      { say: 'A teammate worked on the branch **faster** and changed **the same line**. Merge it too: what will git do?', hint: ['`git merge faster`'], sol: ['git merge faster'], test: v => (repo(v.sh)?.merge ? null : 'Try git merge faster.'), good: 'A conflict! Git won’t guess. You decide.', c: 'merge-conflict' },
      { say: 'Open **model.py**. Between <<<<<<< and >>>>>>> you see **both** versions. Keep the line you like and delete the rest, **markers too**.', hint: ['`nano model.py`', 'Only one line with layers may stay. The lines with <<<, === and >>> must go.'], sol: ['cat model.py'], edit: f => { f['cats/model.py'] = 'layers = 4\nwidth = 32\nprint(layers * width, "neurons")\n'; }, test: v => { const s = v.sh.files['cats/model.py'] ?? ''; return /<<<<<<<|=======|>>>>>>>/.test(s) ? 'There are still markers in the file.' : (s.match(/^layers\s*=/gm) ?? []).length !== 1 ? 'Exactly one line with layers, please.' : null; }, good: 'You settled it.', c: 'merge-conflict' },
      { say: 'Tell git it’s solved: **add** the file, then **commit**.', hint: ['`git add model.py`', '`git commit -m "Merge faster"`'], sol: ['git add model.py', 'git commit -m "Merge faster"'], test: v => { const r = repo(v.sh); return r && !r.merge && Object.keys(r.commits).length >= 4 && !changed(v.sh).staged.length ? null : r?.merge?.bad.length ? 'First git add model.py' : 'Added. Now commit it.'; }, good: 'Peace in the team!', c: 'merge-conflict' },
      { say: 'Share it with the team. Tell git where your project lives online: **git remote add origin https://github.com/me/cats.git**', hint: ['`origin` is only a nickname for that address.'], sol: ['git remote add origin https://github.com/me/cats.git'], test: v => (repo(v.sh)?.remote ? null : 'Git doesn’t know an address yet.'), good: 'origin: the shared home of the project.', c: 'remote-repository' },
      { say: 'And up it goes: **git push -u origin main**', hint: ['`-u` remembers the address, so next time `git push` is enough.'], sol: ['git push -u origin main'], test: v => (repo(v.sh)?.far.main ? null : 'main isn’t online yet.'), good: 'Pushed! (To a practice GitHub on your phone.)', c: 'remote-repository' },
    ], done: '**Branch, commit, merge, push**: that is a normal day in every ML team.',
  },
  'code/a-box-for-every-project': {
    c: 'virtual-environment', name: 'me@laptop: cats', cwd: 'cats', dirs: ['friend'], files: { 'cats/train.py': 'import numpy as np\n\nages = np.array([3, 1, 9, 4])\nprint("mean age:", ages.mean())\n' }, before: ['pip uninstall numpy pandas matplotlib scikit-learn torch joblib tqdm'],
    steps: [
      { say: 'A brand new laptop. Try the program: **python train.py**', hint: ['`python train.py`'], sol: ['python train.py'], test: v => (/ModuleNotFoundError/.test(v.out) ? null : 'Start train.py.'), good: 'No numpy on this computer. Everyone meets this error!', c: 'package' },
      { say: 'Don’t pour it into the whole computer. Give this project its **own box**: **python -m venv .venv**', hint: ['`python -m venv .venv` makes a folder called .venv'], sol: ['python -m venv .venv'], test: v => (Object.keys(v.sh.pkgs).some(k => k.startsWith('cats/')) ? null : 'There’s no box yet.'), good: 'An empty tank, only for this project.' },
      { say: 'Step into the box: **source .venv/bin/activate**. Watch the prompt!', hint: ['Tab helps: type `source .v` and press Tab.', '`source .venv/bin/activate`'], sol: ['source .venv/bin/activate'], test: v => (v.sh.venv ? null : 'You’re still outside.'), good: '(.venv) in front: you’re inside.' },
      { say: 'Now fetch the library with **pip install numpy**', hint: ['`pip install numpy`'], sol: ['pip install numpy'], test: v => (v.sh.venv && v.sh.pkgs[v.sh.venv].numpy ? null : v.sh.pkgs[''].numpy ? 'That went into the whole computer! Activate the box first.' : 'numpy isn’t in the box yet.'), good: 'A new fish in your tank.', c: 'package' },
      { say: 'And once more: **python train.py**', hint: ['Up arrow, up arrow…'], sol: ['python train.py'], test: v => (/mean age/.test(v.out) ? null : 'Run train.py from the cats folder.'), good: 'It works!' },
      { say: 'Your friend wants to run it too. Write down **exactly** what is in your box: **pip freeze > requirements.txt**', hint: ['`pip freeze` prints the list, `>` puts it into a file.'], sol: ['pip freeze > requirements.txt'], test: v => (/numpy==/.test(v.sh.files['cats/requirements.txt'] ?? '') ? null : v.sh.files['cats/requirements.txt'] !== undefined ? 'The list is empty. Are you inside the box?' : 'There’s no requirements.txt yet.'), good: 'A shopping list with exact versions.', c: 'requirements-file' },
      { say: 'Copy both files to your friend’s folder: **cp train.py requirements.txt ../friend**. Then **deactivate**, and go there.', hint: ['`cp train.py requirements.txt ../friend`', '`deactivate`, then `cd ../friend`'], sol: ['cp train.py requirements.txt ../friend', 'deactivate', 'cd ../friend'], test: v => (!has(v.sh, 'friend/requirements.txt') || !has(v.sh, 'friend/train.py') ? 'Two files have to go to ../friend' : v.sh.venv === 'cats/.venv' ? 'Copied! Now leave your box: deactivate' : v.sh.cwd !== 'friend' ? 'Now walk over: cd ../friend' : null), good: 'The big .venv folder stays home. Only the list travels.', c: 'requirements-file' },
      { say: 'Your turn, from memory! Make a **box** for your friend, step **inside**, and install everything **from the list**: pip install **-r** requirements.txt', hint: ['`python -m venv .venv`, then `source .venv/bin/activate`', '`pip install -r requirements.txt`'], sol: ['python -m venv .venv', 'source .venv/bin/activate', 'pip install -r requirements.txt'], test: v => { const k = Object.keys(v.sh.pkgs).find(x => x.startsWith('friend/')); return !k ? 'First the box: python -m venv .venv' : v.sh.venv !== k ? 'The box is there. Now activate it.' : v.sh.pkgs[k].numpy ? null : 'You’re inside. Now: pip install -r requirements.txt'; }, good: 'The same versions, on any computer.', c: 'requirements-file' },
      { say: 'The moment of truth: **python train.py**', hint: ['`python train.py`'], sol: ['python train.py'], test: v => (/mean age/.test(v.out) && v.sh.cwd === 'friend' ? null : 'Run train.py in the friend folder.'), good: '“But it works on my machine!” Now it works on theirs too.' },
    ], done: 'One project, one **box**, one **list**. No more broken projects.',
  },
};
