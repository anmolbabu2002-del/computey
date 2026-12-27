/** Lessons that close the gaps found by the curriculum audit, worlds 1 to 7. */
import { on, lesson as L, learn, say, mc, multi, tf, fill, num, match, order, sort, code, bug, out, flow, py, table, cmp, bars, plot, big, mats, fx, heat, emo, graph } from './dsl';

// ---------- World 1
export const exact = L('Exact steps', 'A computer does exactly what you say', [
  learn('Algorithm', 'A list of exact steps that solves a problem.', 'A **recipe** is an algorithm. So is “look left, look right, then cross”. A computer follows such steps, one by one, very fast.', flow('🍞', '🔪', '🧈', '😋')),
  mc('Which one is an algorithm?', ['Boil water, add the pasta, wait 9 minutes', 'Pasta tastes best in Italy', 'Water, pasta, salt and a big pot'], 'It’s a list of steps you can follow.'),
  order('Put the toast algorithm in order', ['Take a slice of bread', 'Put it in the toaster', 'Wait until it pops up', 'Spread the butter'], 'Butter in the toaster would be a mess. **Order matters.**'),
  learn('Bug', 'A mistake in the steps that makes a program do the wrong thing.', 'You forgot to write “open the jar”? Then the robot rubs a closed jar on the bread. It isn’t stupid. It’s **obedient**.', emo('🤖', '🍯', '🍞', '🐛')),
  mc('A robot chef pours milk on the floor. The recipe never said “take a glass”. What’s that?', ['A bug', 'A smart idea', 'A new model'], 'A step is missing, so it does the wrong thing.'),
  on('Algorithm', tf('A computer guesses what you meant when a step is missing.', false, 'It does exactly what’s written. Nothing more.')),
]);
export const howgood = L('How good is it?', 'Give your model a score', [
  learn('Accuracy', 'The share of answers that are right.', 'Ten animals, eight named correctly: **8 out of 10**. That’s an accuracy of 80%.', emo('✅', '✅', '✅', '✅', '❌')),
  num('A model gets 9 out of 10 photos right. What’s its accuracy, in percent?', 90, '9 of 10 is 90 of 100: 90%.', { unit: '%' }),
  num('Out of 4 mails, it sorts 2 correctly. Accuracy in percent?', 50, 'Half of them. No better than flipping a coin!', { unit: '%' }),
  learn('Loss', 'One number for how wrong a model is. Lower is better.', 'You guess a pizza costs 8, it costs 10. You’re **2 off**. Add up how far off all guesses are, and you get the loss.', bars([['guess 1', 2], ['guess 2', 5], ['guess 3', 0]], { hot: 1 })),
  mc('Model A has a loss of 3. Model B has a loss of 12. Which one is better?', ['Model A', 'Model B', 'Both the same'], 'The loss counts mistakes, so small is good.'),
  num('A price is 10. The model says 7. How far off is it?', 3, '10 − 7 = 3.'),
  tf('While a model learns, its loss should go down.', true, 'That’s all training is: making this number smaller, step by step.'),
]);
export const exam = L('Practice and exam', 'Never test with questions it has seen', [
  learn('Training set', 'The examples a model learns from.', 'Like the exercises in your **school book**. You see the answers and you learn from them.', emo('📖', '✏️', '✅')),
  mc('You have 100 photos with answers. What’s the training set?', ['The ones you let the model learn from', 'The ones you hide', 'The photos without an answer'], 'Learn from these. The rest stays hidden for later.'),
  learn('Test set', 'Examples you hide, to check the model honestly at the end.', 'If the exam had the same questions as the book, you could just **learn them by heart**. So we keep some examples secret.', emo('🔒', '📝', '😅')),
  mc('Why hide some examples from the model?', ['To see if it really understood', 'To save memory on the computer', 'Because those examples are wrong'], 'New questions show what it can really do.'),
  num('You have 100 examples and learn from 80. How many are left for the test?', 20, '100 − 80 = 20.'),
  mc('Model A: 100% on the book, 60% in the exam. Model B: 90% and 88%. Which one do you take?', ['Model B', 'Model A', 'Neither can be used'], 'Model A learned the book by heart. Out in the world, B is far better.'),
]);
export const story = L('The long road', 'A short story of clever machines', [
  learn('Turing test', 'If you can’t tell whether you chat with a person or a machine, the machine passes.', 'Alan Turing had this idea in **1950**, when a computer filled a whole room.', emo('🧑', '💬', '🤖')),
  mc('In the Turing test, what does the judge do?', ['Chats and guesses: human or machine?', 'Measures how fast the computer is', 'Opens the computer up'], 'Only the answers count, not how they’re made.'),
  learn('AI winter', 'A time when AI disappointed people and the money dried up.', 'Big promises, small results: in the **1970s** and again around **1990**, nearly everybody gave up. A few stubborn people kept going.', bars([['1965', 8], ['1975', 2], ['1985', 7], ['1992', 2], ['2024', 10]], { hot: 1 })),
  mc('What caused the AI winters?', ['Promises were bigger than results', 'It was too cold for computers', 'AI was forbidden'], 'People expected miracles. When they didn’t come, the money left.'),
  order('Put the story in order', ['Turing asks “Can machines think?”', 'First AI winter', 'A computer beats the chess world champion', 'Chatbots that write like people'], '1950, the 1970s, 1997 and 2022.'),
]);

