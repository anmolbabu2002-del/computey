/** One collectible sticker per lesson. Each line: lesson, emoji, name. */
const S: Record<string, string> = {
  boot: `
rules-vs-examples 🐱 Party cat
exact-steps 🍞 Perfect toast
what-a-model-is 🎰 Mystery machine
training-and-predicting 🏰 Castle hit
how-good-is-it 🥅 Goal keeper
data-is-everything 🍎 Clean apple
learning-with-answers 📬 Empty inbox
number-or-category ☄️ Comet catcher
finding-hidden-groups 👽 Alien friend
treats-and-trials 🦴 Golden bone
ai-ml-and-deep-learning 🎎 Nesting dolls
the-long-road 🛷 Winter survivor
practice-and-exam 🎒 Exam ready
the-ml-workflow 🚂 Express train
when-ml-fails 🕵️ Detective
the-1-rule 🦸 One-percenter
`,
  nums: `
the-number-line 🐸 Line hopper
order-of-operations 🧦 Socks first
fractions-and-percent 🍕 Fair slice
the-fair-share 🍬 Fair sharer
powers-and-roots 🌱 Root puller
logarithms 🪵 Log splitter
huge-and-tiny-numbers 🐘 Big and small
letters-for-numbers 📦 Mystery box
functions-are-machines 🍿 Popcorn maker
the-coordinate-plane 🏴‍☠️ Treasure map
straight-lines 🎿 Ski slope
curves 🎢 Coaster fan
the-s-curve-and-friends 🐍 S-snake
circles-and-waves 🎡 Wheel of waves
sigma-add-them-all 🧮 Bead counter
subscripts-and-indexes 🏷️ Name tag
sets-and-symbols 🪐 Ring of sets
counting-choices 👕 Outfit chooser
distance-and-biggest 🐝 Bee line
`,
  code: `
hello-python 🐍 Friendly python
variables 📫 Labelled jar
types-of-data 🧩 Right piece
making-decisions 🚦 Traffic light
loops 🎠 Merry-go-round
lists 🛒 Shopping list
dictionaries 📖 Word finder
functions 🥪 Sandwich maker
list-comprehensions 🍇 Squish maker
classes-and-objects 🍪 Cookie cutter
errors-are-friends 🐛 Bug friend
tidier-python 🧹 Tidy desk
arrays 🥚 Egg box
vectorisation 🏎️ Turbo mode
broadcasting 📡 Broadcaster
randomness-and-seeds 🎲 Seeded dice
pandas-tables 🐼 Panda pal
group-and-join 🧺 Laundry sorter
plots-that-talk 🖼️ Plot artist
files-json-and-the-web 🌐 Web weaver
ask-a-database 🗄️ Drawer whisperer
tables-hold-hands 💞 Table matchmaker
the-notebook 📓 Page turner
the-terminal 🐭 Path finder
programs-with-settings 🍿 Popcorn boss
git-save-points 🎨 Time painter
branches-and-teams 💬 Comic author
a-box-for-every-project 🐠 Tank keeper
a-computer-far-away 🛰️ Remote pilot
numbers-inside-a-chip 💾 Bit by bit
how-fast-is-it 🐢 Slow and steady
think-like-an-algorithm ♟️ Deep thinker
stacks-queues-and-trees 🥞 Pancake stack
the-quickest-way-home 🚑 Shortcut finder
two-cooks-one-kitchen 👩‍🍳 Kitchen boss
clean-code-tests-debugging 🧼 Squeaky clean
`,
  linalg: `
what-is-a-vector 🏹 Arrow maker
add-subtract-stretch ⛵ Wind rider
how-long-is-an-arrow 📏 Ruler royal
the-dot-product 🤝 Dot handshake
cosine-similarity 🎵 Same tune
shadows-and-right-angles 🌇 Long shadow
stand-up-straight 🗼 Straight tower
matrices 🍫 Chocolate grid
matrix-times-vector 🥤 Smoothie mixer
matrix-multiplication 🏭 Double factory
matrices-move-space 🪁 Shape shifter
tensors 🧊 Cube stack
systems-and-inverses 🔐 Undo key
determinants 📐 Area keeper
span-basis-and-rank 🛤️ Two rails
lost-directions-new-axes 🕳️ Black hole
every-pair-at-once 🏁 Pair maker
least-squares 🎯 Closest shot
eigenvectors 🧭 True north
jump-a-hundred-steps 🦘 Hundred hops
numbers-that-turn 🌀 Spinner
directions-of-data 🦋 Data wings
svd 🍔 Matrix burger
take-a-matrix-apart 🔧 Taken apart
`,
  calc: `
how-steep-is-it ⛰️ Hill feeler
closer-and-closer 🔬 Zoomer
slope-shortcuts ✂️ Shortcut
the-chain-rule ⛓️ Chain gang
more-slope-rules 🧗 Rule climber
partial-derivatives 🎚️ One at a time
the-gradient 🧲 Uphill pull
jacobian-and-hessian 🗺️ Contour king
slopes-of-whole-matrices 🏗️ Slope builder
areas-and-integrals 🌊 Area filler
slices-sheets-and-stretches 🏊 Pool filler
taylor-s-zoom-lens 🔍 Taylor lens
valleys-peaks-and-saddles 🐴 Saddle up
gradient-descent 🎳 Valley roller
the-learning-rate 👟 Right stride
stochastic-gradient-descent 🍺 Wobbly walk
momentum 🛷 Fast sled
staying-on-the-road 🛣️ Lane keeper
smarter-ways-down 🦿 Smart legs
how-far-should-i-step 🪜 Step picker
corners-limits-and-trade-offs 🚧 Edge walker
`,
  prob: `
what-are-the-odds 🎟️ Lucky ticket
and-or ☔ Rain and shine
given-that 🔎 Clue keeper
tables-of-two 🏓 Table talk
bayes-rule 🩺 Bayes doctor
random-variables 🎁 Random gift
spread 🎈 Wide spread
middle-ground ⚖️ Middle ground
the-bell-curve 🔔 Bell ringer
up-to-here 📶 Up to here
lopsided-and-spiky 🦔 Spiky shape
a-zoo-of-distributions 🦒 Zoo keeper
more-useful-shapes 🦩 Odd shapes
how-long-until-it-happens 🚌 Bus waiter
heavy-tails 🐋 Whale tail
moving-together 💃 Dance pair
which-kind-of-together 🧦 Matching pair
averages-that-add-up 🏪 Average adder
samples-and-populations 🥣 Soup taster
the-central-limit-theorem 🏔️ Sum of dice
how-sure-are-you 🎯 Ninety-five
real-or-just-luck 🍀 Not just luck
which-test-do-i-use 🧪 Test picker
tests-without-a-bell 🔀 Label shuffler
a-b-testing 🅰️ A or B
two-ways-to-be-wrong 🚪 Door guard
a-b-tests-for-grown-ups 🎓 Grown-up tester
maximum-likelihood 🔦 Best guess
believe-look-update 🔦 Belief updater
how-much-can-data-tell-you 💧 Last drop
more-ways-to-guess 🎪 Tent guesser
entropy 🎆 Surprise!
cross-entropy-and-kl 🥊 Belief clash
more-ways-to-compare 📏 Gap measurer
shared-information 🤫 Shared secret
clever-dice 🎲 Clever dice
where-do-chains-settle 🐾 Settled wanderer
famous-guarantees 📜 Guarantee
`,
  data: `
kinds-of-data 🍱 Kind sorter
explore-first 🔭 Explorer
the-right-picture 📈 Honest chart
missing-values 🧩 Gap filler
fill-gaps-like-a-pro 🦷 Tooth fairy
outliers 🦓 Odd one out
dirty-data 🧽 Data scrubber
the-missing-planes ✈️ Plane saver
data-highways 🚚 Data hauler
scaling 🎈 Same size
bend-crooked-numbers 🥄 Number bender
encoding-categories 🏷️ Tag master
too-many-categories 📬 Bucket brigade
feature-engineering 👨‍🍳 Feature chef
choosing-features ✨ Best of bunch
let-the-computer-choose 🧲 Column magnet
train-validation-test 🍰 Three slices
data-leakage 🚰 Leak stopper
fair-splits 🃏 Fair deal
imbalanced-data 🦄 Rare find
pipelines 🧵 Pipeline
labels ✏️ Label maker
data-augmentation 🪞 Mirror trick
`,
  classic: `
linear-regression 📈 Line of best fit
how-wrong-are-we 📉 Error hunter
many-clues-at-once 🎛️ Many dials
is-the-line-healthy 🩺 Line doctor
many-lines-one-truth 🤥 Liar spotter
bending-the-line 🎋 Bent bamboo
bendy-rulers 🎏 Bendy ruler
the-regression-family 👪 The family
how-long-does-it-last ⏳ Survivor
logistic-regression 🎚️ Yes-no switch
learning-from-being-wrong 🥋 Bounce back
more-than-two-classes 🍨 Three flavours
the-confusion-matrix 🤯 Unconfused
precision-and-recall 🎣 Careful catch
f1-and-friends 🏅 F1 medal
roc-and-auc 🚨 Curve rider
can-you-trust-90 🌦️ Honest forecast
repair-the-confidence 🌦️ Trusty forecast
scores-for-special-cases 🏆 Special score
more-score-cards 🃏 Score collector
too-simple-too-wild 🐻 Just right
bias-and-variance 🎯 Bias buster
cross-validation 🔁 Fold master
ridge-keep-it-small 🎒 Light packer
lasso-throw-it-out 🗑️ Tosser
tuning-the-knobs 🎸 Tuned up
stop-the-losers-early 🥇 Race winner
start-simple 🧸 Baseline bear
`,
  forest: `
k-nearest-neighbours 🏘️ Good neighbour
the-curse-of-dimensions 🌌 Lost in space
naive-bayes 🔮 Naive oracle
lda-and-qda 🏝️ Two islands
decision-trees 🌳 Decision tree
taming-a-tree 🪚 Tree trimmer
random-forests 🌲 Forest ranger
learn-from-your-slips 🍌 Slip learner
boosting 🚀 Booster
race-of-the-boosters 🏍️ Booster racer
what-does-the-forest-think 🦉 Wise owl
support-vector-machines 🛤️ Widest street
the-kernel-trick 🎩 Kernel magic
a-tube-around-the-points 🧃 Tube squeezer
k-means 🧲 Centre puller
trees-of-clusters 🧬 Cluster kin
grade-the-groups 🎓 Group grader
dbscan 🌃 Dense city
more-ways-to-group ⛺ Camp builder
gaussian-mixtures-and-em ☁️ Soft clouds
pca-in-practice 🥏 Flat disc
unroll-the-map 📜 Map unroller
maps-of-data 🗺️ Map folder
finding-oddballs 🦂 Oddball
odd-among-neighbours 🦩 Odd bird
unmixing-the-world 🍹 Unmixer
one-cause-many-answers 🎭 Behind the mask
time-series 📆 Time teller
forecasting-tools 🌤️ Forecaster
take-time-apart 🕰️ Clock breaker
hidden-states 🎭 Hidden mask
forecasting-grown-up 🧙 Time wizard
recommenders 🍿 Movie matcher
ranking 🥉 Podium
a-click-is-not-a-heart 💔 Click sceptic
learning-to-rank 🏁 Rank racer
`,
  neuron: `
meet-the-neuron 🧠 First neuron
logic-with-neurons 💡 Logic light
activation-functions ⚡ Spark
more-ways-to-bend 🤸 Bend master
the-xor-puzzle ❌ XOR cracker
going-deep 🧅 Layer peeler
the-forward-pass ➡️ Forward dash
backpropagation ⬅️ Blame passer
do-it-by-hand ✍️ By hand
a-slope-made-of-mistakes 🍡 Pretty formula
autograd 🪄 Auto magic
batches-and-epochs 🍱 Batch box
vanishing-and-exploding 🎇 Steady signal
the-right-start 🏃 Right start
better-optimisers 🛼 Smooth roller
the-optimiser-zoo 🐒 Zoo tamer
lion-and-muon 🦁 Lion tamer
big-batches-big-steps 🦖 Big stepper
learning-rate-schedules 🌡️ Warm start
normalisation-layers ⚖️ Balanced
dropout-and-friends 🎭 Drop out
residual-connections 🌉 Bridge builder
a-norm-for-every-taste 👃 Taste tester
share-and-skip 🤸 Floor skipper
when-training-goes-wrong 🚑 Model medic
same-or-different 👯 Twins
the-curious-cousins 🦜 Cousin
networks-with-odd-ideas 👾 Strange visitor
sets-pointers-and-mixtures 🎁 Special mix
pytorch-tensors 🔥 Torch bearer
one-line-for-any-product 🧵 One-liner
your-first-network 🍼 First steps
save-load-reuse 💾 Saved!
the-framework-family 👨‍👩‍👧 Frame family
`,
  vision: `
a-picture-is-a-grid 🧱 Pixel wall
the-sliding-window 🪟 Sliding window
edges-blurs-sharpening 🌫️ Blur buster
padding-and-stride 🥾 Big strides
pooling 🏊 Pool party
many-channels 🌈 Rainbow channels
building-a-cnn 🏗️ CNN builder
the-hall-of-fame 🏛️ Hall of famer
smarter-blocks 🧱 Smart block
transfer-learning 🎒 Hand-me-down
trickier-practice-pictures 🙃 Upside down
object-detection 📦 Box drawer
one-look-is-enough 👁️ One look
pixel-by-pixel 🎨 Colour inside
masks-with-sharp-edges ✂️ Sharp cutter
boxes-at-every-size 🚍 Bee and bus
pixel-magic 🔬 Super zoom
sharper-and-in-another-style 🎨 Style thief
vision-transformers 🧩 Patch worker
learning-without-labels 🙈 No peeking
teach-yourself-to-see 🪞 Self teacher
clip 📎 Clip
guess-the-missing-meaning 🔳 Missing piece
pictures-that-talk 🗯️ Talking photo
faces-and-look-alikes 👯 Look-alikes
what-did-it-look-at 🔥 Heat seeker
video-3d-and-beyond 🎬 Film buff
depth-worlds-and-words 🗿 World builder
clouds-of-points ☁️ Point cloud
vision-in-the-wild 🦓 Wild vision
eyes-before-deep-learning 👓 Old school
two-eyes-and-a-chase 👀 Two-eyed tracker
old-school-eyes 📽️ Old-school eyes
`,
  lang: `
chop-it-up 🔪 Word chopper
building-tokens 🧱 Token brick
more-ways-to-chop 🔪 Syllable chef
bags-of-words 👜 Word bag
predict-the-next-word 🔮 Next word
tidy-up-text 🧹 Tidy up
the-classic-search-engine 🔍 Search veteran
word-embeddings 👑 King and queen
the-other-word-vectors 🧤 Glove
meaning-of-sentences 💌 Meaning mail
recurrent-networks 🔁 Loop reader
lstm-and-gru 🚪 Gate keeper
sequence-to-sequence 🌉 Translator
attention 🔦 Spotlight
queries-keys-values 🔑 Key and value
many-heads 🐙 Many heads
where-am-i 📍 Right here
the-full-block 🏢 Full block
the-family-tree 🌳 Family tree
famous-cousins 👨‍👩‍👧‍👦 Famous family
cheaper-attention 🏷 Bargain attention
search-by-meaning 🔎 Meaning finder
choosing-the-next-word 🎲 Word roller
is-this-text-any-good 📝 Text judge
the-language-toolbox 🧰 Word tools
themes-sound-and-answers 🧰 Tool carrier
long-text-short-text 📃 Short and sweet
chatbots-before-llms ☎️ Phone robot
tags-and-trees 🏷️ Tag tree
who-belongs-to-whom 🌿 Sentence gardener
the-rules-of-language 🌲 Grammar tree
sound-and-speech 🎤 Loud and clear
talk-to-me 🎤 Voice maker
who-said-that 🎙️ Voice spotter
signals-filters-and-aliasing 🎧 Clean signal
`,
  llm: `
pretraining 📚 Book eater
the-data-recipe 🥘 Data chef
scaling-laws 📈 Scale up
inside-a-modern-llm 🏎️ Engine peek
the-memory-trick 🐘 Never forgets
shorter-looks-longer-texts 🐍 Snake charmer
under-newer-hoods 🔧 Under the hood
endless-pages 📚 Endless reader
instruction-tuning 👂 Good listener
learning-from-feedback 👍 Thumbs up
when-the-critic-gets-fooled 🍯 Flattery filter
dpo-and-constitutions 📜 Rule book
reward-every-step 👣 Step rewarder
fine-tune-on-a-budget 🩹 Tiny patch
steer-without-training 🚗 Gentle steerer
smaller-and-faster 🗜️ Squeezed
fit-it-on-your-laptop 💻 Laptop fitter
models-that-think 🤔 Deep thought
fresh-from-the-lab 🥖 Fresh bread
averages-and-shortcuts 🥤 Model mixer
strange-new-models 🦑 Strange creature
prompting-well 🗣️ Smooth talker
prompts-like-a-pro ✍️ Prompt pro
fence-the-words 🚧 Word fence
look-it-up-first 🔎 Look it up
finding-neighbours-fast 🏃 Speedy finder
shrink-the-search 🧭 Search saver
look-it-up-better 📚 Better librarian
agents 🕴️ Secret agent
plug-it-in 🔌 Plugged in
many-thoughts-many-helpers 👥 Team captain
the-harness 🐎 Harness maker
agents-at-work 👷 Agent foreman
how-good-is-it-really 🏅 Fair judge
tricks-and-attacks 🛡️ Shield up
eyes-and-ears 👀 Eyes and ears
eyes-that-make-things-up ☕ Kettle hunter
serving-millions 🍔 Millions served
a-model-in-pieces 🧇 Model waffle
`,
  dream: `
judge-or-artist 🎨 Artist
squeeze-and-redraw 🧃 Squeeze box
a-smooth-dream-world 🌈 Smooth dreamer
two-networks-at-war 🥊 Art duel
when-the-game-breaks 💥 Game breaker
from-horse-to-zebra 🦓 Horse to zebra
one-piece-at-a-time 🧶 Piece by piece
a-book-of-tiny-tiles 🟦 Tile artist
hills-and-valleys ⛰️ Hill dreamer
follow-the-arrows 🏹 Arrow follower
diffusion 🌫️ Fog lifter
the-maths-of-diffusion 🧮 Noise maths
say-what-you-want 💬 Wish maker
not-this-but-like-that 🩰 Pose master
edit-and-remix 🖌️ Remixer
teach-it-your-style 🧑‍🎨 Style teacher
faster-and-beyond 💨 Fast dream
shorter-roads-out-of-the-fog 🌁 Fog runner
sound-shape-and-film 🎬 Film maker
real-or-fake 🎭 Real or fake
grade-the-artist 🥇 Art judge
`,
  reward: `
trial-and-error 🐭 Maze mouse
the-rules-of-the-game 📋 Rule reader
who-decides-and-what-do-you-see 🃏 Poker face
now-or-later 🍭 Patient one
how-good-is-it-here 🏡 Good spot
planning-ahead 🗓️ Planner
search-before-you-move 🌿 Branch looker
explore-or-exploit 🎰 Bandit
curious-minds 🐈 Curious cat
bosses-and-mind-readers 🔮 Wish guesser
let-it-evolve 🦕 Evolver
learn-from-every-step 👣 Step learner
q-learning 🍬 Q collector
dqn 🕹️ Atari ace
when-learning-wobbles 🥴 Wobble fixer
upgrades-for-a-champion 🥊 Champion kit
policy-gradients 🧭 Policy maker
actor-and-critic 🎬 Critic’s pick
the-fine-print-of-deep-rl 🔍 Fine print
gloomy-critics-wishful-text 🌧️ Healthy pessimist
many-players-at-once 🕹️ Many players
alphago-and-world-models ⚫ Go master
even-cleverer-agents 🦊 Clever fox
luck-risk-and-limits 🦺 Safety first
out-in-the-real-world 🤖 Out and about
when-agents-cheat-and-compete 🏴‍☠️ Loophole finder
copy-the-expert 🦜 Expert copycat
team-play ⚽ Team player
`,
  ship: `
do-we-even-need-ml 🔨 Right tool
from-question-to-decision 🧭 Decision maker
keep-track-of-everything 📓 Lab notebook
follow-the-data 🐾 Trail follower
test-your-ml 🧪 Test pilot
serving-a-model 🍽️ Waiter
thousands-at-once 🚇 Rush hour
letters-calls-and-limits 📮 Letter sorter
it-works-on-my-machine 📦 It just works
cloud-and-craft ☁️ Cloud captain
keys-and-conductors 🎼 Conductor
faster-please 🐆 Fast cat
ai-on-tiny-things ⌚ Tiny thinker
release-without-fear 🐤 Canary
break-it-before-they-do 🔨 Break tester
the-world-moves-on 🌍 World watcher
watch-it-closely 📟 On call
models-that-shape-the-world 🔁 Loop breaker
feature-stores 🏪 Feature shop
llms-in-production 💬 Chat keeper
remember-and-fall-back 🅱️ Plan B
promises-to-your-users 🤞 Promise keeper
inside-a-gpu 🏭 GPU tour
numbers-for-chips 🍟 Chip number
feed-the-beast 🦁 Beast feeder
share-the-work 🐜 Teamwork
cut-the-giant 🏭 Line manager
memory-tricks 🧠 Memory saver
split-it-even-further 🍰 Cake splitter
squeeze-out-the-last-drop 🍋 Lemon squeeze
train-for-tight-shoes 👠 Tight shoes
tune-small-train-big 🐁 Tiny tuner
design-a-whole-system 🏙️ City planner
`,
  trust: `
where-bias-comes-from 🌱 Root of bias
measuring-fairness ⚖️ Fair scales
more-ways-to-be-fair 🤝 Fair play
making-it-fairer 🤲 Fairer deal
explain-yourself 🗣️ Explainer
shap-and-lime 🍰 Fair shares
what-if 🦋 What if
read-its-mind 🧠 Mind reader
surgery-on-a-thought 💉 Thought surgeon
private-by-design 🔒 Privacy lock
noise-as-a-shield 🌧️ Noise cloak
learn-without-looking 🙈 Blind learner
count-without-seeing 🙈 Blind counter
fooled-by-a-sticker 🥸 Sticker spy
poison-in-the-data ☠️ Poison taster
stronger-shields 🏯 Fortress
take-it-back ↩️ Take back
guard-your-ai-app 🐕 Guard dog
think-like-an-attacker 🥷 Friendly ninja
i-m-not-sure 🤷 Not sure
ask-a-human 🙋 Hand raiser
the-alignment-problem 🧭 True aim
who-watches-the-machine 🔌 Off switch
watch-clever-models-closely 🦅 Watchful eye
locks-and-rights 🔐 Lock keeper
rules-and-records 📜 Rule keeper
someone-must-answer 🌍 Bill payer
whose-data-is-it 🖊️ Credit given
`,
  frontier: `
networks-on-networks 🕸️ Web walker
more-from-networks 🔗 Link maker
who-fits-together 🔗 Link finder
a-zoo-of-graph-networks 🦒 Graph zoo
friends-films-and-molecules 🧬 Molecule friend
draw-all-possible-curves 🎨 Curve painter
guess-with-a-plan 🗺️ Planned guess
doubting-networks 🎱 Doubter
networks-of-chance 🕸️ Chance web
roll-through-the-possible 🎱 Possible roller
cause-and-effect 🎯 Cause finder
how-much-did-it-do ⚖️ Effect weigher
arrows-of-cause 🎯 Cause archer
compare-without-an-experiment ⚖️ Fair compare
just-above-just-below 🎟️ Voucher sender
cause-meets-machine-learning 🧯 Effect finder
games-and-regret ♟️ Game thinker
markets-and-fair-deals 🛍️ Fair dealer
deep-learning-on-tables 📊 Table deep
recommend-with-networks 🎧 Taste twin
forecast-with-networks 🌤️ Far seer
just-a-few-examples 🌱 Few-shot sprout
learning-to-learn 🏕️ Base camp
make-labels-go-further 🧪 Label stretcher
learn-without-forgetting 🐘 Total recall
machines-that-design-machines 🏗️ Machine builder
when-the-world-shifts 🌋 Shift survivor
is-it-always-true 🧑‍⚖️ Proof checker
the-laws-of-learning 📖 Law reader
can-it-be-learned-at-all 📐 Learnable
four-beautiful-theorems 🌹 Theorem lover
deep-learning-puzzles 🧩 Puzzle lover
infinite-width-lucky-tickets 🎫 Golden ticket
deep-ideas-in-one-line 💎 Deep gem
two-clouds-one-number ☁️ Cloud mover
few-numbers-same-signal 🔇 Quiet signal
physics-and-more 🍎 Newton’s apple
faster-than-the-simulation 🌦️ Forecast flyer
shapes-with-symmetry ❄️ Snow symmetry
layers-that-melt 🍦 Melting layer
machines-of-tomorrow ⚛️ Quantum hop
ai-gets-a-body 🦾 First body
old-ideas-new-life 🏺 Old treasure
where-it-changes-the-world 🌍 World changer
read-a-paper 📰 Paper reader
do-research 🔭 Researcher
tell-the-world 📣 Clear voice
show-what-you-can-do 🏆 Show off
which-job-is-yours 💼 Dream job
your-path-from-here 🌅 Horizon
`,
};
export const STICKER: Record<string, [string, string]> = {};
for (const w in S) for (const row of S[w].trim().split('\n')) { const m = row.match(/^(\S+) (\S+) (.+)$/)!; STICKER[`${w}/${m[1]}`] = [m[2], m[3]]; }
