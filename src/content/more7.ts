/** Lessons that close the gaps found by the curriculum audit, worlds 11 to 14. */
import { on, lesson as L, learn, mc, multi, tf, fill, num, match, order, flow, py, table, cmp, bars, plot, fx, heat, emo, graph, pix, stack } from './dsl';

// ---------- World 11
export const oldeyes = L('Old-school eyes', 'How computers saw before networks', [
  learn('Canny edge detector', 'Finds thin, clean outlines in four fixed steps.', 'Blur a little, measure the slope, thin the lines, **drop the weak ones**. From 1986 and still everywhere.', flow('blur', 'slope', 'thin', 'keep strong')),
  order('Put Canny’s steps in order', ['Blur away the noise', 'Measure how fast brightness changes', 'Thin the edges', 'Keep only strong ones'], 'Noise first, otherwise every speck becomes an edge.'),
  learn('HOG', 'Describes a small patch by the directions of its edges.', 'Count: how many edges go up, how many sideways? A **walking person** has a typical pattern.', bars([['—', 2], ['/', 5], ['|', 9], ['\\', 4]])),
  mc('A patch of a tree trunk. Which direction wins in HOG?', ['Upright edges', 'Flat edges', 'None'], 'Trunks have long upright sides.'),
  learn('Haar cascade', 'Many very simple bright-or-dark tests, one after another.', 'Eyes are darker than cheeks. If a patch fails the **first test**, throw it out at once. That’s how old cameras found faces.', flow('test 1', 'test 2', '…', 'face!')),
  mc('Why is a cascade so fast?', ['Most patches fail early', 'It uses a GPU', 'It looks at one pixel'], 'Hardly any patch needs all the tests.'),
  learn('Watershed', 'Floods a picture like a landscape to separate touching things.', 'Dark spots are **valleys**. Let water rise. Where two lakes would meet, build a wall: that’s the border.', plot({ f: [x => 2 + Math.cos(x * 1.5)], x: [0, 9], y: [0, 4] })),
  mc('Where does watershed draw the borders?', ['Where two lakes meet', 'In the deepest valley', 'At the picture’s edge'], 'Great for cells that touch each other.'),
]);
export const trickier = L('Trickier practice pictures', 'Make training harder on purpose', [
  learn('CutMix', 'Pastes a piece of one picture into another and mixes the labels.', '70% cat, 30% dog in the picture? Then the label is **70% cat, 30% dog**.', emo('🐱', '✂️', '🐶')),
  num('A quarter of the picture is dog, the rest is cat. How much “cat” is in the label, in percent?', 75, 'The label follows the area.', { unit: '%' }),
  learn('RandAugment', 'Picks random changes, with one knob for how many and one for how strong.', 'No more choosing among 20 tricks by hand. **Two knobs**, done.', flow('rotate?', 'darken?', 'shear?', 'train')),
  num('RandAugment has 14 kinds of changes and picks 2 for each picture. How many settings must you tune?', 2, 'How many, and how strong.'),
  learn('Test-time augmentation', 'Shows the model several versions of one picture and averages the answers.', 'Look once normally, once **mirrored**, once closer. Then average. A bit better, but slower.', flow('🖼️ ×4', 'predict each', 'average')),
  mc('What’s the price of it with 4 versions?', ['4 times the computing', '4 times the training', 'Worse answers'], 'Every version must go through the network.'),
]);
export const blocks = L('Smarter blocks', 'Four ideas for better networks', [
  learn('Dense connection', 'Every layer sees the output of all layers before it.', 'Nobody has to learn a thing twice: just **look it up** in what came before. That’s DenseNet.', graph([['1', .1, .5], ['2', .37, .5], ['3', .64, .5], ['4', .92, .5]], [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]], { dir: true })),
  num('In a dense block, layer 5 sees all layers before it. How many are that?', 4, 'Layers 1 to 4.'),
  learn('Squeeze-and-excitation', 'Lets the network turn whole channels up or down.', 'Squeeze each channel into one number, then decide: **“fur” louder, “sky” quieter**. Like a mixing desk.', bars([['fur', 9], ['sky', 1], ['ears', 7]])),
  mc('What gets a weight here?', ['Each channel', 'Each pixel', 'Each picture'], 'One volume knob per channel.'),
  learn('Inverted bottleneck', 'Goes wide in the middle and narrow at the ends.', 'Few numbers in, **many in the middle** where the cheap work happens, few out. Perfect for phones (MobileNet).', flow('24', '144', '144', '24')),
  num('A block gets 16 channels and widens them 6 times. How many are in the middle?', 96, '16 × 6.'),
  learn('ConvNeXt', 'A plain convolutional network with all the tricks of transformers.', 'Big 7×7 windows, fewer activations, layer norm. And suddenly the **old idea** keeps up with the new ones.', cmp(['ResNet', ['3×3', 'batch norm']], ['ConvNeXt', ['7×7', 'layer norm']])),
  mc('What does ConvNeXt show?', ['Training tricks matter as much as the idea', 'Convolutions can’t keep up any more', 'A bigger network is always the worse one'], 'Modernise the old one, and it’s good again.'),
]);
export const everysize = L('Boxes at every size', 'Find the bee and the bus in one photo', [
  learn('Feature pyramid', 'Looks for things on several zoom levels at once.', 'Fine maps for **bees**, coarse maps for **buses**. And the coarse ones tell the fine ones what’s going on.', stack(['coarse: buses', 'middle: dogs', 'fine: bees'], 2)),
  mc('Which map finds very small things?', ['The finest', 'The coarsest', 'None'], 'In the coarse map, a bee is less than one cell.'),
  learn('RoI align', 'Cuts out the features of any box as a neat grid of fixed size.', 'Boxes come in all shapes, the next layer wants **7 × 7**. It mixes neighbouring cells instead of rounding, so nothing slips.', flow('any box', 'mix neighbours', '7 × 7')),
  mc('What was the trouble with simple rounding?', ['Masks were off by some pixels', 'Masks were twice as large', 'Rounding took far too long'], 'For outlines, a few pixels matter a lot.'),
  learn('DETR', 'A transformer that gives a fixed list of boxes, without anchors or clean-up.', '100 little questions ask: **“Is there something for me?”** Each thing is claimed by exactly one of them.', flow('image', 'transformer', '100 answers')),
  mc('What does DETR no longer need?', ['Non-maximum suppression', 'Labelled example photos', 'A network for features'], 'Each object is matched once, so there are no doubles.'),
  learn('Panoptic segmentation', 'Gives every pixel a class, and every countable thing its own number.', 'Sky and road: just a class. Cars: **car 1, car 2, car 3**.', pix([[0, 0, 0, 0], [0, 1, 0, 2], [3, 3, 3, 3]])),
  mc('Which one gets a number of its own?', ['Each car', 'The sky', 'The road'], 'Things are counted, stuff isn’t.'),
]);
export const faces = L('Faces and look-alikes', 'Compare pictures instead of naming them', [
  learn('Face recognition', 'Turns a face into a vector and compares it with stored vectors.', 'Your phone doesn’t store a photo of you, but **a few hundred numbers**. Close enough? Unlock.', flow('🙂', 'vector', 'close?', '🔓')),
  mc('A new colleague joins. Must the network be trained again?', ['No, store one more vector', 'Yes, with all faces again', 'Yes, but only the last layer'], 'That’s the beauty of comparing.'),
  learn('ArcFace loss', 'Demands a safety gap in the angle between different people.', 'Close isn’t enough. Your photos must sit **clearly nearer** to each other than to anybody else’s.', fx('cos(@theta + m)', 'm: extra angle for the right person')),
  mc('What does the extra angle m do?', ['Makes training stricter', 'Makes faces rounder', 'Speeds it up'], 'The right answer only counts if it wins with a gap.'),
  learn('Image retrieval', 'Finds the most similar pictures in a big collection.', 'Snap a **lamp**, find the shop. Every picture is a vector, and the search looks for neighbours.', flow('📷', 'vector', 'neighbours')),
  num('You show 5 results, 4 of them fit. What’s the precision at 5?', .8, '4 ÷ 5.', { tol: .001 }),
  tf('Face recognition can be less reliable for some groups of people.', true, 'If the training photos lack them. That’s why its use is heavily restricted in many places.'),
]);
export const talking = L('Pictures that talk', 'Ask a photo anything', [
  learn('Image captioning', 'Writes a sentence about a picture.', 'An eye (image encoder) looks, a mouth (text decoder) speaks: **“A dog catches a frisbee.”**', flow('🖼️', 'encoder', 'decoder', '💬')),
  mc('Which part writes the words?', ['The decoder', 'The encoder', 'The camera'], 'One looks, the other speaks.'),
  learn('Visual question answering', 'Answers a question about a picture.', '“How many people wear a hat?” Now the model must look **exactly where the question points**.', emo('🖼️', '❓', '💡')),
  mc('Models once answered “What colour is the banana?” with “yellow” without looking. Why?', ['It’s the usual answer', 'They loved yellow', 'The photo was yellow'], 'Test with green bananas too!'),
  learn('Document understanding', 'Reads forms, receipts and tables with their layout.', '“Total: 42.50” matters because of **where it stands**. Words plus position.', table(['text', 'where'], [['Total', 'bottom left'], ['42.50', 'bottom right']])),
  mc('Why isn’t plain text enough for a receipt?', ['The layout carries meaning', 'Receipts have no text', 'Numbers can’t be read'], 'Which number belongs to which word? The position tells.'),
  learn('Visual grounding', 'Points at the thing a phrase describes.', '“The **left** mug with the chip in it” → a box around exactly that one.', emo('💬', '👉', '☕')),
  mc('What’s the output of grounding?', ['A box or an outline', 'A sentence', 'A new picture'], 'Language in, place out.'),
]);
export const wild = L('Vision in the wild', 'Doctors, robots and cars', [
  learn('Medical imaging', 'Finds signs of illness in scans, side by side with doctors.', 'Few examples, tiny spots, **high stakes**. Split by patient, not by picture, or the score lies.', emo('🩻', '🔍', '👩‍⚕️')),
  mc('Ten scans per patient. How do you split them?', ['All scans of a patient on one side', 'All scans mixed, whoever they are from', 'The bright ones here, the dark ones there'], 'Otherwise the model recognises the patient, not the illness.'),
  learn('SLAM', 'A robot draws a map and finds itself on it, both at the same time.', 'A vacuum cleaner in a dark flat: “I moved 1 m, there’s a wall. **So I must be here.**” Coming back to a known place fixes the errors.', flow('move', 'look', 'fix map', 'fix place')),
  mc('Why is it so useful to see a known place again?', ['Small errors can be corrected', 'The robot can take a break', 'The old map can be deleted'], 'It’s called closing the loop.'),
  learn('3D object detection', 'Puts boxes with depth and direction around things.', 'A car must know not only “there’s a bike” but **how far away and heading where**.', cmp(['2D box', ['left, top, width, height']], ['3D box', ['place, size, direction']])),
  num('A 3D box needs a place (3 numbers), a size (3) and a direction (1). How many numbers?', 7, '3 + 3 + 1.'),
  learn('Action recognition', 'Says what is happening in a video.', 'Opening or closing a door? One picture **can’t tell**. The order of the frames does.', emo('🚪', '➡️', '🎬')),
  mc('Which question needs a video?', ['Is the person sitting down or standing up?', 'Is there a chair next to the person?', 'What colour are the person’s shoes?'], 'Only movement tells.'),
]);
export const meaning = L('Guess the missing meaning', 'How giant vision models learn', [
  learn('Joint-embedding prediction', 'Hides part of a picture and predicts its meaning, not its pixels.', 'Who cares about every blade of grass? Predict **“there’s grass”**. That’s the idea of JEPA.', flow('see a part', 'guess the meaning', 'compare vectors')),
  mc('What does it predict?', ['A vector for the hidden part', 'Each single hidden pixel', 'A name for the hidden part'], 'Unimportant details may stay unknown.'),
  learn('SigLIP', 'CLIP with a simple yes-or-no question for every pair of picture and text.', 'CLIP compares with **everyone in the batch**. SigLIP asks for each pair alone: “Do you belong together?” Easier on big machines.', cmp(['CLIP', ['softmax over the batch']], ['SigLIP', ['yes or no per pair']])),
  num('A batch has 4 pictures and 4 texts. How many yes-or-no questions is that?', 16, '4 × 4 pairs, 4 of them are a yes.'),
  learn('Vision foundation model', 'One huge pretrained eye, used for everything.', 'Trained once without labels, then **frozen**. Put a tiny layer on top for depth, for plants, for cells.', graph([['big eye', .5, .15], ['depth', .12, .85], ['plants', .5, .85], ['cells', .88, .85]], [[0, 1], [0, 2], [0, 3]], { dir: true })),
  mc('You have 200 photos of rare beetles. What’s a good plan?', ['A small layer on a frozen big model', 'Train a giant from scratch', 'Give up'], 'The eye already knows shapes and textures.'),
]);