// ---------- World 2
export const share = L('The fair share', 'The average, and round numbers', [
  learn('Mean', 'Add everything up, then divide by how many there are. Also called the average.', 'Three friends have 2, 4 and 6 sweets. Put them **all in one pile** (12) and share fairly: everyone gets **4**.', fx('mean = @frac{2 + 4 + 6}{3} = 4')),
  num('Your scores: 5, 7 and 9. What’s the mean?', 7, '5 + 7 + 9 = 21, divided by 3 is 7.'),
  num('Two people wait 10 minutes and 20 minutes. What’s the mean?', 15, '30 divided by 2.'),
  mc('Everybody gets one more sweet. What happens to the mean?', ['It goes up by 1', 'It stays the same', 'It doubles'], 'The pile grows by one per person, so the fair share grows by one.'),
  learn('Rounding', 'Swap a number for the nearest simpler one.', '**3.7** is closer to 4 than to 3, so we say “about 4”. The sign for “about” is **≈**.', plot({ x: [3, 4], y: [0, 1], marks: [{ x: 3.7, y: .2, s: '3.7' }] })),
  num('Round 6.2 to a whole number.', 6, '6.2 is closer to 6 than to 7.'),
  mc('What does 3.14159 ≈ 3.14 mean?', ['Nearly the same', 'Exactly the same', 'Bigger than'], 'The wavy equals sign says “about”.'),
]);

