/** Hand-made lessons, by lesson id. Each one is its own game with its own look; nothing here shares a template. */
import type { PlayDef } from './kit';
import { Bouncer } from './w01/bouncer';
import { Mystery } from './w01/mystery';
import { Catapult } from './w01/catapult';
import { Conveyor } from './w01/conveyor';
import { Inbox } from './w01/inbox';
import { Falling } from './w01/falling';
import { Lasso } from './w01/lasso';
import { Puppy } from './w01/puppy';
import { Dolls } from './w01/dolls';
import { Rails } from './w01/rails';
import { Scratch } from './w01/scratch';
import { Percent } from './w01/percent';
import { Frog } from './w02/frog';
import { Crunch } from './w02/crunch';
import { Pizza } from './w02/pizza';
import { Fold } from './w02/fold';
import { Lumber } from './w02/lumber';
import { Zoomer } from './w02/zoomer';
import { Scale } from './w02/scale';
import { Popper } from './w02/popper';
import { Treasure } from './w02/treasure';
import { Ski } from './w02/ski';
import { Coaster } from './w02/coaster';
import { Snake } from './w02/snake';
import { Wheel } from './w02/wheel';
import { Beads } from './w02/beads';
import { Hotel } from './w02/hotel';
import { Venn } from './w02/venn';
import { Booth } from './w02/booth';
import { Bee } from './w02/bee';
import { Chatty } from './w03/chatty';
import { Jars } from './w03/jars';
import { Sorter } from './w03/sorter';
import { Traffic } from './w03/traffic';
import { Carousel } from './w03/carousel';
import { Shop3 } from './w03/shop';
import { Lockers } from './w03/lockers';
import { Sandwich } from './w03/sandwich';
import { Juicer } from './w03/juicer';
import { Bakery } from './w03/bakery';
import { Bugs } from './w03/bugs';
import { Eggs } from './w03/eggs';
import { Turbo } from './w03/turbo';
import { Radio } from './w03/radio';
import { Garden } from './w03/garden';
import { Detective } from './w03/detective';
import { Laundry } from './w03/laundry';
import { Gallery } from './w03/gallery';
import { Spider } from './w03/spider';
import { Snail } from './w03/snail';
import { Wizard } from './w03/wizard';
import { Cafe4 } from './w03/cafe';
import { Aquarium, Berries, Comic, Painter, Pipes, Popcart } from './w03/bench';
import { Bath } from './w03/bath';
import { Archer } from './w04/archer';
import { Sail } from './w04/sail';
import { Taxi } from './w04/taxi';
import { Penguin } from './w04/penguin';
import { Disco } from './w04/disco';
import { Vampire } from './w04/vampire';
import { Choco } from './w04/choco';
import { Smoothie } from './w04/smoothie';
import { Factory } from './w04/factory';
import { Mirrors } from './w04/mirror';
import { Ice } from './w04/ice';
import { Vault } from './w04/vault';
import { Sheep } from './w04/sheep';
import { Rover } from './w04/rover';
import { Hole } from './w04/hole';
import { Springs } from './w04/springs';
import { Compass } from './w04/compass';
import { Roo } from './w04/roo';
import { Skater } from './w04/skater';
import { Wings } from './w04/wings';
import { Burger } from './w04/burger';
import { Garage } from './w04/garage';
import { Goat } from './w05/goat';
import { Ant } from './w05/ant';
import { Barber } from './w05/barber';
import { Gears } from './w05/gears';
import { Park } from './w05/park';
import { Freeze } from './w05/freeze';
import { Hike } from './w05/hike';
import { Snack } from './w05/snack';
import { Crane } from './w05/crane';
import { Roller } from './w05/roller';
import { Charm } from './w05/charm';
import { Rain } from './w05/rain';
import { Roll } from './w05/roll';
import { Stride } from './w05/stride';
import { Soup } from './w05/soup';
import { Sled } from './w05/sled';
import { Road } from './w05/road';
import { Spy } from './w05/spy';
import { Golf } from './w05/golf';
import { Fair } from './w05/fair';
import { Odds } from './w06/odds';
import { Rainy } from './w06/rainy';
import { Clue } from './w06/clue';
import { Cafe } from './w06/cafe';
import { Doc } from './w06/doc';
import { Gift } from './w06/gift';
import { Balloon } from './w06/balloon';
import { Ringer } from './w06/ringer';
import { Zoo } from './w06/zoo';
import { Flam } from './w06/flam';
import { Whale } from './w06/whale';
import { Dance } from './w06/dance';
import { Socks } from './w06/socks';
import { Bar } from './w06/bar';
import { Pond } from './w06/pond';
import { DiceHill } from './w06/dicehill';
import { Hoops } from './w06/hoops';
import { Octo } from './w06/octo';
import { LabRoom } from './w06/lab';
import { Lemon } from './w06/lemon';
import { Oven } from './w06/oven';
import { Torch } from './w06/torch';
import { Squeeze } from './w06/squeeze';
import { Hunt } from './w06/hunt';
import { Ring } from './w06/ring';
import { Blocks } from './w06/blocks';
import { Secret } from './w06/secret';
import { Laser } from './w06/laser';
import { Wander } from './w06/wander';
import { Seal } from './w06/seal';
import { Adder } from './w07/adder';
import { Misty } from './w07/misty';
import { Cheese } from './w07/cheese';
import { Shears } from './w07/shears';
import { Tumble } from './w07/tumble';
import { Depot } from './w07/depot';
import { Tug } from './w07/tug';
import { Lamps } from './w07/lamps';
import { Cloak } from './w07/cloak';
import { Pot } from './w07/pot';
import { Jenga } from './w07/jenga';
import { Safe } from './w07/safe';
import { Plumber } from './w07/plumber';
import { Slicer } from './w07/slicer';
import { Heavy } from './w07/heavy';
import { Marble } from './w07/marble';
import { Jury } from './w07/jury';
import { Kitty } from './w07/kitty';
import { Skewer } from './w08/skewer';
import { Curling } from './w08/curling';
import { Lift } from './w08/lift';
import { Dolphin } from './w08/dolphin';
import { Reunion } from './w08/reunion';
import { Snowman } from './w08/snowman';
import { Purr } from './w08/purr';
import { Splash } from './w08/splash';
import { Gelato } from './w08/gelato';
import { Toaster } from './w08/toaster';
import { Fisher } from './w08/fisher';
import { Racer } from './w08/racer';
import { Climber } from './w08/climber';
import { Umbrella } from './w08/umbrella';
import { Escape } from './w08/escape';
import { Bears } from './w08/bears';
import { Carnival } from './w08/carnival';
import { Camp } from './w08/camp';
import { Kites } from './w08/kites';
import { Raft } from './w08/raft';
import { Truffle } from './w08/truffle';
import { Derby } from './w08/derby';
import { Teddy } from './w08/teddy';
import { Hungry } from './w09/hungry';
import { Cosmos } from './w09/cosmos';
import { Oracle } from './w09/oracle';
import { Volcano } from './w09/volcano';
import { Guess } from './w09/guess';
import { Bonsai } from './w09/bonsai';
import { Ox } from './w09/ox';
import { Rocket } from './w09/rocket';
import { Owlet } from './w09/owlet';
import { Street } from './w09/street';
import { Magic } from './w09/magic';
import { Picnic } from './w09/picnic';
import { Kin } from './w09/kin';
import { Citylights } from './w09/citylights';
import { Clouds } from './w09/clouds';
import { Shadow } from './w09/shadow';
import { Globe } from './w09/globe';
import { Oddball } from './w09/oddball';
import { Party } from './w09/party';
import { Kiosk } from './w09/kiosk';
import { Canyon } from './w09/canyon';
import { Sleuth } from './w09/sleuth';
import { Timewiz } from './w09/timewiz';
import { Cinema } from './w09/cinema';
import { Ribbon } from './w09/ribbon';
import { Paddock } from './w09/paddock';