// ---------- World 12
export const chopmore = L('More ways to chop', 'The other tokenisers', [
  learn('WordPiece', 'Merges the pair that belongs together most, not just the most frequent one.', 'BERT’s chopper. Pieces inside a word start with **##**: “play”, “##ing”.', flow('playing', 'play', '##ing')),
  num('“unbelievable” becomes “un”, “##believ”, “##able”. How many tokens?', 3, 'Two of them say: “I continue the word before.”'),
  learn('Unigram tokeniser', 'Starts with too many pieces and throws out the least useful.', 'BPE builds up, Unigram **tidies up**. It can also cut a word in several ways, a nice bit of variety for training.', cmp(['BPE', ['start small, merge']], ['Unigram', ['start big, delete']])),
  mc('Which one starts with a huge list and shrinks it?', ['Unigram', 'BPE', 'WordPiece'], 'You’ll find it inside the SentencePiece library.'),
  learn('Byte-level model', 'Reads raw bytes: only 256 possible values, no vocabulary.', 'Every language, every emoji, every typo works. The price: texts get **about four times as long**.', table(['text', 'bytes'], [['cat', 3], ['é', 2], ['😀', 4]])),
  num('How many different values can one byte have?', 256, '2 to the 8. That’s the whole alphabet.'),
]);
export const textjobs = L('Long text, short text', 'Jobs that turn text into text', [
  learn('Extractive summary', 'Picks the most important sentences, word for word.', 'Like using a **highlighter**. It never invents anything, but it can sound choppy.', emo('📄', '🖍️')),
  mc('Can an extractive summary contain a sentence that isn’t in the text?', ['No', 'Yes'], 'It only copies.'),
  learn('Abstractive summary', 'Writes a new, shorter text in its own words.', 'Like telling a friend. Sounds great, but **check the facts**: it may add things.', emo('📄', '🧠', '✍️')),
  mc('What’s the biggest risk of it?', ['Invented facts', 'It’s too long', 'It copies too much'], 'Fluent isn’t the same as true.'),
  learn('Machine translation', 'Turns text from one language into another.', 'From dictionaries, to counting phrases, to networks. **Attention was invented for it** in 2014.', flow('rules', 'phrases', 'networks', 'transformer')),
  mc('Why does word-by-word translation fail?', ['Order and meaning differ', 'Words are too long', 'Languages have no words'], '“It’s raining cats and dogs” has no cats.'),
  learn('Natural language inference', 'Says if a second sentence follows, contradicts, or neither.', '“A man sleeps.” → “A person rests”: **follows**. “He’s running”: **contradiction**.', table(['second sentence', 'verdict'], [['A person rests', 'follows'], ['He is running', 'contradiction'], ['He dreams of cake', 'unknown']])),
  mc('“All shops are closed.” → “You can buy milk at the shop.” What’s the verdict?', ['Contradiction', 'Follows', 'Unknown'], 'Useful for checking if a summary tells the truth.'),
]);
export const cousins = L('Famous cousins', 'BERT, GPT, T5 and a detective', [
  learn('BERT', 'A transformer that reads both ways and fills in blanks.', '“The [MASK] barks.” It sees **left and right**, so it understands well. It doesn’t write.', flow('The', '[MASK]', 'barks', '→ dog')),
  mc('You must sort a million mails into topics, cheaply. Who fits?', ['A small BERT', 'A giant chatbot', 'A diffusion model'], 'Small, fast, made for understanding.'),
  learn('GPT', 'A transformer that only looks back and predicts the next word.', 'Next word, next word, next word. Scale that up and it **writes, codes and chats**.', flow('Once', 'upon', 'a', '→ time')),
  mc('Why can GPT write and BERT not?', ['GPT was trained to continue text', 'GPT was trained on more languages', 'BERT was trained without any text'], 'It learned exactly that, billions of times.'),
  learn('T5', 'Turns every job into “text in, text out”.', '“translate to German: hello” → “hallo”. “is this nice: …” → “positive”. **One model, all jobs.**', table(['in', 'out'], [['translate: hello', 'hallo'], ['sum up: …', 'short text'], ['nice or not: …', 'positive']])),
  mc('How do you tell T5 which job to do?', ['With words at the start', 'With another network', 'With a switch'], 'The task is part of the text.'),
  learn('ELECTRA', 'Learns by spotting which words were secretly swapped.', 'A small model plays tricks: “The chef **drove** the soup.” ELECTRA plays detective on **every word**, so it learns faster.', emo('🕵️', '🔄', '📜')),
  mc('BERT learns from the masked 15%. ELECTRA from…', ['every word', 'no word', '1% of the words'], 'Each word is a question: real or swapped?'),
]);
export const bymeaning = L('Search by meaning', 'Fast, exact, or both', [
  learn('Bi-encoder', 'Turns question and text into vectors separately, then compares them.', 'All texts are prepared **in advance**. A million of them? One quick look for neighbours.', cmp(['Question', ['→ vector']], ['Text', ['→ vector, done before']])),
  mc('Why is a bi-encoder so fast?', ['The texts are already vectors', 'The texts are read very quickly', 'The texts are cut to one line'], 'Only the question must be calculated.'),
  learn('Cross-encoder', 'Reads question and text together and gives one score.', 'Slow, but it **sees both at once** and catches details. Use it for the last 50 candidates.', flow('question + text', 'transformer', 'score')),
  mc('You have 10 million texts. Where do you use the cross-encoder?', ['Only on the best few', 'On all of them', 'Nowhere'], 'First the fast one, then the exact one.'),
  learn('Late interaction', 'Keeps a vector for every word and compares word by word.', 'Each word of the question looks for its **best partner** in the text. That’s ColBERT: nearly as exact, still fast.', heat([[.9, .1, .2], [.1, .8, .3]], ['cheap', 'flight'], ['low-cost', 'airline', 'today'])),
  num('The best partners score 0.9 and 0.8. What’s the total?', 1.7, 'Add up the best match of each question word.', { tol: .001 }),
  learn('Matryoshka embedding', 'A vector whose first numbers already work on their own.', 'Like **nesting dolls**: use 64 numbers for a quick search, all 1,024 for the final check.', emo('🪆', '🪆', '🪆')),
  num('You use 256 of 1,024 numbers. How many times less memory?', 4, '1,024 ÷ 256.'),
]);
export const cheaper = L('Cheaper attention', 'Read whole books without exploding', [
  learn('Long-document attention', 'Most words only look at their neighbours, a few look at everything.', 'You read **around your line**, plus the title. Longformer does the same, and suddenly 10,000 words fit.', heat([[1, 1, 1, 1, 1], [1, 1, 1, 0, 0], [1, 1, 1, 1, 0], [1, 0, 1, 1, 1], [1, 0, 0, 1, 1]], undefined, undefined, false)),
  num('1,000 words, each looks at 100 others. How many looks in total?', 100000, 'Full attention would need a million.'),
  learn('Linear attention', 'Changes the order of multiplying so the cost grows only with the length.', 'Don’t build the huge **word × word** table. First sum up keys and values into something small, then ask it.', fx('Q (K^{T} V)', 'not (Q K^{T}) V')),
  mc('The text gets twice as long. How does the cost of linear attention change?', ['It doubles', 'It gets 4 times bigger', 'It stays the same'], 'Normal attention would cost 4 times as much.'),
  learn('ALiBi', 'Subtracts a small penalty for every step of distance.', 'No position vectors at all: **far words just count less**. It works for texts longer than those in training.', fx('score − m @dot distance')),
  num('The score is 5, m is 0.5, the word is 4 steps away. What’s left?', 3, '5 − 0.5 × 4.'),
]);
export const beforechat = L('Chatbots before LLMs', 'How phone robots understand you', [
  learn('Intent classification', 'Finds out what somebody wants.', '“I need a table for four” → **book_table**. “Where are you?” → **ask_address**.', table(['you say', 'intent'], [['A table for 4, please', 'book_table'], ['Are you open today?', 'ask_hours']])),
  mc('“Turn it up a bit!” Which intent?', ['volume_up', 'book_table', 'say_goodbye'], 'It’s an ordinary classification.'),
  learn('Slot filling', 'Picks the details out of the sentence.', '“A table for **four** at **eight**”: people = 4, time = 8. Missing? Ask back!', table(['slot', 'value'], [['people', 4], ['time', '20:00'], ['name', '?']])),
  mc('The name is still missing. What does a good robot do?', ['Asks for it', 'Invents one', 'Hangs up'], 'An empty slot is a question waiting to be asked.'),
  learn('Dialogue state', 'What the robot knows so far in this conversation.', '“Make it five!” Five what? The state **remembers** that we were talking about people.', flow('people: 4', '“make it five”', 'people: 5')),
  mc('Why does the robot need a state?', ['People refer to earlier things', 'People speak far too quickly', 'People never repeat themselves'], '“It”, “that one”, “the same again”…'),
]);
export const whospoke = L('Who said that?', 'Voices, pauses and endless listening', [
  learn('Voice activity detection', 'Finds out where somebody speaks and where it’s quiet.', 'The first step of nearly every speech system. **Why transcribe silence?**', bars([['0 s', 0], ['1 s', 7], ['2 s', 8], ['3 s', 0], ['4 s', 6]])),
  num('A 60-second recording has 45 seconds of silence. How many seconds must be transcribed?', 15, '60 − 45. Four times less work.'),
  learn('Speaker recognition', 'Recognises a person by their voice.', 'Voice → vector → compare. The same trick as with **faces**.', flow('🎙️', 'vector', 'same person?')),
  mc('What does the vector describe?', ['How you sound, not what you say', 'What you say, not how you sound', 'How loudly you speak on average'], 'Any sentence should give nearly the same vector.'),
  learn('Speaker diarisation', 'Says who spoke when.', 'Cut the meeting into pieces, turn each into a voice vector, then **group similar ones**.', table(['time', 'who'], [['0:00–0:12', 'speaker 1'], ['0:12–0:20', 'speaker 2'], ['0:20–0:41', 'speaker 1']])),
  mc('Which tool from Algorithm Forest groups the pieces?', ['Clustering', 'Regression', 'A decision tree'], 'You don’t know the speakers in advance.'),
  learn('Self-supervised audio', 'Learns from endless recordings without text by filling gaps.', 'Like BERT, but for **sound** (wav2vec, HuBERT). Afterwards, ten minutes of labelled speech are enough for a new language.', flow('hide a bit', 'guess it', 'fine-tune')),
  mc('Why is that great for small languages?', ['They have few transcripts', 'They have few words', 'They’re spoken quietly'], 'Recordings without text are easy to find.'),
]);
export const grammar = L('The rules of language', 'Trees, facts and double meanings', [
  learn('Context-free grammar', 'Rules that say what a sentence may be built of.', 'Sentence → who + does what. Who → the + noun. **Like Lego**, with rules for which bricks fit.', flow('sentence', 'who + verb', 'the dog + barks')),
  mc('Rules: who → “the cat” or “the dog”, verb → “sleeps” or “eats”. How many sentences are possible?', ['4', '2', '8'], '2 × 2.'),
  learn('Constituency parsing', 'Cuts a sentence into nested groups of words.', '“[I saw [the man [with the telescope]]]”: who has the telescope? **The brackets decide.**', graph([['saw', .5, .1], ['I', .15, .45], ['the man', .8, .45], ['with the telescope', .6, .9]], [[0, 1], [0, 2], [2, 3]])),
  mc('Why is “I saw the man with the telescope” hard?', ['It has two possible trees', 'It has no verb in it', 'It has too many nouns'], 'Either I look through it, or he carries it.'),
  learn('Relation extraction', 'Pulls facts of the form “A – does – B” out of text.', '“Marie Curie was born in Warsaw” → **(Curie, born in, Warsaw)**. Do that a million times and you have a knowledge graph.', flow('text', 'who', 'relation', 'what')),
  mc('“Oslo is the capital of Norway.” Which triple?', ['(Oslo, capital of, Norway)', '(Norway, capital of, Oslo)', '(Oslo, Norway)'], 'The direction matters.'),
  learn('Word sense disambiguation', 'Finds out which meaning of a word is meant.', '“**Bank**”: money or river? Look at the neighbours: “boat”, “fish” → river.', cmp(['bank 💰', ['loan, account']], ['bank 🏞️', ['boat, fish']])),
  mc('What tells you which meaning it is?', ['The words around it', 'Its length', 'Its first letter'], 'Contextual embeddings do this on the side.'),
]);

