/** Third audit: the last gaps found by checking the course against a 409-topic expert checklist. */
import { on, lesson as L, learn, say, mc, multi, tf, fill, num, match, order, sort, code, bug, out, lab, flow, py, table, bars, plot, mats, fx, stack, emo, graph, scene } from './dsl';

export const diagonal = L('Jump a hundred steps', 'Diagonalisation and matrix powers', [
  learn('Diagonal matrix', 'Zeros everywhere except on the diagonal, so each axis is only stretched.', 'The friendliest matrix there is. **Every axis minds its own business.**', mats([[3, 0], [0, 2]], '×', [[1], [1]], '=', [[3], [2]])),
  on('Diagonal matrix', num('D = [[3, 0], [0, 2]]. What is the top-left number of D × D × D × D?', 81, '3 × 3 × 3 × 3 = 81. No rows meeting columns, just powers.')),
  learn('Diagonalisation', 'Rewriting a matrix as: turn, stretch, turn back.', 'Seen from its eigenvectors, a messy matrix is **just a stretch**. V holds the eigenvectors, D the eigenvalues.', fx('A = V D V^{−1}')),
  on('Diagonalisation', order('What does V D V⁻¹ do to an arrow?', ['V⁻¹: turn to the eigenvector view', 'D: stretch each direction', 'V: turn back'], 'Read it from right to left. The matrix next to the arrow goes first.')),
  learn('Matrix power', 'Applying the same matrix again and again.', 'A¹⁰⁰ by hand? No thanks! In V D V⁻¹ V D V⁻¹ … the middle parts **cancel out**, so only D gets the power.', fx('A^{k} = V D^{k} V^{−1}')),
  on('Matrix power', num('An eigenvector has λ = 2. How many times longer is it after 10 rounds?', 1024, '2¹⁰ = 1,024.')),
  lab('dial', 'A signal passes through **50 layers**, each multiplying it by λ. Keep it alive!', { label: 'λ', min: .8, max: 1.2, step: .02, init: .8, f: (l: number) => l ** 50, out: 'Signal after 50 layers', goal: [.9, 1.1], goalText: 'Finish with about 1', fmtY: (y: number) => y < .01 ? y.toFixed(5) : y > 100 ? Math.round(y).toLocaleString('en') : y.toFixed(2) }, 'Only λ = 1 survives. A hair below fades, a hair above explodes. Deep networks fight exactly this.'),
  on('Matrix power', sort('What happens to each direction after many rounds?', { 'Fades away': ['λ = 0.9', 'λ = −0.5'], 'Explodes': ['λ = 1.1', 'λ = −2'] }, 'Only the size counts. The minus sign just makes it flip each time.')),
  learn('Spectral theorem', 'Symmetric matrices always have real eigenvalues and right-angled eigenvectors.', 'Mirror-image across the diagonal? Then the eigenvectors stand **perfectly square** to each other. Guaranteed.', mats([[2, 1], [1, 2]])),
  on('Spectral theorem', mc('A table says how much each pair of friends chats. Ana with Bo equals Bo with Ana. Can we find right-angled special directions?', ['Yes, the table is symmetric', 'No, tables have no directions', 'Only if there are just 2 friends'], 'Mirror tables always have them. Soon you’ll use this to shrink data.')),
  on('Diagonalisation', code('Take A apart and rebuild it', 'lam, V = np.linalg.[[eig]](A)\nD = np.[[diag]](lam)\nA2 = V @ D @ np.linalg.[[inv]](V)', ['sum', 'mean', 'log'], 'A2 equals A again, up to tiny rounding errors.')),
]);