// ---------- World 3
export const nicer = L('Tidier Python', 'Four little tricks that pros use daily', [
  learn('Type hint', 'A note in the code that says what kind of value belongs here.', '`n: int` means “n should be a whole number”. Python **doesn’t check it**, but readers and editors love it.', py('def area(w: float, h: float) -> float:\n    return w * h')),
  mc('What does `-> str` in `def name() -> str:` tell you?', ['The function gives back text', 'The function needs text', 'The function is called str'], 'The arrow points at what comes out.'),
  learn('Dataclass', 'A class for holding data that writes the boring parts for you.', 'Name the fields, done. Python adds `__init__` and a nice printout. Perfect for **settings**.', py('@dataclass\nclass Config:\n    lr: float = 0.1\n    epochs: int = 5')),
  num('`c = Config(epochs=20)` with the class above. What is `c.epochs`?', 20, 'You changed epochs. `c.lr` keeps its default, 0.1.'),
  learn('Decorator', 'An `@something` above a function that wraps extra behaviour around it.', 'Like **gift paper**: the present stays the same, but something happens before and after. `@timer` could measure how long it takes.', py('@timer\ndef train():\n    ...')),
  mc('What does a decorator change?', ['What happens around the function', 'The name of the file', 'The speed of your computer'], 'The function inside stays as it was.'),
  learn('Context manager', 'A `with` block that tidies up by itself, even after an error.', '`with open(...)` closes the file **no matter what happens** inside. Like a door that shuts itself.', py('with open("a.txt") as f:\n    text = f.read()')),
  code('Open a file so that it closes itself', '[[with]] open("a.txt") [[as]] f:\n    text = f.read()', ['for', 'if', 'in'], '`with … as f` opens it, and shuts it afterwards.'),
]);
export const floats = L('Numbers inside a chip', 'Why 0.1 + 0.2 isn’t quite 0.3', [
  learn('Floating-point number', 'How computers store decimals: a few digits, and where the point goes.', 'Memory is limited, so only about **16 digits** survive. Some numbers, like 0.1, never fit exactly.', py('print(0.1 + 0.2)', '0.30000000000000004')),
  mc('Why does Python say 0.1 + 0.2 is 0.30000000000000004?', ['0.1 can’t be stored exactly', 'Python can’t add', 'The screen is too small'], 'Inside the chip there are only zeros and ones. 0.1 is an endless number there.'),
  mc('How should you compare two decimals in code?', ['Check that they are very close', 'Use `==`, as with whole numbers', 'Turn both into text first'], '`abs(a - b) < 1e-9` or `np.isclose(a, b)`.'),
  learn('Number precision', 'How many digits a number type keeps.', '**float64** keeps about 16 digits, **float32** about 7, **float16** about 3. Fewer digits mean less memory and more speed.', bars([['float64', 16], ['float32', 7], ['float16', 3]])),
  num('One float32 needs 4 bytes. How many bytes do 1,000 of them need?', 4000, '1,000 × 4. With float16 it would be only 2,000.'),
  learn('Underflow', 'A number becomes so tiny that the computer turns it into 0.', 'Multiply many small chances: 0.01 × 0.01 × 0.01 … after a while the result is simply **0**. The cure: add up **logarithms** instead.', py('print(0.01 ** 200)', '0.0')),
  mc('You multiply 1,000 small chances and get 0.0. What’s the fix?', ['Add their logs', 'Multiply them again', 'Round them first'], 'Logs turn multiplying into adding. No more vanishing.'),
]);
export const twocooks = L('Two cooks, one kitchen', 'Do several things at once', [
  learn('Process', 'A running program with its own memory.', 'A **second kitchen** with its own cook. Both cook at full speed, but handing things over takes time.', emo('👩‍🍳', '🍳', '👨‍🍳', '🍲')),
  mc('You resize 10,000 photos and have 4 cores. What helps most?', ['Four processes', 'One process with more comments', 'Turning the screen off'], 'Four kitchens, four times the calculating.'),
  learn('Thread', 'A second line of work inside the same program, sharing its memory.', 'Two cooks in **one kitchen**. They share the fridge, but in ordinary Python only one may use the stove at a time.', emo('👩‍🍳', '👨‍🍳', '🍳')),
  mc('Ten downloads spend most of their time waiting. What’s a good fit?', ['Threads', 'Ten computers', 'A bigger screen'], 'While one waits for the internet, another can work.'),
  learn('Async code', 'One worker who starts the next job while waiting for the last one.', 'One **waiter**, many tables. They don’t stand beside your soup until it’s ready. In Python: `async` and `await`.', emo('🤵', '🍽️', '⏳', '🍽️')),
  tf('Async code makes heavy calculating faster.', false, 'It only uses waiting time better. For calculating you need more processes, or a GPU.'),
  match([['Process', 'Own kitchen'], ['Thread', 'Shared kitchen'], ['Async', 'One waiter, many tables']], 'Match'),
]);
export const route = L('The quickest way home', 'Smart ways through a maze of streets', [
  learn('Greedy algorithm', 'Always takes what looks best right now.', 'Change for 30 cents? Biggest coin first. **Fast and simple**, but sometimes it walks into a trap.', emo('🪙', '😋', '🕳️')),
  mc('Coins: 1, 3 and 4. You need 6. Greedy takes 4 + 1 + 1. What’s better?', ['3 + 3', '4 + 3', '1 + 1 + 1'], 'Two coins instead of three. Greedy never looked ahead.'),
  learn('Priority queue', 'A queue where the most important one goes first.', 'Like an **emergency room**: not who came first, but who needs help most. Python calls it `heapq`.', emo('🤕', '🤒', '😀')),
  num('In a priority queue wait 7, 2 and 5. The smallest goes first. Which number comes out?', 2, 'The smallest number has priority here.'),
  learn('Dijkstra’s algorithm', 'Finds the shortest way by always going on from the nearest place.', 'Spread out like **water**: the closest crossing gets wet first. When home gets wet, you know the shortest way.', graph([['you', .1, .5], ['A', .45, .15], ['B', .45, .85], ['home', .9, .5]], [[0, 1, '2'], [0, 2, '5'], [1, 3, '6'], [2, 3, '1']])),
  num('In this map: how long is the shortest way home?', 6, 'Over B: 5 + 1 = 6. Over A it’s 2 + 6 = 8.', { v: graph([['you', .1, .5], ['A', .45, .15], ['B', .45, .85], ['home', .9, .5]], [[0, 1, '2'], [0, 2, '5'], [1, 3, '6'], [2, 3, '1']]) }),
  learn('A* search', 'Like Dijkstra, but with a guess of how far it still is.', '“Home is roughly **that way**.” The guess keeps the search from wandering off. Maps and games use it.', flow('way so far', '+ guess', 'try the best')),
  mc('What does A* add to Dijkstra?', ['A guess of the distance left', 'A second map of the city', 'A few steps at random'], 'It looks in the right direction first.'),
]);
export const askdb = L('Ask a database', 'Talk to tables with SQL', [
  learn('Database', 'A program that stores many tables safely and finds things fast.', 'A shop keeps customers, orders and products in tables. A thousand people can use them **at the same time**.', table(['id', 'name', 'city'], [[1, 'Ana', 'Rome'], [2, 'Bo', 'Oslo'], [3, 'Cem', 'Rome']])),
  mc('Why not keep a shop’s orders in a text file?', ['Many people read and write at once', 'Text files can’t hold numbers', 'Files are forbidden'], 'A database keeps order when everybody talks at once.'),
  learn('SELECT query', 'A question to a table: which columns, from where, which rows.', '`SELECT` the columns, `FROM` the table, `WHERE` the rows fit. It reads **almost like English**.', py("SELECT name FROM customers\nWHERE city = 'Rome'", 'Ana\nCem')),
  fill('Get all products cheaper than 5: `[[SELECT]] name [[FROM]] products [[WHERE]] price < 5`', ['IF', 'PRINT'], 'Columns, table, condition.'),
  num('Table: 100 rows, 30 of them from Rome. How many rows does `WHERE city = \'Rome\'` give?', 30, 'Only the fitting rows come back.'),
  learn('Aggregate query', 'Puts rows into groups and gives one number for each.', '`GROUP BY city` makes one pile per city. `COUNT(*)` counts each pile. `HAVING` keeps only some piles.', py('SELECT city, COUNT(*)\nFROM customers GROUP BY city', 'Rome 2\nOslo 1')),
  mc('Which line gives the average price per category?', ['`SELECT cat, AVG(price) … GROUP BY cat`', '`SELECT AVG(price) … WHERE cat`', '`SELECT cat … ORDER BY price`'], 'One pile per category, one average per pile.'),
]);
export const jointables = L('Tables hold hands', 'Joins, windows and speed', [
  learn('SQL join', 'Glues rows of two tables together where a key matches.', 'Orders know only a customer **number**. The join looks up the name that belongs to it.', table(['order', 'customer_id', 'name'], [[501, 1, 'Ana'], [502, 1, 'Ana'], [503, 2, 'Bo']])),
  mc('Cem never ordered anything. Which join still shows him?', ['LEFT JOIN from customers', 'INNER JOIN with customers', 'No join can ever show him'], 'LEFT keeps every row on the left, even without a partner.'),
  num('3 customers, 5 orders, every order has a customer. How many rows does the inner join have?', 5, 'One row per order.'),
  learn('Window function', 'Calculates over neighbouring rows but keeps every row.', '`GROUP BY` squashes a group into one row. A window **keeps them all** and adds a column: a rank, or a running total.', table(['day', 'sales', 'running'], [['Mo', 5, 5], ['Tu', 3, 8], ['We', 4, 12]])),
  num('Sales: 2, 6, 1. What’s the running total on day three?', 9, '2 + 6 + 1.'),
  learn('Database index', 'A sorted helper list that makes looking things up fast.', 'Like the **index at the end of a book**. Without it, the database reads every page.', cmp(['Without', ['Reads all rows']], ['With', ['Jumps to the row']])),
  mc('What’s the price of an index?', ['Writing gets a little slower', 'Reading gets a little slower', 'Some rows may get lost'], 'Every new row must be added to the helper list too.'),
]);
export const faraway = L('A computer far away', 'Work on a big machine from your sofa', [
  learn('SSH', 'A safe tunnel to the terminal of another computer.', '`ssh ana@gpu-box` and your keyboard types **over there**. Everything on the way is locked with a key.', flow('your laptop', '🔒 tunnel', 'GPU box')),
  mc('You typed `ssh ana@gpu-box`. Where does `ls` list files now?', ['On the GPU box', 'On your laptop', 'On both'], 'You’re inside the other computer until you type `exit`.'),
  learn('Environment variable', 'A named setting that lives outside your code.', 'Perfect for **secrets**: the password sits in the environment, never in the file you share.', py('export API_KEY=abc123\npython app.py')),
  mc('Where does an API key belong?', ['In an environment variable', 'In the code on GitHub', 'In the README'], 'Robots search GitHub for keys all day long.'),
  learn('Background job', 'A program that keeps running after you leave.', 'Training takes 8 hours. Start it with `nohup … &` or inside `tmux`, close the laptop and **go to sleep**.', emo('💻', '😴', '🏃', '✅')),
  mc('You close your laptop and the training on the server stops. What did you forget?', ['To run it in the background', 'To charge the laptop', 'To rename the file'], 'A normal program dies with its terminal.'),
]);

