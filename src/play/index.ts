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
};
