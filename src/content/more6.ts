/** Lessons that close the gaps found by the curriculum audit, worlds 8 to 10. */
import { on, lesson as L, learn, mc, multi, tf, fill, num, match, order, flow, py, table, cmp, bars, plot, fx, heat, emo, graph, mats, net } from './dsl';

// ---------- World 8
export const healthy = L('Is the line healthy?', 'A check-up for your straight line', [
  learn('Residual plot', 'Shows the leftover error of every point.', 'A healthy model leaves **boring dust**: no shape, no pattern. See a smile or a wave? The line missed something.', plot({ pts: [[1, .3], [2, -.4], [3, .2], [4, -.1], [5, .4], [6, -.3], [7, .1]], x: [0, 8], y: [-1.2, 1.2], xl: 'prediction', yl: 'error' })),
  mc('Your residuals form a clear U. What does that mean?', ['The truth is curved, your line isn’t', 'The line is a perfect fit already', 'There’s far too much data for one line'], 'A pattern in the leftovers is something you could still learn.'),
  learn('Heteroscedasticity', 'The errors grow (or shrink) along the line.', 'Cheap houses: off by 5,000. Villas: off by **500,000**. The dots look like a trumpet. Predicting the log often helps.', plot({ pts: [[1, .1], [2, -.2], [3, .3], [4, -.5], [5, .7], [6, -.9], [7, 1.1]], x: [0, 8], y: [-1.4, 1.4], xl: 'price', yl: 'error' })),
  mc('What shape does the residual plot have then?', ['A trumpet', 'A flat band', 'A circle'], 'Narrow on one side, wide on the other.'),
  learn('Leverage', 'How strongly a single point can pull the line.', 'A point **far out on the side** has a long lever, like a child at the end of a seesaw.', plot({ f: [x => .2 + .45 * x], pts: [[1, 1], [1.5, .8], [2, 1.2], [2.4, .9], [9, 4.4]], x: [0, 10], y: [0, 5] })),
  mc('Which point can turn the line most?', ['One far to the right, alone', 'One in the middle of the crowd', 'All the same'], 'Long lever, big turn.'),
  learn('Variance inflation factor', 'Says how much a feature is just a mix of the others.', 'Height in cm **and** height in inches? The model can’t decide who gets the credit. Above 5 or 10: drop one.', fx('VIF = @frac{1}{1 − R^{2}}')),
  num('The other columns explain 90% of a feature (R² = 0.9). What’s its VIF?', 10, '1 ÷ (1 − 0.9) = 10. Time to drop it.'),
]);
export const liars = L('Many lines, one truth', 'Fit a line when some points lie', [
  learn('RANSAC', 'Tries lines through a few random points and keeps the one most others agree with.', 'Take two points, draw a line, count who’s close. **Repeat.** The liars never agree with each other.', flow('pick 2', 'draw', 'count friends', 'repeat')),
  mc('Line A has 40 points close to it, line B has 12. Which one does RANSAC keep?', ['A', 'B', 'The average of both'], 'The biggest crowd wins.'),
  learn('Theil–Sen estimator', 'Takes the median slope of all pairs of points.', 'Every pair of points votes for a slope. **The middle vote wins**, so a few liars can’t do harm.', flow('all pairs', 'their slopes', 'median')),
  num('The pairs vote for the slopes 1, 2, 2, 3 and 90. Which slope wins?', 2, 'The middle one. The 90 doesn’t matter.'),
  learn('Bayesian linear regression', 'Keeps a whole bundle of likely lines instead of one.', 'Where you have data, the lines **hug each other**. Far away they fan out: “I’m not sure here.”', plot({ f: [x => 1 + .5 * x, x => .8 + .56 * x, x => 1.2 + .44 * x], pts: [[2, 2], [3, 2.6], [4, 2.9]], x: [0, 10], y: [0, 7] })),
  mc('Where is the bundle of lines widest?', ['Far away from the data', 'Right at the data', 'It’s the same everywhere'], 'No data, no certainty.'),
]);
export const bendy = L('Bendy rulers', 'Smooth curves without wild swings', [
  learn('Spline', 'Short curves joined smoothly at a few points.', 'Shipbuilders bent a thin **strip of wood** around nails. A spline does the same with maths.', plot({ f: [x => 2 + Math.sin(x * 1.1)], x: [0, 8], y: [0, 4], marks: [{ x: 2, y: 2.8, s: 'knot' }, { x: 5.5, y: 1.8, s: 'knot' }] })),
  mc('Why not one polynomial of degree 20 instead?', ['It swings wildly at the edges', 'It’s as straight as a ruler', 'It can’t reach most points'], 'Many gentle pieces beat one wild curve.'),
  learn('Local regression', 'Fits a little line at every spot, using only the neighbours.', 'Slide a **window** along. Inside, near points count more. Join the little lines and you get a smooth curve (LOESS).', flow('window', 'little line', 'slide on')),
  mc('You make the window wider. What happens to the curve?', ['It gets smoother', 'It gets wilder', 'Nothing'], 'More neighbours, more averaging.'),
  learn('Kernel density estimation', 'Puts a small hill on every point and adds them up.', 'A histogram without corners. Where many points stand together, the **hills pile up**.', plot({ f: [x => .7 * Math.exp(-((x - 2) ** 2)) + .7 * Math.exp(-((x - 2.8) ** 2)) + .7 * Math.exp(-((x - 6) ** 2))], pts: [[2, 0], [2.8, 0], [6, 0]], x: [0, 8], y: [0, 1.6] })),
  num('5 points, each gives a hill of area 1/5. What’s the whole area?', 1, 'It’s a probability curve, so it must be 1.'),
]);
export const repair = L('Repair the confidence', 'Turn scores into honest chances', [
  learn('Expected calibration error', 'The average gap between what a model claims and what comes true.', 'It says “90% sure” and is right only 70% of the time: a **gap of 20 points**. Average the gaps over all levels.', bars([['claims', 90], ['true', 70]], { unit: '%' })),
  num('A model says 80% and is right 65% of the time. How many percentage points is the gap?', 15, '80 − 65.'),
  learn('Platt scaling', 'Sends the scores through an S-curve that fits the truth.', 'Just **two knobs**: shift and stretch. Works with little data.', plot({ f: [x => 1 / (1 + Math.exp(-1.3 * x + .5))], x: [-4, 5], y: [0, 1.05], xl: 'score', yl: 'real chance' })),
  num('How many knobs does Platt scaling fit?', 2, 'One for the slope, one for the shift.'),
  learn('Isotonic regression', 'Fits a staircase that never goes down.', 'No fixed shape: only the rule “**more score, more chance**”. Needs more data, but bends as it likes.', plot({ f: [x => (x < 2 ? .1 : x < 4 ? .3 : x < 5 ? .7 : .9)], x: [0, 7], y: [0, 1.05] })),
  mc('You only have 80 examples to repair the scores. Which method is safer?', ['Platt scaling', 'Isotonic regression', 'Neither'], 'Two knobs can’t overfit much. A free staircase can.'),
  tf('Repair the scores on data the model wasn’t trained on.', true, 'On its own training data, a model looks better than it is.'),
]);
export const cards = L('More score cards', 'For lopsided data, long lists and phone calls', [
  learn('Balanced accuracy', 'The average of how well each class is found.', '99 healthy, 1 ill. Always say “healthy”: 99% accuracy, but balanced only **50%**.', bars([['healthy found', 100], ['ill found', 0], ['balanced', 50]], { unit: '%', hot: 2 })),
  num('You find 90% of the cats and 70% of the dogs. What’s the balanced accuracy in percent?', 80, '(90 + 70) ÷ 2.', { unit: '%' }),
  learn('F-beta score', 'An F1 where you choose what matters more: recall or precision.', '**F2** cares more about recall (find every tumour!). **F0.5** cares more about precision (no mail lost to spam!).', cmp(['F2', ['Don’t miss any']], ['F0.5', ['Don’t cry wolf']])),
  mc('You look for cracks in aeroplane wings. Which score fits?', ['F2', 'F0.5', 'Plain accuracy'], 'A missed crack is far worse than one check too many.'),
  learn('Top-k accuracy', 'Counts as right if the answer is among the k best guesses.', '1,000 kinds of animals, and a husky looks like a malamute. **Top 5** is a fairer test.', bars([['malamute', 40], ['husky', 35], ['wolf', 15], ['fox', 6], ['dog', 4]], { hot: 1, unit: '%' })),
  mc('The truth is “husky”, second on the list. Is that right at top 5?', ['Yes', 'No'], 'It’s among the five. At top 1 it would be wrong.'),
  learn('Lift chart', 'Shows how much better than random calling the top of your list is.', 'You can only call 10% of all customers. The top of your list buys **4 times as often** as average: lift 4.', bars([['top 10%', 4], ['next 10%', 2.5], ['next 10%', 1.5], ['average', 1]])),
  num('On average 5% buy. In your top group 20% buy. What’s the lift?', 4, '20 ÷ 5.'),
]);

