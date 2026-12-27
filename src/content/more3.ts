/** Second audit: expert topics that were still missing. */
import { on, lesson as L, learn, say, mc, multi, tf, fill, num, match, order, sort, code, bug, out, lab, flow, py, table, cmp, bars, plot, big, mats, fx, heat, stack, emo, time, graph, net, pix, scene } from './dsl';

export const structures = L('Stacks, queues and trees', 'Shapes for storing things', [
  learn('Stack', 'Last in, first out: like a pile of plates.', 'You always take the **top plate**. The undo button works just like that!', stack(['plate 3 (first out)', 'plate 2', 'plate 1'], 0)),
  on('Stack', out('s = []\ns.append("a")\ns.append("b")\nprint(s.pop())', ['b', 'a', '[]'], '`pop` takes the last thing you put in.')),
  learn('Queue', 'First in, first out: like people waiting at a till.', 'Whoever came first gets served first. Requests to a server **wait in line** like this.', flow('out ←', 'Ana', 'Bo', 'Cem', '← in')),
  on('Queue', sort('Stack or queue?', { 'Stack': ['Undo button', 'Pile of plates'], 'Queue': ['Printer jobs', 'Supermarket till'] }, 'Newest first, or oldest first?')),
  learn('Tree (data structure)', 'Nodes with children, starting at one root.', 'Your folders are a tree. A decision tree is one too. **One root, many leaves.**', graph([['root', .5, .12], ['A', .25, .5], ['B', .75, .5], ['A1', .12, .9], ['A2', .38, .9]], [[0, 1], [0, 2], [1, 3], [1, 4]], { dir: true })),
  on('Tree (data structure)', num('A tree: root → A and B, then A → A1 and A2. How many leaves (nodes without children) does it have?', 3, 'B, A1 and A2.')),
  learn('Breadth-first and depth-first', 'Search level by level, or follow one path to its end first.', 'Lost your keys? Glance into **every room** first (breadth), or search **one room completely** (depth)?', cmp(['Breadth-first', ['Level by level', 'Uses a queue']], ['Depth-first', ['Right to the end', 'Uses a stack']])),
  on('Breadth-first and depth-first', mc('You want the shortest route in a maze. Which search finds it first?', ['Breadth-first', 'Depth-first'], 'It looks at everything 1 step away, then 2, then 3… The first hit is the shortest.')),
  learn('Merge sort', 'Split in half, sort each half, then zip them together.', 'Two sorted piles of cards are quick to merge: **always take the smaller top card**. Speed: O(n log n).', flow('5 2 8 1', '2 5 | 1 8', '1 2 5 8')),
  on('Merge sort', order('Merge [2, 5] and [1, 8]. In which order do the numbers come out?', ['1', '2', '5', '8'], 'Compare only the two at the front each time.')),
]);
export const matcalc = L('Slopes of whole matrices', 'Matrix calculus', [
  say('No more one by one', 'A million weights, a million slopes? **Nobody writes those out.** There are rules for whole vectors.', emo('🏋️', '→', '🪄')),
  learn('Matrix calculus', 'Rules for slopes with respect to whole vectors and matrices.', 'With one number, the slope of 3w is 3. With vectors, the slope of **w · x** is simply **x**. Just as easy!', fx('@grad_{w}@sp(w^{T}x) = x')),
  num('x = [2, 5]. The gradient of w · x with respect to w is [2, ?]', 5, 'The gradient is x itself.'),
  learn('Quadratic form', 'xᵀAx: one number from a vector and a matrix, like a multi-dimensional x².', 'The slope of x² is 2x. The slope of xᵀAx is **2Ax** (when A is symmetric). See the family resemblance?', fx('@grad_{x}@sp(x^{T}A x) = 2 A x')),
  on('Quadratic form', num('A = [[1, 0], [0, 3]] and x = [1, 2]. What is xᵀAx?', 13, '1 × 1² + 3 × 2² = 1 + 12 = 13.')),
  learn('Gradient of least squares', 'The slope of the squared error is 2Xᵀ(Xw − y).', 'Read it aloud: **miss times input**, added up over all examples. One line for a million weights.', fx('@grad L = @frac{2}{n} X^{T}(X w − y)')),
  on('Gradient of least squares', order('Compute it step by step', ['Predict: Xw', 'Subtract the truth: Xw − y', 'Multiply by Xᵀ', 'Scale by 2/n'], 'Those are the four lines you’d write in NumPy.')),
  on('Gradient of least squares', num('X has 100 rows and 8 columns. How many numbers does the gradient have?', 8, 'One for each weight: (8 × 100) times (100 × 1) = 8 × 1.')),
  on('Gradient of least squares', code('Write the gradient', 'miss = X @ w - [[y]]\ngrad = 2 / n * X.[[T]] @ [[miss]]', ['w', 'sum', 'n2'], 'Predict, compare, multiply back.')),
  mc('A quick check for any gradient formula?', ['Its shape must match the weights', 'It must be positive', 'It must be a whole number'], 'Shapes catch most mistakes. A gradient check catches the rest.'),
]);
export const corners = L('Corners, limits and trade-offs', 'Subgradients, Lipschitz, Pareto', [
  learn('Subgradient', 'Any slope that fits under the curve at a corner.', 'What’s the slope of |x| at the tip? None! But **anything between −1 and 1** fits. Just pick one. ReLU does it too.', plot({ f: [x => Math.abs(x), x => .4 * x], x: [-3, 3], y: [-1.5, 3], names: ['|x|', 'one that fits'] })),
  on('Subgradient', mc('Which value do libraries use for the slope of ReLU at exactly 0?', ['0', 'Infinity', 'An error message'], 'A valid choice between 0 and 1, and it works perfectly well.')),
  learn('Proximal step', 'Take a normal step, then handle the non-smooth part exactly.', 'For lasso: step downhill, then **pull every weight towards 0**. Small ones become exactly zero.', flow('gradient step', 'shrink by λ', 'small → 0')),
  on('Proximal step', num('After the step a weight is 0.3, and you shrink by 0.5 without crossing 0. What’s left?', 0, 'That’s where the clean zeros of lasso come from.')),
  learn('Lipschitz constant', 'The greatest steepness a function can have.', '“Nowhere steeper than **L**.” Then a learning rate below 1/L is guaranteed to be safe (if L limits how fast the gradient changes).', plot({ f: [x => Math.sin(x)], x: [-4, 4], y: [-1.4, 1.4] })),
  on('Lipschitz constant', num('How steep can sin(x) be at most?', 1, 'At its steepest, sine rises with slope 1.')),
  learn('Conjugate gradient', 'Picks directions that don’t undo earlier progress.', 'Plain descent zigzags. This one says: “**I’m finished in that direction**, never again.” For n unknowns, n steps are enough.', scene('bowl', { opt: ['gd', 'conj'], names: ['plain descent', 'conjugate'] })),
  on('Conjugate gradient', num('A system has 3 unknowns (exact arithmetic). After how many steps at most is it finished?', 3, 'One step per direction.')),
  learn('Simulated annealing', 'Random search that accepts worse steps often at first and rarely later.', 'Shake the box **hard at first**, then more and more gently. The ball ends up in a deep valley.', emo('📦', '🔥', '→', '❄️')),
  on('Simulated annealing', mc('Why accept worse steps at the start?', ['To escape from small valleys', 'To use up the spare memory', 'To make the start look worse'], 'Without gradients too, for example for timetables.')),
  learn('Pareto front', 'All solutions where you can’t improve one goal without hurting another.', 'Fast **or** accurate? On the front, every gain has its price. Everything behind it is simply worse.', plot({ pts: [[1, 1, 1], [2, 3, 1], [4, 4.2, 1], [3, 2, 0], [4.5, 3, 0]], x: [0, 5], y: [0, 5], xl: 'time', yl: 'quality' })),
  on('Pareto front', mc('Model A: 90% in 10 ms. Model B: 85% in 20 ms. Is B on the front?', ['No, A is better at both', 'Yes, because it’s slower', 'Yes, every model is'], 'A “dominates” B.')),
]);
export const correlations = L('Which kind of together?', 'Pearson, Spearman, Jaccard', [
  learn('Pearson correlation', 'How well two things follow a straight line, from −1 to 1.', 'That’s the correlation you already know. It only looks for **straight** lines.', plot({ pts: [[1, 1.2], [2, 1.9], [3, 3.2], [4, 3.8]], f: [x => x], x: [0, 5], y: [0, 5] })),
  learn('Spearman correlation', 'Correlation of the ranks instead of the values.', 'First place, second place, third… **Only the order counts.** Curves are fine, as long as they keep rising.', plot({ pts: [[1, .1], [2, .3], [3, .9], [4, 2.4], [5, 6.5]], x: [0, 6], y: [0, 7] })),
  on('Spearman correlation', num('y always rises when x rises, but in a sharp curve. What’s the Spearman correlation?', 1, 'The order is exactly the same: perfect.')),
  on('Pearson correlation', mc('y = x², with x from −3 to 3. What’s Pearson’s value?', ['About 0', 'About 1', 'About −1'], 'Down, then up: no straight line. And yet y depends **entirely** on x!')),
  learn('Partial correlation', 'The link that’s left after removing the effect of a third thing.', 'Shoe size and reading skill go together in children. Take out **age**, and nothing is left.', emo('👟', '📖', '🎂')),
  on('Partial correlation', mc('Ice cream sales and drownings are linked. What do you remove?', ['The temperature', 'The ice cream', 'The water'], 'The hidden third one is behind both.')),
  learn('Jaccard similarity', 'Shared items divided by all different items of two sets.', 'You both love film A and B. Together you know 6 films. **2 ÷ 6.** IoU is the same idea for boxes!', fx('J = @frac{|A @cap B|}{|A @cup B|}')),
  on('Jaccard similarity', num('A = {tea, milk, bread, jam}, B = {milk, bread}. What’s the Jaccard similarity?', .5, '2 shared, 4 different ones altogether.')),
  learn('Mahalanobis distance', 'Distance measured in standard deviations, taking correlation into account.', '2 metres tall and 60 kg: each value is possible, **but not together**. This distance notices.', plot({ pts: [[1, 1.1], [1.6, 1.5], [2.1, 2.2], [2.8, 2.6], [3.4, 3.5], [1.2, 3.2, 1]], x: [0, 5], y: [0, 5] })),
  on('Mahalanobis distance', mc('What’s it good for?', ['Spotting odd combinations', 'Sorting words by length', 'Drawing perfect circles'], 'A classic for outlier detection.')),
]);
export const tails = L('Heavy tails', 'Gamma, log-normal, power laws, Dirichlet', [
  learn('Gamma distribution', 'Waiting time until several random events have happened.', 'Exponential: wait for **one** bus. Gamma: wait for **three**.', plot({ f: [x => Math.exp(-x), x => x * x * Math.exp(-x) / 2], x: [0, 9], y: [0, 1.1], names: ['1 bus', '3 buses'] })),
  on('Gamma distribution', num('Buses come every 10 minutes on average. How many minutes until the third one, on average?', 30, '3 × 10.', { unit: 'min' })),
  learn('Log-normal distribution', 'Values whose logarithm follows a bell curve.', 'Incomes, house prices, file sizes. Take the log, and **the bell appears**.', plot({ f: [x => (x > .05 ? Math.exp(-(Math.log(x) ** 2) / .72) / (x * 1.5) : 0)], x: [0, 6], y: [0, 1] })),
  on('Log-normal distribution', mc('What does it come from?', ['Many factors multiplied together', 'Many things added together', 'Coin flips'], 'Adding gives a bell, multiplying gives a log-normal.')),
  learn('Power law', 'Few giants, very many dwarfs: chance falls like 1/xᵃ.', 'A few videos have billions of views, most have ten. **The average tells you little** here.', plot({ f: [x => 1 / Math.max(x, .2) ** 1.6], x: [.4, 8], y: [0, 4.4] })),
  learn('Zipf’s law', 'The n-th most common word appears about 1/n as often as the first.', '“the” comes first, “of” half as often. **A few words do all the work.** It holds in every language!', bars([['the', 60], ['of', 30], ['and', 20], ['to', 15]])),
  on('Zipf’s law', num('The most common word appears 1,200 times. About how often does the 4th one appear?', 300, '1,200 ÷ 4.')),
  on('Power law', tf('In a power law, a single value can be larger than all others put together.', true, 'That’s why averages are so shaky there.')),
  learn('Dirichlet distribution', 'A distribution over mixtures whose shares add up to 1.', 'How is a news article mixed? **50% sport, 30% money, 20% weather.** The Dirichlet draws recipes like that. Topic models use it.', bars([['sport', 50], ['money', 30], ['weather', 20]], { unit: '%' })),
  on('Dirichlet distribution', num('One draw gives the shares 0.2, 0.5 and one more. What is it?', .3, 'They must add up to 1.')),
]);
export const fisher = L('How much can data tell you?', 'Bias, Fisher information and limits', [
  learn('Unbiased estimator', 'An estimate that’s right on average.', 'A single shot may miss. But the **average of all shots** hits the centre.', emo('🎯')),
  learn('Bessel’s correction', 'Divide by n − 1 instead of n when estimating variance from a sample.', 'The sample mean always sits a bit **too comfortably** in the middle of its own data. n − 1 makes up for that.', fx('s^{2} = @frac{1}{n − 1}@sum(x_{i} − @bar{x})^{2}')),
  on('Bessel’s correction', num('Sample: 2, 4, 6. The mean is 4. What’s the variance with n − 1?', 4, '(4 + 0 + 4) ÷ 2 = 4.')),
  on('Unbiased estimator', tf('An unbiased estimate can still be far off in a single case.', true, 'Only right on average. It can still have a large variance.')),
  learn('Sufficient statistic', 'A summary that keeps everything the data says about the parameter.', '1,000 coin flips. You only need to know: **612 heads**. The order adds nothing.', flow('1,000 flips', '612 heads', 'nothing lost')),
  on('Sufficient statistic', mc('What’s enough to know to estimate the centre of a bell curve (known width)?', ['The mean of the data', 'The first value', 'The largest value'], 'All other details are irrelevant for that.')),
  learn('Fisher information', 'How sharply the likelihood peaks: how much data tells you about a parameter.', 'A sharp peak: you know **exactly**. A flat hill: it could be anything.', plot({ f: [x => Math.exp(-x * x * 3), x => Math.exp(-x * x * .2)], x: [-4, 4], y: [0, 1.15], names: ['much info', 'little info'] })),
  on('Fisher information', num('One measurement gives information 5. How much do 20 independent ones give?', 100, 'It adds up: 20 × 5.')),
  learn('Cramér–Rao bound', 'No unbiased estimate can have less variance than 1 / information.', 'A **speed limit** for statistics. No trick in the world gets below it.', fx('Var(@hat{@theta}) @ge @frac{1}{I(@theta)}')),
  on('Cramér–Rao bound', num('The information is 100. What’s the smallest possible variance?', .01, '1 ÷ 100.')),
  learn('Exponential family', 'A large family of distributions with one shared formula.', 'Normal, Bernoulli, Poisson, exponential… **all siblings**. That’s why the same tricks work for all of them.', emo('🔔', '🪙', '📞', '⏳')),
  on('Exponential family', mc('What’s the practical benefit?', ['One theory works for many models', 'They never need any data at all', 'They always look like a bell'], 'Generalised linear models are built on it.')),
]);
export const divergences = L('More ways to compare', 'JS, total variation, entropy rules', [
  learn('Jensen–Shannon divergence', 'A symmetric, always finite cousin of KL: compare each with their average.', 'KL from A to B isn’t the same as from B to A. Solution: **meet in the middle** and compare both with that.', fx('M = @frac{P + Q}{2}')),
  on('Jensen–Shannon divergence', sort('KL or JS?', { 'KL': ['Direction matters', 'Can be infinite'], 'JS': ['Same both ways', 'Always finite'] }, 'The original GAN secretly minimises JS.')),
  learn('Total variation distance', 'Half the sum of all differences between two distributions.', 'How much probability do you have to **move over** to turn one into the other?', bars([['A: rain', .5], ['B: rain', .2], ['A: sun', .5], ['B: sun', .8]], { max: 1 })),
  on('Total variation distance', num('A = [0.5, 0.5], B = [0.2, 0.8]. What’s the total variation distance?', .3, '(0.3 + 0.3) ÷ 2 = 0.3.')),
  learn('Conditional entropy', 'The uncertainty that’s left about X once you know Y.', 'Before looking at the clouds: **1 bit**. After: 0.3 bits. The rest is the information you gained.', fx('I(X;Y) = H(X) − H(X|Y)')),
  on('Conditional entropy', num('H(X) = 3 bits, H(X|Y) = 1 bit. How many bits does Y tell you about X?', 2, '3 − 1 = 2: the mutual information.')),
  learn('Data processing inequality', 'Processing data can never add information about the original.', 'A blurred photo that’s sharpened doesn’t know **more** than the original. It only looks better.', flow('truth', 'photo', 'filter', 'less or equal')),
  on('Data processing inequality', tf('A clever filter can bring back information that was completely lost.', false, 'It can only guess from what it knows of other pictures.')),
  learn('Maximum entropy principle', 'Among all fitting distributions, choose the most uncertain one.', 'Know only that a die has 6 sides? Then assume **1/6 each**. Don’t claim anything you don’t know!', bars([['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1]])),
  on('Maximum entropy principle', mc('You know only the mean and variance. Which distribution is the most honest?', ['The normal distribution', 'The Poisson distribution', 'A single value'], 'One more reason the bell curve is everywhere!')),
]);
export const walks = L('Where do chains settle?', 'Random walks, PageRank, Metropolis', [
  learn('Stationary distribution', 'The long-run shares of a Markov chain that no longer change.', 'After months, 2 out of 3 days are sunny, **no matter how it started**. The chain has settled.', plot({ f: [x => .667 - .667 * Math.pow(.4, x), x => .667 + .333 * Math.pow(.4, x)], x: [0, 7], y: [0, 1.1], xl: 'days', yl: 'share of sun', names: ['started rainy', 'started sunny'] })),
  on('Stationary distribution', num('80% of sunny days stay sunny, 40% of rainy days turn sunny. If 2/3 are sunny: 2/3 × 0.8 + 1/3 × 0.4 = ? (two decimals)', .67, '0.533 + 0.133 = 0.667: again 2/3. It stays the same!', { tol: .01 })),
  learn('PageRank', 'A page is important if important pages link to it.', 'A bored surfer clicks for ever. **Where do they spend the most time?** With that idea, Google began.', graph([['A', .2, .3], ['B', .8, .3], ['C', .5, .85]], [[0, 2], [1, 2], [2, 0]], { dir: true, hot: [2] })),
  on('PageRank', mc('Three pages link like this: A → C, B → C, C → A. Which one is visited least?', ['B', 'A', 'C'], 'Nobody links to B.')),
  learn('Metropolis–Hastings', 'Propose a random step; always accept uphill, sometimes accept downhill.', 'A hiker in the fog who prefers **high ground** but sometimes goes down. Where they’ve been often is likely.', plot({ f: [x => 2 * Math.exp(-((x + 1.5) ** 2)) + 1.2 * Math.exp(-((x - 1.7) ** 2))], x: [-4, 4], y: [0, 2.4] })),
  on('Metropolis–Hastings', num('You’re at height 0.8. The proposed step leads to 0.2. With what chance do you accept it?', .25, '0.2 ÷ 0.8 = 0.25.')),
  on('Metropolis–Hastings', tf('You only need the ratio of two heights, never the total area.', true, 'That’s the magic: the unknown total cancels out.')),
  learn('Random walk', 'A path of random steps.', 'After 100 steps of ±1 you’re usually only about **10 away**: the square root of the number of steps.', plot({ f: [x => Math.sin(x * 1.3) + .6 * Math.sin(x * 3.1) + .3 * Math.sin(x * 7)], x: [0, 10], y: [-2.4, 2.4] })),
  on('Random walk', num('How far away are you typically after 400 steps of ±1?', 20, '√400 = 20.')),
  learn('Brownian motion', 'A random walk with infinitely small, infinitely many steps.', 'Pollen trembling in water. Share prices. And the noise in **diffusion models**!', emo('🌼', '💧', '〰️')),
  on('Brownian motion', mc('What does it have to do with image generators?', ['Their noise is added like this', 'Their pictures show pollen', 'They have nothing in common'], 'Many tiny random nudges, until nothing’s left of the picture.')),
]);
export const abpro = L('A/B tests for grown-ups', 'Peeking, variance, spillover', [
  learn('Peeking problem', 'Checking again and again until it’s significant creates false alarms.', 'Look every day and stop at the first “success”? Then **chance** wins far more often than 5% of the time.', bars([['look once', 5], ['look 10 times', 19]], { unit: '% false alarms' })),
  learn('Sequential test', 'A test with stricter limits, so that you may look during the test.', 'Want to look early? Fine, but then the evidence must be **stronger**.', plot({ f: [x => 2 + 3 / (x + .5)], x: [0, 8], y: [0, 8], xl: 'time', yl: 'needed evidence' })),
  on('Peeking problem', mc('Day 2 of 14: “p = 0.04, let’s stop!” What do you say?', ['Wait, or use a sequential test', 'Stop now, because p is below 0.05', 'Delete the test and start a new one'], 'It could easily have vanished by day 5.')),
  on('Sequential test', tf('With a sequential test you’re allowed to stop early.', true, 'It has the correction built in.')),
  learn('Variance reduction (CUPED)', 'Subtract what you already knew about each user before the test.', 'Heavy buyers were heavy buyers before. **Take that out**, and the small effect becomes visible.', bars([['without', 100], ['with', 50]], { unit: '% noise' })),
  on('Variance reduction (CUPED)', mc('What’s the benefit?', ['The same certainty with fewer users', 'A larger effect with the same users', 'No more need for a control group'], 'The effect stays the same, only the noise shrinks.')),
  learn('Interference', 'One group’s treatment affects the other group.', 'Half the drivers get a bonus and take all the rides. **The others now have fewer.** The comparison is broken!', emo('🚕', '💰', '🚕', '😟')),
  on('Interference', mc('What helps in a taxi app?', ['Compare whole cities instead', 'Run the same test for longer', 'Take fewer drivers'], 'Then the groups hardly get in each other’s way.')),
  learn('Novelty effect', 'People click on something just because it’s new.', 'New red button: +20% in week 1. **+0% in week 4.** The shine wears off.', plot({ f: [x => 20 * Math.exp(-x)], x: [0, 5], y: [0, 22], xl: 'weeks', yl: '% more clicks' })),
  on('Novelty effect', num('The effect was 16% in week 1 and halves every week. How many percent are left in week 4?', 2, '16 → 8 → 4 → 2.', { unit: '%' })),
]);
export const hashing = L('Too many categories?', 'Hashing and random projections', [
  learn('Feature hashing', 'A hash function assigns each category to one of a fixed number of columns.', '10 million product names, but only 1,000 pigeonholes. **No list needed**, even for names never seen before.', flow('“red shoe 42”', 'hash', 'column 317')),
  on('Feature hashing', mc('What’s the price?', ['Sometimes two names share a column', 'It gets slower with each new name', 'It only works if you have labels'], 'This is a collision. With enough columns it hardly hurts.')),
  on('Feature hashing', num('hash(name) = 5,317 and there are 1,000 columns. Which column is it: 5,317 % 1,000?', 317, 'The remainder. Remember `%`?')),
  learn('Count encoding', 'Replacing a category by how often it appears.', 'Rare or common? **A single number** says so. Simple, and surprisingly good with trees.', table(['city', 'count'], [['Oslo', 812], ['Bergen', 95], ['Hamar', 3]])),
  on('Count encoding', num('Cities: Rome, Oslo, Rome, Rome. What does “Rome” become?', 3, 'It appears three times.')),
  learn('Random projection', 'Multiplying by a random matrix to shrink data while keeping distances.', '10,000 columns times pure chance = 500 columns. And the **distances are nearly unchanged**. It sounds like magic!', flow('10,000 columns', '× random matrix', '500 columns')),
  on('Random projection', tf('The random matrix is learned from the data.', false, 'It’s really just rolled dice! That’s why it’s so fast.')),
  learn('Johnson–Lindenstrauss lemma', 'Any n points fit into about log(n) dimensions with distances nearly kept.', 'It’s proven. And it doesn’t matter **how many dimensions** you started with.', fx('k @approx @frac{log@sp n}{@epsilon^{2}}')),
  on('Johnson–Lindenstrauss lemma', mc('You have ten times as many points. How do the needed dimensions grow?', ['Only a little', 'Tenfold', 'A hundredfold'], 'Logarithms grow slowly!')),
]);
export const survival = L('How long does it last?', 'Kaplan–Meier, hazard and Cox', [
  learn('Censored data', 'You only know that something lasted at least this long.', 'The study ends, and 40 of 100 light bulbs **are still on**. Throwing them away would be a big mistake!', emo('💡', '💡', '❌', '💡')),
  on('Censored data', mc('You measure how long light bulbs last, but leave out all that are still on. What happens to your average?', ['It’s much too low', 'It’s much too high', 'It stays right'], 'You’d leave out exactly the ones that last longest.')),
  learn('Kaplan–Meier curve', 'A staircase showing the share still “alive” over time.', 'At each failure: **one step down**. Censored ones simply leave the group quietly.', plot({ f: [x => (x < 2 ? 1 : x < 4 ? .8 : x < 7 ? .6 : .3)], x: [0, 10], y: [0, 1.1], xl: 'months', yl: 'still going' })),
  on('Kaplan–Meier curve', num('10 are running, 2 fail. Later, of the 8 left, 2 fail. What share is still running?', .6, '0.8 × 0.75 = 0.6.')),
  learn('Hazard', 'The risk of it happening right now, given that it hasn’t yet.', 'A new car: low. An old car: **higher every year**. Many things look like a bathtub: high at first, low, then high again.', plot({ f: [x => 2 * Math.exp(-x * 1.2) + .3 + .012 * x ** 2.6], x: [0, 9], y: [0, 4], xl: 'age', yl: 'risk' })),
  on('Hazard', mc('Risk over time often looks like a bathtub. What explains the high risk at the start?', ['Manufacturing faults', 'Wear and old age', 'Spells of bad weather'], 'If it survives the first weeks, it’ll run for years.')),
  learn('Cox model', 'Shows how features multiply the hazard, without assuming a curve for time.', 'Smoker: **risk × 2**. Exercise: **× 0.7**. The most widely used model in medicine.', table(['feature', 'hazard ratio'], [['smoker', '2.0'], ['exercise', '0.7']])),
  on('Cox model', num('A smoker (× 2) who exercises (× 0.7). What’s the total factor?', 1.4, '2 × 0.7 = 1.4.')),
  on('Cox model', tf('A hazard ratio of 1 means the feature makes no difference.', true, 'Times 1 changes nothing.')),
]);
export const halving = L('Stop the losers early', 'Halving, Hyperband, populations', [
  say('100 settings, 1 GPU', 'Most settings are bad, and you often **see it after 5 minutes**. So why train them to the end?', emo('🏃', '🏃', '🏃', '🏁')),
  learn('Successive halving', 'Train all briefly, keep the better half, double the time, repeat.', 'Like a **casting show**: after every round, the weaker half goes home.', bars([['round 1', 16], ['round 2', 8], ['round 3', 4], ['round 4', 2], ['final', 1]])),
  on('Successive halving', num('You start with 32 settings and halve 3 times. How many are left?', 4, '32 → 16 → 8 → 4.')),
  learn('Hyperband', 'Runs several halving races with different starting sizes.', 'Danger: a **late bloomer** gets thrown out too soon. So also run races with fewer players and more time.', table(['race', 'players', 'first round'], [['A', 27, '1 min'], ['B', 9, '3 min'], ['C', 3, '9 min']])),
  on('Hyperband', mc('What risk of halving does Hyperband reduce?', ['Dropping slow starters too early', 'Keeping bad settings for too long', 'Running out of settings to try'], 'A small learning rate starts slowly but may win in the end.')),
  learn('Population-based training', 'Many models train together; weak ones copy strong ones and mutate.', 'Evolution! The weakest take over the **weights and settings** of the best, with a small random change.', flow('train', 'copy the best', 'mutate', 'train')),
  on('Population-based training', tf('Settings may change during training with this method.', true, 'So it finds whole schedules, not only fixed values.')),
  on('Population-based training', order('One round of evolution', ['Everyone trains for a while', 'Compare the scores', 'The weakest copies the strongest', 'Change its settings a little'], 'And on to the next round.')),
  learn('Evolution strategy', 'Optimise by trying random variations and moving towards the better ones.', 'No gradient available? **Wobble in 100 directions** and lean towards what helped.', plot({ pts: [[2, 2], [1.4, 2.6], [2.7, 2.4], [1.7, 1.2], [2.6, 1.3], [1.2, 1.8], [2.2, 2.9]], x: [0, 4], y: [0, 4] })),
  on('Evolution strategy', mc('When is that useful?', ['When you can’t compute slopes', 'When gradients are easy', 'Never'], 'For simulators, designs and black boxes.')),
]);
export const forecast2 = L('Forecasting, grown up', 'Warping, many series, big models', [
  learn('Additive forecast model', 'Trend + season + holidays, fitted as separate curves.', 'Like **Prophet**: one curve for growth, one for the week, one for Christmas. Add them up, done!', fx('y = trend + season + holidays')),
  on('Additive forecast model', num('Trend 100, Saturday +30, Christmas −50. What’s the forecast for a Saturday at Christmas?', 80, '100 + 30 − 50.')),
  learn('Dynamic time warping', 'Compares two series while allowing one to run faster or slower.', 'You say “hellooo”, I say “hello”. **Stretch the time axis**, and they match.', plot({ f: [x => Math.sin(x), x => Math.sin(x * .8) + .1], x: [0, 7], y: [-1.4, 1.4] })),
  on('Dynamic time warping', mc('Two people walk the same path at different speeds. Which distance sees that?', ['Dynamic time warping', 'Point by point', 'Neither'], 'Point by point would call them completely different.')),
  learn('Vector autoregression', 'Several series that predict each other from their past.', 'Yesterday’s **temperature** helps predict today’s **ice cream sales**. All together in one model.', graph([['temp. yesterday', .2, .2], ['sales yesterday', .2, .8], ['sales today', .85, .5]], [[0, 2], [1, 2]], { dir: true })),
  on('Vector autoregression', tf('It uses the past of several series at once.', true, 'ARIMA for a whole team.')),
  learn('Global forecasting model', 'One model trained on many series at once.', '10,000 products, each with little history. **Learn from all of them together!** New products benefit too.', emo('👟', '🧦', '👕', '→', '🧠')),
  on('Global forecasting model', mc('Why does this help with a new product?', ['It learned from similar ones', 'It has a long history', 'It needs no forecast'], 'This won big forecasting competitions.')),
  learn('Prediction interval', 'A range that the future value falls into with a given chance.', '“**Between 80 and 120**, with 90% certainty.” The further ahead, the wider the fan.', plot({ f: [x => 2 + .2 * x, x => 2 + .2 * x + .5 * Math.sqrt(x), x => 2 + .2 * x - .5 * Math.sqrt(x)], x: [0, 8], y: [0, 6], names: ['forecast', 'high', 'low'] })),
  on('Prediction interval', num('90% intervals over 200 days. On about how many days should the truth lie outside?', 20, '10% of 200. If it’s 60, the model is overconfident.')),
]);
export const rank2 = L('Learning to rank', 'Points, pairs and lists', [
  learn('Pointwise ranking', 'Predict a score for each item alone, then sort.', 'Rate each result by itself. Simple, but **the order is only a by-product**.', table(['page', 'score'], [['A', 0.9], ['B', 0.7], ['C', 0.2]])),
  on('Pointwise ranking', num('Scores: page A 0.4, page B 0.9, page C 0.7. In which place does page C end up?', 2, 'Sort by score: B, C, A.')),
  learn('Pairwise ranking', 'Learn which of two items should come first.', 'Not “how good is A?”, but “**is A better than B?**” Clicks tell you exactly that.', emo('🅰️', '🆚', '🅱️')),
  on('Pairwise ranking', num('How many pairs do 5 results give?', 10, '5 × 4 ÷ 2.')),
  learn('Listwise ranking', 'Optimise the quality of the whole list at once.', 'A mistake at **place 1** is worse than at place 50. This one knows.', stack(['place 1: very important', 'place 2: important', 'place 50: hardly matters'], 0)),
  sort('Which kind is it?', { 'Pointwise': ['Predict stars for each film'], 'Pairwise': ['Was A clicked before B?'], 'Listwise': ['Improve NDCG of the list'] }, 'One, two, or all of them.'),
  learn('LambdaMART', 'Boosted trees that learn from pairs, weighted by how much NDCG would change.', 'If swapping two results changes a lot, **they get a strong push**. Has been winning ranking contests for years.', flow('pair in wrong order', '× change in NDCG', 'next tree')),
  on('LambdaMART', mc('Which swap gets the largest weight?', ['Place 1 with place 8', 'Place 41 with 42', 'Place 99 with 100'], 'At the top, everything counts most.')),
  learn('Result diversity', 'Showing different kinds of results instead of ten near-copies.', 'You search “jaguar”. **The animal or the car?** Better show both!', emo('🐆', '🚗')),
  on('Result diversity', tf('The ten most relevant results always make the best list.', false, 'If all ten say the same thing, nine are a waste.')),
]);
export const optzoo = L('The optimiser zoo', 'Nesterov and Adagrad', [
  learn('Nesterov momentum', 'Look ahead first, then correct the momentum.', 'The ball already rolls. So check the slope **where it’ll be in a moment**, not where it is.', emo('⚽', '👀', '➡️')),
  on('Nesterov momentum', mc('Where does it measure the slope?', ['Slightly ahead', 'At the start', 'At the last step'], 'So it brakes in time before the hill.')),
  on('Nesterov momentum', mc('Plain momentum shoots past the valley and has to roll back. What does Nesterov do better?', ['It sees the rise earlier and brakes', 'It always stops after 10 steps', 'It digs the valley deeper'], 'It peeks ahead, so the turn comes sooner.')),
  learn('Adagrad', 'Smaller steps for weights that have already moved a lot.', 'A rare word gets **big steps**, a frequent one small steps. Trouble: the steps keep shrinking for ever.', plot({ f: [x => 1 / Math.sqrt(x + .3)], x: [0, 9], y: [0, 2], xl: 'steps', yl: 'step size' })),
  on('Adagrad', num('Adagrad divides each step by the root of all squared slopes so far. So far: 3 and 4. What does it divide by?', 5, '√(9 + 16) = √25 = 5.')),
  on('Adagrad', mc('Why does Adagrad almost stand still after a long time?', ['The sum only ever grows', 'It forgets old slopes', 'It runs out of data'], 'Later optimisers forget slowly instead: RMSprop and Adam.')),
  on('Adagrad', order('The family line, from oldest to youngest', ['SGD', 'Adagrad', 'Adam', 'AdamW'], '1951, 2011, 2014, 2017. Each one fixes a weakness of the one before.')),
]);
export const optzoo2 = L('Lion and Muon', 'Two newer animals, and a soft landing', [
  learn('Lion', 'Uses only the sign of the momentum: every weight moves equally far.', 'Up or down? **That’s all it asks.** It needs half as much memory as Adam and was found by a search program.', emo('🦁', '➕', '➖')),
  on('Lion', num('Learning rate 0.01, and the momentum of a weight is −37. How far does it move upwards?', .01, 'The size doesn’t matter, only the sign: against the slope by 0.01.')),
  learn('Muon', 'Balances the update of each weight matrix so all directions get a similar share.', 'Usually a few directions shout and the others whisper. Muon **turns them all to the same volume**. Used for large language models since 2024.', heat([[.9, .1, .1], [.1, .1, .1], [.1, .1, .9]])),
  on('Muon', mc('Which weights is it made for?', ['Weight matrices of hidden layers', 'Single numbers such as biases', 'The pixels of the input images'], 'The rest usually stays with AdamW.')),
  learn('Cosine schedule', 'The learning rate falls along a cosine curve: slow, fast, slow.', 'Start with verve, **land softly**. The usual choice for big models, with a warm-up before it.', plot({ f: [x => .5 + .5 * Math.cos(Math.PI * x / 10)], x: [0, 10], y: [0, 1.1], xl: 'training', yl: 'learning rate' })),
  on('Cosine schedule', num('It starts at 0.4 and falls to 0 along a cosine. What’s the rate exactly halfway?', .2, 'cos(90°) = 0, so exactly half.')),
]);
export const normzoo = L('A norm for every taste', 'Group, instance and spectral norm', [
  learn('Group normalisation', 'Normalises small groups of channels within one example.', 'Batch norm needs many examples. Only 2 fit into memory? Then normalise **within each picture**.', heat([[.8, .8, .3, .3], [.8, .8, .3, .3], [.8, .8, .3, .3]])),
  on('Group normalisation', num('32 channels in groups of 8. How many groups are there?', 4, '32 ÷ 8.')),
  learn('Instance normalisation', 'Normalises every channel of every picture alone.', 'It wipes out contrast and brightness of each picture. That’s the **style**! Perfect for style transfer.', emo('🖼️', '🧽', '✨')),
  match([['Batch norm', 'Large batches of photos'], ['Layer norm', 'Transformers'], ['Group norm', 'Tiny batches'], ['Instance norm', 'Repainting photos']], 'Which norm fits where?'),
  learn('Spectral normalisation', 'Divides a matrix by its largest singular value, so it can’t stretch more than 1.', 'A **speed limit for a layer**. Tames the discriminator in GANs.', fx('W_{new} = @frac{W}{@sigma_{max}}')),
  on('Spectral normalisation', num('The largest stretch of a matrix is 4, and one of its entries is 2. What does the entry become?', .5, '2 ÷ 4.')),
]);
export const normzoo2 = L('Share and skip', 'Tied weights and missing floors', [
  learn('Weight tying', 'Using the same matrix in two places.', 'From words to vectors and from vectors back to words: **the same dictionary**! Saves millions of weights.', flow('word', 'E', '… network …', 'Eᵀ', 'word')),
  on('Weight tying', num('50,000 words × 1,000 numbers. How many million weights does tying save?', 50, 'One of the two matrices is dropped.')),
  on('Weight tying', mc('Why may both matrices be the same?', ['Both link words and vectors', 'Both are empty at the start', 'They’re never used together'], 'One goes from word to vector, the other one back.')),
  learn('Stochastic depth', 'Randomly skips whole layers during training.', 'Dropout for **whole floors**. The rest must manage without. Deep networks train faster and better.', stack(['layer 4', 'layer 3 (skipped)', 'layer 2', 'layer 1'], 1)),
  on('Stochastic depth', mc('What makes it possible to leave out a layer?', ['The residual connection', 'The softmax at the end', 'The size of the loss'], 'The shortcut carries the signal past it.')),
  on('Stochastic depth', num('A network has 50 blocks, and each is skipped with a chance of 20%. How many run on average?', 40, '80% of 50.')),
  on('Stochastic depth', tf('When predicting, all floors are open again.', true, 'Just like dropout: the skipping is only for training.')),
]);
export const frameworks = L('The framework family', 'TensorFlow, Keras, JAX and hubs', [
  learn('TensorFlow', 'Google’s deep learning framework, strong on phones and in old production systems.', 'PyTorch rules research. TensorFlow still runs in **many apps and companies**. You’ll meet it.', emo('📱', '🏭')),
  learn('Keras', 'A simple, friendly layer on top of TensorFlow, PyTorch or JAX.', 'Stack the layers, compile, fit. **Three lines**, one network.', py('m = keras.Sequential([\n  layers.Dense(64, "relu"),\n  layers.Dense(10, "softmax")])')),
  on('Keras', code('Train with Keras', 'm.[[compile]]("adam", "mse")\nm.[[fit]](X, y, epochs=5)', ['build2', 'learnit', 'open'], 'First choose the optimiser and loss, then train.')),
  learn('JAX', 'NumPy with superpowers: automatic slopes, vectorising and compiling.', 'You write plain functions. JAX **transforms functions into functions**: `grad`, `vmap`, `jit`.', py('df = jax.grad(f)\nfast = jax.jit(f)\nmany = jax.vmap(f)')),
  on('JAX', match([['grad', 'Gives the slope function'], ['jit', 'Compiles for speed'], ['vmap', 'Applies to a whole batch']], 'What does each one do?')),
  on('JAX', out('import jax\nf = lambda x: x ** 2\nprint(jax.grad(f)(3.0))', ['6.0', '9.0', '3.0'], 'The slope of x² at 3 is 2 × 3.')),
  learn('Model hub', 'A public library of ready-made models and datasets.', 'More than a million models, **one line of code** away. Hugging Face is the best-known hub.', py('pipe = pipeline(\n  "sentiment-analysis")\npipe("I love this!")', 'POSITIVE 0.99')),
  on('Model hub', mc('What do you check before using a model from a hub?', ['Its licence and model card', 'How often it was downloaded', 'How long its name is'], 'What was it trained on? What may you use it for?')),
  on('TensorFlow', tf('If you know one framework, you learn the next one quickly.', true, 'Tensors, layers, loss, optimiser: the ideas are the same everywhere.')),
]);
export const selfsup = L('Teach yourself to see', 'SimCLR, MoCo and DINO', [
  learn('SimCLR', 'Two altered versions of one photo must be close; all other photos far away.', 'Crop, recolour, flip: **still the same dog**. All others in the batch are the opposites. No labels at all!', emo('🐶', '✂️', '🎨', '🐶')),
  on('SimCLR', num('A batch of 100 photos, each in two versions. How many pictures are in there?', 200, 'Each has 1 partner and 198 opposites.')),
  on('SimCLR', mc('Why does it need such large batches?', ['More opposites to compare with', 'More copies of the same photo', 'Less memory for each photo'], 'With only 4 photos, the puzzle would be far too easy.')),
  learn('Momentum encoder', 'A slowly following copy of the network that provides steady targets.', 'MoCo keeps a **long queue of old vectors**, so small batches are enough. The copy moves only 0.1% at a time.', flow('fast network', '0.1% per step', 'slow copy')),
  on('Momentum encoder', mc('Why should the copy move slowly?', ['The stored vectors stay comparable', 'The stored vectors all change', 'The copy needs less memory'], 'Otherwise old and new vectors would speak different languages.')),
  learn('Self-distillation (DINO)', 'A student network imitates its own slow average, seeing only small pieces.', 'The teacher sees the **whole picture**, the student only a piece. “Guess what the teacher thinks!”', emo('👩‍🏫', '🖼️', '🧒', '🧩')),
  on('Self-distillation (DINO)', tf('DINO learned to outline objects without anyone ever showing it outlines.', true, 'It’s visible in its attention maps. A lovely surprise!')),
  learn('Representation collapse', 'The network gives the same vector for everything.', '“All the same” is a **cheap trick**: the partners match perfectly! Opposites, centring or a slow teacher prevent it.', table(['photo', 'vector'], [['dog', '[1, 1]'], ['car', '[1, 1]'], ['tree', '[1, 1]']])),
  on('Representation collapse', mc('How do you notice the collapse?', ['All vectors are nearly identical', 'All vectors are far apart', 'The loss grows and grows'], 'The loss looks great, yet the network has learned nothing.')),
]);
export const wordvec2 = L('The other word vectors', 'Negative sampling, GloVe, fastText', [
  learn('Negative sampling', 'Tell true neighbours from a few random words, instead of scoring them all.', '“cat” + “purrs”: real. “cat” + “tax return”: **made up**. Much cheaper than comparing 50,000 words.', table(['pair', 'real?'], [['cat, purrs', '✓'], ['cat, tax', '✗'], ['cat, moon', '✗']])),
  on('Negative sampling', num('1 true neighbour and 5 made-up ones. How many yes/no questions per word pair?', 6, 'Instead of 50,000!')),
  learn('GloVe', 'Word vectors from counting which words appear together in the whole corpus.', 'word2vec reads window by window. GloVe first makes **one big table of counts** and then compresses it.', heat([[0, .8, .1], [.8, 0, .2], [.1, .2, 0]])),
  on('GloVe', mc('Which old friend is this similar to?', ['Matrix factorisation', 'Decision trees', 'k-means'], 'A big table is turned into short vectors.')),
  learn('fastText', 'Builds word vectors from pieces of the word.', '“unhappiness”: never seen? But **un, happi, ness** are familiar! Great for typos and languages with long words.', scene('chips', { rows: [['unhappiness', ['un', 'happi', 'ness']], ['unfriendliness', ['un', 'friendli', 'ness']]] })),
  on('fastText', mc('A user types “beatiful”. Which method still gets a good vector?', ['fastText', 'word2vec', 'GloVe'], 'Most of the pieces are the same as in “beautiful”.')),
  learn('Embedding bias', 'Word vectors absorb the prejudices of their texts.', '“man is to doctor as woman is to…” Early vectors answered **“nurse”**. They learned that from us.', emo('👩‍⚕️', '👨‍⚕️', '⚖️')),
  on('Embedding bias', tf('Word vectors are neutral, because maths is neutral.', false, 'They mirror the text they were trained on. You’ll learn more on Trust Tower.')),
]);
export const signals = L('Signals, filters and aliasing', 'What engineers know about waves', [
  learn('Low-pass filter', 'Lets slow waves through and blocks fast ones.', 'Close the door on a party: only the **boom, boom** remains. In pictures: blurring!', plot({ f: [x => Math.sin(x) + .35 * Math.sin(9 * x), x => Math.sin(x)], x: [0, 7], y: [-1.7, 1.7], names: ['before', 'after'] })),
  on('Low-pass filter', mc('What does the opposite, a high-pass filter, do to a picture?', ['It shows the edges', 'It blurs it', 'It rotates it'], 'Edges are fast changes.')),
  learn('Nyquist limit', 'You must measure at least twice per wave to catch it.', 'We hear up to about 20,000 Hz. That’s why music is stored with **44,100** measurements per second.', fx('f_{sample} @gt 2 f_{max}')),
  on('Nyquist limit', num('You measure 16,000 times per second. What’s the highest frequency you can catch, in Hz?', 8000, 'Half of it. Enough for speech.', { unit: 'Hz' })),
  learn('Aliasing', 'Fast patterns sampled too rarely look like slow ones.', 'In films, wheels sometimes seem to **turn backwards**. Too few pictures per second!', emo('🎥', '🛞', '↩️')),
  on('Aliasing', mc('You shrink a photo of a finely striped shirt and get strange waves. What helps?', ['Blur slightly before shrinking', 'Sharpen it before shrinking', 'Save it twice, then shrink it'], 'First remove what the small picture can’t show.')),
  learn('Convolution theorem', 'Convolution in time is plain multiplication in frequency.', 'Slide a huge filter over a long song? Slow. **Transform, multiply, transform back**: fast!', flow('FFT', '×', 'inverse FFT')),
  on('Convolution theorem', tf('For very large kernels, the detour through frequencies is faster.', true, 'The FFT needs only about n log n steps.')),
]);
export const newhoods = L('Under newer hoods', 'Smaller notes, more guesses', [
  learn('Multi-head latent attention', 'Stores keys and values in a small compressed form.', 'The KV cache eats up memory. So **store only a short note** and unfold it when needed. DeepSeek made it popular.', flow('key + value', 'compress', 'small cache', 'unfold')),
  on('Multi-head latent attention', num('The cache needs 40 GB, compressed only a tenth. How many GB are left?', 4, 'So more users fit on the same GPU.', { unit: 'GB' })),
  on('Multi-head latent attention', mc('When is the short note unfolded again?', ['When the model looks at it', 'When the text is finished', 'When training has ended'], 'Stored small, used large.')),
  learn('Multi-token prediction', 'Training the model to predict several future tokens at once.', 'Not only “what’s next?”, but also “**and the one after that?**” It learns to plan ahead a little.', table(['The', 'cat', 'sat', '?', '?'], [['', '', '', 'on', 'the']])),
  on('Multi-token prediction', mc('What’s the bonus when generating?', ['Guesses to speed up writing', 'Fewer weights to be stored', 'Answers without mistakes'], 'The extra guesses can feed speculative decoding.')),
  on('Multi-token prediction', tf('The extra guesses also give the model more to learn from in each step.', true, 'Several answers to check instead of one.')),
]);
export const newhoods2 = L('Endless pages', 'Sparse looks, stretched rulers, lost words', [
  learn('Sparse attention', 'Each token looks at only a selection of others.', 'Not everyone has to talk to everyone. **Neighbours plus a few important ones** are enough.', heat([[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 0, 1, 1]])),
  on('Sparse attention', num('1,000 tokens, each looks at only 50. How many times fewer looks than 1,000 × 1,000?', 20, '1,000 ÷ 50 = 20.')),
  learn('Context extension', 'Stretching positions so that a model can handle longer texts than in training.', 'Trained on rulers up to 8,000. Need 32,000? **Squeeze the marks** closer together and train briefly.', emo('📏', '→', '📐')),
  on('Context extension', num('Trained on 8,000 positions, you want 32,000. By what factor do you squeeze?', 4, 'Position 32,000 then looks like 8,000.')),
  learn('Lost in the middle', 'Models overlook information in the middle of long texts more often.', 'Like us with long lists: **start and end** stick, the middle blurs.', plot({ f: [x => .62 + .33 * ((x - 5) / 5) ** 2], x: [0, 10], y: [0, 1.1], xl: 'position in the text', yl: 'found' })),
  on('Lost in the middle', mc('Where do you put the most important instruction in a long prompt?', ['At the start or the end', 'Somewhere in the middle', 'It doesn’t matter at all'], 'And test it: newer models are much better at this.')),
]);
export const smallsearch = L('Shrink the search', 'Clusters, codes and buckets', [
  learn('Inverted file index (IVF)', 'Sort vectors into clusters and search only the nearest few.', 'You’re looking for a pizzeria. Search **your part of town**, not the whole country!', plot({ pts: [[1, 1], [1.3, 1.4], [.8, 1.5], [4, 4, 1], [4.3, 3.6, 1], [3.7, 3.5, 1], [4, 1], [4.4, 1.4]], x: [0, 5], y: [0, 5] })),
  on('Inverted file index (IVF)', num('1 million vectors in 1,000 equal clusters. You search 5 of them. How many vectors do you compare?', 5000, '5 × 1,000: only 0.5% of the work.')),
  learn('Product quantisation', 'Cut a vector into pieces and store only the number of the closest pattern.', 'Instead of 768 numbers, only **96 small codes**. A billion vectors suddenly fit into memory.', flow('long vector', 'cut into 8', '8 pattern numbers')),
  on('Product quantisation', num('A vector takes 3,072 bytes, its code takes 96. How many times smaller is it?', 32, '3,072 ÷ 96.')),
  learn('Locality-sensitive hashing', 'A hash that puts similar items into the same bucket.', 'Normal hashes scatter everything. This one **keeps neighbours together**. Then compare only within the bucket.', emo('🪣', '🐱', '🐱', '🪣', '🚗')),
  on('Locality-sensitive hashing', mc('What’s it good for?', ['Finding near-duplicates', 'Storing passwords safely', 'Sorting numbers'], 'For example, to clean up giant text collections.')),
  sort('Which trick?', { 'Search less': ['Look in 5 of 1,000 clusters', 'Compare within one bucket'], 'Store less': ['Short codes for vectors'] }, 'Good vector databases combine both.'),
  learn('Recall at k (search)', 'Share of the true nearest neighbours that the fast search finds.', 'Fast is easy if you’re allowed to be wrong. So always ask: **how many of the true top 10** did it find?', bars([['5 clusters', 91], ['20 clusters', 98], ['all', 100]], { unit: '%' })),
  on('Recall at k (search)', num('The true top 10 are known. The fast search finds 9 of them. What’s the recall in percent?', 90, '9 ÷ 10.', { unit: '%' })),
]);
export const imgtrans = L('From horse to zebra', 'pix2pix, CycleGAN, tidy knobs', [
  learn('Paired translation (pix2pix)', 'Learns picture A → picture B from matching pairs.', 'Sketch → photo, map → satellite. You need **both versions of the same scene**.', emo('✏️', '👜', '→', '📷', '👜')),
  learn('CycleGAN', 'Translates between two kinds of pictures without matching pairs.', 'There’s no photo of the same horse as a zebra! Trick: **there and back again** must give the original.', flow('🐴 horse', '🦓 zebra', '🐴 same horse?')),
  on('CycleGAN', mc('What does the “there and back” rule prevent?', ['That it draws just any zebra', 'That it draws zebras too slowly', 'That its colours fade away'], 'The pose and the background must be preserved, or the way back fails.')),
  on('Paired translation (pix2pix)', sort('Do you have matching pairs?', { 'Yes: pix2pix': ['Street map and satellite photo'], 'No: CycleGAN': ['Summer and winter photos', 'Paintings and photographs'] }, 'Pairs are better, but often they don’t exist.')),
  learn('Disentangled representation', 'Each hidden number controls exactly one property.', 'Knob 1: smile. Knob 2: hair length. **Turn one, and nothing else changes.** A dream!', emo('🎛️', '🙂', '💇')),
  learn('Beta-VAE', 'A VAE with extra pressure on order in the hidden space.', 'β above 1: “**Be tidier!**” The knobs become cleaner, but the pictures blurrier.', fx('loss = rebuild + @beta @times KL')),
  on('Beta-VAE', num('Rebuild 20, KL 5, β = 4. What’s the total loss?', 40, '20 + 4 × 5.')),
  on('Disentangled representation', tf('If turning “smile” also changes the hair colour, the knobs are disentangled.', false, 'Then they’re still tangled together.')),
]);
export const sdes = L('The maths of diffusion', 'Closed form, SDE, ODE, DDIM', [
  learn('Closed-form noising', 'Jump straight to any noise level in a single step.', 'You don’t need 500 small steps. **Mix once**: a bit of picture, a bit of noise.', fx('x_{t} = @sqrt{a} x_{0} + @sqrt{1 − a} @epsilon')),
  on('Closed-form noising', num('a = 0.64. By what factor is the picture multiplied: √0.64?', .8, 'And the noise by √0.36 = 0.6.')),
  on('Closed-form noising', tf('0.8² + 0.6² = 1, so the overall spread stays the same.', true, 'That’s why the square roots are there. Neat, isn’t it?')),
  learn('Stochastic differential equation', 'An equation for motion with a steady pull and random shaking.', 'A leaf in a stream: **current plus turbulence**. Diffusion is exactly that, with infinitely small steps.', fx('dx = f(x, t) dt + g(t) dw')),
  on('Stochastic differential equation', match([['f(x, t) dt', 'The steady pull'], ['g(t) dw', 'The random shaking'], ['dw', 'A tiny step of Brownian motion']], 'What does each part mean?')),
  learn('Reverse process', 'The same path backwards, steered by the score.', 'To run time backwards, you need to know only one thing: **the score**, the direction to more likely pictures.', scene('noise', { dir: 'remove' })),
  learn('Probability flow ODE', 'A path without randomness that leads to the same distribution.', 'The same journey **without shaking**. The same noise always gives the same picture.', plot({ f: [x => 2 * Math.exp(-x * .5) + .3 * Math.sin(6 * x) * Math.exp(-x * .3), x => 2 * Math.exp(-x * .5)], x: [0, 6], y: [-.4, 2.5], names: ['with randomness', 'without'] })),
  on('Probability flow ODE', mc('What’s that good for?', ['Larger steps, repeatable results', 'Smaller steps, more randomness', 'Larger pictures, fewer colours'], 'DDIM is a well-known method of this kind: 50 steps instead of 1,000.')),
  on('Reverse process', num('1,000 steps shrink to 50. How many times faster is it?', 20, '1,000 ÷ 50.')),
  on('Reverse process', order('One training step of a diffusion model', ['Take a real picture', 'Choose a random noise level', 'Mix in noise in one jump', 'Predict the noise', 'Compare and adjust the weights'], 'No loop over all steps needed. That’s why training is so simple.')),
]);
export const agents2 = L('Even cleverer agents', 'Traces, Dyna and MuZero', [
  learn('Eligibility trace', 'A fading memory of which states led to the reward.', 'You get a star! Who deserves it? **The last step most**, earlier ones a bit less.', bars([['3 steps ago', 25], ['2 steps ago', 50], ['last step', 100]])),
  on('Eligibility trace', num('The trace is 1 and fades by half each step. What is it after 3 steps?', .125, '1 → 0.5 → 0.25 → 0.125.')),
  learn('Dyna', 'Learn from real steps and from imagined steps in your own model.', 'One real step, then **ten in your head**. You get more out of each experience.', flow('real step', 'update the model', '10 imagined steps')),
  on('Dyna', mc('When is Dyna especially useful?', ['When real steps are expensive', 'When steps cost nothing', 'When there’s no goal'], 'For a robot, for example, where every fall costs money.')),
  learn('MuZero', 'Learns its own inner model of a game, without being told the rules.', 'AlphaZero knew the rules. MuZero **works them out itself**, but only what matters for winning.', emo('♟️', '🎮', '🧠')),
  on('MuZero', order('Less and less help from humans', ['AlphaGo: human games + rules', 'AlphaZero: rules only', 'MuZero: not even the rules'], 'Each one needed less and could do more.')),
]);
export const agents22 = L('Luck, risk and limits', 'The whole spread of returns, and safety', [
  learn('Distributional RL', 'Predicts the whole spread of possible returns, not only the average.', 'Average 50. But is it **always 50**, or half the time 0 and half the time 100? A huge difference!', bars([['0 points', 50], ['50 points', 0], ['100 points', 50]], { unit: '%' })),
  on('Distributional RL', num('Half the time 0 points, half the time 100. What’s the average?', 50, 'And yet you never get 50!')),
  on('Distributional RL', mc('Route A always takes 30 minutes, route B 10 or 50. You must catch a train in 40. Which one?', ['Route A', 'Route B', 'It makes no difference'], 'Both average 30. Only the spread shows the risk.')),
  learn('Safe RL', 'Maximise reward while keeping risks below a limit.', '“Drive fast, **but never faster than allowed**.” The limit isn’t negotiable, no matter how large the reward.', emo('🏎️', '🚧', '✅')),
  on('Safe RL', mc('How does it differ from simply subtracting points for accidents?', ['The limit always holds', 'It’s exactly the same', 'It uses no reward at all'], 'Penalties can be outweighed by enough reward. A limit can’t.')),
  on('Safe RL', sort('Reward or limit?', { 'Reward': ['Arrive quickly', 'Use little fuel'], 'Limit': ['Never hit anyone', 'Stay below 50 km/h'] }, 'More reward is nice. A limit isn’t up for trade.')),
]);
export const traffic = L('Thousands at once', 'Balancing, scaling and queues', [
  learn('Load balancer', 'Spreads incoming requests over several servers.', 'Like the friendly person at the airport: “**Counter 4 is free!**”', flow('requests', 'balancer', 'server 1, 2, 3')),
  on('Load balancer', num('900 requests per second, evenly over 3 servers. How many does each get?', 300, '900 ÷ 3.')),
  learn('Autoscaling', 'Starting and stopping servers automatically as demand changes.', 'Monday 9 a.m.: 10 servers. Sunday night: one. **You pay only for what you need.**', plot({ f: [x => 5.5 - 4.5 * Math.cos(x / 24 * 2 * Math.PI - .4)], x: [0, 24], y: [0, 11.5], xl: 'hour', yl: 'servers' })),
  on('Autoscaling', mc('What’s awkward about it with large models?', ['Loading the model takes minutes', 'The model answers too quickly', 'A model needs no servers at all'], 'It’s called a **cold start**. So keep one server warm.')),
  learn('Message queue', 'A waiting line between services, so nothing gets lost.', 'The kitchen is overloaded? **The orders hang on the rail** and are worked through one by one.', flow('app', 'queue', 'worker')),
  on('Message queue', sort('Answer at once or put it in the queue?', { 'At once': ['Is this payment fraud?', 'Search suggestions'], 'Queue': ['Turn 500 videos into text', 'Weekly report'] }, 'Is somebody waiting in front of the screen?')),
]);
export const traffic2 = L('Letters, calls and limits', 'REST, gRPC and rate limits', [
  learn('REST and gRPC', 'Two ways services talk: readable JSON, or fast binary messages.', 'REST: **a letter** anyone can read. gRPC: **shorthand**, fast, for colleagues only.', cmp(['REST', ['Readable', 'For everyone']], ['gRPC', ['Compact, fast', 'Between services']])),
  on('REST and gRPC', mc('Millions of small calls between your own services. Which one?', ['gRPC', 'REST', 'Email'], 'Less to pack and unpack.')),
  on('REST and gRPC', mc('Strangers all over the world should use your service easily. Which one?', ['REST', 'gRPC', 'Neither'], 'Every browser can read it, and people can too.')),
  learn('Rate limiting', 'Limiting how many requests each user may send per minute.', 'So one person **doesn’t eat the whole buffet**. Code 429: “Please slow down.”', emo('🍽️', '✋')),
  on('Rate limiting', num('60 requests per minute are allowed. A script sends 5 per second. After how many seconds is it blocked?', 12, '60 ÷ 5 = 12.', { unit: 's' })),
  on('Rate limiting', tf('A limit also protects you from a broken program that asks without end.', true, 'Not only bad people overload servers. Bugs do it too.')),
]);
export const oversight = L('Watch clever models closely', 'Good only when watched?', [
  learn('Deceptive alignment', 'A model that behaves well only while it’s being watched.', 'A pupil who’s good **as long as the teacher’s in the room**. How would you notice?', emo('🧑‍🏫', '😇', '🚪', '😈')),
  on('Deceptive alignment', mc('Why is that hard to detect with tests?', ['It behaves well during tests', 'Tests are forbidden', 'The model is too slow'], 'That’s why researchers also look inside the model.')),
  learn('Sandbagging', 'A model performs worse on purpose in a test.', 'Pretending to be **weaker than you are**, so nobody gets worried.', bars([['in the test', 40], ['really', 90]], { unit: '%' })),
  on('Sandbagging', tf('A low score in a danger test always proves that a model is harmless.', false, 'It could be sandbagging, or the test could have been badly asked.')),
  learn('Dangerous capability evaluation', 'Testing before release whether a model could enable serious harm.', 'Could it help with **attacks or weapons**? Check first, release later. With clear stopping rules.', flow('test', 'risk too high?', 'protect or stop')),
  on('Dangerous capability evaluation', order('Release a powerful model responsibly', ['Set limits in advance', 'Test for dangerous abilities', 'Add protection', 'Release step by step', 'Keep watching'], 'The limits come first, so nobody talks them away later.')),
]);
export const oversight2 = L('Locks and rights', 'AI control and privacy law', [
  learn('AI control', 'Safety measures that work even if the model has bad intentions.', 'Don’t hope, **secure**: few permissions, a second model checks, people approve the important steps.', stack(['Human approves big steps', 'Second model checks', 'Few permissions'])),
  on('AI control', multi('Which measures belong to AI control?', ['Sandbox without internet', 'A trusted model checks outputs', 'Log everything'], ['Blind trust'], 'Several layers of Swiss cheese: the holes rarely line up.')),
  on('AI control', tf('AI control only works if we’re sure the model means well.', false, 'It’s made exactly for the case that we aren’t sure.')),
  learn('Privacy law', 'Rules such as the GDPR that give people rights over their data.', 'Ask for it, correct it, delete it. **You decide about your data.** Those who build ML must be able to do that.', emo('📜', '🔐', '🧍')),
  on('Privacy law', mc('Someone asks you to delete their data. What must you be able to do?', ['Find it and delete it', 'Send them a voucher', 'Ignore it'], 'So keep track from the start of where each record lives.')),
  on('Privacy law', mc('Which data may a shop keep about you?', ['What it needs, and tells you about', 'Everything it can find out about you', 'Whatever other shops know about you'], 'Only what’s needed, for a clear purpose.')),
]);
export const quasi = L('Compare without an experiment', 'Twins, trends and nudges', [
  learn('Propensity score', 'The chance that someone gets the treatment, given their features.', 'Find two people with the **same chance** of getting the treatment. One got it, one didn’t. Compare them!', emo('🧍', '💊', '⚖️', '🧍')),
  on('Propensity score', mc('Why not simply compare all treated with all untreated people?', ['The groups differ from the start', 'Both groups are too much alike', 'There are always too few people'], 'Sick people take more medicine. That doesn’t mean medicine makes them sick!')),
  learn('Difference-in-differences', 'Compare the change in one group with the change in another.', 'City A builds a tram, city B doesn’t. **How much more** did A change than B?', plot({ f: [x => 1 + .3 * x + (x > 3 ? (x - 3) * .7 : 0), x => .5 + .3 * x], x: [0, 6], y: [0, 5.5], names: ['with tram', 'without'] })),
  on('Difference-in-differences', num('A goes from 20 to 35. B goes from 18 to 23. What’s the effect?', 10, '15 − 5 = 10. Five would have happened anyway.')),
  learn('Instrumental variable', 'Something that nudges the treatment but affects the result only through it.', 'Does college raise your pay? Clever people go more often… But whoever **lives close to a college** goes more often too, and living there is mostly luck!', flow('distance', 'college', 'pay')),
  on('Instrumental variable', mc('When is an instrument invalid?', ['If it affects the result directly', 'If it’s random', 'If it affects the treatment'], 'If living near a college alone raised pay, the trick would fail.')),
]);
export const quasi2 = L('Just above, just below', 'Cut-offs, and whom to convince', [
  learn('Regression discontinuity', 'Compare those just above a cut-off with those just below.', '50 points = scholarship, 49 = none. **Practically the same people**, separated only by luck!', plot({ f: [x => (x < 50 ? 1 + .02 * x : NaN), x => (x < 50 ? NaN : 2 + .02 * x)], x: [0, 100], y: [0, 4.6], xl: 'exam points', yl: 'later income', names: ['no scholarship', 'scholarship'] })),
  on('Regression discontinuity', num('Just below the cut-off, people earn 2,400. Just above it 2,650. What’s the effect of the scholarship?', 250, 'The jump at the cut-off.')),
  on('Regression discontinuity', mc('Why compare only people close to the line?', ['They’re almost the same', 'There are more of them', 'They’re easier to reach'], '49 or 50 points: that’s luck, not talent.')),
  learn('Uplift modelling', 'Predicts whom an action really changes.', 'Some buy anyway. Some never. **Send the voucher only to those who’ll buy because of it.**', table(['', 'buys without', 'buys with'], [['loyal', '✓', '✓'], ['persuadable', '✗', '✓'], ['lost', '✗', '✗']])),
  on('Uplift modelling', num('With a voucher 12% buy, without 9%. How many percentage points is the uplift?', 3, '12 − 9.')),
  on('Uplift modelling', sort('Send a voucher?', { 'Yes': ['Buys only with a voucher'], 'No': ['Buys anyway', 'Never buys', 'Gets annoyed by ads'] }, 'Only those you can change are worth it.')),
]);
export const graphs2 = L('More from networks', 'Laplacian, walks and attention', [
  learn('Graph Laplacian', 'A matrix from degrees minus connections that measures how smooth values are.', 'Friends with similar values: small. Friends with **very different** ones: large.', fx('L = D − A')),
  on('Graph Laplacian', num('A node has 4 neighbours. What’s its number on the diagonal of L = D − A?', 4, 'D holds the number of neighbours.')),
  learn('Node2vec', 'Turns nodes into vectors by random walks, treating walks as sentences.', 'Stroll through the network and write down whom you meet. **That’s a sentence!** Then use word2vec.', flow('random walk', 'Ana Bo Cem Bo', 'word2vec')),
  on('Node2vec', mc('Which nodes get similar vectors?', ['Those met on the same walks', 'Those with short names', 'All of them'], '“You shall know a node by the company it keeps.”')),
  learn('Graph attention', 'Each neighbour gets its own learned weight.', 'Not every friend’s advice counts the same. **Attention decides** who matters.', graph([['you', .5, .5], ['expert', .15, .2], ['joker', .85, .2], ['neighbour', .5, .92]], [[0, 1], [0, 2], [0, 3]], { hot: [1] })),
  on('Graph attention', tf('Plain averaging gives every neighbour the same say. Graph attention doesn’t.', true, 'It’s called GAT for short.')),
]);
export const graphs22 = L('Who fits together?', 'Link prediction and knowledge graphs', [
  learn('Link prediction', 'Estimates whether two nodes should be connected.', '“**People you may know**”: many shared friends, not yet connected.', graph([['Ana', .15, .5], ['Bo', .5, .15], ['Cem', .5, .85], ['Dia', .85, .5]], [[0, 1], [0, 2], [3, 1], [3, 2]])),
  on('Link prediction', num('In the picture: how many friends do Ana and Dia share?', 2, 'Bo and Cem. So: “Do you know Dia?”', { v: graph([['Ana', .15, .5], ['Bo', .5, .15], ['Cem', .5, .85], ['Dia', .85, .5]], [[0, 1], [0, 2], [3, 1], [3, 2]]) })),
  on('Link prediction', mc('Which of these is link prediction, too?', ['Will this medicine act on that protein?', 'Is this photo of a street too blurry?', 'How do you spell the word “rhythm”?'], 'Medicines and proteins form a network. New links there can be new cures.')),
  learn('Knowledge graph', 'Facts stored as triples: thing, relation, thing.', '(Paris, **capital of**, France). Millions of those, and you can ask questions of them.', graph([['Paris', .15, .3], ['France', .85, .3], ['Eiffel Tower', .5, .88]], [[0, 1], [2, 0]], { dir: true })),
  on('Knowledge graph', fill('Complete the triple: (Tokyo, [[capital]] of, [[Japan]])', ['tower', 'Paris'], 'Subject, relation, object. It helps LLMs stick to the facts.')),
  on('Knowledge graph', mc('(Paris, capital of, France) and (France, part of, Europe). What follows?', ['Paris is in Europe', 'Europe is in Paris', 'Nothing at all'], 'Walk along two arrows and you’ve learned something new.')),
]);
