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
};