export const turning = L('Numbers that turn', 'Complex numbers, gently', [
  say('A question with no answer?', 'What times itself gives **−1**? You can search the whole number line and find nothing.\n\nSo let’s step **off** the line!', emo('📏', '→', '🧭')),
  learn('Imaginary unit', 'i is a quarter turn: do it twice and you get −1.', 'Times −1 means a **half turn**. So what is half of that? A quarter turn, called **i**. Two of them: i × i = −1.', scene('warp', { m: [[0, -1], [1, 0]], shape: 'none', R: 2, vs: [[1, 0, 1], [0, 1]] })),
  on('Imaginary unit', mc('What is i × i × i × i?', ['1', '−1', '4i'], 'Four quarter turns: once around, and you’re back at 1.')),
  learn('Complex number', 'A number with two parts, a + bi, that lives on a plane.', '3 + 2i means 3 to the right and 2 up. It’s an arrow **and** a number you can calculate with.', scene('arrows', { x: [-.6, 4.4], y: [-.7, 2.8], v: [[3, 0, '3', 4, 0, 0, 1, -1], [3, 2, '2i', 4, 3, 0, 1], [3, 2, '3 + 2i', 1, 0, 0, 0, -1]] })),
  lab('vector', 'Drag the arrow to the number **2 + 3i**.', { mode: 'set', target: [2, 3], n: 5, init: [1, 0] }, '2 to the right, 3 up. You already knew how to do that!'),
  on('Complex number', num('(1 + i) × i = −1 + ? × i', 1, '1 × i + i × i = i − 1. Same length, a quarter turn further.')),
  learn('Euler’s formula', 'e to the power iθ is the point on the unit circle at angle θ.', 'e grows. But grow **sideways** and you walk in a circle! One short symbol for “turn by θ”.', fx('e^{i@theta} = cos @theta + i @dot sin @theta')),
  on('Euler’s formula', mc('You multiply an arrow by e^(iθ). What happens to it?', ['It turns by the angle θ', 'It gets θ times longer', 'It shrinks to a point'], 'The length stays. Later, language models mark word positions by exactly such turns.')),
  learn('Phase', 'Where in its cycle a wave begins.', 'Two singers, same note, one starts late. Same **frequency**, different **phase**.', plot({ f: [x => Math.sin(2 * x), x => Math.sin(2 * x - 1.2)], x: [0, 6], y: [-1.3, 1.3] })),
  on('Phase', match([['Length', 'How strong the wave is'], ['Angle', 'Where the wave starts'], ['Frequency', 'How fast it wobbles']], 'One complex number describes one wave. Match!')),
  on('Complex number', tf('A quarter turn leaves no ordinary arrow in its old direction, so its eigenvalues are complex.', true, 'They’re i and −i. Complex eigenvalues always mean: something is spinning.')),
]);

export const stepsize = L('How far should I step?', 'Line search and trust regions', [
  learn('Line search', 'Choose a direction first, then try out how far to walk.', 'No fixed learning rate. **Feel your way ahead**: still going down? Good. Going up again? Come back a little.', plot({ f: [x => (x - 2.4) ** 2 + .4], x: [0, 5], y: [0, 7] })),
  lab('dial', 'You stand at x = 4 on the curve x², where the slope is 8. How far do you step?', { label: 'Step size', min: 0, max: 1, step: .05, init: 0, f: (s: number) => (4 - 8 * s) ** 2, out: 'Loss after the step', goal: [-.01, .2], goalText: 'Get the loss close to 0', fmtY: (y: number) => y.toFixed(2) }, 'Too short: still on the slope. Too far: up the other side. That was a line search by hand!'),
  learn('Backtracking', 'Start with a big step and halve it until the loss drops enough.', 'Be bold first, then careful. **Too far? Half.** Still too far? Half again.', flow('1', '0.5', '0.25', '0.125')),
  on('Backtracking', num('Only steps below 0.2 work. You start at 1 and halve each time. Which step do you take?', .125, '1, 0.5 and 0.25 are too big. 0.125 fits.')),
  on('Backtracking', code('Halve until it goes down', 'while f(x - s * g) [[>]] f(x):\n    s = s * [[0.5]]\nx = x - [[s]] * g', ['<', '2', 'f'], 'As long as it’s worse, shrink the step. Then walk.')),
  learn('Armijo condition', 'The loss must drop by a fair share of what the slope promised.', 'A giant step for a crumb of progress? **Not good enough.** The slope promised more.', bars([['promised drop', 10], ['minimum to accept', 1], ['real drop', 3]], { hot: 2 })),
  on('Armijo condition', mc('The slope promises a drop of 10. You demand at least a tenth. The loss drops by 3. Accept the step?', ['Yes, 3 is more than 1', 'No, 3 is less than 10', 'No, never accept a first try'], 'A tenth of 10 is 1. You got 3.')),
  learn('Trust-region method', 'Believe your simple map only close by, and adjust how close.', 'A map of your street won’t help two towns away. Map was right? **Widen the circle.** Wrong? Shrink it.', scene('bowl', { opt: ['gd'], b: 2 })),
  on('Trust-region method', mc('Your map predicted a drop of 10. In reality it’s 9.7. What now?', ['Make the trusted circle bigger', 'Make the trusted circle smaller', 'Throw the map away at once'], 'The map is reliable here, so dare to go further.')),
  on('Line search', mc('Why do deep networks rarely use line search?', ['Every try means running over data again', 'Networks have no slope at all', 'It only works for one single weight'], 'With millions of steps, a good plan for the step size is cheaper than careful measuring.')),
]);