// ---------- World 4
export const everypair = L('Every pair at once', 'Grids built from two arrows, and grids full of nothing', [
  learn('Outer product', 'Multiplies every number of one vector with every number of another.', 'Two vectors in, a **whole table** out. Like the times tables you learned at school!', mats([[1], [2], [3]], '×', [[10, 20]], '=', [[10, 20], [20, 40], [30, 60]])),
  num('Outer product of (1, 2, 3) and (4, 5). How many numbers does the table have?', 6, '3 rows × 2 columns.'),
  num('Outer product of (2, 3) and (5, 7). What’s in row 2, column 1?', 15, 'Second number of the first, first number of the second: 3 × 5.'),
  mc('Every outer product has the same rank. Which one?', ['1', '2', 'It depends on the size'], 'Every row is a stretched copy of the same row.'),
  learn('Sparse matrix', 'A matrix of mostly zeros, stored by noting only the others.', 'A million users, a million films, each user saw 20. **Why write down the zeros?**', mats([[0, 0, 3], [0, 0, 0], [5, 0, 0]])),
  num('A 1,000 × 1,000 table has 50 numbers that aren’t zero. How many values must you store?', 50, 'Plus their addresses. Not a million!'),
  learn('Block matrix', 'A big matrix seen as a few smaller ones.', 'Split a giant multiplication into **tiles**, give each tile to another chip, put the results together. That’s how giants train.', mats([[1, 0, 2], [0, 1, 3], [0, 0, 1]])),
  mc('Why cut matrices into blocks?', ['Several chips can share the work', 'The result has fewer numbers', 'All the zeros drop out by then'], 'Same answer, many hands.'),
]);
export const straighten = L('Stand up straight', 'Make crooked arrows neat, and three famous rules', [
  learn('Gram–Schmidt', 'Turns crooked vectors into ones at right angles.', 'Take the second arrow and **remove its shadow** on the first. What’s left stands straight up.', fx('b_{new} = b − (b @dot a) a', 'when a has length 1')),
  mc('b leans on a. What does Gram–Schmidt take away from b?', ['Its shadow on a', 'Its length', 'All of it'], 'Without the shadow, only the upright part is left.'),
  learn('Triangle inequality', 'The direct way is never longer than a detour.', 'Home to school, or home to the bakery to school? The **straight line wins**.', fx('@norm{a + b} @le @norm{a} + @norm{b}')),
  num('Two arrows have lengths 3 and 4. How long can their sum be at most?', 7, 'Only if both point the same way.'),
  learn('Cauchy–Schwarz inequality', 'A dot product is never bigger than the two lengths multiplied.', 'That’s why cosine similarity always stays **between −1 and 1**.', fx('|a @dot b| @le @norm{a} @norm{b}')),
  mc('Lengths 2 and 5. Can the dot product be 12?', ['No, 10 is the most', 'Yes, easily', 'Only for long vectors'], '2 × 5 = 10, reached when both point the same way.'),
  learn('Max norm', 'The size of the biggest entry, whatever its sign.', 'A chain is judged by its weakest link. The max norm looks at the **one biggest number**.', fx('@norm{(3, −8, 2)}_{@infty} = 8')),
  num('Max norm of (−6, 4, 5)?', 6, 'Biggest without its sign.'),
]);