// ---------- World 9
export const slips = L('Learn from your slips', 'Weak helpers, strong team', [
  learn('Weak learner', 'A model only slightly better than guessing.', 'A tree with **one question**: “Is it heavier than 3 kg?” Silly alone, but thousands of them become champions.', graph([['> 3 kg?', .5, .2], ['dog', .2, .8], ['cat', .8, .8]], [[0, 1, 'yes'], [0, 2, 'no']], { dir: true })),
  mc('What’s the least a weak learner must do?', ['Beat a coin flip', 'Be right 90% of the time', 'Never be wrong'], '51% is enough, if you have many.'),
  learn('AdaBoost', 'Makes the missed examples heavier, so the next helper looks at them.', 'Like a **teacher** who practises exactly the words you got wrong. In the end, better helpers get a louder vote.', flow('train', 'mistakes get heavier', 'train the next')),
  mc('An example was classified wrongly. What does AdaBoost do with it?', ['Makes it heavier', 'Deletes it', 'Changes its label'], 'The next helper must take care of it.'),
  learn('Extra trees', 'A forest that also picks its cuts at random.', 'A normal forest searches for the best cut. Extra trees **throw darts** and take the best of them. Faster, and even more different from each other.', cmp(['Random forest', ['Best cut']], ['Extra trees', ['Random cuts']])),
  mc('Why are random cuts not a disaster?', ['Many trees average the noise away', 'Random cuts are always the best', 'Each tree is checked by a person'], 'Each tree is sloppier, the crowd is more diverse.'),
]);
export const racers = L('Race of the boosters', 'The tools that win competitions', [
  learn('Histogram boosting', 'Sorts values into about 256 bins and only tries cuts between bins.', 'A million different incomes? Put them into **256 boxes**. Hardly any loss, enormously faster.', bars([['0–10k', 3], ['10–20k', 8], ['20–30k', 6], ['30k+', 2]])),
  num('A column has 256 bins. How many cuts between bins are there?', 255, 'One fewer than bins. Not a million!'),
  learn('LightGBM', 'A very fast booster that always grows the most useful leaf.', 'Others grow floor by floor. LightGBM grows **where it hurts most**. Great for huge tables. Limit the leaves, or it overfits.', graph([['root', .5, .1], ['leaf', .2, .45], ['·', .75, .45], ['leaf', .55, .85], ['leaf', .92, .85]], [[0, 1], [0, 2], [2, 3], [2, 4]], { dir: true })),
  mc('What’s LightGBM’s way of growing a tree?', ['The leaf that helps most', 'One whole level at a time', 'Random leaves'], 'That gives deep, lopsided trees.'),
  learn('CatBoost', 'A booster that handles categories by itself.', 'City, brand, colour: **no encoding needed**. It’s careful not to peek at the label while turning them into numbers.', emo('🏙️', '🎨', '🏷️', '🐈')),
  mc('Your table is full of text categories. Which booster is made for that?', ['CatBoost', 'AdaBoost', 'k-NN'], 'The “Cat” stands for category.'),
  learn('Voting ensemble', 'Different models vote, or average their chances.', 'A tree, a line and a neighbour model make **different mistakes**. Together they’re steadier.', emo('🌳', '📏', '👥', '🗳️')),
  num('Three models say 0.6, 0.9 and 0.9. What’s the average chance?', .8, '2.4 ÷ 3.', { tol: .001 }),
]);
export const gradegroups = L('Grade the groups', 'Are these clusters any good?', [
  learn('Rand index', 'The share of pairs that two groupings agree on.', 'Take any two animals: **together or apart**? If both groupings say the same, that’s a point.', emo('🐱', '🐱', '|', '🐶')),
  num('Two groupings agree on 8 of 10 pairs. What’s the Rand index?', .8, '8 ÷ 10. The “adjusted” one also removes lucky hits.', { tol: .001 }),
  learn('V-measure', 'Checks two things: groups are pure, and classes stay together.', 'All cats in one group, and **only cats** in it. One without the other is easy to cheat.', cmp(['Pure', ['No strangers inside']], ['Complete', ['Nobody left outside']])),
  mc('Every animal gets its own group. What’s wrong with that?', ['Pure, but torn apart', 'Together, but mixed', 'Nothing'], 'Perfectly pure and perfectly useless.'),
  learn('Gap statistic', 'Compares your clusters with clusters found in pure noise.', 'k-means finds groups **even in dust**. Only trust a k that beats the dust clearly.', bars([['your data', 9], ['pure noise', 4]])),
  mc('Your clusters are as tight as those in random dust. What do you conclude?', ['There are probably no groups', 'Take more clusters', 'The groups are perfect'], 'Not every data set has tribes.'),
]);
export const moregroups = L('More ways to group', 'Climb hills, sort letters, draw maps', [
  learn('Mean shift', 'Each point climbs to where the crowd is thickest.', 'Like hikers who always walk **towards the most people**. All who meet on one hill form a group. No k needed!', flow('look around', 'step to the crowd', 'repeat')),
  mc('Who decides how many groups mean shift finds?', ['The number of hills in the data', 'You do, by choosing k at the start', 'It always finds exactly three'], 'You only choose how far each point looks.'),
  learn('HDBSCAN', 'DBSCAN for groups of different density.', 'A village and a big city on one map? DBSCAN needs one distance for both. HDBSCAN **tries them all** and keeps the groups that last longest.', cmp(['DBSCAN', ['One distance for all']], ['HDBSCAN', ['Every density']])),
  mc('Your groups are dense in one place and thin in another. What do you use?', ['HDBSCAN', 'k-means', 'DBSCAN with one distance'], 'It’s made for exactly that.'),
  learn('BIRCH', 'Squeezes the data into small summaries first, then groups those.', 'Millions of letters: first into **pigeonholes**, then sort the pigeonholes. One look at the data is enough.', flow('data', 'summaries', 'groups')),
  mc('When does BIRCH shine?', ['With huge data', 'With ten points', 'With pictures only'], 'It never needs all the data in memory.'),
  learn('Self-organising map', 'A grid of cells that slowly wraps itself around the data.', 'Like throwing a **fishing net** over the points. Neighbouring cells end up with similar things.', heat([[1, 2, 5], [2, 3, 6], [4, 6, 9]])),
  mc('What do neighbouring cells of the map hold?', ['Similar things', 'Opposites', 'The same number of points'], 'That’s what makes it a map.'),
]);
export const unroll = L('Unroll the map', 'Flatten curved data', [
  learn('Multidimensional scaling', 'Draws a map from nothing but distances.', 'You only know how far cities are from each other? MDS **draws the map** for you.', table(['', 'Rome', 'Oslo'], [['Rome', 0, 2000], ['Oslo', 2000, 0]])),
  mc('What does MDS need as input?', ['A table of distances', 'Labels', 'A photo of the map'], 'It places the points so that the distances fit.'),
  learn('Isomap', 'MDS with distances measured along the surface.', 'An ant on a **Swiss roll** can’t jump through the cake. It must walk along the dough.', emo('🐜', '🍥', '📏')),
  mc('Two points lie on neighbouring layers of the roll. How far apart are they for Isomap?', ['Far: along the dough', 'Close: straight through', 'Zero'], 'Hop from neighbour to neighbour along the surface.'),
  learn('Locally linear embedding', 'Keeps each point as the same mix of its neighbours.', '“I’m halfway between Ana and Bo.” In the flat map, that sentence **must still be true**.', flow('mix of neighbours', 'flatten', 'same mix')),
  num('A point is exactly halfway between A at 2 and B at 6. Where is it?', 4, 'And in the new map it’s halfway again.'),
  learn('Kernel PCA', 'PCA after lifting the data with a kernel.', 'A ring inside a ring: no straight direction helps. **Lift it first**, then the main directions separate them.', flow('lift', 'PCA', 'unrolled')),
  mc('Which data needs kernel PCA instead of plain PCA?', ['Two rings, one inside the other', 'One long and straight cloud', 'A single column of numbers'], 'Plain PCA only knows straight lines.'),
]);
export const onecause = L('One cause, many answers', 'Find what hides behind the columns', [
  learn('Factor analysis', 'Explains many columns by a few hidden causes plus noise.', 'Good at reading, spelling and stories? One hidden cause: **language skill**. You never see it, only its traces.', graph([['language', .5, .12], ['reading', .12, .85], ['spelling', .5, .85], ['stories', .88, .85]], [[0, 1], [0, 2], [0, 3]], { dir: true })),
  mc('What’s a “factor”?', ['A hidden cause behind columns', 'The column with the largest numbers', 'A kind of error'], 'It’s guessed from how the columns move together.'),
  learn('Latent semantic analysis', 'SVD on a word table: texts about the same topic move together.', '“Car” and “automobile” rarely meet in one text, but they keep the **same company**. LSA puts them side by side.', flow('word table', 'SVD', 'topics')),
  mc('Which tool does LSA use inside?', ['SVD', 'A decision tree', 'k-means'], 'The strongest directions of a word table are its topics.'),
  learn('Canonical correlation', 'Finds mixes of two tables that move together most.', 'Table one: what children eat. Table two: how they sleep. Which **mix of foods** goes with which **mix of sleep**?', cmp(['Food', ['mix of columns']], ['Sleep', ['mix of columns']])),
  mc('How many tables does canonical correlation compare?', ['Two', 'One', 'None'], 'PCA looks inside one table, CCA between two.'),
  learn('Partial least squares', 'Squeezes the columns towards what predicts the label.', 'PCA keeps what **varies most**. PLS keeps what **helps to predict**. Loved in chemistry: 1,000 columns, 50 samples.', cmp(['PCA', ['Never looks at y']], ['PLS', ['Looks at y']])),
  mc('Which one looks at the label while squeezing?', ['PLS', 'PCA', 'Both'], 'That’s the whole difference.'),
]);
export const oddneighbour = L('Odd among neighbours', 'Oddballs that only stand out up close', [
  learn('Local outlier factor', 'Compares how crowded it is around you with how crowded it is around your neighbours.', 'A house 50 m from the next one: normal in the country, **strange in the city**.', emo('🏘️', '🏘️', '🏚️')),
  mc('Your neighbours live tightly packed, you stand alone. How’s your score?', ['High: an oddball', 'About 1: normal', 'Zero'], 'About 1 means “as crowded as my neighbours”.'),
  learn('Robust covariance', 'Draws an ellipse around the healthy core and flags what’s outside.', 'First find the tidiest **half of the data**, then measure from there. Outliers can’t stretch the ellipse.', plot({ pts: [[2, 2], [2.4, 2.3], [2.8, 2.5], [2.2, 1.8], [3, 2.9], [6, .8]], x: [0, 7], y: [0, 4] })),
  mc('Why use only the tidy core?', ['Outliers would blow up the ellipse', 'Outliers would shrink the ellipse', 'The other points are always wrong'], 'Otherwise the oddballs make themselves look normal.'),
  learn('Change-point detection', 'Finds the moment when a series starts to behave differently.', 'The machine hummed at 50, then **suddenly at 58**. Not one odd value, but a new normal.', plot({ f: [x => (x < 5 ? 2 : 3.6)], x: [0, 10], y: [0, 5] })),
  num('Readings: 5, 5, 6, 5, 9, 9, 10. At which place does the new normal start?', 5, 'The fifth reading is the first high one.'),
]);
export const tube = L('A tube around the points', 'The support vector idea, for numbers', [
  learn('Support vector regression', 'Fits a line with a tube: errors inside the tube don’t count.', 'Off by less than **ε**? Who cares! Only points outside the tube pull the line.', plot({ f: [x => 1 + .4 * x, x => 1.6 + .4 * x, x => .4 + .4 * x], pts: [[1, 1.5], [3, 2.1], [5, 3.2], [7, 4.9], [8, 4]], x: [0, 9], y: [0, 6] })),
  num('The tube is ±2 wide. A point is off by 5. How much of that counts?', 3, '5 − 2. Only the part outside.'),
  mc('What are the support vectors here?', ['Points on or outside the tube', 'Points inside the tube', 'All points'], 'The ones inside could vanish without changing anything.'),
  learn('Kernel ridge regression', 'Ridge regression lifted by a kernel, so it can bend.', 'Take tame ridge, add the kernel trick, and **curves** come out. One formula, no iterations, but every point must be kept.', flow('ridge', '+ kernel', 'smooth curve')),
  mc('What’s the drawback with a million points?', ['It needs a million × million table', 'It can only draw straight borders', 'It needs a label for each point'], 'Every pair of points is compared.'),
]);
export const apart = L('Take time apart', 'Trend, season, storms and causes', [
  learn('STL decomposition', 'Splits a series into trend, season and rest.', 'Ice cream sales = growing town **+ summer + luck**. Look at each part alone.', flow('sales', 'trend', 'season', 'rest')),
  num('Trend 100, season +30, rest −5. What were the sales?', 125, '100 + 30 − 5.'),
  learn('SARIMA', 'ARIMA that also remembers the same time last season.', 'December looks like November, but even more like **last December**.', fx('today @approx yesterday + last@sp year')),
  mc('Monthly data with a yearly rhythm. Which month also helps to predict next March?', ['Last March', 'Last July', 'None'], 'The season is 12 steps long.'),
  learn('GARCH', 'Predicts how wild it will be, not where it goes.', 'On the stock market, **storms follow storms**. After a wild day comes another wild day, up or down.', bars([['Mo', 1], ['Tu', 1], ['We', 6], ['Th', 5], ['Fr', 4]])),
  mc('What does GARCH forecast?', ['The size of the swings', 'The exact price tomorrow', 'The date of the next crash'], 'Banks use it to measure risk.'),
  learn('Granger causality', 'Checks if the past of A helps to predict B.', 'If yesterday’s **clouds** help to predict today’s rain, clouds “Granger-cause” rain. It’s about predicting, not about real causes.', flow('A yesterday', 'B today')),
  tf('Granger causality proves that A really causes B.', false, 'The rooster’s cry predicts the sunrise too.'),
]);
export const hearts = L('A click is not a heart', 'Recommend when nobody gives stars', [
  learn('Implicit feedback', 'Clicks, watching and buying instead of ratings.', 'Hardly anyone gives stars, but everybody clicks. Careful: **no click isn’t “I hate it”**. Maybe you never saw it.', emo('🖱️', '👀', '🛒')),
  mc('You never clicked on a film. What does the app know?', ['Nearly nothing', 'That you hate it', 'That you love it'], 'Perhaps you just never saw it.'),
  learn('Alternating least squares', 'Fix the films and solve for the users, then swap, again and again.', 'Both unknown at once: hard. One at a time: **easy**! And every user can be solved on another computer.', flow('fix films', 'solve users', 'fix users', 'solve films')),
  mc('Why solve only one side at a time?', ['Then it’s plain least squares', 'Then no data is needed any more', 'Then both sides are always equal'], 'Each half is a problem with an exact answer.'),
  learn('Bayesian personalised ranking', 'Learns that what you clicked should stand above what you didn’t.', 'Never mind the exact score. **Clicked film above unclicked film**, for millions of pairs.', flow('clicked', 'above', 'not clicked')),
  mc('What does one training example look like here?', ['A pair: clicked and not clicked', 'One film with its star rating', 'A list of all film titles'], 'The order counts, not the number.'),
  learn('Mean reciprocal rank', 'Averages 1 ÷ the place of the first good hit.', 'First place: 1. Second: **½**. Tenth: only 0.1. Good for search: people look at the top.', bars([['1st', 1], ['2nd', .5], ['3rd', .33], ['4th', .25]])),
  num('Search one: first hit on place 1. Search two: on place 2. What’s the mean reciprocal rank?', .75, '(1 + 0.5) ÷ 2.', { tol: .001 }),
]);