export const einsum = L('One line for any product', 'Einsum and named axes', [
  learn('Einsum', 'Give every axis a letter; letters missing on the right get added up.', 'Which axis meets which? Stop guessing and **name them**. `ij` times `jk` gives `ik`: the j is multiplied and summed.', py('# matrix times matrix\nC = torch.einsum("ij,jk->ik", A, B)')),
  on('Einsum', mc('In `ij,jk->ik`, which axis is added up?', ['j', 'i', 'k'], 'j is missing on the right. Gone from the result means summed.')),
  on('Einsum', match([['`i,i->`', 'Dot product'], ['`ij->ji`', 'Transpose'], ['`ij->i`', 'Sum of each row'], ['`ii->`', 'Trace']], 'Which recipe is which?')),
  out('x = torch.ones(2, 3)\ny = torch.einsum("ij->j", x)\nprint(y)', ['tensor([2., 2., 2.])', 'tensor([3., 3.])', 'tensor(6.)'], 'j stays (3 columns), i is summed (2 rows). So three 2s.'),
  learn('Batched product', 'One matrix product per example, all in a single call.', 'Put a **b** in front of everything. 64 examples? Still one line, and the GPU loves it.', py('torch.einsum("bij,bjk->bik", A, B)')),
  on('Batched product', num('A is (64, 10, 8) and B is (64, 8, 5). The result of `bij,bjk->bik` is (64, 10, ?)', 5, 'b = 64, i = 10, k = 5. The 8 is summed away.')),
  learn('Einops', 'A small library that reshapes tensors by naming their axes.', '`b h w c -> b (h w) c` reads like a sentence: **glue height and width together**. No more mystery `view`.', flow('b h w c', 'rearrange', 'b (h w) c')),
  on('Einops', num('x is (32, 14, 14, 768). After `b h w c -> b (h w) c` it’s (32, ?, 768)', 196, '14 × 14 = 196. Later you’ll see: that’s how a photo becomes a sentence.')),
  on('Einsum', bug('You want one sum per **row**. Which line is wrong?', 'x = torch.ones(4, 3)\nr = torch.einsum("ij->j", x)\nprint(r.shape)', 2, 'The letter that stays is the axis that stays. Rows are i, so write `ij->i`.')),
  on('Batched product', code('Compare every q with every k, for each example', 's = torch.einsum(\n    "bqd,bkd->[[bqk]]", Q, K)\nprint(s.[[shape]])', ['bdd', 'qkd', 'size2'], 'd is summed: a dot product for each pair of q and k.')),
]);

export const points = L('Clouds of points', 'LiDAR, voxels and PointNet', [
  learn('Point cloud', 'A 3D shape stored as a loose list of points.', 'No pixels, no grid. Just thousands of dots: **[x, y, z]**, [x, y, z], … and your eye sees a car.', table(['x', 'y', 'z'], [[1.2, .4, 0], [1.3, .4, .1], [1.3, .5, .9]])),
  lab('outlier', 'A laser scanned a floor and a wall, from the side. Tap the **one** stray point.', { pts: [[.5, .3], [1.2, .3], [1.9, .3], [2.6, .3], [3.3, .3], [4, .3], [4, 1.2], [4, 2.1], [4, 3], [4, 3.9], [1.6, 3]], bad: [10], x: [0, 5], y: [0, 5] }, 'Probably a raindrop or a fly. Real scans are full of those.'),
  learn('LiDAR', 'Measures distance by timing laser flashes.', 'Flash, bounce, back. **Light flies 0.3 metres per nanosecond**, so time becomes distance. Robots and cars see this way.', flow('Flash', 'Wall', 'Echo', 'Distance')),
  on('LiDAR', num('The echo returns after 200 nanoseconds, at 0.3 m each. How many metres away is the wall?', 30, '200 × 0.3 = 60 metres, there **and back**. So 30.', { unit: 'm' })),
  learn('Voxel', 'A pixel with depth: one little cube in a 3D grid.', 'Sort the points into cubes like in Minecraft, and **3D convolution** works again. But most cubes are empty.', stack(['Cube with points: 1', 'Empty cube: 0', 'Empty cube: 0', 'Empty cube: 0'], 0)),
  on('Voxel', num('A grid of 100 × 100 × 100 cubes. How many cubes?', 1000000, 'One million, for a rather coarse grid. That’s the price of voxels.')),
  learn('PointNet', 'Looks at each point alone, then keeps the maximum over all points.', 'A list of points has **no right order**. So the network needs a step that doesn’t care about order: the maximum!', flow('Each point', 'Small network', 'Maximum', '“Chair!”')),
  out('a = [3, 9, 4]\nb = [9, 4, 3]\nprint(max(a) == max(b))', ['True', 'False', '9'], 'Shuffle as you like, the maximum stays. That’s PointNet’s whole trick.'),
  on('PointNet', sort('Does the order matter?', { 'Doesn’t matter': ['Maximum', 'Sum', 'Average'], 'Matters': ['First point in the list', 'Reading like a sentence'] }, 'For a cloud of points, only the first group is safe.')),
  on('Point cloud', mc('A delivery robot must not bump into glass boxes. Why does it need 3D and not only a photo?', ['It has to know how far away things are', 'It has to know which colour things are', 'It has to store many more photos'], 'Distance is what keeps it from crashing. And glass is hard even for lasers, so robots combine sensors.')),
]);