// ---------- World 5
export const sliver = L('Slices, sheets and stretches', 'Areas when no formula helps', [
  learn('Numerical integration', 'Finds an area by adding up many thin slices.', 'No formula? No problem. Cut the area into strips and **add them up**. More strips, better answer.', plot({ f: [x => 1 + x * x / 6], x: [0, 4], y: [0, 4.4], fillTo: [0, 4] })),
  num('Two strips, each 1 wide. Heights 3 and 5. What area do you get?', 8, '1 × 3 + 1 × 5.'),
  mc('How do you make the answer more exact?', ['Use thinner strips', 'Use fewer strips', 'Use wider strips'], 'The staircase hugs the curve more tightly.'),
  learn('Double integral', 'Adds up a height over a whole floor: a volume.', 'First add up one row, then add up all the rows. Like counting the water in a **swimming pool**.', heat([[1, 2, 2], [1, 3, 2], [1, 2, 1]])),
  num('A pool: 4 tiles, each 1 × 1, depths 2, 2, 3 and 3. How much water?', 10, '2 + 2 + 3 + 3.'),
  learn('Change of variables', 'Swap the ruler, and pay for the stretching.', 'Stretch a rubber sheet to twice its width: the same paint gets **half as thick**. The factor is the determinant.', fx('p_{new}(y) = p(x) @dot |@frac{dx}{dy}|')),
  num('A sheet is stretched to 4 times its area. The paint was 8 thick. How thick is it now?', 2, '8 ÷ 4. Same paint, more space.'),
  tf('When you stretch a probability curve, its total area must still be 1.', true, 'It gets wider and flatter. Nothing may be lost.'),
]);