// ---------- World 13
export const recipe = L('The data recipe', 'You are what you eat', [
  learn('Data mix', 'How much of each kind of text goes into training.', 'Web, books, code, maths, many languages. **More code** makes better coders, and even better reasoners.', bars([['web', 60], ['code', 20], ['books', 10], ['maths', 10]], { unit: '%' })),
  num('A mix of 1,000 billion words has 20% code. How many billion words is that?', 200, '20% of 1,000.'),
  learn('Quality filter', 'A small model that sorts good pages from junk.', 'Train a fast classifier on “**like a textbook**” or “like spam”. Then let it judge billions of pages.', flow('all pages', 'filter', 'the good ones')),
  mc('What’s the danger of a filter that’s too strict?', ['Whole dialects and topics vanish', 'The remaining files get far too big', 'The model learns to filter, too'], 'It learns one idea of “good”, and that’s narrow.'),
  learn('Data annealing', 'Saves the best data for the end of training.', 'Like learning for an exam: general first, then **the best notes last**, with a small learning rate.', flow('web', 'more books', 'the very best')),
  mc('When does the finest data come?', ['At the end', 'At the start', 'Never'], 'What comes last sticks best.'),
  learn('Self-instruct', 'A model writes new tasks and answers, and the good ones become training data.', 'Start with 175 tasks written by hand. The model invents **thousands more**. Then filter hard.', flow('a few tasks', 'invent more', 'filter', 'train')),
  mc('What must you never skip here?', ['Filtering the invented tasks', 'Printing all invented tasks', 'Translating invented tasks'], 'Otherwise the model learns its own nonsense.'),
]);
export const everystep = L('Reward every step', 'Finer ways to give feedback', [
  learn('Process reward model', 'Scores every step of a solution, not only the end.', 'A **maths teacher** who marks each line: ✓ ✓ ✗. So the model learns where it went wrong.', flow('step 1 ✓', 'step 2 ✓', 'step 3 ✗')),
  mc('The answer is right, but by luck. Who notices?', ['The process reward model', 'The outcome reward model', 'Neither of the two models'], 'It looks at the way, not only at the goal.'),
  learn('Best-of-n', 'Write n answers, keep the one with the best score.', 'No training needed: just **try several times** and let a judge choose. Costs n times as much.', emo('📝', '📝', '📝', '🏆')),
  num('One answer costs 2 cents. What does best-of-8 cost, in cents?', 16, '8 × 2, plus a little for the judge.'),
  learn('Rejection-sampling fine-tuning', 'Collect the best answers and train on them.', 'Solve each task 20 times, keep only the **right ones**, learn from those. Simple and strong.', flow('try 20×', 'keep right ones', 'train', 'repeat')),
  mc('A task was never solved in 20 tries. What does it teach here?', ['Nothing', 'A lot', 'The wrong thing'], 'No good answer, no example. Try easier tasks first.'),
  learn('KTO', 'Learns from single thumbs up or down, without pairs.', 'DPO needs **two answers** to compare. In real life you only get a 👍 or a 👎. KTO is happy with that.', cmp(['DPO', ['A better than B']], ['KTO', ['👍 or 👎']])),
  mc('Your app only collects thumbs. Which method fits?', ['KTO', 'DPO', 'Neither'], 'No pairs needed.'),
]);
export const steer = L('Steer without training', 'Nudge a frozen model', [
  learn('Soft prompt', 'A few learned vectors placed in front of the text.', 'Not words, but **numbers that no human could type**. The model stays frozen, only these are trained.', flow('🔢🔢🔢', 'your text', 'frozen model')),
  num('A soft prompt has 20 vectors of 1,000 numbers. How many numbers are trained?', 20000, 'Compare that with the billions in the model.'),
  learn('Prefix tuning', 'Like a soft prompt, but in every layer.', 'A whisper in the ear **on every floor** of the building, not only at the front door.', stack(['layer 3 + whisper', 'layer 2 + whisper', 'layer 1 + whisper'])),
  mc('Where does prefix tuning add its vectors?', ['In every layer', 'Only at the start', 'Only at the end'], 'More places to steer, a bit more to train.'),
  learn('Steering vector', 'A direction inside the model that you add to change its behaviour.', 'Average of “happy” minus average of “sad” = **the direction of happy**. Add it while the model writes.', fx('h_{new} = h + @alpha @dot v')),
  mc('What happens when the strength α gets far too big?', ['The text turns into nonsense', 'The text gets perfect', 'Nothing'], 'You push the model out of everything it knows.'),
]);
export const laptop = L('Fit it on your laptop', 'Shrink a giant to four bits', [
  learn('4-bit weights', 'Stores each weight in half a byte.', 'Only **16 different values** per number. With one scale for each small group it still works surprisingly well.', bars([['32 bit', 28], ['16 bit', 14], ['4 bit', 3.5]], { unit: ' GB' })),
  num('A model has 8 billion weights. How many GB does it need with 4 bits each?', 4, '8 billion × half a byte.', { unit: ' GB' }),
  learn('GPTQ', 'Rounds weight by weight and repairs the error in the ones still to come.', 'Rounded one up a bit too much? Then nudge the **next ones** down, so that the sum stays right.', flow('round one', 'measure error', 'fix the rest')),
  mc('What does GPTQ need besides the model?', ['A few example texts', 'All training data', 'New labels'], 'To see which mistakes matter.'),
  learn('AWQ', 'Protects the few weights that matter most.', 'About 1% of the channels carry very **loud signals**. Treat them gently, and round the rest roughly.', emo('👑', '🧱', '🧱', '🧱')),
  mc('How does AWQ find the important weights?', ['By looking at the signals passing through', 'By looking at the size of the weights alone', 'By switching off each weight once'], 'A small weight with a loud signal counts too.'),
  learn('GGUF', 'One file with weights, tokeniser and settings, ready to run at home.', 'Download **one file**, open it with llama.cpp, chat. Works on a laptop without a GPU.', stack(['settings', 'tokeniser', 'weights (4 bit)'])),
  mc('Your friend sends you a `.gguf` file. What’s inside?', ['A whole model, ready to run', 'A list of training examples', 'The scores from a benchmark'], 'Everything in one file.'),
]);
export const fence = L('Fence the words', 'Control what comes out', [
  learn('Min-p sampling', 'Keeps only words that have at least a share p of the best word’s chance.', 'Is the model sure? Few words stay. Unsure? **Many** stay. The fence moves by itself.', bars([['the', 50], ['a', 20], ['my', 6], ['blue', 2]], { unit: '%' })),
  num('The best word has 50%, min-p is 0.1. From how many percent on may a word stay?', 5, '0.1 × 50%.', { unit: '%' }),
  learn('Repetition penalty', 'Makes words that were just used less likely.', 'Without it, small models get stuck in a loop, get stuck in a loop, **get stuck in a loop**.', emo('🦜', '🦜', '🔇')),
  mc('The penalty is far too strong. What happens?', ['Even “the” and “is” get avoided', 'The model repeats itself even more', 'Only rare words get avoided'], 'Some words must be repeated in every text.'),
  learn('Constrained decoding', 'Forbids every word that would break a given format.', 'After `{"age":` only a **number** may follow. Everything else gets a chance of zero. So the JSON is always valid.', flow('all words', 'which fit the rules?', 'choose')),
  mc('What does it guarantee?', ['The right form', 'The right content', 'Both'], 'The age may still be wrong, but it will be a number.'),
  learn('Stop sequence', 'A text that ends the writing at once.', 'Tell it: **stop at “\\n\\n”** or at “User:”. Otherwise it happily writes your part of the chat too.', flow('…answer', 'User:', '🛑')),
  mc('The model writes the user’s next question itself. What’s missing?', ['A stop sequence', 'More temperature', 'A bigger model'], 'It just continues the text, as it learned.'),
]);
export const prompts = L('Prompts like a pro', 'Say it so that a stranger understands', [
  learn('Role prompt', 'Tells the model who it is and for whom it writes.', '“You are a **patient teacher**. The reader is 12.” Tone, words and depth change at once.', emo('🧑‍🏫', '👧', '💬')),
  mc('What does a role change most reliably?', ['Style and tone', 'What the model knows', 'The price'], 'Calling it a doctor doesn’t make it study medicine.'),
  learn('Delimiter', 'Clear marks around each part of the prompt.', 'Put the text between `<text>` and `</text>`. So the model knows: **this is material**, not an order.', py('Sum up the text.\n<text>\n...\n</text>')),
  mc('Why put marks around pasted text?', ['So it isn’t mistaken for instructions', 'So that it counts as fewer tokens', 'So the model reads it more slowly'], 'Material on one side, orders on the other.'),
  learn('Prompt chaining', 'Splits a big job into small prompts, one after another.', 'First **collect** the facts, then sort them, then write. You can check every step in between.', flow('collect', 'check', 'write', 'polish')),
  mc('When is a chain better than one huge prompt?', ['When the steps can be checked one by one', 'When the whole job fits in one sentence', 'When nobody will ever read the result'], 'Errors get caught before they spread.'),
  learn('Prompt template', 'A prompt with gaps that your program fills in.', 'Write once, use a million times: “Reply to **{name}** about **{topic}**.” Store it with a version, like code.', py('t = "Reply to {name}."\nt.format(name="Ana")')),
  fill('A template needs a gap for the customer’s name: “Dear [[{name}]], thank you!”', ['name', '(name)'], 'Curly brackets mark the gap.'),
]);
export const betterlook = L('Look it up better', 'When simple RAG isn’t enough', [
  learn('Query rewriting', 'Turns a messy question into a good search.', '“And how much is it?” finds nothing. “**Price of the blue bike**” does. A model rewrites it first.', flow('“how much is it?”', 'rewrite', 'search')),
  mc('Why does “And in winter?” fail as a search?', ['It leans on what was said before', 'It has no verb in the sentence', 'It’s about the wrong season'], 'Put the missing part back in.'),
  learn('GraphRAG', 'Looks up facts in a network of things and their links.', '“Which of Ana’s colleagues know Bo?” That isn’t in **one** paragraph. Follow the links!', graph([['Ana', .12, .5], ['Cem', .5, .15], ['Dia', .5, .85], ['Bo', .88, .5]], [[0, 1], [0, 2], [1, 3]])),
  mc('Which question needs a graph?', ['Who links these two people?', 'What’s the address of the office?', 'When does the office open?'], 'Several hops from fact to fact.'),
  learn('Faithfulness score', 'The share of claims in an answer that the sources really support.', 'Cut the answer into claims. **Check each one** against the text you found.', emo('✅', '✅', '❌')),
  num('An answer makes 5 claims. 4 are in the sources. How faithful is it, in percent?', 80, '4 ÷ 5.', { unit: '%' }),
  learn('Context precision', 'The share of the texts you found that were really useful.', 'You handed over 10 pages, but only 3 matter? **Noise distracts** the model and costs money.', bars([['useful', 3], ['noise', 7]])),
  num('8 pieces were found, 6 of them were useful. Context precision in percent?', 75, '6 ÷ 8.', { unit: '%' }),
]);
export const harness = L('The harness', 'Everything around the model that makes an agent', [
  learn('Agent harness', 'The program around a model: loop, tools, memory, permissions.', 'The model only writes text. The harness **does** it, shows the result and asks again.', flow('model asks', 'harness runs it', 'result back')),
  mc('The model writes “read file a.txt”. Who really opens the file?', ['The harness', 'The model', 'You'], 'And the harness may also say no.'),
  learn('Context engineering', 'Choosing carefully what the model gets to see at each step.', 'The window is a **small desk**. Which papers lie on it right now? Everything else stays in the drawer.', emo('🗄️', '📄', '🧠')),
  mc('What’s usually better?', ['The three pages that matter', 'All 300 pages, to be safe', 'No pages, only the question'], 'Too much hides what’s important.'),
  learn('Compaction', 'Sums up a long conversation so the work can go on.', 'The desk is full? Write a **handover note**: goal, what’s done, what’s next. Then clear the desk.', flow('200 pages', 'note: 2 pages', 'go on')),
  mc('What must be in the note?', ['Goal, decisions and next steps', 'Every single word so far', 'Only the very first message'], 'Whoever takes over must be able to continue.'),
  learn('Orchestrator and workers', 'One agent splits the job and hands the parts to others.', 'A **head chef** and five cooks. Each cook has a clean desk and sends back only the result.', graph([['chef', .5, .12], ['search', .15, .85], ['read', .5, .85], ['test', .85, .85]], [[0, 1], [0, 2], [0, 3]], { dir: true })),
  mc('What’s the main gain of separate workers?', ['Each has a clear head for one thing', 'Together they need far fewer tokens', 'Not one of them ever makes a mistake'], 'And they can work at the same time.'),
]);
export const atwork = L('Agents at work', 'Let them do things, and check them', [
  learn('Coding agent', 'Reads code, changes it, runs the tests and repeats.', 'The tests are its **eyes**. Red? Try again. Green? Show it to a human.', flow('read', 'change', 'test', 'repeat')),
  mc('What helps a coding agent most?', ['Good automatic tests', 'A darker screen', 'Longer variable names'], 'Without tests it can’t see its own mistakes.'),
  learn('Computer use', 'An agent sees the screen and moves mouse and keyboard.', 'For programs **without an API**. Slower and more fragile, but it works nearly everywhere.', flow('📸 look', 'decide', '🖱️ click')),
  mc('There’s a good API. Should the agent click through the website?', ['No, use the API', 'Yes, always', 'Only on Sundays'], 'An API is faster and more reliable.'),
  learn('Trajectory evaluation', 'Judges the whole way an agent took, not only the result.', 'It booked the flight, fine. But did it also **delete your calendar** on the way?', flow('goal?', 'steps?', 'cost?', 'harm?')),
  multi('What do you check in a trajectory?', ['Did it reach the goal?', 'Did it do anything it shouldn’t?', 'How many steps did it need?'], ['Which font it used'], 'Result, way and price.'),
  learn('Approval step', 'The agent must ask a human before doing something risky.', 'Reading is free. **Paying, deleting, sending** need a yes.', emo('🤖', '✋', '🧑', '👍')),
  mc('Which action needs an approval?', ['Sending money', 'Reading a manual', 'Counting files'], 'Ask when it can’t be undone.'),
]);
export const strange = L('Strange new models', 'Ideas that break the rules', [
  learn('Diffusion language model', 'Starts with blanks and fills in all words over a few rounds.', 'Not left to right, but like a **photo that slowly gets sharp**. Several words at once: fast!', flow('_ _ _ _', '_ cat _ mat', 'the cat … mat')),
  num('200 words. A normal model needs 200 steps. This one fills 10 words per step. How many steps?', 20, '200 ÷ 10.'),
  learn('Mixture of depths', 'Lets easy words skip layers.', '“The” doesn’t need deep thoughts. **“Therefore”** does. So let the easy ones take the lift.', emo('🛗', '🧗')),
  mc('What does it save?', ['Computing on easy words', 'Memory for weights', 'Training data'], 'All layers are still there, just not for everyone.'),
  learn('Weak-to-strong generalisation', 'Can a weak teacher bring out the best in a strong student?', 'Soon we must guide models that are **cleverer than we are**. Tests: a small model labels, a big one learns, and it often gets better than its teacher.', emo('🧒', '👉', '🦸')),
  mc('Why do people study that?', ['Humans may one day be the weak teacher', 'Strong models can’t learn from anyone', 'Weak models are always more honest'], 'A safety question in disguise.'),
  learn('Model routing', 'Sends easy questions to a cheap model and hard ones to an expensive one.', '“What’s 2 + 2?” doesn’t need a **professor**. A small judge decides who answers.', flow('question', 'how hard?', 'small or big')),
  num('80% of the questions go to a model for 1 cent, 20% to one for 11 cents. Average price in cents?', 3, '0.8 × 1 + 0.2 × 11 = 3.', { unit: ' ¢' }),
]);
export const pieces = L('A model in pieces', 'How big services serve millions', [
  learn('Prefill and decode', 'First read the whole question at once, then write word by word.', 'Reading keeps the chip **busy calculating**. Writing mostly **waits for memory**. Two very different jobs.', cmp(['Prefill', ['All at once', 'needs maths']], ['Decode', ['One by one', 'needs memory']])),
  mc('A very long question, a very short answer. Which part takes longer?', ['Prefill', 'Decode', 'Both are the same'], 'Much to read, little to write.'),
  learn('Paged attention', 'Splits the memory for old words into small pages.', 'Without pages you reserve **a whole shelf** for every guest, mostly empty. With pages, everybody takes only what they need.', heat([[1, 1, 2, 2], [1, 3, 3, 2], [3, 3, 0, 0]])),
  mc('Where did this idea come from?', ['The memory of operating systems', 'The memory of honey bees', 'The index of old cookbooks'], 'Your computer has done that since the 1960s.'),
  learn('Disaggregated serving', 'Lets some machines only read and others only write.', 'Two rooms: one full of **readers**, one full of **writers**. Nobody has to wait for the other kind of work.', flow('readers', 'hand over notes', 'writers')),
  mc('What must travel between the two rooms?', ['The KV cache', 'The weights', 'The training data'], 'The notes from reading.'),
  learn('Multi-LoRA serving', 'One big model in memory, hundreds of small add-ons.', 'Every customer has their own style. Load the giant **once**, and swap only the tiny LoRA.', graph([['big model', .5, .12], ['shop A', .15, .85], ['shop B', .5, .85], ['shop C', .85, .85]], [[0, 1], [0, 2], [0, 3]])),
  num('The model needs 16 GB, each add-on 0.1 GB. How many GB for 40 customers?', 20, '16 + 40 × 0.1. Instead of 640!', { unit: ' GB' }),
]);