export const tables = L('Deep learning on tables', 'Embeddings, TabPFN and honest odds', [
  learn('Tabular deep learning', 'Neural networks for rows and columns, where boosted trees are hard to beat.', 'Photos and text? Networks win. Ordinary tables? **Boosted trees** are still a tough opponent. Know both!', emo('🌳', '🥊', '🧠')),
  on('Tabular deep learning', sort('What do you try first?', { 'Boosted trees': ['20,000 rows, mixed columns', 'A result by this afternoon'], 'A neural network': ['A table plus photos and text', 'Billions of clicks'] }, 'Not a law, but a very good starting point. Then measure!')),
  learn('Entity embedding', 'A learned vector for each category, such as a shop or a postcode.', '“Shop 17” is only a name. Give it **a few learnable numbers**, and similar shops drift together.', graph([['Beach shop', .2, .25], ['Lake shop', .3, .5], ['City shop', .8, .6], ['Station shop', .7, .85]], [], { hot: [0, 1] })),
  on('Entity embedding', num('50 shops with 4 numbers each. How many learnable numbers are that?', 200, '50 × 4 = 200.')),
  on('Entity embedding', mc('Why not simply use the shop number, 1 to 50?', ['Shop 40 isn’t “twice” shop 20', 'Numbers above 9 don’t work', 'It would use too much memory'], 'The number is a name, not an amount.')),
  learn('Feature tokeniser', 'Turns each column into a token, so attention can compare columns.', 'Age, salary, city: **three tokens, like three words**. Attention finds out which columns belong together.', flow('Columns', 'Tokens', 'Transformer', 'Answer')),
  on('Feature tokeniser', num('A table has 12 columns plus one extra answer token. How many tokens per row?', 13, '12 + 1. Each row is a short sentence.')),
  learn('Prior-fitted network', 'A transformer trained on millions of invented tables that answers in one go.', '**TabPFN** practised on made-up tables until it had seen every kind of pattern. Show it yours, and it answers in seconds.', flow('Invented tables', 'Practise', 'Your table', 'Answer')),
  on('Prior-fitted network', mc('You hand TabPFN your training table. What does it do?', ['Reads it like a prompt', 'Trains for a few hours', 'Looks it up on the internet'], 'No training on your data at all. It learns from the context, as language models do.')),
  on('Prior-fitted network', tf('Prior-fitted networks shine on small and medium tables.', true, 'The whole table has to fit into the context. Huge tables are still tree country.')),
]);

