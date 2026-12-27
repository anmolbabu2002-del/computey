/** Lessons added after auditing the curriculum for gaps: deep learning, generative AI, RL, production and research. */
import { on, lesson as L, learn, say, mc, multi, tf, fill, num, match, order, sort, code, bug, out, lab, flow, py, table, cmp, bars, plot, big, mats, fx, heat, stack, emo, time, graph, net, pix, scene } from './dsl';

export const metric = L('Same or different?', 'Metric learning, siamese nets, triplets', [
  say('Unlock your phone', 'Your phone was never trained on **your** face. It saw it once. So it doesn’t ask “who is it?”, but “**is it the same person?**”', emo('📱', '🙂', '🔓')),
  learn('Metric learning', 'Learning vectors so that same means close and different means far.', 'Build a map where **you today** and **you with a hat** land side by side, and your brother a bit further away.', emo('🙂', '🧲', '🤠', '↔️', '👨')),
  mc('Your phone sees a face. Which question does it ask?', ['Is it the same person as before?', 'What is this person’s name?', 'How old is this person?'], 'Same or different: that’s all it needs, and it works for people it was never trained on.'),
  learn('Siamese network', 'The same network applied to two inputs, then compared.', 'Identical twins: **the same weights** look at both pictures. Then measure the distance.', flow('photo A', 'same net', 'distance', 'same net', 'photo B')),
  on('Metric learning', num('Vectors: you [1, 2], unknown person [4, 6]. What’s the distance?', 5, '√(3² + 4²) = 5.')),
  on('Siamese network', mc('The distance is 0.3 and your threshold is 0.6. What does the phone do?', ['Unlock', 'Stay locked'], 'Closer than the threshold: same person.')),
  learn('Triplet loss', 'Pull the anchor to a match and push it from a non-match, by a margin.', 'Three photos: you, you again, somebody else. “**You must be closer to you** than to them, with room to spare.”', fx('@max(0, d(a, p) − d(a, n) + margin)')),
  num('Triplet loss: the match is at distance 0.4, the other person at 0.9, margin 0.2. What’s the loss?', 0, '0.4 − 0.9 + 0.2 = −0.3, and max(0, …) makes it 0. Already well separated!'),
  num('Triplet loss: the match is at distance 0.4, the other person at 0.5, margin 0.2. What’s the loss?', .1, '0.4 − 0.5 + 0.2 = 0.1: too close, so keep pushing.'),
  learn('Hard negative', 'A non-match that looks very similar.', 'You against a dog? Too easy, **nothing to learn**. You against your twin? Now we’re talking!', emo('🙂', '🆚', '🙂')),
  on('Hard negative', mc('Which pairs teach the network the most?', ['Different people who look alike', 'A person’s face and a red car', 'The same photo, shown twice'], 'Difficult examples give the largest slopes.')),
]);
export const strangenets = L('The curious cousins', 'Smooth weights and wide valleys', [
  learn('Weight averaging (EMA)', 'Keeping a smooth running average of the weights and using that.', 'The weights zigzag around the valley. Their **average** lies in the middle, and is often better. For free!', plot({ f: [x => 2.4 * Math.exp(-x / 2) + .6 * Math.sin(x * 5) * .6 + .9, x => 2.4 * Math.exp(-x / 2) + .9], x: [0, 8], y: [0, 4], names: ['weights', 'average'] })),
  num('EMA weight 10, new weight 20, decay 0.9. What’s the new average: 0.9 × 10 + 0.1 × 20?', 11, '9 + 2 = 11: it only follows slowly.'),
  on('Weight averaging (EMA)', mc('Which weights go into the finished app?', ['The averaged ones', 'The newest ones', 'The very first ones'], 'The average sits calmly in the middle of the valley.')),
  learn('Sharpness-aware minimisation', 'Looks for valleys that are still low when you’re nudged a little.', 'Before stepping, ask: “What’s the **worst spot nearby**?” Then improve that. It leads to wide valleys. Short name: SAM.', plot({ f: [x => Math.min(1.2 * (x + 2) ** 2 * 3 + .5, .3 * (x - 1.6) ** 2 + .7)], x: [-4, 4], y: [0, 4] })),
  mc('Which valley does this optimiser prefer?', ['The wide one', 'The narrow one', 'The highest one'], 'Robust against small shifts.'),
  on('Sharpness-aware minimisation', num('A normal step looks at the slope once. SAM nudges the weights first, then looks again. How many looks per step?', 2, 'So training takes about twice as long.')),
]);
export const strangenets2 = L('Networks with odd ideas', 'Hypernetworks, Hopfield and Kolmogorov', [
  learn('Hypernetwork', 'A network whose output is the weights of another network.', 'A **network that builds networks**. Describe the task, and out come fitting weights.', flow('task', 'hypernetwork', 'weights', 'small network')),
  on('Hypernetwork', num('A small network has 500 weights. How many outputs does the hypernetwork need to produce it?', 500, 'One for each weight.')),
  learn('Hopfield network', 'A network that stores patterns and completes them from a fragment.', 'You hear three notes, and the **whole song** comes back. Its inventor, John Hopfield, shared the 2024 Nobel Prize in Physics.', emo('🎵', '🎵', '🎵', '→', '🎶')),
  on('Hopfield network', mc('You show it half a picture. What does it do?', ['It fills in the stored picture', 'It draws a picture nobody knows', 'It tells you what’s in it'], 'Memory by association. Modern attention turns out to be closely related!')),
  learn('Kolmogorov–Arnold network', 'Learns the curves on the connections instead of using fixed activations.', 'Normally: fixed bend, learned weights. Here: **learned bends**. New (2024), promising in science, still slow.', net([2, 3, 1], ['in', 'curves', 'out'])),
  on('Kolmogorov–Arnold network', tf('In a Kolmogorov–Arnold network, the activation curves themselves are learned.', true, 'Each connection has its own small curve.')),
]);
export const oldvision = L('Eyes before deep learning', 'Corners and flat views', [
  learn('Keypoint', 'A distinctive spot that can be found again in another photo.', 'A blank wall? Nothing to hold on to. **Corners** are perfect: you’d recognise them from any angle.', emo('🏢', '📍', '📍')),
  mc('Where’s the best keypoint?', ['The corner of a window', 'The middle of the sky', 'A plain wall'], 'It looks different in every direction, so it’s easy to locate.'),
  learn('SIFT', 'Describes a keypoint by the edge directions around it.', 'Note the **directions of the edges** around the spot. That stays the same when the picture gets bigger, turned or darker.', emo('📍', '↗️', '↖️', '⬇️')),
  on('SIFT', tf('Panorama photos are stitched together by matching keypoints.', true, 'The same corners in two photos: now you know how to lay them over each other.')),
  learn('Homography', 'A 3×3 matrix that maps one flat view onto another.', 'You photograph a sheet of paper at an angle, and the scan app makes it **straight**. That’s a matrix!', emo('📄', '📐', '→', '🧾')),
  on('Homography', num('How many matching points do you need at least for a homography (8 unknowns, 2 equations per point)?', 4, '8 ÷ 2 = 4: the four corners of the paper.')),
]);
export const oldvision2 = L('Two eyes and a chase', 'Depth from two views, and tracking', [
  learn('Stereo vision', 'Depth from the small shift between two views.', 'Hold up a finger and close one eye, then the other. **It jumps!** Near things jump a lot, far ones hardly.', fx('depth = @frac{focal@sp length @times distance@sp of@sp eyes}{shift}')),
  num('Focal length × eye distance = 600. An object shifts by 20 pixels. How far away is it?', 30, '600 ÷ 20 = 30.'),
  on('Stereo vision', mc('One object shifts by 50 pixels, another by 5. Which is closer?', ['The one with 50', 'The one with 5'], 'Large shift, small distance.')),
  learn('Object tracking', 'Following the same object through a video.', 'Detect in each frame, then link: “**is this the same car as before?**” By position, movement and looks.', emo('🚗', '➡️', '🚗', '➡️', '🚗')),
  on('Object tracking', mc('A ball disappears behind a tree for a moment. What helps to find it again?', ['Predict its path (Kalman filter)', 'Restart the video from the start', 'Look at the label again'], 'Your old friend from Algorithm Forest!')),
  on('Object tracking', mc('Two red cars cross in a video. How do you keep them apart?', ['By where each was heading', 'By their colour', 'With a sharper screen'], 'Direction and speed tell who is who.')),
]);
export const pixelmagic = L('Pixel magic', 'Bigger maps, wider eyes', [
  learn('Transposed convolution', 'A learned way to make feature maps larger.', 'Pooling shrinks. This one **grows**: each number paints a small patch, and the patches overlap.', mats([[1, 2]], '→', [[1, 1, 2, 2], [1, 1, 2, 2]])),
  num('A 16 × 16 map goes through a transposed convolution with stride 2. How wide is it now?', 32, 'Stride 2 doubles it. U-Net uses it on its way up.'),
  on('Transposed convolution', mc('When does a network need it?', ['The answer must be as large as the photo', 'The answer is one single word or number', 'The photo has no colours at all'], 'For outlining or drawing, the small map must grow again.')),
  learn('Dilated convolution', 'A kernel with gaps, so it sees further without more weights.', 'Spread your fingers: **the same five fingers** cover a much larger area.', pix([[1, 0, 1, 0, 1], [0, 0, 0, 0, 0], [1, 0, 1, 0, 1], [0, 0, 0, 0, 0], [1, 0, 1, 0, 1]])),
  num('A 3 × 3 kernel with a gap of 1 between its points: how wide an area does it cover?', 5, 'Look at the picture: 5 × 5, and still only 9 weights.', { v: pix([[1, 0, 1, 0, 1], [0, 0, 0, 0, 0], [1, 0, 1, 0, 1], [0, 0, 0, 0, 0], [1, 0, 1, 0, 1]]) }),
  on('Dilated convolution', num('3 points in a row, with 3 empty pixels between neighbours. How wide is the row?', 9, '3 points + 2 gaps of 3 = 9.')),
]);
export const pixelmagic2 = L('Sharper, and in another style', 'Super-resolution and style transfer', [
  learn('Super-resolution', 'Making a small, blurry picture large and sharp.', 'The network **invents** plausible details: pores, hair, leaves. Beautiful, but don’t use it as evidence in court!', emo('🔍', '🌫️', '→', '✨')),
  on('Super-resolution', mc('A blurry number plate gets sharpened by AI. Can you trust the digits?', ['No, they may be invented', 'Yes, they’re now sharp'], 'What isn’t in the picture can’t be recovered, only guessed.')),
  learn('Perceptual loss', 'Compares pictures by their features in a network, not pixel by pixel.', 'Move a photo by one pixel: to you it’s the same, but **pixel by pixel** everything’s different. So compare what a CNN “sees”.', flow('two pictures', 'CNN features', 'distance')),
  on('Perceptual loss', tf('With pure pixel error, sharpened pictures tend to look blurry.', true, 'It plays safe by averaging. A perceptual loss dares to be sharp.')),
  learn('Style transfer', 'Redrawing a photo in the style of a painting.', 'Take **what’s there** from the photo (deep features) and **the brushstrokes** from the painting (correlations between channels).', emo('🏞️', '+', '🌌', '=', '🖼️')),
  on('Style transfer', sort('Content or style?', { 'Content': ['There’s a house', 'Where the tree stands'], 'Style': ['Thick brushstrokes', 'Typical colours'] }, 'One network, two kinds of information.')),
]);
export const tidytext = L('Tidy up text', 'Stems, base forms and typos', [
  learn('Stemming', 'Chopping off word endings with simple rules.', 'running, runs, runner → **run**. Quick and rough: “studies” becomes “studi”. Good enough for search.', table(['word', 'stem'], [['running', 'run'], ['cats', 'cat'], ['studies', 'studi']])),
  learn('Lemmatisation', 'Finding the dictionary form of a word.', 'A clever dictionary: “better” → **good**, “was” → **be**. Slower, but correct.', table(['word', 'lemma'], [['better', 'good'], ['mice', 'mouse'], ['was', 'be']])),
  on('Lemmatisation', mc('“mice” becomes “mouse”. Stemming or lemmatisation?', ['Lemmatisation', 'Stemming'], 'No rule about endings can do that. You need a dictionary.')),
  on('Stemming', tf('Large language models usually need stemming first.', false, 'They read the raw text through their tokeniser. Stemming is for classic search and counting.')),
  learn('Edit distance', 'Fewest letter changes to turn one word into another.', 'Insert, delete, replace. “kat” → “cat”: **1 step**. That’s how your phone knows what you meant.', emo('⌨️', '🐈', '✅')),
  num('How many changes from “kitten” to “sitting”?', 3, 'k→s, e→i, and add g. Computed with dynamic programming!'),
]);
export const tidytext2 = L('The classic search engine', 'The inverted index and BM25', [
  learn('Inverted index', 'For each word, a list of the documents that contain it.', 'Like the **index at the back of a book**. “Volcano: pages 12, 90.” No need to read everything!', table(['word', 'documents'], [['volcano', '12, 90'], ['lava', '12']])),
  on('Inverted index', num('volcano: documents 12, 90, 97. lava: documents 12, 97. How many documents contain both?', 2, '12 and 97. That’s how search engines work.')),
  on('Inverted index', mc('Why is it faster than reading all documents?', ['You jump straight to the right list', 'You read only the first few lines', 'You skip all of the long documents'], 'One look per search word, however large the library is.')),
  learn('BM25', 'The classic search score: TF-IDF with a brake and a length correction.', 'The 20th “volcano” in a text says little new. And long texts shouldn’t win **just because they’re long**.', plot({ f: [x => 2.2 * x / (x + 1.2)], x: [0, 12], y: [0, 2.4], xl: 'times the word appears', yl: 'score' })),
  on('BM25', mc('Which one is a strong baseline in any search project?', ['BM25', 'A random list', 'Sorting by length'], 'Decades old, and still hard to beat. Combine it with vectors.')),
  on('BM25', tf('A text with 40 volcanoes scores twice as high as one with 20.', false, 'That’s the brake: the more often, the less each extra one counts.')),
]);
export const tags = L('Tags and trees', 'A label for every word', [
  learn('Part-of-speech tagging', 'Labelling each word as noun, verb, adjective and so on.', '“**Book** a flight” or “read a **book**”? One is a verb, the other a noun. The neighbours tell you.', table(['They', 'book', 'a', 'room'], [['pron.', 'verb', 'article', 'noun']])),
  mc('“I can open the can.” What’s the second “can”?', ['A noun', 'A verb', 'An adjective'], 'After “the” comes a thing.'),
  learn('Sequence labelling', 'One label for each token of a sequence.', 'Names, parts of speech, phrases: always **one label per word**. Often written B (begin), I (inside), O (outside).', table(['New', 'York', 'is', 'big'], [['B', 'I', 'O', 'O']])),
  on('Sequence labelling', num('“Ada Lovelace met Charles Babbage”. With B-I-O tags, how many B tags are there?', 2, 'B at “Ada” and B at “Charles”: two names begin.')),
  learn('Conditional random field', 'Chooses the best sequence of labels as a whole.', 'Labels must fit together: an “I” never comes right after an “O”. A CRF checks **the whole chain**, not each word alone.', flow('B', 'I', 'O', 'O')),
  on('Conditional random field', mc('Which sequence would a CRF rule out?', ['O, I, O', 'B, I, O', 'O, B, O'], '“Inside” without a beginning? Impossible.')),
]);
export const tags2 = L('Who belongs to whom?', 'Grammar trees and pronouns', [
  learn('Dependency parsing', 'Finding which word depends on which.', '“The old man **saw** the dog.” Who saw? The man. Whom? The dog. Arrows from each verb to its players.', graph([['saw', .5, .15], ['man', .2, .55], ['dog', .8, .55], ['old', .1, .92], ['the', .72, .92]], [[0, 1], [0, 2], [1, 3], [2, 4]], { dir: true })),
  on('Dependency parsing', mc('In “The cat chased the mouse”, what’s the root of the tree?', ['chased', 'cat', 'the'], 'Usually the main verb. Everything hangs on it.')),
  on('Dependency parsing', num('“The cat chased the mouse.” Every word except the root gets one arrow. How many arrows?', 4, 'Five words, minus the root.')),
  learn('Coreference resolution', 'Working out which words refer to the same thing.', '“Mia called Lea because **she** needed help.” Who’s “she”? Even people hesitate!', scene('attn', { w: ['Mia', 'called', 'Lea', 'because', 'she', 'needed', 'help'], at: 4, to: [.47, .03, .42, .03, 0, .03, .02] })),
  on('Coreference resolution', tf('Attention heads in transformers often learn part of this by themselves.', true, 'Remember the lab with “it”? That was coreference.')),
  on('Coreference resolution', mc('“The trophy doesn’t fit into the suitcase because it’s too big.” What’s too big?', ['The trophy', 'The suitcase'], 'Grammar alone isn’t enough here. You need to know the world.')),
]);
export const sound = L('Sound and speech', 'From air to pictures', [
  learn('Sampling rate', 'How many times per second the sound is measured.', 'Sound is wobbling air. Measure its height **16,000 times a second**, and it’s a list of numbers.', plot({ f: [x => Math.sin(2 * x) * Math.exp(-.05 * x) + .3 * Math.sin(7 * x)], x: [0, 14], y: [-1.6, 1.6], xl: 'time' })),
  num('3 seconds of speech at 16,000 measurements per second. How many numbers?', 48000, '3 × 16,000 = 48,000.'),
  learn('Fourier transform', 'Splits any signal into pure waves of different frequencies.', 'Hear a chord and name the notes. That’s Fourier! **Any sound is a sum of sine waves.** You know those from Number Sense.', bars([['110 Hz', 8], ['220 Hz', 5], ['440 Hz', 2]])),
  on('Fourier transform', mc('A chord is made of three pure notes. How many peaks does the Fourier transform show?', ['3', '1', '100'], 'One for each note.')),
  learn('Mel spectrogram', 'A picture of sound: time across, pitch upwards, on a scale that suits our ears.', 'We hear low notes more precisely than high ones. **Mel** stretches the scale to match. And suddenly sound is an image!', heat([[0, .2, .1, 0, 0], [.1, .8, .3, .1, 0], [.7, .9, .8, .6, .2], [.9, .6, .7, .9, .5]])),
  on('Mel spectrogram', tf('A spectrogram lets you use image networks on sound.', true, 'That’s how birds are recognised by their song.')),
]);
export const sound2 = L('Talk to me', 'CTC, error rate and a voice', [
  learn('CTC loss', 'Trains speech recognition without knowing exactly when each letter is spoken.', '“hhheelllloo” → **merge the repeats** → “hello”. A blank sign separates real double letters.', flow('h h e l _ l o', 'merge', 'h e l _ l o', 'drop blanks', 'hello')),
  on('CTC loss', mc('What does “c c a _ a t t” become (merge repeats, then drop the blanks)?', ['caat', 'cat', 'ccaatt'], 'The blank keeps the two a’s apart.')),
  learn('Word error rate', 'Wrong, missing and extra words, divided by the true number of words.', 'Edit distance for whole words. **5%** is about human level in quiet speech.', fx('@frac{wrong + missing + extra}{true@sp words}')),
  on('Word error rate', num('The sentence has 20 words. 1 is wrong and 1 is missing. What’s the word error rate in percent?', 10, '2 ÷ 20 = 10%.', { unit: '%' })),
  learn('Text-to-speech', 'Turning text into a natural voice.', 'Text → spectrogram → sound wave. The last step is done by a **vocoder**. Modern systems even breathe and laugh.', flow('text', 'spectrogram', 'vocoder', 'voice')),
  on('Text-to-speech', order('A voice assistant', ['Hear the wake word', 'Turn speech into text', 'Work out the answer', 'Turn the text into speech'], 'Four models hand in hand. The newest do it all in one.')),
]);
export const freshlab = L('Fresh from the lab', 'Where new text comes from', [
  learn('Synthetic training data (LLM)', 'Text written by a strong model to train another one.', 'Good text is running out. So a strong model writes **textbooks and exercises**, and a filter keeps only the best.', flow('strong model', 'write', 'filter', 'train small model')),
  learn('Model collapse', 'Quality decays when models are trained again and again on their own output.', 'A copy of a copy of a copy… The rare and unusual **vanishes** first.', emo('🖼️', '📠', '📄', '🌫️')),
  on('Model collapse', mc('How do you prevent it?', ['Always keep real data in the mix', 'Use generated texts and nothing else', 'Train on the same texts for longer'], 'And filter the generated text strictly.')),
  on('Synthetic training data (LLM)', tf('Well-filtered synthetic exercises can make small models much better.', true, 'Quality beats quantity, once again.')),
  learn('Continued pretraining', 'Further pretraining on texts from one field.', 'A doctor doesn’t only need good manners, but **shelves full of medical books**. Then fine-tune.', flow('base model', '+ medical texts', '+ instructions', 'medical assistant')),
  on('Continued pretraining', order('Build a legal assistant', ['Take an open base model', 'Continue pretraining on legal texts', 'Tune on legal questions and answers', 'Have lawyers test it'], 'Knowledge first, manners second, testing always.')),
]);
export const freshlab2 = L('Averages and shortcuts', 'GRPO, merging and FlashAttention', [
  learn('GRPO', 'Compare a group of answers to the same question; reinforce the better ones.', 'Ask it **8 times**. Which answers are above the group’s average? More of those! No critic network needed.', bars([['answer 1', 1], ['answer 2', 0], ['answer 3', 1], ['answer 4', 0]])),
  on('GRPO', num('Four answers get the rewards 1, 0, 1, 0. What’s the advantage of a correct one over the average?', .5, 'The average is 0.5, and 1 − 0.5 = +0.5.')),
  learn('Model merging', 'Averaging the weights of several fine-tuned models.', 'One is good at maths, one at poetry. **Add up the weights and divide by two**, and surprisingly often you get both!', fx('W = @frac{W_{maths} + W_{poetry}}{2}')),
  on('Model merging', mc('When does merging work?', ['When both share a base model', 'With any two models at all', 'It never really works'], 'Only then do their weights “speak the same language”.')),
  learn('FlashAttention', 'Exact attention, rearranged so that data stays in the GPU’s fast memory.', 'The maths stays the same. Only **the walking distance** is shorter: tidy the kitchen, and you cook faster.', emo('👨‍🍳', '📦', '⚡')),
  on('FlashAttention', tf('FlashAttention gives slightly wrong results but is faster.', false, 'It’s exact! It only computes in small blocks and moves less data.')),
]);
export const plugged = L('Plug it in', 'Structured output, ReAct and MCP', [
  learn('Structured output', 'Forcing the model to answer in a fixed format such as JSON.', 'At each step, **forbid all tokens** that would break the format. The result always fits.', py('{"city": "Oslo",\n "temp": 4,\n "rain": true}')),
  on('Structured output', mc('How is valid JSON guaranteed?', ['Forbidden tokens get probability 0', 'By asking the model very nicely', 'By trying 100 times in a row'], 'Asking works often. Masking works always.')),
  learn('ReAct', 'Alternating between thinking, acting and observing.', '**Thought:** I need the weather. **Action:** weather(“Oslo”). **Observation:** 4 °C. **Thought:** So take a coat.', flow('Thought', 'Action', 'Observation', 'Thought')),
  on('ReAct', order('Which order?', ['Thought: I need the population of Peru', 'Action: search(“Peru population”)', 'Observation: 34 million', 'Answer: about 34 million'], 'Think, act, look, answer.')),
  learn('Model Context Protocol', 'An open standard for connecting AI with tools and data.', 'Before USB, each device had its own plug. **MCP is the USB port for AI**: build a tool once, use it everywhere.', emo('🔌', '🤖', '📅', '📁', '📧')),
  on('Model Context Protocol', mc('What’s the benefit of such a standard?', ['One connector works with many AI apps', 'Each app gets its own connector', 'The models get smarter from it'], '10 apps × 10 tools: 20 connectors instead of 100.')),
]);
export const plugged2 = L('Many thoughts, many helpers', 'Thought trees and teams of agents', [
  learn('Tree of thoughts', 'Exploring several lines of thought and following the best.', 'Don’t follow the first idea. **Branch out, judge, go back.** Like a chess player.', graph([['start', .1, .5], ['idea A', .45, .2], ['idea B', .45, .8], ['B1', .85, .65], ['B2', .85, .95]], [[0, 1], [0, 2], [2, 3], [2, 4]], { dir: true, hot: [0, 2, 3] })),
  on('Tree of thoughts', tf('Tree of thoughts costs more tokens than a single chain.', true, 'Several branches, several times the text. Worth it for real puzzles.')),
  on('Tree of thoughts', order('How a thought tree works', ['Write down several ideas', 'Judge each idea', 'Go on with the best ones', 'Turn back at a dead end'], 'Like a chess player.')),
  learn('Multi-agent system', 'Several AI agents with different roles working together.', 'A **planner**, a **programmer**, a **tester**. Everyone has their job, and they check each other.', flow('Planner', 'Coder', 'Tester', 'fix it!')),
  on('Multi-agent system', mc('When do several agents pay off?', ['When parts can be done separately', 'When the question is very short', 'In every case, more is better'], 'More agents also means more cost and more misunderstandings.')),
  on('Multi-agent system', num('A planner splits a job into 3 parts of 10 minutes. Three helpers start at the same time. How many minutes?', 10, 'Side by side instead of one after the other.')),
]);
export const energy = L('Hills and valleys', 'Energy landscapes', [
  learn('Energy-based model', 'Gives each example an energy: low for realistic, high for nonsense.', 'Imagine a landscape. Real cats lie **in the valleys**, noise sits on the peaks. To generate: roll downhill!', plot({ f: [x => 1.6 + Math.cos(x * 1.5) + .06 * x * x], x: [-5, 5], y: [0, 4.4], yl: 'energy' })),
  mc('A blurry mess gets which energy?', ['High', 'Low', 'None'], 'Unlikely things sit up high.'),
  learn('Boltzmann machine', 'An early energy model with hidden units that learns by wake and sleep.', 'By day it looks at the world, at night it **dreams**. It adjusts until its dreams look like the world. Geoffrey Hinton shared the 2024 Nobel Prize in Physics.', emo('☀️', '👀', '🌙', '💭')),
  on('Boltzmann machine', tf('Restricted Boltzmann machines helped to restart deep learning around 2006.', true, 'Layer after layer of pretraining made deep networks trainable, before better tricks arrived.')),
  learn('Score function', 'The direction in which an example becomes more likely.', 'An arrow at each point: “**this way to more realistic pictures**”. It’s the slope of the log-probability.', fx('@grad_{x} log p(x)')),
  num('For a standard bell the score is −x. What’s the score at x = 3?', -3, 'Go back towards the middle!'),
]);
export const energy2 = L('Follow the arrows', 'Score matching and consistency', [
  learn('Score matching', 'Learning those arrows from noisy data, without knowing probabilities.', 'Add noise and ask “**which way back?**” Exactly what a denoising network learns! Diffusion and score matching are twins.', emo('🌫️', '➡️', '🖼️')),
  on('Score matching', mc('Which model family is nearly the same as score matching?', ['Diffusion models', 'Decision trees', 'GANs'], 'Predicting the noise = predicting the direction (up to the sign).')),
  on('Score matching', num('A point was at 5. Noise pushed it to 8. Which number, added to 8, brings it back?', -3, '8 − 3 = 5. The network learns exactly this way back.')),
  learn('Consistency model', 'Jumps from any noisy point straight to the finished picture.', 'All points on the same path must lead to **the same picture**. Learn that, and one step is enough.', flow('noise', 'one jump', 'picture')),
  on('Consistency model', num('Diffusion needs 50 steps, a consistency model needs 2. How many times faster is it?', 25, '50 ÷ 2 = 25.')),
  on('Consistency model', mc('What do all points on one noise path share?', ['The same finished picture', 'The same brightness', 'The same noise'], 'That’s what “consistent” means here.')),
]);
export const remix = L('Edit and remix', 'Inpainting, image-to-image, DreamBooth', [
  learn('Inpainting', 'Regenerating only a marked part of a picture.', 'Mark the tourist in your holiday photo. **Gone!** The model fills in sea and sand to match.', pix([[1, 1, 1, 1, 1], [1, 1, 0, 0, 1], [1, 1, 0, 0, 1], [1, 1, 1, 1, 1]])),
  mc('In inpainting, what happens to the unmarked part?', ['It stays as it is', 'It’s redrawn too', 'It turns black'], 'It also helps the model to match light and style.'),
  learn('Image-to-image', 'Starting from a half-noised picture instead of pure noise.', 'Add **a bit** of noise to your sketch, then denoise with a prompt. The layout stays, the look changes.', flow('sketch', 'half noise', 'denoise + prompt', 'painting')),
  on('Image-to-image', match([['10% noise', 'Hardly any change'], ['50% noise', 'Same layout, new look'], ['100% noise', 'Something entirely new']], 'How much noise, how much change?')),
  learn('Personalisation (DreamBooth)', 'Teaching a generator your own dog from a handful of photos.', '5 photos of your dog, a made-up word “sks dog”, a little fine-tuning. Then: “**sks dog on the Moon**”.', emo('🐶', '📸', '→', '🐶', '🌕')),
  on('Personalisation (DreamBooth)', tf('With LoRA, such a personal model is only a few megabytes in size.', true, 'Thin matrices again! That’s why thousands of styles are shared online.')),
  learn('Instruction-based editing', 'Changing a picture by saying what should be different.', '“**Make it winter.**” No marking, no layers. The model works out for itself what must change.', emo('🏞️', '💬', '→', '🏔️')),
  on('Instruction-based editing', mc('What’s the hardest part of “give her red shoes”?', ['Changing the shoes and nothing else', 'Finding the right red for the shoes', 'Saving the picture in high quality'], 'Good editing means leaving the rest alone.')),
  on('Personalisation (DreamBooth)', mc('Someone trains a model on a classmate’s photos without asking. What do you think?', ['Not okay, it needs their consent', 'Fine, the photos were online'], 'Technically easy, but wrong, and in many places illegal.')),
]);
export const curious = L('Curious minds', 'Thompson, context and curiosity', [
  learn('Thompson sampling', 'Draw a guess for each option from your belief; take the best.', 'For each machine, imagine a **plausible** win rate. Play the highest. Unsure machines sometimes get lucky, and so get tried.', plot({ f: [x => 6 * x * (1 - x), x => 1320 * x ** 7 * (1 - x) ** 3], x: [0, 1], y: [0, 3.4], names: ['hardly tried', 'well known'] })),
  on('Thompson sampling', num('One draw from each belief: A 0.62, B 0.71, C 0.4. What’s the value of the one you play?', .71, 'B. Next round, new draws!')),
  learn('Contextual bandit', 'A bandit that sees information about the situation first.', 'Not “which headline is best?”, but “which headline is best **for this reader, on a Sunday morning**?”', flow('reader + time', 'choose', 'click?')),
  on('Contextual bandit', sort('Bandit or full reinforcement learning?', { 'Contextual bandit': ['Which advert to show?', 'Which news on top?'], 'Full RL': ['Playing chess', 'Steering a robot'] }, 'Does my action change what comes next? Then RL.')),
  learn('Intrinsic motivation', 'A bonus for the new and surprising, even without a reward.', 'A baby drops the spoon 50 times. Nobody pays it. **Curiosity is its own reward!**', emo('👶', '🥄', '⬇️', '😲')),
  on('Intrinsic motivation', mc('A curious agent stares at a TV showing random noise for ever. Why?', ['Noise is always surprising', 'Noise is easy to predict', 'It gets points for watching'], 'The famous “noisy TV problem”. Better: be curious only about what you can **learn**.')),
]);
export const curious2 = L('Bosses and mind readers', 'Subgoals, and guessing what others want', [
  learn('Hierarchical RL', 'A boss sets subgoals; a worker carries them out.', 'You don’t think “move left foot 40 cm”. You think “**go to the kitchen**”. The legs do the rest.', stack(['Boss: go to the kitchen', 'Worker: walk, open door', 'Muscles: step, step'])),
  on('Hierarchical RL', tf('Subgoals make long tasks easier to learn.', true, 'Ten short puzzles are easier than one endless one.')),
  on('Hierarchical RL', sort('Boss or worker?', { 'Boss: subgoals': ['Get to the kitchen', 'Find the key'], 'Worker: small moves': ['One step left', 'Close the hand'] }, 'The boss thinks in minutes, the worker in seconds.')),
  learn('Inverse reinforcement learning', 'Working out the goal from watching someone’s behaviour.', 'You watch someone dodge every puddle. Conclusion: **they don’t want wet feet**. From behaviour to goal!', flow('behaviour', '→ what’s the reward?', '→ policy')),
  on('Inverse reinforcement learning', mc('How does it differ from simply copying someone?', ['It learns why, not just what', 'It learns without watching', 'It copies much faster'], 'If you know the goal, you can act sensibly in new situations.')),
  on('Inverse reinforcement learning', mc('Someone always walks home the long way, along the sea. Which reward would you guess?', ['They like the sea', 'They hate walking', 'They like to be fast'], 'The behaviour gives the hidden goal away.')),
]);
export const fineprint = L('The fine print of deep RL', 'n-step, GAE and trust regions', [
  learn('N-step return', 'Use n real rewards, then an estimate for the rest.', 'TD looks 1 step ahead, Monte Carlo to the end. **Why not 5 steps?** The golden middle.', fx('r_{1} + @gamma r_{2} + … + @gamma^{n} V')),
  num('Rewards 1 and 2, then the estimate V = 5, with γ = 1. What’s the 2-step return?', 8, '1 + 2 + 5 = 8.'),
  learn('Generalised advantage estimation', 'Blends all n-step estimates with one knob, lambda.', 'λ = 0: trusts the critic. λ = 1: trusts only reality. **0.95** is the usual value. PPO relies on it.', cmp(['λ = 0', ['Little noise', 'Biased']], ['λ = 1', ['No bias', 'Noisy']])),
  on('Generalised advantage estimation', mc('Which old trade-off is behind λ?', ['Bias and variance', 'Speed and memory', 'Red and blue'], 'It follows you everywhere.')),
  learn('Trust region', 'Only change the policy as far as you can trust your estimate.', 'Your map covers only the area nearby. **Don’t leap off its edge.** TRPO enforces this strictly, PPO more simply.', emo('🗺️', '⭕', '🚶')),
  on('Trust region', tf('PPO is a simpler relative of TRPO.', true, 'Clipping instead of complicated maths.')),
]);
export const fineprint2 = L('Gloomy critics, wishful text', 'TD3 and decision transformers', [
  learn('TD3', 'An actor–critic for continuous actions with two critics; it believes the lower one.', 'Two critics, and **trust the gloomier one**. This cures over-optimism. Its predecessor is called DDPG.', table(['critic 1', 'critic 2', 'we believe'], [[8.2, 6.9, 6.9]])),
  on('TD3', num('Critic 1 says 12, critic 2 says 9. Which value does TD3 use?', 9, 'The smaller one. Better a bit too modest.')),
  on('TD3', mc('Why believe the gloomier critic?', ['Critics tend to exaggerate', 'Critics tend to be too shy', 'It has seen more games'], 'An agent runs straight towards every overestimate. Modesty protects it.')),
  learn('Decision transformer', 'Treats RL as text: given a desired return, predict the next action.', '“I want **100 points**. I was here, did this…” What comes next? A language model for actions!', flow('wanted return', 'state', 'action', 'state', 'action?')),
  on('Decision transformer', mc('What do you give it to get good behaviour?', ['A high wanted return', 'A long text', 'A low temperature'], 'It has seen good and bad games. You order a good one.')),
  on('Decision transformer', tf('It learns from recorded games, as a language model learns from text.', true, 'Wanted return, state, action: one long sentence.')),
]);
export const cloud = L('Cloud and craft', 'Rented machines, written down', [
  learn('Cloud computing', 'Renting computers by the hour instead of buying them.', 'Need 8 GPUs for one day? **Rent them**, and give them back in the evening. AWS, Google Cloud, Azure and others.', emo('☁️', '🖥️', '⏱️')),
  num('A GPU costs 2.50 dollars per hour. You train for 40 hours on 4 GPUs. What does it cost?', 400, '2.5 × 40 × 4 = 400.', { unit: '$' }),
  learn('Spot instance', 'Spare computers at a large discount that can be taken away at any time.', 'Like standby flights: **up to 90% cheaper**, but you may have to get off. With checkpoints that’s no problem!', bars([['normal', 100], ['spot', 25]], { unit: '% price' })),
  on('Spot instance', mc('For which job are spot machines suitable?', ['Training with frequent checkpoints', 'Payments in a live shop', 'The hotline for emergencies'], 'If it’s interrupted, just carry on.')),
  learn('Infrastructure as code', 'Describing servers in files instead of clicking them together.', 'Click, click, click… what did I click? Better **a file in Git**: repeatable, checkable, reversible.', py('resource "gpu_server" "train" {\n  count = 4\n  type  = "a100"\n}')),
  on('Infrastructure as code', tf('With infrastructure as code you can recreate an entire setup with one command.', true, 'Terraform is the best-known tool.')),
]);
export const cloud2 = L('Keys and conductors', 'Secrets, and steps in the right order', [
  learn('Secret management', 'Keeping passwords and keys out of your code.', 'A key in public code gets found by bots **within minutes**. Then strangers mine cryptocurrency at your expense.', emo('🔑', '🚫', '📄')),
  on('Secret management', bug('Which line is a security problem?', 'import os, client\nkey = "sk-83hf02kdla"\nc = client.Client(key)', 2, 'Never write keys in code! Use `os.environ["API_KEY"]` or a secrets store.')),
  on('Secret management', order('A key slipped into public code. What now?', ['Switch the key off', 'Create a new one', 'Store it outside the code', 'Check who used the old one'], 'Deleting the line isn’t enough. Bots are quicker than you.')),
  learn('Workflow orchestration', 'A conductor that starts pipeline steps in the right order and retries failures.', 'Fetch data, then check, then train. If one fails: **try again, raise the alarm**. Airflow, Dagster, Prefect.', flow('fetch', 'check', 'train', 'report')),
  on('Workflow orchestration', mc('The “check” step fails. What should the orchestrator do?', ['Not start the training', 'Train anyway', 'Delete everything'], 'Never build on broken data.')),
  on('Workflow orchestration', num('Loading takes 10 minutes. Then two checks of 5 minutes run side by side, then 20 minutes of training. How long in total?', 35, '10 + 5 + 20: the checks run at the same time.')),
]);
export const llmops = L('LLMs in production', 'Trace, version, test', [
  learn('Tracing', 'Recording every step of an AI answer: prompt, search, tools, cost, time.', 'The answer was nonsense. **Where did it go wrong?** In the search? In the prompt? The trace shows you.', table(['step', 'time', 'tokens'], [['search', '80 ms', '–'], ['model', '1.9 s', 2140], ['check', '40 ms', 90]])),
  on('Tracing', mc('In the table, where do you start to make it faster?', ['The model call', 'The search', 'The check'], '1.9 of about 2 seconds.', table(['step', 'time', 'tokens'], [['search', '80 ms', '–'], ['model', '1.9 s', 2140], ['check', '40 ms', 90]]))),
  learn('Prompt versioning', 'Treating prompts like code: numbered, tested and reversible.', 'One word changed in the prompt, and suddenly it answers in rhymes. **Version it, test it, then release it.**', table(['version', 'score'], [['v11', '87%'], ['v12', '91%'], ['v13', '74%']])),
  on('Prompt versioning', tf('A small change to a prompt should be tested before release.', true, 'It can break things in places you’d never expect.')),
  learn('Regression set', 'A fixed collection of cases that must keep working after each change.', 'Every mistake a user reports becomes **a new test case**. It’ll never happen again unnoticed.', flow('user reports error', 'new test case', 'checked for ever')),
  on('Regression set', order('A user reports a wrong answer', ['Find the trace', 'Add the case to the test set', 'Improve the prompt or the search', 'Run all tests', 'Release'], 'This is how an app gets better every week.')),
]);
export const llmops2 = L('Remember and fall back', 'Semantic cache and plan B', [
  learn('Semantic cache', 'Reusing an answer when a new question means the same as an old one.', '“Opening hours?” and “When are you open?” **Same question!** Fetch the answer from the drawer.', emo('❓', '≈', '❓', '→', '🗄️')),
  on('Semantic cache', mc('For which question is a semantic cache dangerous?', ['“What’s my balance?”', '“What are your opening hours?”', '“Where’s your office?”'], 'The answer is different for each person!')),
  on('Semantic cache', num('10,000 questions a day at 2 cents each. The cache answers 40%. How many dollars do you save a day?', 80, '4,000 × 0.02 = 80.', { unit: '$' })),
  learn('Fallback', 'A plan B if a model or service fails.', 'Main model down? **Take the second.** That one too? An honest message with a human’s phone number.', flow('model A ✗', 'model B ✗', 'human')),
  on('Fallback', num('Model A fails 2% of the time, model B 5%, independently. How often do both fail, in percent?', .1, '0.02 × 0.05 = 0.001 = 0.1%.', { unit: '%', tol: .001 })),
  on('Fallback', mc('Every model is down. What should the app say?', ['“I can’t answer right now.”', '“The answer is probably 42.”', 'Nothing: just a blank screen'], 'An honest message beats nonsense and silence.')),
]);
export const compilers = L('Squeeze out the last drop', 'Measure, fuse, compile', [
  learn('Graph compiler', 'Rewrites a model into faster instructions for a given chip.', 'Your code says what. The compiler finds out **how it’s fastest**. In PyTorch it’s a single line!', py('model = torch.compile(model)')),
  on('Graph compiler', tf('A graph compiler should give the same results, only faster.', true, 'Apart from tiny rounding differences.')),
  learn('Operator fusion', 'Joining several small steps into one.', 'Three trips to the kitchen, or **carry everything at once**? Multiply, add and ReLU in one go.', flow('× + ReLU', 'one step')),
  on('Operator fusion', mc('What does fusion mainly save?', ['Trips to memory', 'Weights', 'Training data'], 'Fetching data often takes longer than computing.')),
  learn('Profiler', 'A tool that shows where the time really goes.', 'Guessing is human, **measuring is better**. It’s nearly always somewhere else than you think.', bars([['loading data', 61], ['matrix maths', 30], ['the rest', 9]], { unit: '%' })),
  on('Profiler', mc('The profile shows: 61% loading data, 30% maths. What do you improve first?', ['Loading data', 'The maths', 'The rest'], 'Even infinitely fast maths would save only 30%.')),
]);
export const compilers2 = L('Train for tight shoes', 'Quantisation-aware training and sparsity', [
  learn('Quantisation-aware training', 'Pretending to have low precision during training so the model gets used to it.', 'Practise in heavy boots, then run in them. The network learns to **cope with rounding**.', flow('train', 'round on purpose', 'adjust', '4 bits, no pain')),
  on('Quantisation-aware training', sort('Afterwards or during training?', { 'After training': ['Finished in minutes', 'Loses a bit more'], 'During training': ['Takes longer', 'Better at very few bits'] }, 'First try the quick one. Only if it hurts, the second.')),
  on('Quantisation-aware training', mc('Why does rounding hurt less afterwards?', ['It practised with rounded numbers', 'It has more numbers than before', 'Its training data was rounded, too'], 'Whoever trains in heavy boots can race in them, too.')),
  learn('Structured sparsity', 'Removing whole neurons, heads or channels instead of single weights.', 'Single holes in a matrix don’t help much, the chip multiplies by the zeros anyway. **Remove whole rows!**', heat([[.8, .4, .6], [0, 0, 0], [.5, .9, .2]])),
  on('Structured sparsity', num('A layer has 8 heads, and you remove 2. What percent of the heads remain?', 75, '6 ÷ 8 = 75%, and it’s really a quarter faster.', { unit: '%' })),
  on('Structured sparsity', mc('Half of the weights are 0, scattered everywhere. Why is the chip hardly faster?', ['It still multiplies whole blocks', 'It has to look for the zeros', 'It can’t store any zeros'], 'Take out whole rows or heads, and the work really shrinks.')),
]);
export const takeback = L('Take it back', 'Unlearning, theft and double use', [
  learn('Machine unlearning', 'Removing the influence of certain data from a trained model.', '“Delete my data!” From the database: easy. **But the model already learned from it.** How do you take an egg out of a cake?', emo('🥚', '🎂', '❓')),
  on('Machine unlearning', mc('What’s the safest but most expensive way?', ['Retrain without that data', 'Switch the model off and on', 'Rename the file'], 'Cheaper methods exist, but they’re hard to verify.')),
  learn('Model extraction', 'Copying a model by asking it many questions.', 'Ask a million questions, note the answers, train your own copy. **Stolen without breaking in.**', flow('million questions', 'answers', 'copy')),
  on('Model extraction', multi('What protects against extraction?', ['Limits on the number of queries', 'Watching for odd patterns', 'Giving labels, not exact scores'], ['Publishing the weights'], 'The same as distillation, only without permission.')),
  learn('Dual use', 'Technology that can help and harm.', 'A model that finds medicines can also find **poisons**. The same knowledge, a different aim.', emo('💊', '⚖️', '☠️')),
  on('Dual use', sort('Helpful or harmful use?', { 'Helpful': ['Finding bugs in your own code', 'Voices for people who lost theirs'], 'Harmful': ['Breaking into systems', 'Faking a voice for fraud'] }, 'The tool is the same. That’s why access and purpose matter.')),
  learn('Licence', 'The rules for how you may use a model or dataset.', '“Open” doesn’t always mean **free for everything**. Some models can’t be used commercially.', table(['licence', 'commercial use?'], [['MIT, Apache 2.0', 'yes'], ['CC BY-NC', 'no'], ['own terms', 'read them!']])),
  on('Licence', mc('A dataset has the licence CC BY-NC. May you use it for a product you sell?', ['No, NC means non-commercial', 'Yes, it’s on the internet'], 'Always read the label.')),
  on('Dual use', tf('Before releasing a powerful model, you should think about how it could be misused.', true, 'It can’t be recalled once it’s out.')),
]);
export const games = L('Games and regret', 'Nash, minimax and online learning', [
  learn('Nash equilibrium', 'A state in which nobody gains by changing only their own move.', 'Everybody drives on the right. Would **you alone** switch to the left? Certainly not! That’s an equilibrium.', emo('🚗', '🚗', '🤝')),
  on('Nash equilibrium', mc('What’s the equilibrium in rock, paper, scissors?', ['Each with chance 1/3', 'Always rock', 'Always scissors'], 'Any pattern could be exploited.')),
  learn('Minimax', 'Choose the move whose worst outcome is the least bad.', 'Assume your opponent plays **perfectly**. Which move hurts the least then? Classic chess programs think like this.', fx('@min_{a} @max_{b} loss(a, b)')),
  on('Minimax', num('Move A: worst case loses 5. Move B: worst case loses 3. Move C: worst case loses 9. How much do you risk with minimax?', 3, 'Move B: at most 3.')),
  on('Minimax', tf('Training a GAN is a minimax game.', true, 'The generator minimises what the discriminator maximises.')),
  learn('Online learning', 'Learning from one example at a time, without end.', 'No training set, no end. A decision, a result, **a small adjustment**. Every day.', flow('decide', 'see result', 'adjust', 'decide')),
  on('Online learning', sort('Batch or online learning?', { 'Online': ['Prices changing by the minute', 'An endless stream of clicks'], 'Batch': ['A fixed dataset of X-rays'] }, 'Does the data stand still, or does it flow?')),
  learn('Regret', 'How much you lost compared with the best fixed choice in hindsight.', '“If only I’d always bought the other one!” Good methods make sure the regret **per step goes to zero**.', plot({ f: [x => Math.sqrt(x) * 1.4, x => .7 * x], x: [0, 10], y: [0, 7], names: ['learner', 'never learns'], xl: 'rounds', yl: 'regret' })),
  num('The best machine would have given you 70 points. You got 62. What’s your regret?', 8, '70 − 62 = 8. That’s the price of exploring.'),
]);
export const distances = L('Deep ideas in one line', 'Transport, compression, capacity', [
  learn('Optimal transport', 'The cheapest way to turn one distribution into another.', 'Heaps of sand here, holes there. **Which grain goes where** so that you carry the least? You met it with the Wasserstein GAN.', emo('⛰️', '🚚', '🕳️')),
  num('2 kg must go 3 m and 1 kg must go 4 m. What’s the total effort (kg × m)?', 10, '6 + 4 = 10.'),
  learn('Minimum description length', 'The best model is the one that compresses the data most.', '“010101010101” or simply “6 × 01”? **Whoever finds the pattern can write it shorter.** Learning is compressing!', table(['', 'length'], [['rule + exceptions', 40], ['listing everything', 1000]])),
  on('Minimum description length', mc('Which text can be compressed the least?', ['Random letters', 'A poem with a refrain', '1,000 times the letter A'], 'No pattern, no shortcut.')),
  learn('Information bottleneck', 'Keep only what helps the prediction and forget the rest.', 'From a photo of a cat, keep “cat” and forget the wallpaper. **Good networks forget cleverly.**', flow('photo', 'squeeze', '“cat”')),
  on('Information bottleneck', tf('A good inner representation should keep every detail of the input.', false, 'It should keep what matters for the task.')),
  learn('Rademacher complexity', 'How well a model can fit pure random labels.', 'The test: give it **coin flips as labels**. If it can learn even those, it’s extremely flexible, and you should be careful.', emo('🪙', '🏷️', '🤖')),
  on('Rademacher complexity', mc('A deep network learned random labels on ImageNet perfectly. What does that show?', ['It’s able to memorise everything', 'It understood the rules', 'Random labels are useful'], 'A famous 2017 paper. And still it generalises on real labels. A mystery worth researching!')),
  on('Rademacher complexity', tf('A straight line usually has a lower Rademacher complexity than a giant network.', true, 'It simply can’t follow the coin flips.')),
]);
export const tomorrow = L('Machines of tomorrow', 'Symbols, spikes and qubits', [
  learn('Neuro-symbolic AI', 'Combining neural networks with logic and rules.', 'The network has **intuition**, logic has **proof**. AlphaGeometry solves olympiad problems exactly like this.', flow('network: idea', 'logic: proof', 'solved')),
  on('Neuro-symbolic AI', sort('Which half is it?', { 'Neural': ['Recognises a messy digit', 'Has a hunch'], 'Symbolic': ['Checks every step', 'Follows strict rules'] }, 'Fast gut feeling plus slow, careful thinking.')),
  learn('Spiking neural network', 'Neurons that send short pulses only when needed, like the brain.', 'Your brain runs on **20 watts**, less than a light bulb. Its neurons are silent most of the time. Chips could copy that.', bars([['brain', 20], ['one GPU', 700]], { unit: ' W' })),
  on('Spiking neural network', mc('Why could they save energy?', ['No spike, no computing', 'They’re smaller', 'They run at night'], 'Only what changes costs energy.')),
  learn('Quantum machine learning', 'Using quantum computers for parts of learning.', 'A qubit can be **a mix of 0 and 1**. Exciting! But so far there’s no everyday ML task where it clearly wins.', emo('⚛️', '🔬', '❓')),
  on('Quantum machine learning', tf('Today, most ML systems run on quantum computers.', false, 'It’s basic research. Exciting, but far from everyday use.')),
]);
export const tomorrow2 = L('AI gets a body', 'Robots that see, read and act', [
  learn('Embodied AI', 'AI with a body that senses and acts in the real world.', 'A chatbot has read a million texts about eggs. But it’s **never held one**. Robots learn that now.', emo('🤖', '🥚', '🤲')),
  on('Embodied AI', mc('What’s so hard about folding a shirt?', ['It looks different every time', 'It’s too heavy for robots', 'It always looks the same'], 'Easy for us, difficult for machines: **Moravec’s paradox**.')),
  on('Embodied AI', sort('Where does the knowledge come from?', { 'From text': ['Eggs are rich in protein', 'Cups are for drinking'], 'From a body': ['How hard you may squeeze an egg', 'When a cup starts to slip'] }, 'Some things you only learn by touching.')),
  learn('Vision-language-action model', 'One model that sees, understands a command and moves the robot.', '“Put the apple in the bowl.” It sees, understands, **and its arm moves**. Movements become tokens, just like words.', flow('camera + command', 'model', 'arm movement')),
  on('Vision-language-action model', num('A robot’s arm has 7 joints, and each movement is given as one token per joint, 10 times a second. How many tokens per second?', 70, '7 × 10 = 70.')),
  on('Vision-language-action model', order('“Put the apple in the bowl”', ['See the table', 'Understand the words', 'Plan the movement', 'Move, look, correct'], 'And then again, several times a second.')),
]);