// ---------- World 14
export const tiles = L('A book of tiny tiles', 'Turn pictures into words', [
  learn('Vector quantisation', 'Replaces each vector with the nearest one from a fixed list.', 'Like **paint by numbers**: you may only use the 512 colours in the box. Then a picture is just a list of numbers.', flow('any vector', 'nearest in list', 'its number')),
  num('The list holds 2, 5 and 9. Which one replaces 6?', 5, '5 is only 1 away.'),
  learn('VQ-VAE', 'An autoencoder whose middle is made of numbers from such a list.', 'Squeeze the picture into a grid of **tile numbers**, and paint it again from them. Now a language model can write pictures!', flow('🖼️', '[17, 4, 98 …]', '🖼️')),
  num('A 256 × 256 picture becomes a 32 × 32 grid of tiles. How many tiles?', 1024, '32 × 32.'),
  learn('Masked image generation', 'Fills in all tiles over a few rounds, the sure ones first.', 'Not tile by tile, but like a **jigsaw**: start where you’re sure. Eight rounds instead of a thousand steps.', flow('all hidden', 'sure ones', 'more', 'done')),
  mc('Which tiles stay after a round?', ['The ones it’s surest about', 'The ones in the top row', 'The ones it chose first'], 'The rest is hidden again and guessed anew.'),
  learn('WaveNet', 'Writes sound one tiny sample at a time, looking far back.', '16,000 numbers **per second**, each predicted from the ones before. Gaps in the filters let it look back a long way.', plot({ f: [x => Math.sin(x * 3) * Math.cos(x * .7)], x: [0, 9], y: [-1.2, 1.2] })),
  mc('What was the drawback of WaveNet?', ['One sample after another: very slow', 'The sound was full of noise', 'It had no layers'], 'Every tiny piece had to wait for the one before.'),
]);
export const roads = L('Shorter roads out of the fog', 'Fewer steps, better aim', [
  learn('DDIM', 'Removes noise without adding new randomness, so it can take big steps.', 'The normal way stumbles through the fog. DDIM **walks straight** and needs 50 steps instead of 1,000.', cmp(['DDPM', ['1,000 steps', 'random']], ['DDIM', ['~50 steps', 'always the same']])),
  mc('Same start noise, same prompt, DDIM twice. What do you get?', ['The same picture', 'Two different ones', 'Only noise'], 'There’s no luck left on the way.'),
  learn('Rectified flow', 'Learns straight lines from noise to picture.', 'A winding road needs many turns of the wheel. A **straight one** needs hardly any.', plot({ f: [x => .5 + .35 * x], x: [0, 10], y: [0, 4.4], xl: 'time', marks: [{ x: 0, y: .5, s: 'noise' }, { x: 9, y: 3.6, s: 'photo' }] })),
  fill('Halfway there, the picture is half [[noise]] and half [[photo]]', ['text', 'label'], 'On a straight line you simply mix the two ends.'),
  learn('Classifier guidance', 'A classifier pushes each step towards the wished class.', 'At every step it asks: **“More dog, please?”** It needs an extra network that understands noisy pictures.', flow('noise', '👉 more dog', '🐶')),
  mc('Why is it hardly used any more?', ['Guidance also works without a classifier', 'Guidance only works with animal photos', 'Classifiers can’t read noisy pictures at all'], 'Mix “with prompt” and “without prompt” instead.'),
]);
export const soundshape = L('Sound, shape and film', 'Create more than pictures', [
  learn('Neural audio codec', 'Squeezes sound into a few tokens per second and back.', 'Like MP3, but **learned**. And the tokens can be written by a language model.', flow('🎵', 'tokens', '🎵')),
  num('A codec makes 75 tokens per second. How many for 10 seconds?', 750, '75 × 10.'),
  learn('Music generation', 'Writes sound tokens that fit a description.', '“Calm piano with rain”: the text steers, the model **composes token by token**, and the codec plays it.', flow('text', 'tokens', 'codec', '🎹')),
  mc('Which part turns the tokens into real sound?', ['The codec', 'The text', 'The user'], 'It’s the speaker of the band.'),
  learn('Text-to-3D', 'Builds an object that looks right from every side.', 'Turn the object, take a picture, ask an image model: **“Does this look like a teapot?”** Improve. Repeat.', flow('turn', 'photo', 'judge', 'improve')),
  mc('A typical mistake: a horse with a face on both ends. Why?', ['Every single view wants to show a face', 'The prompt asked for two different horses', 'The model has seen too few colours'], 'The judge sees only one view at a time.'),
  learn('Video generation', 'Removes noise from a whole block of space and time.', 'All frames **at once**, so the red scarf stays red. Gigantic amounts of computing, though.', stack(['frame 1', 'frame 2', 'frame 3', '…'])),
  num('5 seconds at 24 pictures per second. How many frames?', 120, '5 × 24.'),
]);
export const gradeart = L('Grade the artist', 'Numbers for beauty and variety', [
  learn('Inception score', 'High if each picture is clear and all together are varied.', 'A classifier looks: “**definitely a dog**” (clear), and across all pictures many kinds (varied).', cmp(['Clear', ['Sure about each one']], ['Varied', ['Many different ones']])),
  mc('A model paints one perfect dog, again and again. How’s its Inception score?', ['Low: no variety', 'Perfect', 'Can’t be measured'], 'Both halves must be good.'),
  learn('LPIPS', 'Compares two pictures the way people see them.', 'Shift a photo by one pixel: every number changes, but **nobody notices**. LPIPS compares features, not pixels.', cmp(['Pixel error', ['Huge']], ['LPIPS', ['Tiny']])),
  mc('Two photos differ only by one pixel of shift. What does LPIPS say?', ['Nearly the same', 'Completely different', 'Error'], 'It looks through the eyes of a network.'),
  learn('Precision and recall for artists', 'Precision: do they look real? Recall: does it paint everything there is?', 'One paints **only perfect cats**: high precision, low recall. FID mixes both into one number, this shows them apart.', bars([['precision', 95], ['recall', 20]], { unit: '%' })),
  mc('The pictures look great, but it never paints old people. What’s low?', ['Recall', 'Precision', 'Both'], 'A part of the real world is missing.'),
]);
export const yourstyle = L('Teach it your style', 'Small add-ons for image models', [
  learn('Style LoRA', 'A tiny add-on that teaches an image model one style or character.', '20 pictures, half an hour, a file of **a few megabytes**. Plug it in, dial it from 0 to 1.', flow('big model', '+ small file', 'your style')),
  mc('At a strength of 1 everything looks like your training pictures. What do you do?', ['Turn it down to about 0.7', 'Train it for much longer', 'Turn it up to about 1.5'], 'Less add-on, more freedom.'),
  learn('Image prompt', 'Uses a picture as part of the prompt.', '“Like **this**, but on the moon.” An adapter turns the picture into something the model reads like words.', emo('🖼️', '➕', '💬', '🎨')),
  mc('Why is that often better than words?', ['Some looks are hard to describe', 'Pictures need no training at all', 'Words are often misspelled'], 'Try to describe a face so that anyone could draw it.'),
  learn('Inversion', 'Finds the noise that would lead exactly to your photo.', 'Walk the way **backwards**: from photo to noise. Then walk forwards again with a changed prompt: same photo, new hair colour.', flow('photo', '← back', 'noise', 'forwards', 'edited')),
  mc('What is inversion good for?', ['Editing a real photo', 'Making photos bigger', 'Saving memory'], 'You need its starting noise to change only a little.'),
]);
void [tf, match, order, multi];