// ---------- World 6
export const upto = L('Up to here', 'One curve that answers every “how many are below…?”', [
  learn('Cumulative distribution', 'For each value: the chance of being at or below it. Short: CDF.', 'Walk from left to right and **collect** the chance. You start at 0 and end at 1.', plot({ f: [x => 1 / (1 + Math.exp(-1.6 * x))], x: [-4, 4], y: [0, 1.05] })),
  num('70% are at most 180 cm tall. What percent are taller?', 30, '100 − 70.', { unit: '%' }),
  mc('Which of these can a CDF never do?', ['Go down', 'Go up', 'Stay flat'], 'You only ever collect more.'),
  learn('Quantile function', 'Asks the other way round: below which value are 90%?', 'Read the CDF **backwards**: start at the side with 0.9, walk to the curve, drop down.', fx('q(0.9) = value@sp with@sp 90%@sp below')),
  mc('“95% of all pages load in under 2 seconds.” What are the 2 seconds?', ['The 0.95 quantile', 'The mean', 'The maximum'], 'Only 5% are slower.'),
  learn('Q–Q plot', 'Compares two shapes by plotting their quantiles against each other.', 'Same shape? The dots sit on a **straight line**. If the ends bend away, the tails are different.', plot({ f: [x => x], pts: [[-2, -3], [-1, -1.1], [0, 0], [1, 1.1], [2, 3]], x: [-3, 3], y: [-4, 4] })),
  mc('In a Q–Q plot against the bell, the dots hug the line. What does that tell you?', ['The data looks bell-shaped', 'The data has many errors', 'The mean must be zero'], 'Same quantiles, same shape.'),
]);
export const lopsided = L('Lopsided and spiky', 'Describe a shape with a few numbers', [
  learn('Moment', 'The average of a power of the distance from the middle.', 'Power 2 tells the **width**, power 3 the **lean**, power 4 the **tails**. One recipe, three answers.', fx('m_{k} = mean@sp of@sp (x − @mu)^{k}')),
  mc('Which moment is the variance?', ['The second', 'The first', 'The fourth'], 'Squared distances from the middle, on average.'),
  learn('Skewness', 'Says which side has the longer tail.', 'Incomes have a long tail to the **right**: positive skewness. Zero means both sides look alike.', plot({ f: [x => (x > 0 ? 2.2 * x * Math.exp(-x) : 0)], x: [0, 8], y: [0, 1] })),
  mc('Most people pay 10 to 30, a few pay 500. How is the skewness?', ['Positive', 'Negative', 'Zero'], 'The long tail points to the big numbers.'),
  tf('A perfect bell has a skewness of 0.', true, 'Left and right are mirror images.'),
  learn('Kurtosis', 'Says how heavy the tails are.', 'High kurtosis: mostly quiet, but now and then a **monster value**. Stock prices are like that. A bell has 3.', cmp(['Bell', ['Kurtosis 3', 'Surprises are rare']], ['Stocks', ['Far above 3', 'Crashes happen']])),
  mc('Two investments have the same spread, but B has a much higher kurtosis. What does that mean?', ['B has more extreme days', 'B has more quiet days', 'B earns more per day'], 'The danger hides in the tails.'),
]);
export const addup = L('Averages that add up', 'Three rules that save pages of maths', [
  learn('Linearity of expectation', 'The average of a sum is the sum of the averages. Always.', 'One die gives 3.5 on average. Ten dice? **35.** Even if they were glued together!', fx('@E[X + Y] = @E[X] + @E[Y]')),
  num('One die averages 3.5. What do 4 dice give on average?', 14, '4 × 3.5.'),
  num('10 guests grab a random coat from 10. Each has a chance of 1/10 to get their own. How many are right on average?', 1, '10 × 1/10 = 1, for any number of guests!'),
  learn('Variance of a sum', 'Variances add up when things don’t depend on each other.', 'Otherwise add **twice the covariance**. That’s why you mix investments: ups and downs cancel out.', fx('Var(X + Y) = Var(X) + Var(Y) + 2@sp Cov(X, Y)')),
  num('Two independent things with variances 4 and 5. What’s the variance of their sum?', 9, 'No covariance, so just add.'),
  learn('Law of total expectation', 'Average inside each group, then average the groups by their size.', 'Half your guests eat 2 slices, half eat 4. **On average 3.** You never counted single people.', fx('@E[X] = @E[@E[X | group]]')),
  num('80% of users spend 10, 20% spend 60. What’s the average?', 20, '0.8 × 10 + 0.2 × 60 = 8 + 12.'),
]);
export const waiting = L('How long until it happens?', 'Shapes for waiting and for drawing cards', [
  learn('Geometric distribution', 'How many tries until the first success.', 'Roll until you get a six. The first try is the **most likely** one, and sometimes it takes ages.', bars([['1', 17], ['2', 14], ['3', 12], ['4', 10], ['5', 8]], { unit: '%' })),
  num('The chance of a six is 1/6. How many rolls do you need on average?', 6, '1 divided by the chance.'),
  learn('Negative binomial distribution', 'How many tries until the r-th success.', 'Not the first six but the **third**. Also great for counts that jump around more than Poisson allows.', flow('🎲 …6', '🎲 …6', '🎲 …6')),
  num('A six takes 6 rolls on average. How many rolls do three sixes take?', 18, '3 × 6.'),
  learn('Poisson process', 'Events that drop in at random, at a steady rate.', 'Buses that don’t know about each other, raindrops on a roof, visitors of a website. The **gaps** follow the exponential distribution.', emo('💧', '⏳', '💧', '💧', '⏳')),
  num('3 mails per hour, at random. How many do you expect in 4 hours?', 12, '3 × 4.'),
  learn('Hypergeometric distribution', 'Counts hits when you draw without putting back.', 'Every card you draw is gone, so the chances **change each time**. That’s cards, lotteries and samples from small groups.', emo('🃏', '🂡', '🃏')),
  mc('5 red and 5 blue balls. You draw a red one and keep it. What’s the chance of red now?', ['4 of 9', '5 of 10', '5 of 9'], 'One red ball less, one ball less.'),
]);
export const twowrongs = L('Two ways to be wrong', 'False alarms and missed alarms', [
  learn('Type I error', 'A false alarm: you see an effect that isn’t there.', 'The smoke detector screams, but it’s only **toast**. The significance level says how often you accept this.', emo('🍞', '🚨', '🙄')),
  mc('A healthy person is told they’re ill. Which error?', ['Type I', 'Type II', 'No error'], 'An alarm without a fire.'),
  num('Your level is 5%. You run 100 tests where nothing is going on. How many false alarms do you expect?', 5, '5% of 100.'),
  learn('Type II error', 'A missed alarm: there is an effect, but you don’t see it.', 'The house burns and the detector **sleeps**. More data lowers this risk. Power is the chance to avoid it.', emo('🔥', '😴', '🏠')),
  num('A test has a power of 80%. What’s the chance of a type II error, in percent?', 20, '100 − 80.', { unit: '%' }),
  learn('False discovery rate', 'The share of your “discoveries” that are false alarms.', 'Test 20,000 genes and thousands look exciting by luck. The **Benjamini–Hochberg** method keeps the share of wrong finds small.', cmp(['Bonferroni', ['Almost no false finds', 'Misses many']], ['FDR 5%', ['A few false finds', 'Finds much more']])),
  num('You announce 200 finds at a false discovery rate of 5%. How many are probably wrong?', 10, '5% of 200.'),
]);
export const nobell = L('Tests without a bell', 'When your data is anything but normal', [
  learn('Permutation test', 'Shuffles the labels again and again to see what luck can do.', 'If the group doesn’t matter, I may **mix the name tags**. Does the real difference still stand out from 1,000 mixed ones?', flow('mix tags', 'measure', 'repeat')),
  num('In 1,000 shuffles, 20 show a difference as big as the real one. What’s the p-value?', .02, '20 ÷ 1,000.', { tol: .0001 }),
  mc('What does a permutation test assume about the shape of the data?', ['Nothing', 'That it’s a bell', 'That it’s symmetric'], 'It builds its own curve by shuffling.'),
  learn('Rank test', 'Compares places in the ranking instead of the values.', 'Line everyone up and compare the **places**. One billionaire is then just “first place”. Also called Mann–Whitney, or Wilcoxon for pairs.', emo('🥇', '🥈', '🥉')),
  mc('Your data has a few monstrous outliers. Which test stays calm?', ['The rank test', 'The t-test', 'Neither'], 'First place is first place, no matter by how much.'),
  learn('Kolmogorov–Smirnov test', 'Finds the biggest gap between two cumulative curves.', 'Draw both CDFs. Where are they **furthest apart**? A big gap means different shapes. Great for spotting changed data.', plot({ f: [x => 1 / (1 + Math.exp(-1.8 * x)), x => 1 / (1 + Math.exp(-1.8 * (x - 1.4)))], x: [-4, 5], y: [0, 1.05], names: ['last week', 'today'] })),
  num('At one point, curve A is at 0.7 and curve B at 0.4. That’s the biggest gap. What’s the KS value?', .3, '0.7 − 0.4.', { tol: .001 }),
]);
export const believe = L('Believe, look, update', 'Statistics that keeps all its doubts', [
  learn('Bayesian inference', 'Keeps a whole curve of beliefs and updates it with data.', 'Not one answer but **every possible answer with a weight**. Each new fact pushes the weights around.', flow('prior', '× data', 'posterior')),
  mc('You start with a belief and see data. What’s the new belief called?', ['Posterior', 'Prior', 'P-value'], 'Prior = before. Posterior = after.'),
  learn('Credible interval', 'The range where the value lies with, say, 95% probability.', 'This is what people **think** a confidence interval says. In Bayesian statistics, it’s really true.', plot({ f: [x => Math.exp(-x * x / 2)], x: [-4, 4], y: [0, 1.1], fillTo: [-1.96, 1.96] })),
  mc('A 95% credible interval goes from 4 to 9. What may you say?', ['The value is in there with 95% probability', '95% of all the data points are in there', 'The true value is exactly in the middle'], 'A straight answer to a straight question.'),
  learn('Posterior predictive', 'Predicts new data by averaging over everything you still believe.', 'Not “the best coin” but **all coins you still think possible**, mixed by their weight. That includes your doubt.', flow('all beliefs', 'predict each', 'mix')),
  num('You think 50% that a coin gives heads 0.4 of the time, 50% that it’s 0.8. What’s your chance of heads?', .6, 'Half of 0.4 plus half of 0.8.', { tol: .001 }),
  learn('Hierarchical model', 'Groups learn from each other through a shared parent.', 'A new shop with 3 reviews? Pull its score **towards the average of all shops**. With 3,000 reviews, trust the shop itself.', graph([['all shops', .5, .15], ['shop A', .15, .85], ['shop B', .5, .85], ['shop C', .85, .85]], [[0, 1], [0, 2], [0, 3]], { dir: true })),
  mc('Which shop gets pulled most towards the average?', ['The one with 3 reviews', 'The one with 300', 'The one with 3,000'], 'Little data, little trust. This pull is called shrinkage.'),
]);
export const guessers = L('More ways to guess', 'Handy tools for estimates', [
  learn('Method of moments', 'Match the mean and spread of the data to the formula.', 'The formula says “mean = 1 ÷ rate”. The data says the mean is 4. So the rate is **1/4**. Done!', flow('mean of data', '= formula', 'solve')),
  num('For a shape with mean = 1 ÷ rate, the data has mean 5. What’s the rate?', .2, '1 ÷ 5.', { tol: .001 }),
  learn('Consistent estimator', 'Gets as close to the truth as you like with enough data.', 'More data, less error, **without a floor**. The opposite: something that stays wrong however long you count.', plot({ f: [x => 2 + 2 / x], x: [.6, 10], y: [0, 5], names: ['guess'] })),
  mc('You always measure with a ruler that’s 2 cm too short. Is your average consistent?', ['No, it stays wrong', 'Yes, with enough data', 'Only on Mondays'], 'More of the same mistake doesn’t help.'),
  learn('Delta method', 'Says how much an error grows when you push a value through a function.', 'Multiply the error by the **slope**. Steep function: small doubts become big ones.', fx('error_{f(x)} @approx |f@sp\'(x)| @dot error_{x}')),
  num('Your value has an error of 0.1. The function has a slope of 3 there. What’s the error after it?', .3, '3 × 0.1.', { tol: .001 }),
  learn('Jackknife', 'Leaves out one example at a time to see how shaky a result is.', 'Remove Ana, calculate. Remove Bo, calculate. If one person **changes everything**, be careful.', emo('🧍', '🧍', '❌', '🧍')),
  num('You have 12 examples. How many times does the jackknife calculate?', 12, 'Each example is left out once.'),
]);