// ---------- World 10
export const bends = L('More ways to bend', 'The cousins of ReLU', [
  learn('Leaky ReLU', 'Like ReLU, but negative numbers leak through a little.', 'A small slope on the left keeps every neuron **alive**. Nobody gets stuck at zero.', plot({ f: [x => (x > 0 ? x : .1 * x)], x: [-4, 4], y: [-1, 4] })),
  num('Leaky ReLU with a slope of 0.1. What comes out for −5?', -.5, '0.1 × −5.', { tol: .001 }),
  learn('SiLU', 'The input times its own sigmoid. Also called Swish.', 'Smooth everywhere, with a tiny **dip below zero**. A computer search found that it beats ReLU in deep networks.', plot({ f: [x => x / (1 + Math.exp(-x))], x: [-5, 4], y: [-1, 4] })),
  mc('What does SiLU give for a very negative number?', ['Almost 0', 'A huge negative number', '1'], 'The sigmoid is nearly 0 there and shuts the gate.'),
  learn('Softplus', 'A ReLU with a perfectly round corner. Always above zero.', 'Use it when the output **must be positive**, like a spread or a waiting time.', plot({ f: [x => Math.log(1 + Math.exp(x))], x: [-4, 4], y: [0, 4] })),
  mc('A network must predict a spread, which can’t be negative. What do you put at the end?', ['Softplus', 'Tanh', 'Nothing'], 'Every output is greater than zero.'),
]);
export const startnums = L('The right start', 'First weights: not too big, not too small', [
  learn('Xavier initialisation', 'Random first weights whose size depends on the inputs and outputs of a layer.', 'A hundred people whisper into one ear: each must be **very quiet**, or it gets deafening. More inputs, smaller weights.', fx('Var(w) = @frac{2}{n_{in} + n_{out}}')),
  num('A layer has 3 inputs and 5 outputs. What’s the variance of its first weights?', .25, '2 ÷ 8.', { tol: .001 }),
  learn('He initialisation', 'The same idea, twice as loud, because ReLU silences half.', 'ReLU throws away the negative half. So everyone **speaks a bit louder** to make up for it.', fx('Var(w) = @frac{2}{n_{in}}')),
  mc('Your network uses ReLU. Which start fits?', ['He', 'Xavier', 'All zeros'], 'Xavier was made for tanh and sigmoid.'),
  learn('Orthogonal initialisation', 'First weights that only turn the signal, never stretch it.', 'A pure **turn** keeps every length. A hundred layers later, the signal is as strong as before.', flow('|x| = 1', 'turn', 'turn', '|x| = 1')),
  mc('Why must the first weights not all be the same?', ['All neurons would learn the same', 'Zero is a forbidden number', 'It costs too much memory'], 'Same start, same slope, same step. Forever twins.'),
]);
export const neatslope = L('A slope made of mistakes', 'The prettiest formula in deep learning', [
  learn('Softmax gradient', 'For softmax with cross-entropy: the slope is simply prediction minus truth.', 'Said 0.7 cat, and it **was** a cat? Slope −0.3: push it up. Said 0.2 dog: slope +0.2, push it down.', fx('@frac{@d L}{@d z} = p − y')),
  num('The network says 0.6 for the right class. What’s the slope there?', -.4, '0.6 − 1.', { tol: .001 }),
  num('It says 0.3 for a wrong class. What’s the slope there?', .3, '0.3 − 0.', { tol: .001 }),
  mc('The network is perfectly right with p = 1. How big is the slope?', ['0: nothing to learn', '1: the biggest slope', 'Endless: it explodes'], 'No mistake, no push.'),
  learn('Stable loss', 'Softmax and log are calculated together so nothing overflows.', 'e to the 1,000 is **too big for any chip**. So libraries take the raw scores and mix both formulas into one.', py('# raw scores in, never softmax first\nloss = F.cross_entropy(logits, y)')),
  mc('What do you hand to `F.cross_entropy`?', ['Raw scores', 'Chances after softmax', 'The largest score'], 'It does the softmax itself, safely.'),
]);
export const bigsteps = L('Big batches, big steps', 'Optimisers for a thousand chips', [
  learn('Linear scaling rule', 'Double the batch, double the learning rate.', 'A bigger batch gives a more **reliable direction**. So you may take a bigger step. Warm up first!', table(['batch', 'rate'], [[256, .1], [512, .2], [1024, .4]])),
  num('Batch 256 uses rate 0.1. What rate for batch 2,048?', .8, '8 times the batch, 8 times the rate.', { tol: .001 }),
  learn('LARS and LAMB', 'Give each layer its own step size, fitting the size of its weights.', 'A step of 1 is tiny for an elephant and **gigantic for a mouse**. So measure the step by the layer.', emo('🐘', '👣', '🐁')),
  mc('What does LAMB look at for every layer?', ['Size of the weights against size of the step', 'Number of weights against number of layers', 'Age of the weights against age of the data'], 'That’s how people trained with batches of tens of thousands.'),
  learn('Natural gradient', 'Steps by how much the predictions change, not the weights.', 'Some knobs change everything, others nothing. **Measure the effect**, not the turn.', fx('step = F^{−1} @grad L', 'F: Fisher information')),
  mc('A knob hardly changes any prediction. How far may natural gradient turn it?', ['Far', 'Not at all', 'Only backwards'], 'Little effect, so a big turn is safe.'),
  learn('Shampoo', 'Keeps one small table per side of a weight matrix to straighten the valley.', 'The full second-order table would be gigantic. **Two small ones**, for rows and columns, do nearly the job. K-FAC has a similar idea.', mats([[1, 2], [3, 4]], '→', [[1, 0], [0, 1]])),
  num('A weight matrix is 100 × 200. The full table would have 20,000 rows. How many rows do the two small ones have together?', 300, '100 + 200.'),
]);
export const setspointers = L('Sets, pointers and mixtures', 'Special shapes for special jobs', [
  learn('Deep Sets', 'Handles a bag of things where the order doesn’t matter.', 'Treat every item with the same little network, **add up**, then decide. Shuffle the bag: same answer.', flow('each item', 'same network', 'add up', 'answer')),
  mc('Why adding up?', ['A sum doesn’t care about order', 'It’s the only maths allowed', 'It makes the bag smaller'], '3 + 5 = 5 + 3.'),
  learn('Pointer network', 'Answers by pointing at one of its inputs.', '“Which city next?” The answer isn’t a word from a list. It’s **one of the cities you gave me**.', emo('🏙️', '🏝️', '👉', '🏔️')),
  mc('What does a pointer network choose from?', ['The inputs themselves', 'A fixed vocabulary', 'All numbers'], 'Three cities in, three possible answers.'),
  learn('Mixture density network', 'Predicts several hills instead of one number.', 'At the fork, the car goes left **or** right. The average (straight on) hits the tree!', plot({ f: [x => .8 * Math.exp(-((x + 2) ** 2) * 2) + .8 * Math.exp(-((x - 2) ** 2) * 2)], x: [-4, 4], y: [0, 1.1], xl: 'steering' })),
  mc('When is one single prediction dangerous?', ['When two very different answers fit', 'When the data is perfectly clean', 'Always'], 'The middle of two good answers can be a terrible one.'),
  learn('Memory network', 'A network with a notebook it can write to and read from.', 'Ask it: “Where’s the ball?” It looks for the **fitting line** in its notes. Attention grew out of this idea.', flow('question', 'look in notes', 'answer')),
  mc('How does it find the right note?', ['By comparing the question with each note', 'By always reading the last note first', 'By picking one of the notes at random'], 'Similar notes get more weight.'),
]);
void [multi, fill, match, order, net];