export const PLAY: Record<string, PlayDef> = {
  'boot/rules-vs-examples': { bg: '#2A174F', dark: true, bar: '#F0529C', art: ['🐱', 'Party cat'], el: Bouncer },
  'boot/what-a-model-is': { bg: '#FFD9A0', dark: false, bar: '#C2410C', art: ['⚙️', 'Mystery gear'], el: Mystery },
  'boot/training-and-predicting': { bg: '#A9E3F7', dark: false, bar: '#C93A3A', art: ['🏰', 'Castle hit'], el: Catapult },
  'boot/data-is-everything': { bg: '#3B4A54', dark: true, bar: '#FFC21A', art: ['🍎', 'Clean apple'], el: Conveyor },
  'boot/learning-with-answers': { bg: '#D3EBFB', dark: false, bar: '#1B93E6', art: ['📬', 'Empty inbox'], el: Inbox },
  'boot/number-or-category': { bg: '#1A1145', dark: true, bar: '#8656F0', art: ['☄️', 'Comet catcher'], el: Falling },
  'boot/finding-hidden-groups': { bg: '#43307F', dark: true, bar: '#B6F26B', art: ['👽', 'Alien friend'], el: Lasso },
  'boot/treats-and-trials': { bg: '#FFE1BF', dark: false, bar: '#E8590C', art: ['🦴', 'Golden bone'], el: Puppy },
  'boot/ai-ml-and-deep-learning': { bg: '#8E1F2C', dark: true, bar: '#F2A51A', art: ['🪆', 'Nesting doll'], el: Dolls },
  'boot/the-ml-workflow': { bg: '#FBE3B8', dark: false, bar: '#C2272D', art: ['🚂', 'Express train'], el: Rails },
  'boot/when-ml-fails': { bg: '#141B3C', dark: true, bar: '#E8590C', art: ['🕵️', 'Detective'], el: Scratch },
  'boot/the-1-rule': { bg: '#FFC48A', dark: false, bar: '#12A862', art: ['🦸', 'One-percenter'], el: Percent },
  'nums/the-number-line': { bg: '#BFEBD0', dark: false, bar: '#C2410C', art: ['🐸', 'Line hopper'], el: Frog },
  'nums/order-of-operations': { bg: '#FFD9E6', dark: false, bar: '#C2185B', art: ['🧦', 'Socks first'], el: Crunch },
  'nums/fractions-and-percent': { bg: '#FFE9DA', dark: false, bar: '#C2272D', art: ['🍕', 'Fair slice'], el: Pizza },
  'nums/powers-and-roots': { bg: '#F6DDB8', dark: false, bar: '#C2410C', art: ['🌱', 'Root puller'], el: Fold },
  'nums/logarithms': { bg: '#C9EBDD', dark: false, bar: '#A33C04', art: ['🪵', 'Log splitter'], el: Lumber },
  'nums/huge-and-tiny-numbers': { bg: '#141B3C', dark: true, bar: '#FFD84A', art: ['🐘', 'Big and small'], el: Zoomer },
  'nums/letters-for-numbers': { bg: '#0F5C63', dark: true, bar: '#FFC21A', art: ['📦', 'Mystery box'], el: Scale },
  'nums/functions-are-machines': { bg: '#FFCF5C', dark: false, bar: '#C2272D', art: ['🍿', 'Popcorn maker'], el: Popper },
  'nums/the-coordinate-plane': { bg: '#1C7FA8', dark: true, bar: '#FFE27A', art: ['🏴‍☠️', 'Treasure map'], el: Treasure },
  'nums/straight-lines': { bg: '#D9EEFF', dark: false, bar: '#C2272D', art: ['🎿', 'Ski slope'], el: Ski },
  'nums/curves': { bg: '#4A2470', dark: true, bar: '#FF5C8A', art: ['🎢', 'Coaster fan'], el: Coaster },
  'nums/the-s-curve-and-friends': { bg: '#0F4D3A', dark: true, bar: '#8CE36B', art: ['🐍', 'S-snake'], el: Snake },
  'nums/circles-and-waves': { bg: '#FFB199', dark: false, bar: '#C2307A', art: ['🎡', 'Wheel of waves'], el: Wheel },
  'nums/sigma-add-them-all': { bg: '#F6EFFF', dark: false, bar: '#8656F0', art: ['🧮', 'Bead counter'], el: Beads },
  'nums/subscripts-and-indexes': { bg: '#FBC9D4', dark: false, bar: '#B0132B', art: ['🏷️', 'Name tag'], el: Hotel },
  'nums/sets-and-symbols': { bg: '#FFFAF0', dark: false, bar: '#C2272D', art: ['🪐', 'Ring of sets'], el: Venn },
  'nums/counting-choices': { bg: '#A31B2C', dark: true, bar: '#FFC21A', art: ['👕', 'Outfit chooser'], el: Booth },
  'nums/distance-and-biggest': { bg: '#AEE3FA', dark: false, bar: '#F2A51A', art: ['🐝', 'Bee line'], el: Bee },
  'code/hello-python': { bg: '#D6F28A', dark: false, bar: '#A3203A', art: ['🐍', 'Friendly python'], el: Chatty },
  'code/variables': { bg: '#F0A06A', dark: false, bar: '#A33C04', art: ['📫', 'Labelled jar'], el: Jars },
  'code/types-of-data': { bg: '#4A2470', dark: true, bar: '#FFC21A', art: ['🧩', 'Right piece'], el: Sorter },
  'code/making-decisions': { bg: '#CDEBB0', dark: false, bar: '#C2272D', art: ['🚦', 'Traffic light'], el: Traffic },
  'code/loops': { bg: '#4A2572', dark: true, bar: '#F0529C', art: ['🎠', 'Merry-go-round'], el: Carousel },
  'code/lists': { bg: '#FFE3DB', dark: false, bar: '#C2272D', art: ['🛒', 'Shopping list'], el: Shop3 },
  'code/dictionaries': { bg: '#123F4A', dark: true, bar: '#FFC21A', art: ['📖', 'Word finder'], el: Lockers },
  'code/functions': { bg: '#FFC98F', dark: false, bar: '#C2272D', art: ['🥪', 'Sandwich maker'], el: Sandwich },
  'code/list-comprehensions': { bg: '#F1D9F7', dark: false, bar: '#7B3FA0', art: ['🍇', 'Squish maker'], el: Juicer },
  'code/classes-and-objects': { bg: '#FFD9CF', dark: false, bar: '#B8322A', art: ['🍪', 'Cookie cutter'], el: Bakery },
  'code/errors-are-friends': { bg: '#CFEFC4', dark: false, bar: '#B0132B', art: ['🐛', 'Bug friend'], el: Bugs },
  'code/arrays': { bg: '#BFE8F5', dark: false, bar: '#6B4423', art: ['🥚', 'Egg box'], el: Eggs },
  'code/vectorisation': { bg: '#FFE58A', dark: false, bar: '#C2272D', art: ['🏎️', 'Turbo mode'], el: Turbo },
  'code/broadcasting': { bg: '#17214A', dark: true, bar: '#FF7A3D', art: ['📡', 'Broadcaster'], el: Radio },
  'code/randomness-and-seeds': { bg: '#FBD3E6', dark: false, bar: '#B0132B', art: ['🎲', 'Seeded dice'], el: Garden },
  'code/pandas-tables': { bg: '#BBD3EA', dark: false, bar: '#1E2A44', art: ['🐼', 'Panda pal'], el: Detective },
  'code/group-and-join': { bg: '#CFF3F5', dark: false, bar: '#0F7D8C', art: ['🧺', 'Laundry sorter'], el: Laundry },
  'code/plots-that-talk': { bg: '#EFD9A8', dark: false, bar: '#A3172A', art: ['🖼️', 'Plot artist'], el: Gallery },
  'code/files-json-and-the-web': { bg: '#241C4A', dark: true, bar: '#5CE0B8', art: ['🌐', 'Web weaver'], el: Spider },
  'code/how-fast-is-it': { bg: '#BEE6F7', dark: false, bar: '#A3172A', art: ['🐢', 'Slow and steady'], el: Snail },
  'code/think-like-an-algorithm': { bg: '#0F2E2A', dark: true, bar: '#E8C15A', art: ['♟️', 'Deep thinker'], el: Wizard },
  'code/stacks-queues-and-trees': { bg: '#FFE7BF', dark: false, bar: '#D9472B', art: ['🥞', 'Pancake stack'], el: Cafe4 },
  'code/the-notebook': { bg: '#FFE3E8', dark: false, bar: '#C2185B', art: ['📓', 'Page turner'], el: Berries },
  'code/the-terminal': { bg: '#22304C', dark: true, bar: '#17B26A', art: ['🐭', 'Path finder'], el: Pipes },
  'code/programs-with-settings': { bg: '#5BC0DE', dark: false, bar: '#C2203A', art: ['🍿', 'Popcorn boss'], el: Popcart },
  'code/git-save-points': { bg: '#E8CFA0', dark: false, bar: '#F28C28', art: ['🎨', 'Time painter'], el: Painter },
  'code/branches-and-teams': { bg: '#FFE14D', dark: false, bar: '#E8334F', art: ['💬', 'Comic author'], el: Comic },
  'code/a-box-for-every-project': { bg: '#E8CFA0', dark: false, bar: '#2F8FE8', art: ['🐠', 'Tank keeper'], el: Aquarium },
  'code/clean-code-tests-debugging': { bg: '#C9EDF2', dark: false, bar: '#0E7D94', art: ['🧼', 'Squeaky clean'], el: Bath },
  'linalg/what-is-a-vector': { bg: '#1F4D36', dark: true, bar: '#FFD84A', art: ['🏹', 'Arrow maker'], el: Archer },
  'linalg/add-subtract-stretch': { bg: '#1B7FAE', dark: true, bar: '#FFD84A', art: ['⛵', 'Wind rider'], el: Sail },
  'linalg/how-long-is-an-arrow': { bg: '#E3ECCB', dark: false, bar: '#C2272D', art: ['📏', 'Ruler royal'], el: Taxi },
  'linalg/the-dot-product': { bg: '#D5DCFF', dark: false, bar: '#C2185B', art: ['🤝', 'Dot handshake'], el: Penguin },
  'linalg/cosine-similarity': { bg: '#1B0F3B', dark: true, bar: '#F0529C', art: ['🎵', 'Same tune'], el: Disco },
  'linalg/shadows-and-right-angles': { bg: '#4A2250', dark: true, bar: '#FFB25A', art: ['🌇', 'Long shadow'], el: Vampire },
  'linalg/matrices': { bg: '#F6DFC2', dark: false, bar: '#7A3E1D', art: ['🍫', 'Chocolate grid'], el: Choco },
  'linalg/matrix-times-vector': { bg: '#CDF2D6', dark: false, bar: '#C2274E', art: ['🥤', 'Smoothie mixer'], el: Smoothie },
  'linalg/matrix-multiplication': { bg: '#2A3541', dark: true, bar: '#FFC233', art: ['🏭', 'Double factory'], el: Factory },
  'linalg/matrices-move-space': { bg: '#FBE6B0', dark: false, bar: '#6A2C91', art: ['🪁', 'Shape shifter'], el: Mirrors },
  'linalg/tensors': { bg: '#123A5C', dark: true, bar: '#7FE0FF', art: ['🧊', 'Cube stack'], el: Ice },
  'linalg/systems-and-inverses': { bg: '#33263B', dark: true, bar: '#FFCB47', art: ['🔐', 'Undo key'], el: Vault },
  'linalg/determinants': { bg: '#CDEBFA', dark: false, bar: '#3F8A2A', art: ['📐', 'Area keeper'], el: Sheep },
  'linalg/span-basis-and-rank': { bg: '#A8472E', dark: true, bar: '#FFE08A', art: ['🛤️', 'Two rails'], el: Rover },
  'linalg/lost-directions-new-axes': { bg: '#0C0620', dark: true, bar: '#B48CFF', art: ['🕳️', 'Black hole'], el: Hole },
  'linalg/least-squares': { bg: '#1D4E6B', dark: true, bar: '#FFD84A', art: ['🎯', 'Closest shot'], el: Springs },
  'linalg/eigenvectors': { bg: '#DCEBF5', dark: false, bar: '#C2272D', art: ['🧭', 'True north'], el: Compass },
  'linalg/jump-a-hundred-steps': { bg: '#FFE0A8', dark: false, bar: '#B8330F', art: ['🦘', 'Hundred hops'], el: Roo },
  'linalg/numbers-that-turn': { bg: '#CFEBF8', dark: false, bar: '#C2185B', art: ['🌀', 'Spinner'], el: Skater },
  'linalg/directions-of-data': { bg: '#D4F0E4', dark: false, bar: '#C2185B', art: ['🦋', 'Data wings'], el: Wings },
  'linalg/svd': { bg: '#FFEBD2', dark: false, bar: '#B8330F', art: ['🍔', 'Matrix burger'], el: Burger },
  'linalg/take-a-matrix-apart': { bg: '#D3DBE1', dark: false, bar: '#C2272D', art: ['🔧', 'Taken apart'], el: Garage },
  'calc/how-steep-is-it': { bg: '#CBE8F7', dark: false, bar: '#C8321F', art: ['⛰️', 'Hill feeler'], el: Goat },
  'calc/closer-and-closer': { bg: '#FFDDE4', dark: false, bar: '#C2272D', art: ['🔬', 'Zoomer'], el: Ant },
  'calc/slope-shortcuts': { bg: '#E9DDF5', dark: false, bar: '#C8203F', art: ['✂️', 'Shortcut'], el: Barber },
  'calc/the-chain-rule': { bg: '#EFE6D0', dark: false, bar: '#D9480F', art: ['⛓️', 'Chain gang'], el: Gears },
  'calc/more-slope-rules': { bg: '#C4EDFB', dark: false, bar: '#C2185B', art: ['🧗', 'Rule climber'], el: Park },
  'calc/partial-derivatives': { bg: '#14305A', dark: true, bar: '#8FE3FF', art: ['🎚️', 'One at a time'], el: Freeze },
  'calc/the-gradient': { bg: '#DDE8C4', dark: false, bar: '#C8321F', art: ['🧲', 'Uphill pull'], el: Hike },
  'calc/jacobian-and-hessian': { bg: '#FFE1EA', dark: false, bar: '#D6336C', art: ['🗺️', 'Contour king'], el: Snack },
  'calc/slopes-of-whole-matrices': { bg: '#FCE3C0', dark: false, bar: '#C8321F', art: ['🏗️', 'Slope builder'], el: Crane },
  'calc/areas-and-integrals': { bg: '#CFE3F2', dark: false, bar: '#D9480F', art: ['🌊', 'Area filler'], el: Roller },
  'calc/taylor-s-zoom-lens': { bg: '#FFD99A', dark: false, bar: '#B3261E', art: ['🔍', 'Taylor lens'], el: Charm },
  'calc/valleys-peaks-and-saddles': { bg: '#33506B', dark: true, bar: '#FFD84A', art: ['🐴', 'Saddle up'], el: Rain },
  'calc/gradient-descent': { bg: '#2B3A63', dark: true, bar: '#8CF0A8', art: ['🎳', 'Valley roller'], el: Roll },
  'calc/the-learning-rate': { bg: '#FFEBC2', dark: false, bar: '#C8321F', art: ['👟', 'Right stride'], el: Stride },
  'calc/stochastic-gradient-descent': { bg: '#FFE0CC', dark: false, bar: '#C8321F', art: ['🍺', 'Wobbly walk'], el: Soup },
  'calc/momentum': { bg: '#CDE6F7', dark: false, bar: '#C8203F', art: ['🛷', 'Fast sled'], el: Sled },
  'calc/staying-on-the-road': { bg: '#DDE9EC', dark: false, bar: '#C8321F', art: ['🛣️', 'Lane keeper'], el: Road },
  'calc/smarter-ways-down': { bg: '#0F1A2B', dark: true, bar: '#5CF0C8', art: ['🦿', 'Smart legs'], el: Spy },
  'calc/how-far-should-i-step': { bg: '#CFEFF7', dark: false, bar: '#C8321F', art: ['🪜', 'Step picker'], el: Golf },
  'calc/corners-limits-and-trade-offs': { bg: '#F3E3FA', dark: false, bar: '#D0246B', art: ['🚧', 'Edge walker'], el: Fair },
  'prob/what-are-the-odds': { bg: '#4B2A7B', dark: true, bar: '#FFC93C', art: ['🎟️', 'Lucky ticket'], el: Odds },
  'prob/and-or': { bg: '#CFE6F5', dark: false, bar: '#2F6FD0', art: ['☔', 'Rain and shine'], el: Rainy },
  'prob/given-that': { bg: '#1C2536', dark: true, bar: '#FFC93C', art: ['🔎', 'Clue keeper'], el: Clue },
  'prob/tables-of-two': { bg: '#F9DDB5', dark: false, bar: '#C8321F', art: ['🏓', 'Table talk'], el: Cafe },
  'prob/bayes-rule': { bg: '#CFEFE8', dark: false, bar: '#0F8B7A', art: ['🩺', 'Bayes doctor'], el: Doc },
  'prob/random-variables': { bg: '#FFE1E8', dark: false, bar: '#D0246B', art: ['🎁', 'Random gift'], el: Gift },
  'prob/spread': { bg: '#CDE9FA', dark: false, bar: '#E0452F', art: ['🎈', 'Wide spread'], el: Balloon },
  'prob/the-bell-curve': { bg: '#0F3D4C', dark: true, bar: '#FFC93C', art: ['🔔', 'Bell ringer'], el: Ringer },
  'prob/a-zoo-of-distributions': { bg: '#DDF0C4', dark: false, bar: '#2E8B3D', art: ['🦒', 'Zoo keeper'], el: Zoo },
  'prob/more-useful-shapes': { bg: '#FFDDE8', dark: false, bar: '#D0246B', art: ['🦩', 'Odd shapes'], el: Flam },
  'prob/heavy-tails': { bg: '#0A3A5E', dark: true, bar: '#7BE0F2', art: ['🐋', 'Whale tail'], el: Whale },
  'prob/moving-together': { bg: '#4A1766', dark: true, bar: '#FFC93C', art: ['💃', 'Dance pair'], el: Dance },
  'prob/which-kind-of-together': { bg: '#BFE3F7', dark: false, bar: '#E0452F', art: ['🧦', 'Matching pair'], el: Socks },
  'prob/middle-ground': { bg: '#F6E3C5', dark: false, bar: '#C93A2B', art: ['⚖️', 'Middle ground'], el: Bar },
  'prob/samples-and-populations': { bg: '#D3F0DC', dark: false, bar: '#D2452C', art: ['🥣', 'Soup taster'], el: Pond },
  'prob/the-central-limit-theorem': { bg: '#E4DBFA', dark: false, bar: '#7B4FE0', art: ['🏔️', 'Sum of dice'], el: DiceHill },
  'prob/how-sure-are-you': { bg: '#CDEBFB', dark: false, bar: '#E5484D', art: ['🎯', 'Ninety-five'], el: Hoops },
  'prob/real-or-just-luck': { bg: '#0F3B5C', dark: true, bar: '#FFD84A', art: ['🍀', 'Not just luck'], el: Octo },
  'prob/which-test-do-i-use': { bg: '#E6ECFA', dark: false, bar: '#2F6FE0', art: ['🧪', 'Test picker'], el: LabRoom },
  'prob/a-b-testing': { bg: '#FFF3C2', dark: false, bar: '#E0452F', art: ['🅰️', 'A or B'], el: Lemon },
  'prob/a-b-tests-for-grown-ups': { bg: '#EADCF5', dark: false, bar: '#E5484D', art: ['🎓', 'Grown-up tester'], el: Oven },
  'prob/maximum-likelihood': { bg: '#121C3D', dark: true, bar: '#FFD257', art: ['🔦', 'Best guess'], el: Torch },
  'prob/how-much-can-data-tell-you': { bg: '#E3F0BE', dark: false, bar: '#D9402B', art: ['💧', 'Last drop'], el: Squeeze },
  'prob/entropy': { bg: '#1B1246', dark: true, bar: '#FFD257', art: ['🎆', 'Surprise!'], el: Hunt },
  'prob/cross-entropy-and-kl': { bg: '#5A1420', dark: true, bar: '#FFCE3A', art: ['🥊', 'Belief clash'], el: Ring },
  'prob/more-ways-to-compare': { bg: '#E2DBFA', dark: false, bar: '#E5484D', art: ['📏', 'Gap measurer'], el: Blocks },
  'prob/shared-information': { bg: '#CDEEE8', dark: false, bar: '#E4572E', art: ['🤫', 'Shared secret'], el: Secret },
  'prob/clever-dice': { bg: '#24124F', dark: true, bar: '#FF5C8A', art: ['🎲', 'Clever dice'], el: Laser },
  'prob/where-do-chains-settle': { bg: '#F7E1C4', dark: false, bar: '#D94F30', art: ['🐾', 'Settled wanderer'], el: Wander },
  'prob/famous-guarantees': { bg: '#F2DFB6', dark: false, bar: '#C73528', art: ['📜', 'Guarantee'], el: Seal },
  'data/kinds-of-data': { bg: '#F9DCCB', dark: false, bar: '#E2513C', art: ['🍱', 'Kind sorter'], el: Adder },
  'data/explore-first': { bg: '#C4E2F2', dark: false, bar: '#2C7BC0', art: ['🔭', 'Explorer'], el: Misty },
  'data/missing-values': { bg: '#FFF0C4', dark: false, bar: '#D5432B', art: ['🧩', 'Gap filler'], el: Cheese },
  'data/outliers': { bg: '#CDEBD0', dark: false, bar: '#2E9A52', art: ['🦓', 'Odd one out'], el: Shears },
  'data/dirty-data': { bg: '#CDE9F7', dark: false, bar: '#DC4636', art: ['🧽', 'Data scrubber'], el: Tumble },
  'data/data-highways': { bg: '#1B2B4A', dark: true, bar: '#FF9A3D', art: ['🚚', 'Data hauler'], el: Depot },
  'data/scaling': { bg: '#FBD9E6', dark: false, bar: '#D93A54', art: ['🎈', 'Same size'], el: Tug },
  'data/encoding-categories': { bg: '#2A1C4B', dark: true, bar: '#FFD84D', art: ['🏷️', 'Tag master'], el: Lamps },
  'data/too-many-categories': { bg: '#F6D5D8', dark: false, bar: '#C22B45', art: ['📬', 'Bucket brigade'], el: Cloak },
  'data/feature-engineering': { bg: '#FBE3BE', dark: false, bar: '#D9462B', art: ['👨‍🍳', 'Feature chef'], el: Pot },
  'data/choosing-features': { bg: '#C8EAE4', dark: false, bar: '#148C8C', art: ['✨', 'Best of bunch'], el: Jenga },
  'data/train-validation-test': { bg: '#E9F1FB', dark: false, bar: '#3D70CF', art: ['🍰', 'Three slices'], el: Safe },
  'data/data-leakage': { bg: '#10364A', dark: true, bar: '#5CC8E8', art: ['🚰', 'Leak stopper'], el: Plumber },
  'data/fair-splits': { bg: '#FCE0E8', dark: false, bar: '#D93E5C', art: ['🃏', 'Fair deal'], el: Slicer },
  'data/imbalanced-data': { bg: '#0A2545', dark: true, bar: '#FF6FA0', art: ['🦄', 'Rare find'], el: Heavy },
  'data/pipelines': { bg: '#EBE0F7', dark: false, bar: '#3F78D8', art: ['🧵', 'Pipeline'], el: Marble },
  'data/labels': { bg: '#DCE4F8', dark: false, bar: '#7D55C7', art: ['✏️', 'Label maker'], el: Jury },
  'data/data-augmentation': { bg: '#F6D3EA', dark: false, bar: '#DB3F6B', art: ['🪞', 'Mirror trick'], el: Kitty },
  'classic/linear-regression': { bg: '#FFE3B0', dark: false, bar: '#E0523A', art: ['📈', 'Line of best fit'], el: Skewer },
  'classic/how-wrong-are-we': { bg: '#DDF0FA', dark: false, bar: '#2D7FC1', art: ['📉', 'Error hunter'], el: Curling },
  'classic/many-clues-at-once': { bg: '#262B52', dark: true, bar: '#FFC94A', art: ['🎛️', 'Many dials'], el: Lift },
  'classic/bending-the-line': { bg: '#A9E0F2', dark: false, bar: '#1E86B8', art: ['🎋', 'Bent bamboo'], el: Dolphin },
  'classic/the-regression-family': { bg: '#EFD9F2', dark: false, bar: '#B8429A', art: ['👪', 'The family'], el: Reunion },
  'classic/how-long-does-it-last': { bg: '#CFE4FA', dark: false, bar: '#3C77C9', art: ['⏳', 'Survivor'], el: Snowman },
  'classic/logistic-regression': { bg: '#FBD7D9', dark: false, bar: '#D84A5B', art: ['🎚️', 'Yes-no switch'], el: Purr },
  'classic/learning-from-being-wrong': { bg: '#BDEBE3', dark: false, bar: '#149084', art: ['🥋', 'Bounce back'], el: Splash },
  'classic/more-than-two-classes': { bg: '#FFE4EC', dark: false, bar: '#E04D7C', art: ['🍨', 'Three flavours'], el: Gelato },
  'classic/the-confusion-matrix': { bg: '#F3E3C8', dark: false, bar: '#C25A26', art: ['🤯', 'Unconfused'], el: Toaster },
  'classic/precision-and-recall': { bg: '#A6D8E8', dark: false, bar: '#D9583A', art: ['🎣', 'Careful catch'], el: Fisher },
  'classic/f1-and-friends': { bg: '#E4E7EC', dark: false, bar: '#DB3A34', art: ['🏅', 'F1 medal'], el: Racer },
  'classic/roc-and-auc': { bg: '#DCD0F7', dark: false, bar: '#E04458', art: ['🚨', 'Curve rider'], el: Climber },
  'classic/can-you-trust-90': { bg: '#C3DDF6', dark: false, bar: '#DF4B3C', art: ['🌦️', 'Honest forecast'], el: Umbrella },
  'classic/scores-for-special-cases': { bg: '#4A3020', dark: true, bar: '#FFCF4D', art: ['🏆', 'Special score'], el: Escape },
  'classic/too-simple-too-wild': { bg: '#D5EBC8', dark: false, bar: '#D94A38', art: ['🐻', 'Just right'], el: Bears },
  'classic/bias-and-variance': { bg: '#FFE9A8', dark: false, bar: '#E5484D', art: ['🎯', 'Bias buster'], el: Carnival },
  'classic/cross-validation': { bg: '#16213E', dark: true, bar: '#F58A3C', art: ['🔁', 'Fold master'], el: Camp },
  'classic/ridge-keep-it-small': { bg: '#BFE3F7', dark: false, bar: '#E2473F', art: ['🎒', 'Light packer'], el: Kites },
  'classic/lasso-throw-it-out': { bg: '#CFECF2', dark: false, bar: '#1F7FB8', art: ['🗑️', 'Tosser'], el: Raft },
  'classic/tuning-the-knobs': { bg: '#D8E8B4', dark: false, bar: '#D9502F', art: ['🎸', 'Tuned up'], el: Truffle },
  'classic/stop-the-losers-early': { bg: '#CDE9BE', dark: false, bar: '#2B9A5C', art: ['🥇', 'Race winner'], el: Derby },
  'classic/start-simple': { bg: '#F8DDE3', dark: false, bar: '#DB4B57', art: ['🧸', 'Baseline bear'], el: Teddy },
  'forest/k-nearest-neighbours': { bg: '#A9C8E8', dark: false, bar: '#D9482F', art: ['🏘️', 'Good neighbour'], el: Hungry },
  'forest/the-curse-of-dimensions': { bg: '#1B1846', dark: true, bar: '#B79BFF', art: ['🌌', 'Lost in space'], el: Cosmos },
  'forest/naive-bayes': { bg: '#3E1859', dark: true, bar: '#FFCF4A', art: ['🔮', 'Naive oracle'], el: Oracle },
  'forest/lda-and-qda': { bg: '#9BD8EE', dark: false, bar: '#E0533F', art: ['🏝️', 'Two islands'], el: Volcano },
  'forest/decision-trees': { bg: '#F6C9B8', dark: false, bar: '#D63A4A', art: ['🌳', 'Decision tree'], el: Guess },
  'forest/taming-a-tree': { bg: '#CFE6BC', dark: false, bar: '#3E9A4E', art: ['🪚', 'Tree trimmer'], el: Bonsai },
  'forest/random-forests': { bg: '#CFE8F2', dark: false, bar: '#CF4A2C', art: ['🌲', 'Forest ranger'], el: Ox },
  'forest/boosting': { bg: '#151D47', dark: true, bar: '#FFD24D', art: ['🚀', 'Booster'], el: Rocket },
  'forest/what-does-the-forest-think': { bg: '#1F4636', dark: true, bar: '#FFD15C', art: ['🦉', 'Wise owl'], el: Owlet },
  'forest/support-vector-machines': { bg: '#DCE6EE', dark: false, bar: '#2F74D0', art: ['🛤️', 'Widest street'], el: Street },
  'forest/the-kernel-trick': { bg: '#34195E', dark: true, bar: '#FFD65A', art: ['🎩', 'Kernel magic'], el: Magic },
  'forest/k-means': { bg: '#B5DE8D', dark: false, bar: '#E04B4B', art: ['🧲', 'Centre puller'], el: Picnic },
  'forest/trees-of-clusters': { bg: '#F9CFD8', dark: false, bar: '#D9466A', art: ['🧬', 'Cluster kin'], el: Kin },
  'forest/dbscan': { bg: '#111838', dark: true, bar: '#FFD766', art: ['🌃', 'Dense city'], el: Citylights },
  'forest/gaussian-mixtures-and-em': { bg: '#BCD8F6', dark: false, bar: '#E2508C', art: ['☁️', 'Soft clouds'], el: Clouds },
  'forest/pca-in-practice': { bg: '#4A2A1C', dark: true, bar: '#FFD36B', art: ['🥏', 'Flat disc'], el: Shadow },
  'forest/maps-of-data': { bg: '#A7DCC6', dark: false, bar: '#F28A2E', art: ['🗺️', 'Map folder'], el: Globe },
  'forest/finding-oddballs': { bg: '#FBD79C', dark: false, bar: '#D4442E', art: ['🦂', 'Oddball'], el: Oddball },
  'forest/unmixing-the-world': { bg: '#F6D6EC', dark: false, bar: '#E8468E', art: ['🍹', 'Unmixer'], el: Party },
  'forest/time-series': { bg: '#A6E0EE', dark: false, bar: '#E5533D', art: ['📆', 'Time teller'], el: Kiosk },
  'forest/forecasting-tools': { bg: '#F5B98A', dark: false, bar: '#2C82BE', art: ['🌤️', 'Forecaster'], el: Canyon },
  'forest/hidden-states': { bg: '#222A4C', dark: true, bar: '#6DB6FF', art: ['🎭', 'Hidden mask'], el: Sleuth },
  'forest/forecasting-grown-up': { bg: '#33216E', dark: true, bar: '#66DDA4', art: ['🧙', 'Time wizard'], el: Timewiz },
  'forest/recommenders': { bg: '#5B1E34', dark: true, bar: '#FFCE4E', art: ['🍿', 'Movie matcher'], el: Cinema },
  'forest/ranking': { bg: '#D9CCF5', dark: false, bar: '#8757D6', art: ['🥉', 'Podium'], el: Ribbon },
  'forest/learning-to-rank': { bg: '#B9E3B0', dark: false, bar: '#DA4E3E', art: ['🏁', 'Rank racer'], el: Paddock },
};