export const flowtime = L('Layers that melt', 'Neural ODEs', [
  learn('Differential equation', 'A rule that says how fast something is changing right now.', 'Hot tea cools quickly, lukewarm tea slowly. The rule only gives the **speed**. The curve follows from it.', plot({ f: [x => 20 + 70 * Math.exp(-.5 * x)], x: [0, 8], y: [0, 95] })),
  on('Differential equation', mc('When does the tea cool fastest?', ['Right at the start', 'In the middle', 'At the very end'], 'The bigger the gap to room temperature, the faster it falls.')),
  learn('Euler’s method', 'Follow the rule in small straight steps.', 'Where am I? How fast am I moving? **Walk a little, ask again.** You know this from gradient descent!', fx('x_{new} = x + h @dot f(x)', 'h is the step size')),
  on('Euler’s method', num('x = 10, the speed is −2 and the step is 0.5. Where are you after one step?', 9, '10 + 0.5 × (−2) = 9.')),
  lab('dial', 'Straight steps cut the corners. Take **more, smaller** steps until the miss is tiny.', { label: 'Steps', min: 1, max: 20, step: 1, init: 1, f: (n: number) => Math.abs((1 - 1 / n) ** n - Math.exp(-1)), out: 'Distance from the true curve', goal: [0, .02], goalText: 'Miss by less than 0.02', fmtY: (y: number) => y.toFixed(3) }, 'Twice the steps, about half the miss. Smarter solvers get there with far fewer.'),
  learn('Neural ODE', 'A network gives the speed, and a solver works out the path.', 'A residual block computes **x + f(x)**. Look closely: that’s one Euler step! Make the steps tiny, and the layers melt into a flow.', flow('x', 'x + f(x)', '…')),
  on('Neural ODE', match([['Residual block', 'One Euler step'], ['Depth', 'Time'], ['Weights', 'The rule of motion'], ['Solver', 'Chooses the steps']], 'Two languages, one idea. Match!')),
  on('Neural ODE', mc('Where does a neural ODE fit especially well?', ['Blood tests taken at irregular times', 'Sorting a list of names', 'Counting the pixels of a photo'], 'It can be asked at **any** moment, not just at fixed steps.')),
  on('Differential equation', tf('Diffusion models can also create images by following a differential equation.', true, 'From noise to picture along a smooth path. Fewer, smarter steps mean faster images.')),
]);

export const tunesmall = L('Tune small, train big', 'µP: settings that scale', [
  say('One shot', 'Training the giant costs **millions**. You can’t just try ten learning rates.\n\nSo how do you find the right one?', emo('🐜', '→', '🐘')),
  learn('Hyperparameter transfer', 'Find good settings on a small model and reuse them on a big one.', 'Test the recipe with **one cupcake**, not with the wedding cake.', flow('Small model', '50 tries', 'Best setting', 'Giant')),
  on('Hyperparameter transfer', num('A small run costs $10. What do 50 tries cost?', 500, '$500 instead of 50 giant runs.', { unit: '$' })),
  learn('µP', 'Scales starting weights and step sizes with width, so the best settings stay put.', 'Normally the best learning rate **moves** when a network gets wider. µP (say “mew P”) adjusts each layer so that it stays.', table(['width', 'best, usual', 'best, µP'], [[128, .008, .004], [512, .002, .004], [2048, .0005, .004]], 2)),
  on('µP', mc('With µP, 0.004 is best at width 128. What do you use at width 8,192?', ['About 0.004 again', '64 times more', '64 times less'], 'That’s the whole point: tune once, small.')),
  on('µP', sort('What carries over from small to big with µP?', { 'Carries over': ['Learning rate', 'Momentum'], 'Better check again': ['Dropout', 'Weight decay'] }, 'Knobs against overfitting depend on how much data and model you have.')),
  learn('Coordinate check', 'Train a few steps at several widths and compare how large the activations are.', 'Same size at every width: **correct**. Growing with width: there’s a mistake in your set-up.', table(['width', 'broken', 'correct'], [[128, 1, 1], [512, 2, 1], [2048, 4, 1]], 2)),
  on('Coordinate check', mc('At width 128 the activations are about 1, at width 2,048 about 4. What does that tell you?', ['The scaling is wrong somewhere', 'Everything is fine', 'The network is too narrow'], 'With correct µP they stay the same size.')),
  on('Hyperparameter transfer', order('From ant to elephant', ['Set up µP', 'Check the activations at several widths', 'Try many settings on the small model', 'Launch the giant once'], 'First check, then tune, then dare.')),
]);

