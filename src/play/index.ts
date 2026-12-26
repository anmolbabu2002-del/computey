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
import { Workshop } from './w03/workshop';
import { Bath } from './w03/bath';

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
  'code/the-coder-s-toolbox': { bg: '#E8CFA0', dark: false, bar: '#F28C28', art: ['🧰', 'Toolbox'], el: Workshop },
  'code/clean-code-tests-debugging': { bg: '#C9EDF2', dark: false, bar: '#0E7D94', art: ['🧼', 'Squeaky clean'], el: Bath },
};