// ---------- World 7
export const missingplanes = L('The missing planes', 'Who isn’t in your data?', [
  learn('Survivorship bias', 'You only look at those who made it.', 'Planes came back from the war with holes in the wings. “Armour the wings!” No: planes hit in the **engine never came back**.', emo('✈️', '🕳️', '🔧')),
  mc('“All rich founders left school. So leaving school makes you rich.” What’s missing?', ['All the others who left school', 'The names of the founders', 'The year'], 'Nobody interviews the ones who failed.'),
  learn('Selection bias', 'How examples got into your data changes what they show.', 'You ask people **in the gym** how often people do sport. Surprise: often!', flow('everybody', '🚪 who gets in', 'your data')),
  mc('A bank trains on people who got a loan. What’s the trouble?', ['It never sees those who were refused', 'It sees everybody, but only once', 'It has far too many examples of them'], 'The model must judge people it knows nothing about.'),
  learn('Web scraping', 'A program reads web pages and collects data from them.', 'Fast, but be polite: follow the site’s rules (`robots.txt`), go slowly, and leave **personal data** alone.', py('r = requests.get(url)\nsoup = BeautifulSoup(r.text)')),
  multi('What belongs to polite scraping?', ['Follow robots.txt', 'Wait between requests'], ['Collect private addresses', 'Send 1,000 requests a second'], 'You’re a guest on somebody else’s computer.'),
]);
export const rightpicture = L('The right picture', 'Charts that tell the truth', [
  learn('Choosing a chart', 'The question decides the picture.', 'Over time: **line**. Compare things: **bars**. Two numbers per thing: **dots**. One number’s shape: **histogram**.', table(['question', 'chart'], [['over time', 'line'], ['which is bigger', 'bars'], ['do they go together', 'scatter'], ['what’s the shape', 'histogram']])),
  match([['Sales per month', 'Line chart'], ['Votes per party', 'Bar chart'], ['Height and weight', 'Scatter plot'], ['Spread of ages', 'Histogram']], 'Match question and chart'),
  learn('Misleading axis', 'A cut-off scale makes tiny differences look huge.', '98 and 99 look like a mountain and a molehill if the bars start at 97. **Bars must start at zero.**', cmp(['Starts at 97', ['B looks twice as big']], ['Starts at 0', ['Practically the same']])),
  mc('A bar chart starts at 50 instead of 0. What’s the problem?', ['Differences look bigger than they are', 'Differences look smaller than they are', 'All the numbers in it are wrong'], 'Bars are compared by their length.'),
  learn('Pivot table', 'A summary with one thing in the rows and another in the columns.', 'Thousands of receipts become one small table: **city down, month across**, the sum inside.', table(['', 'Jan', 'Feb'], [['Rome', 120, 90], ['Oslo', 60, 75]])),
  num('In this pivot table: how much did Oslo sell in both months together?', 135, '60 + 75.', { v: table(['', 'Jan', 'Feb'], [['Rome', 120, 90], ['Oslo', 60, 75]]) }),
  learn('Dashboard', 'One page with the few numbers that matter, always up to date.', 'Like in a **car**: speed, fuel, warning light. Not every screw in the engine.', emo('🚗', '⛽', '🚨')),
  mc('What makes a good dashboard?', ['A few numbers that lead to action', 'Every number you have', 'As many colours as possible'], 'If a number never changes what you do, leave it out.'),
]);
export const crooked = L('Bend crooked numbers', 'Make ugly columns behave', [
  learn('Power transform', 'Bends a lopsided column until it looks more like a bell.', 'Taking the **log** or a root pulls in the giants. **Box–Cox** tries many bends and picks the best one.', flow('1, 10, 100, 1000', 'log', '0, 1, 2, 3')),
  num('You take log₁₀ of an income of 100,000. What do you get?', 5, '10 multiplied by itself five times.'),
  mc('Which column needs a log most?', ['House prices', 'Shoe sizes', 'Days of the week'], 'Many normal ones, a few enormous ones.'),
  learn('Robust scaling', 'Scales with the median and the middle half, so outliers don’t disturb.', 'One billionaire ruins the mean. The **median shrugs**.', fx('@frac{x − median}{IQR}')),
  num('Median 20, IQR 10. What does 35 become?', 1.5, '(35 − 20) ÷ 10.', { tol: .001 }),
  learn('Quantile transform', 'Replaces each value by its place in the line.', 'Smallest → 0, middle → 0.5, biggest → 1. Any shape becomes **perfectly even**.', flow('3, 8, 9000', 'line up', '0, 0.5, 1')),
  mc('What gets lost in a quantile transform?', ['How far apart the values were', 'Which value is the biggest one', 'How many rows the table has'], 'Only the order survives.'),
]);
export const fillgaps = L('Fill gaps like a pro', 'Better guesses for missing cells', [
  learn('KNN imputation', 'Fills a gap with the average of the most similar rows.', 'You don’t know Bo’s shoe size? Ask the **three people most like Bo**.', table(['height', 'shoe'], [[180, 43], [182, 45], [181, '?']])),
  num('The three nearest rows have shoe sizes 42, 43 and 44. What gets filled in?', 43, 'Their average.'),
  learn('Iterative imputation', 'Predicts each gappy column from the others, round after round.', 'Guess age from income, then income from age, then **again**, until nothing changes much.', flow('guess', 'predict', 'improve', 'repeat')),
  mc('What does iterative imputation use to fill a column?', ['A small model on the other columns', 'Random numbers from the same column', 'Always the mean of that column'], 'Every column takes its turn as the label.'),
  learn('Multiple imputation', 'Fills the gaps several times and compares the results.', 'One guess pretends to be sure. **Five different guesses** show how unsure you really are.', emo('📋', '📋', '📋')),
  mc('Five filled tables give almost the same result. What does that tell you?', ['The gaps hardly matter', 'All five are wrong', 'You need no data'], 'If they disagreed strongly, you’d have to be careful.'),
]);
export const letpick = L('Let the computer choose', 'Automatic ways to drop columns', [
  learn('Variance threshold', 'Throws out columns that (almost) never change.', 'If everybody lives on **Earth**, the column “planet” helps nobody.', table(['age', 'planet'], [[31, 'Earth'], [54, 'Earth'], [18, 'Earth']])),
  mc('Which column goes out first?', ['country: always “Spain”', 'age: from 18 to 95 years', 'income: a few are missing'], 'It has no variance at all.'),
  learn('Mutual-information score', 'Measures how much a column tells about the label, bends included.', 'Correlation only sees **straight lines**. This score also notices a U-shape.', cmp(['Correlation', ['Straight lines only']], ['Mutual information', ['Any pattern']])),
  mc('Being too hot or too cold makes people ill. Which score notices that?', ['Mutual information', 'Correlation, squared', 'Plain correlation'], 'It’s a U-shape. The correlation would be about 0.'),
  learn('Recursive feature elimination', 'Trains, drops the weakest column, trains again.', 'Like a **casting show**: each round, one has to go home. Stop when the score starts to fall.', flow('train', 'drop weakest', 'train again')),
  num('You start with 10 columns and drop one per round. How many are left after 6 rounds?', 4, '10 − 6.'),
  tf('Choose columns with the training data only, never with the test data.', true, 'Otherwise the exam leaks into your choice.'),
]);
void [say, sort, bug, out, big, mats];