export const whose = L('Whose data is it?', 'Copyright, memory and consent', [
  learn('Copyright', 'Creators decide who may copy and sell their work.', 'A song, a photo, a novel, even code: it belongs to somebody. **Found online doesn’t mean free to use.**', emo('🎨', '📷', '🎵', '✍️')),
  on('Copyright', mc('May you train a model on any picture from the internet?', ['It depends on the country, use and licence', 'Yes, everything online may be used by all', 'Yes, as long as nobody notices it'], 'Courts are still deciding many cases. When in doubt, ask someone who knows the law.')),
  learn('Regurgitation', 'A model repeats its training text word for word.', 'Read something once and you forget it. **Read it a thousand times** and you can recite it. Models are the same.', bars([['seen once', 1], ['seen 10 times', 8], ['seen 1,000 times', 60]], { hot: 2 })),
  on('Regurgitation', multi('What makes it less likely?', ['Remove duplicates', 'Block answers that copy long passages', 'Differential privacy'], ['Train longer on the same text'], 'Deduplication alone already helps a lot.')),
  on('Regurgitation', mc('Your chatbot suddenly recites a stranger’s address. Where could it come from?', ['The training data', 'The learning rate', 'The random seed'], 'Private data in, private data out. That’s why it’s filtered before training.')),
  learn('Data provenance', 'A record of where each piece of data came from and under what terms.', 'Every egg has a stamp. **Give your data one too**: source, date, licence.', table(['file', 'source', 'licence'], [['a.jpg', 'own photo', 'ours'], ['b.jpg', 'archive', 'CC BY'], ['c.jpg', '?', '?']])),
  on('Data provenance', code('Keep only what you may use', 'ok = [d for d in data\n  if d["[[licence]]"] in [[allowed]]]', ['colour', 'banned', 'size'], 'Only possible if somebody wrote the licence down.')),
  learn('Opt-out', 'A way for people to say: don’t train on my work.', 'Websites can leave a note at the door, in a file called `robots.txt`. **Fair crawlers read it.**', py('User-agent: SomeAIBot\nDisallow: /')),
  on('Opt-out', mc('What does this note say?', ['This bot may not visit any page', 'Every bot may visit every page', 'This website has been switched off'], '`/` means the whole site.', py('User-agent: SomeAIBot\nDisallow: /'))),
  on('Opt-out', tf('`robots.txt` is a request. It can’t technically stop a rude bot.', true, 'It relies on good manners, so be one of the good ones.')),
]);

export const proofs = L('Is it always true?', 'Counterexamples and proofs', [
  learn('Counterexample', 'One single case that breaks a claim.', '“All swans are white.” Then someone sees **one black swan**, and it’s over.', emo('🦢', '🦢', '🦢', '🐦‍⬛')),
  on('Counterexample', mc('“Every prime number is odd.” Which number breaks the claim?', ['2', '7', '9'], '2 is prime and even. 7 fits the claim, and 9 isn’t prime.')),
  learn('Proof', 'An argument that covers every case, not just the ones you tried.', 'n² + n + 41 is prime for n = 0, 1, 2, … all the way to 39. **Forty hits in a row!** And then it fails.', table(['n', 'n² + n + 41', 'prime?'], [[0, 41, 'yes'], [1, 43, 'yes'], [39, 1601, 'yes'], [40, 1681, 'no']], 3)),
  on('Proof', num('40² + 40 + 41 = 1,681 = 41 × ?', 41, '41 × 41. So it’s not prime, after 40 perfect tests.')),
  learn('Proof by induction', 'Show the first case, then show that each case leads to the next.', '**Dominoes!** The first one falls. Each one knocks over the next. So all of them fall, for ever.', flow('n = 1', 'n = 2', 'n = 3', '…')),
  on('Proof by induction', order('Prove 1 + 2 + … + n = n(n + 1)/2', ['Check n = 1: 1 = 1 × 2/2', 'Assume it’s true for some n', 'Add n + 1 to both sides', 'Tidy up: it’s true for n + 1'], 'First domino, then the push from one to the next.')),
  on('Proof by induction', num('Now use it: 1 + 2 + … + 100 = ?', 5050, '100 × 101 / 2 = 5,050.')),
  learn('Proof by contradiction', 'Assume the opposite and show that it leads to nonsense.', 'Is there a biggest number? **Let’s pretend there is.** Then add 1. Oops.', emo('🤔', '→', '💥')),
  on('Proof by contradiction', fill('Assume N is the [[largest]] number. But N + 1 is even [[bigger]]. Contradiction!', ['smallest', 'equal'], 'The assumption must have been wrong. So there’s no largest number.')),
  on('Proof', sort('Someone claims “this always works”. What settles it?', { 'Settles it': ['One counterexample', 'An argument for every case'], 'Doesn’t settle it': ['It worked 1,000 times', 'The plot looks right'] }, 'Tests build trust. Only a proof covers everything.')),
]);
