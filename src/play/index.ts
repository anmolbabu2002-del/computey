/** Hand-made lessons, by lesson id. Each one is its own game with its own look; nothing here shares a template. */
import type { PlayDef } from './kit';
import { Toast } from './w01/toast';
import { Goalie } from './w01/goalie';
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
import { Tidy } from './w03/tidy';
import { Chip8 } from './w03/chip';
import { Ambulance } from './w03/ambulance';
import { Drawers } from './w03/drawers';
import { Matchmaker } from './w03/matchmaker';
import { Mole } from './w03/tunnel';
import { Kitchen } from './w03/kitchen';
import { Sneeze } from './w10/sneeze';
import { Castle } from './w10/castle';
import { Straw } from './w10/straw';
import { Faucet } from './w10/faucet';
import { Stairs } from './w10/stairs';
import { Merger } from './w10/merger';
import { Tramline } from './w10/tramline';
import { Postman } from './w10/postman';
import { Chalk } from './w10/chalk';
import { Rubber } from './w10/rubber';
import { Crumbs } from './w10/crumbs';
import { Ferry } from './w10/ferry';
import { Whisper } from './w10/whisper';
import { Soundcheck } from './w10/soundcheck';
import { Ravine } from './w10/ravine';
import { Keeper } from './w10/keeper';
import { Pride } from './w10/pride';
import { Shower } from './w10/shower';
import { Motorway } from './w10/motorway';
import { Choir } from './w10/choir';
import { Cakes } from './w10/cakes';
import { Football } from './w10/football';
import { Copier } from './w10/copier';
import { Floors } from './w10/floors';
import { Recall } from './w10/recall';
import { Fork } from './w10/fork';
import { Clinic } from './w10/clinic';
import { Selfie } from './w10/selfie';
import { Tent } from './w10/tent';
import { Islands } from './w10/islands';
import { Tailor } from './w10/tailor';
import { Bricks } from './w10/bricks';
import { Pixel } from './w10/pixel';
import { Dinner } from './w10/dinner';
import { Sledge } from './w01/sledge';
import { Backpack } from './w01/backpack';
import { Candy } from './w02/candy';
import { Pisa } from './w04/pisa';
import { Tiles } from './w04/tiles';
import { Pool } from './w05/pool';
import { Broom } from './w06/broom';
import { Hedgehog } from './w06/hedgehog';
import { Buses } from './w06/buses';
import { Cloakroom } from './w06/cloakroom';
import { Shuffle } from './w06/shuffle';
import { Guard } from './w06/guard';
import { Lantern } from './w06/lantern';
import { Circus } from './w06/circus';
import { Gazette } from './w07/gazette';
import { Fairy } from './w07/fairy';
import { Hangar } from './w07/hangar';
import { Spoon } from './w07/spoon';
import { Magnet } from './w07/magnet';
import { Checkup } from './w08/checkup';
import { Liars } from './w08/liars';
import { Shipyard } from './w08/shipyard';
import { Weather } from './w08/weather';
import { Deck } from './w08/deck';
import { Banana } from './w09/banana';
import { Motocross } from './w09/motocross';
import { Tube } from './w09/tube';
import { Grades } from './w09/grades';
import { Hikers } from './w09/hikers';
import { Scroll } from './w09/scroll';
import { Flamingo } from './w09/flamingo';
import { Masks } from './w09/masks';
import { Clockwork } from './w09/clockwork';
import { Heartless } from './w09/heartless';
import { Mosaic } from './w11/mosaic';
import { Loupe } from './w11/loupe';
import { Filters } from './w11/filters';
import { Kangaroo } from './w11/kangaroo';
import { Sumo } from './w11/sumo';
import { Sushi } from './w11/sushi';
import { Spyglass } from './w11/spyglass';
import { Museum } from './w11/museum';
import { Tuner } from './w11/tuner';
import { Forager } from './w11/forager';
import { Scissors } from './w11/scissors';
import { Warden } from './w11/warden';
import { Radar } from './w11/radar';
import { Colouring } from './w11/colouring';
import { Submarine } from './w11/submarine';
import { Bees } from './w11/bees';
import { Stamps } from './w11/stamps';
import { Forger } from './w11/forger';
import { Jigsaw } from './w11/jigsaw';
import { Peekaboo } from './w11/peekaboo';
import { Keyhole } from './w11/keyhole';
import { Polaroid } from './w11/polaroid';
import { Gist } from './w11/gist';
import { Parrot } from './w11/parrot';
import { Doorman } from './w11/doorman';
import { Snowwolf } from './w11/snowwolf';
import { Flipbook } from './w11/flipbook';
import { Diorama } from './w11/diorama';
import { Sweeper } from './w11/sweeper';
import { Hoover } from './w11/hoover';
import { Scanner } from './w11/scanner';
import { Pirate } from './w11/pirate';
import { Flood } from './w11/flood';
import { Karate } from './w12/karate';
import { Glue } from './w12/glue';
import { Lifeboat } from './w12/lifeboat';
import { Sieve } from './w12/sieve';
import { Goldfish } from './w12/goldfish';
import { Trimmer } from './w12/trimmer';
import { Librarian } from './w12/librarian';
import { Atlas } from './w12/atlas';
import { Dating } from './w12/dating';
import { Taffy } from './w12/taffy';
import { Bucket } from './w12/bucket';
import { Locks } from './w12/locks';
import { Suitcase } from './w12/suitcase';
import { Leash } from './w12/leash';
import { Keyring } from './w12/keyring';
import { Hydra } from './w12/hydra';
import { Seats } from './w12/seats';
import { Engine } from './w12/engine';
import { Jobfair } from './w12/jobfair';
import { Swindler } from './w12/swindler';
import { Thrift } from './w12/thrift';
import { Funnel } from './w12/funnel';
import { Crossroads } from './w12/crossroads';
import { Referee } from './w12/referee';
import { Postmark } from './w12/postmark';
import { Songbird } from './w12/songbird';
import { Newsroom } from './w12/newsroom';
import { Hotline } from './w12/hotline';
import { Wagons } from './w12/wagons';
import { Puppeteer } from './w12/puppeteer';
import { Brickwords } from './w12/brickwords';
import { Chord } from './w12/chord';
import { Accordion } from './w12/accordion';
import { Moderator } from './w12/moderator';
import { Strobe } from './w12/strobe';
import { Gobbler } from './w13/gobbler';
import { Stew } from './w13/stew';
import { Beanstalk } from './w13/beanstalk';
import { Infirmary } from './w13/infirmary';
import { Desk } from './w13/desk';
import { Relay } from './w13/relay';
import { Duvet } from './w13/duvet';
import { Switchboard } from './w13/switchboard';
import { ParrotSchool } from './w13/parrot';
import { Critic } from './w13/critic';
import { Flattery } from './w13/flattery';
import { Gate } from './w13/gate';
import { FishPond } from './w13/pond';
import { Loom } from './w13/loom';
import { SteerMap } from './w13/compass';
import { Shrink } from './w13/shrink';
import { Laptop } from './w13/laptop';
import { Ponder } from './w13/ponder';
import { CopyShop } from './w13/copier';
import { Vessels } from './w13/vessels';
import { ModelZoo } from './w13/zoo';
import { Genie } from './w13/genie';
import { Hats } from './w13/hats';
import { WordFence } from './w13/fence';
import { LookUp } from './w13/lookup';
import { Nearby } from './w13/nearby';
import { Buckets } from './w13/buckets';
import { Digger } from './w13/digger';
import { Butler } from './w13/butler';
import { Sockets } from './w13/sockets';
import { Council } from './w13/council';
import { Rig } from './w13/rig';
import { Workbench } from './w13/workbench';
import { Arena } from './w13/arena';
import { Siege } from './w13/siege';
import { Senses } from './w13/senses';
import { Mirage } from './w13/mirage';
import { Diner } from './w13/diner';
import { Yard } from './w13/yard';
import { Butterflies } from './w14/butterflies';
import { Telegram } from './w14/telegram';
import { DreamMap } from './w14/dreammap';
import { Forgers } from './w14/forgers';
import { Breakdown } from './w14/breakdown';
import { ZebraRide } from './w14/zebraride';
import { PixelByPixel } from './w14/pixelbypixel';
import { TileBook } from './w14/tilebook';
import { Dunes } from './w14/dunes';
import { LostSheep } from './w14/lostsheep';
import { Snowstorm } from './w14/snowstorm';
import { Rewind } from './w14/rewind';
import { Wishes } from './w14/wishes';
import { Sketch } from './w14/sketch';
import { PhotoLab } from './w14/photolab';
import { Cartridge } from './w14/cartridge';
import { Shortcut } from './w14/shortcut';
import { Untangle } from './w14/untangle';
import { Studio3 } from './w14/studio3';
import { RealFake } from './w14/realfake';
import { Critics } from './w14/critics';
import { MarsRover } from './w15/marsrover';
import { Penguins } from './w15/penguins';
import { Cups } from './w15/cups';
import { Icecream } from './w15/icecream';
import { HeatMap } from './w15/heatmap';
import { Ripple } from './w15/ripple';
import { Thinker } from './w15/thinker';
import { Ponds } from './w15/ponds';
import { CuriousMinds, MindReaders, LetItEvolve, EveryStep, QCliff, DqnGame, Wobble, GarageUp } from './w15/more1';
import { Slices, Theatre, FinePrint, Gloomy, ManyScreens, GoLegend, Cleverer, LuckRisk, RealWorld, Cheaters, CopyExpert, TeamPlay } from './w15/more2';
import { NeedMl, Decide, LabBook, Trail, TestPilot, Waiter, RushHour, Post, Boxed, CloudCraft, Conductor, FastCat, TinyThings, Canary, Breaker, WorldMoves, OnCall } from './w16/a';
import { LoopBreaker, FeatureShop, ChatKeeper, PlanB, PromiseMe, GpuTour, ChipNumbers, BeastFeeder, Teamwork, LineManager, MemorySaver, CakeSplit, LemonSqueeze, TightShoes, TinyTuner, CityPlanner } from './w16/b';
import { BiasRoots, FairScale, FairMore, Fairer, Explainers, Share, WhatIf, MindRead, Surgery, Private, Noise, NoLook, Unseen, Fooled, Poison, Shields, TakeBack } from './w17/a';
import { NetOnNet, MoreNets, FitTogether, NetZoo, FilmFriends, AllCurves, PlanGuess, Doubters, ChanceNets, Rolling, Causes, HowMuch, CauseArrows, Compare, JustAbove } from './w18/a';
import { CauseML, Regrets, Deals, Tables, FilmNets, NetForecast, FewShot, MetaLearn, MoreLabels, NoForget, AutoDesign, WorldShift, Proofs, Laws, Learnable, FourTheorems, Puzzles } from './w18/b';
import { Tickets, DeepIdeas, TwoClouds, FewNumbers, Physics, FastSim, SymShapes, Melting, Tomorrow, Bodies, OldIdeas, World, PaperRead, Research, TellWorld, ShowIt, Jobs, PathOn } from './w18/c';

export const PLAY: Record<string, PlayDef> = {
  'boot/exact-steps': { bg: '#FFE3A8', dark: false, bar: '#E8702A', el: Toast },
  'boot/how-good-is-it': { bg: '#1F7A45', dark: true, bar: '#FFE066', el: Goalie },
  'boot/rules-vs-examples': { bg: '#2A174F', dark: true, bar: '#F0529C', el: Bouncer },
  'boot/what-a-model-is': { bg: '#FFD9A0', dark: false, bar: '#C2410C', el: Mystery },
  'boot/training-and-predicting': { bg: '#A9E3F7', dark: false, bar: '#C93A3A', el: Catapult },
  'boot/data-is-everything': { bg: '#3B4A54', dark: true, bar: '#FFC21A', el: Conveyor },
  'boot/learning-with-answers': { bg: '#D3EBFB', dark: false, bar: '#1B93E6', el: Inbox },
  'boot/number-or-category': { bg: '#1A1145', dark: true, bar: '#8656F0', el: Falling },
  'boot/finding-hidden-groups': { bg: '#43307F', dark: true, bar: '#B6F26B', el: Lasso },
  'boot/treats-and-trials': { bg: '#FFE1BF', dark: false, bar: '#E8590C', el: Puppy },
  'boot/ai-ml-and-deep-learning': { bg: '#8E1F2C', dark: true, bar: '#F2A51A', el: Dolls },
  'boot/the-ml-workflow': { bg: '#FBE3B8', dark: false, bar: '#C2272D', el: Rails },
  'boot/when-ml-fails': { bg: '#141B3C', dark: true, bar: '#E8590C', el: Scratch },
  'boot/the-1-rule': { bg: '#FFC48A', dark: false, bar: '#12A862', el: Percent },
  'boot/the-long-road': { bg: '#BFE0F7', dark: false, bar: '#D8433B', el: Sledge },
  'boot/practice-and-exam': { bg: '#FBEBCB', dark: false, bar: '#17905A', el: Backpack },
  'nums/the-number-line': { bg: '#BFEBD0', dark: false, bar: '#C2410C', el: Frog },
  'nums/order-of-operations': { bg: '#FFD9E6', dark: false, bar: '#C2185B', el: Crunch },
  'nums/fractions-and-percent': { bg: '#FFE9DA', dark: false, bar: '#C2272D', el: Pizza },
  'nums/powers-and-roots': { bg: '#F6DDB8', dark: false, bar: '#C2410C', el: Fold },
  'nums/logarithms': { bg: '#C9EBDD', dark: false, bar: '#A33C04', el: Lumber },
  'nums/huge-and-tiny-numbers': { bg: '#141B3C', dark: true, bar: '#FFD84A', el: Zoomer },
  'nums/letters-for-numbers': { bg: '#0F5C63', dark: true, bar: '#FFC21A', el: Scale },
  'nums/functions-are-machines': { bg: '#FFCF5C', dark: false, bar: '#C2272D', el: Popper },
  'nums/the-coordinate-plane': { bg: '#1C7FA8', dark: true, bar: '#FFE27A', el: Treasure },
  'nums/straight-lines': { bg: '#D9EEFF', dark: false, bar: '#C2272D', el: Ski },
  'nums/curves': { bg: '#4A2470', dark: true, bar: '#FF5C8A', el: Coaster },
  'nums/the-s-curve-and-friends': { bg: '#0F4D3A', dark: true, bar: '#8CE36B', el: Snake },
  'nums/circles-and-waves': { bg: '#FFB199', dark: false, bar: '#C2307A', el: Wheel },
  'nums/sigma-add-them-all': { bg: '#F6EFFF', dark: false, bar: '#8656F0', el: Beads },
  'nums/subscripts-and-indexes': { bg: '#FBC9D4', dark: false, bar: '#B0132B', el: Hotel },
  'nums/sets-and-symbols': { bg: '#FFFAF0', dark: false, bar: '#C2272D', el: Venn },
  'nums/counting-choices': { bg: '#A31B2C', dark: true, bar: '#FFC21A', el: Booth },
  'nums/distance-and-biggest': { bg: '#AEE3FA', dark: false, bar: '#F2A51A', el: Bee },
  'nums/the-fair-share': { bg: '#FFDCEB', dark: false, bar: '#D6336C', el: Candy },
  'code/hello-python': { bg: '#D6F28A', dark: false, bar: '#A3203A', el: Chatty },
  'code/variables': { bg: '#F0A06A', dark: false, bar: '#A33C04', el: Jars },
  'code/types-of-data': { bg: '#4A2470', dark: true, bar: '#FFC21A', el: Sorter },
  'code/making-decisions': { bg: '#CDEBB0', dark: false, bar: '#C2272D', el: Traffic },
  'code/loops': { bg: '#4A2572', dark: true, bar: '#F0529C', el: Carousel },
  'code/lists': { bg: '#FFE3DB', dark: false, bar: '#C2272D', el: Shop3 },
  'code/dictionaries': { bg: '#123F4A', dark: true, bar: '#FFC21A', el: Lockers },
  'code/functions': { bg: '#FFC98F', dark: false, bar: '#C2272D', el: Sandwich },
  'code/list-comprehensions': { bg: '#F1D9F7', dark: false, bar: '#7B3FA0', el: Juicer },
  'code/classes-and-objects': { bg: '#FFD9CF', dark: false, bar: '#B8322A', el: Bakery },
  'code/errors-are-friends': { bg: '#CFEFC4', dark: false, bar: '#B0132B', el: Bugs },
  'code/arrays': { bg: '#BFE8F5', dark: false, bar: '#6B4423', el: Eggs },
  'code/vectorisation': { bg: '#FFE58A', dark: false, bar: '#C2272D', el: Turbo },
  'code/broadcasting': { bg: '#17214A', dark: true, bar: '#FF7A3D', el: Radio },
  'code/randomness-and-seeds': { bg: '#FBD3E6', dark: false, bar: '#B0132B', el: Garden },
  'code/pandas-tables': { bg: '#BBD3EA', dark: false, bar: '#1E2A44', el: Detective },
  'code/group-and-join': { bg: '#CFF3F5', dark: false, bar: '#0F7D8C', el: Laundry },
  'code/plots-that-talk': { bg: '#EFD9A8', dark: false, bar: '#A3172A', el: Gallery },
  'code/files-json-and-the-web': { bg: '#241C4A', dark: true, bar: '#5CE0B8', el: Spider },
  'code/how-fast-is-it': { bg: '#BEE6F7', dark: false, bar: '#A3172A', el: Snail },
  'code/think-like-an-algorithm': { bg: '#0F2E2A', dark: true, bar: '#E8C15A', el: Wizard },
  'code/stacks-queues-and-trees': { bg: '#FFE7BF', dark: false, bar: '#D9472B', el: Cafe4 },
  'code/the-notebook': { bg: '#FFE3E8', dark: false, bar: '#C2185B', el: Berries },
  'code/the-terminal': { bg: '#22304C', dark: true, bar: '#17B26A', el: Pipes },
  'code/programs-with-settings': { bg: '#5BC0DE', dark: false, bar: '#C2203A', el: Popcart },
  'code/git-save-points': { bg: '#E8CFA0', dark: false, bar: '#F28C28', el: Painter },
  'code/branches-and-teams': { bg: '#FFE14D', dark: false, bar: '#E8334F', el: Comic },
  'code/a-box-for-every-project': { bg: '#E8CFA0', dark: false, bar: '#2F8FE8', el: Aquarium },
  'code/clean-code-tests-debugging': { bg: '#C9EDF2', dark: false, bar: '#0E7D94', el: Bath },
  'code/tidier-python': { bg: '#E9D7F7', dark: false, bar: '#C2388E', el: Tidy },
  'code/numbers-inside-a-chip': { bg: '#0B3D35', dark: true, bar: '#5BE7E0', el: Chip8 },
  'code/the-quickest-way-home': { bg: '#1B2747', dark: true, bar: '#FFD84A', el: Ambulance },
  'code/ask-a-database': { bg: '#F2C48A', dark: false, bar: '#C4551C', el: Drawers },
  'code/tables-hold-hands': { bg: '#FFC9DF', dark: false, bar: '#D62E7A', el: Matchmaker },
  'code/a-computer-far-away': { bg: '#7A4A28', dark: true, bar: '#6DF08F', el: Mole },
  'code/two-cooks-one-kitchen': { bg: '#CDE9DD', dark: false, bar: '#D63B2F', el: Kitchen },
  'linalg/what-is-a-vector': { bg: '#1F4D36', dark: true, bar: '#FFD84A', el: Archer },
  'linalg/add-subtract-stretch': { bg: '#1B7FAE', dark: true, bar: '#FFD84A', el: Sail },
  'linalg/how-long-is-an-arrow': { bg: '#E3ECCB', dark: false, bar: '#C2272D', el: Taxi },
  'linalg/the-dot-product': { bg: '#D5DCFF', dark: false, bar: '#C2185B', el: Penguin },
  'linalg/cosine-similarity': { bg: '#1B0F3B', dark: true, bar: '#F0529C', el: Disco },
  'linalg/shadows-and-right-angles': { bg: '#4A2250', dark: true, bar: '#FFB25A', el: Vampire },
  'linalg/matrices': { bg: '#F6DFC2', dark: false, bar: '#7A3E1D', el: Choco },
  'linalg/matrix-times-vector': { bg: '#CDF2D6', dark: false, bar: '#C2274E', el: Smoothie },
  'linalg/matrix-multiplication': { bg: '#2A3541', dark: true, bar: '#FFC233', el: Factory },
  'linalg/matrices-move-space': { bg: '#FBE6B0', dark: false, bar: '#6A2C91', el: Mirrors },
  'linalg/tensors': { bg: '#123A5C', dark: true, bar: '#7FE0FF', el: Ice },
  'linalg/systems-and-inverses': { bg: '#33263B', dark: true, bar: '#FFCB47', el: Vault },
  'linalg/determinants': { bg: '#CDEBFA', dark: false, bar: '#3F8A2A', el: Sheep },
  'linalg/span-basis-and-rank': { bg: '#A8472E', dark: true, bar: '#FFE08A', el: Rover },
  'linalg/lost-directions-new-axes': { bg: '#0C0620', dark: true, bar: '#B48CFF', el: Hole },
  'linalg/least-squares': { bg: '#1D4E6B', dark: true, bar: '#FFD84A', el: Springs },
  'linalg/eigenvectors': { bg: '#DCEBF5', dark: false, bar: '#C2272D', el: Compass },
  'linalg/jump-a-hundred-steps': { bg: '#FFE0A8', dark: false, bar: '#B8330F', el: Roo },
  'linalg/numbers-that-turn': { bg: '#CFEBF8', dark: false, bar: '#C2185B', el: Skater },
  'linalg/directions-of-data': { bg: '#D4F0E4', dark: false, bar: '#C2185B', el: Wings },
  'linalg/svd': { bg: '#FFEBD2', dark: false, bar: '#B8330F', el: Burger },
  'linalg/take-a-matrix-apart': { bg: '#D3DBE1', dark: false, bar: '#C2272D', el: Garage },
  'linalg/stand-up-straight': { bg: '#DDE7FF', dark: false, bar: '#D8433B', el: Pisa },
  'linalg/every-pair-at-once': { bg: '#D5E3FF', dark: false, bar: '#2F6FE0', el: Tiles },
  'calc/how-steep-is-it': { bg: '#CBE8F7', dark: false, bar: '#C8321F', el: Goat },
  'calc/closer-and-closer': { bg: '#FFDDE4', dark: false, bar: '#C2272D', el: Ant },
  'calc/slope-shortcuts': { bg: '#E9DDF5', dark: false, bar: '#C8203F', el: Barber },
  'calc/the-chain-rule': { bg: '#EFE6D0', dark: false, bar: '#D9480F', el: Gears },
  'calc/more-slope-rules': { bg: '#C4EDFB', dark: false, bar: '#C2185B', el: Park },
  'calc/partial-derivatives': { bg: '#14305A', dark: true, bar: '#8FE3FF', el: Freeze },
  'calc/the-gradient': { bg: '#DDE8C4', dark: false, bar: '#C8321F', el: Hike },
  'calc/jacobian-and-hessian': { bg: '#FFE1EA', dark: false, bar: '#D6336C', el: Snack },
  'calc/slopes-of-whole-matrices': { bg: '#FCE3C0', dark: false, bar: '#C8321F', el: Crane },
  'calc/areas-and-integrals': { bg: '#CFE3F2', dark: false, bar: '#D9480F', el: Roller },
  'calc/taylor-s-zoom-lens': { bg: '#FFD99A', dark: false, bar: '#B3261E', el: Charm },
  'calc/valleys-peaks-and-saddles': { bg: '#33506B', dark: true, bar: '#FFD84A', el: Rain },
  'calc/gradient-descent': { bg: '#2B3A63', dark: true, bar: '#8CF0A8', el: Roll },
  'calc/the-learning-rate': { bg: '#FFEBC2', dark: false, bar: '#C8321F', el: Stride },
  'calc/stochastic-gradient-descent': { bg: '#FFE0CC', dark: false, bar: '#C8321F', el: Soup },
  'calc/momentum': { bg: '#CDE6F7', dark: false, bar: '#C8203F', el: Sled },
  'calc/staying-on-the-road': { bg: '#DDE9EC', dark: false, bar: '#C8321F', el: Road },
  'calc/smarter-ways-down': { bg: '#0F1A2B', dark: true, bar: '#5CF0C8', el: Spy },
  'calc/how-far-should-i-step': { bg: '#CFEFF7', dark: false, bar: '#C8321F', el: Golf },
  'calc/corners-limits-and-trade-offs': { bg: '#F3E3FA', dark: false, bar: '#D0246B', el: Fair },
  'calc/slices-sheets-and-stretches': { bg: '#D3F0FB', dark: false, bar: '#1E8FD0', el: Pool },
  'prob/what-are-the-odds': { bg: '#4B2A7B', dark: true, bar: '#FFC93C', el: Odds },
  'prob/and-or': { bg: '#CFE6F5', dark: false, bar: '#2F6FD0', el: Rainy },
  'prob/given-that': { bg: '#1C2536', dark: true, bar: '#FFC93C', el: Clue },
  'prob/tables-of-two': { bg: '#F9DDB5', dark: false, bar: '#C8321F', el: Cafe },
  'prob/bayes-rule': { bg: '#CFEFE8', dark: false, bar: '#0F8B7A', el: Doc },
  'prob/random-variables': { bg: '#FFE1E8', dark: false, bar: '#D0246B', el: Gift },
  'prob/spread': { bg: '#CDE9FA', dark: false, bar: '#E0452F', el: Balloon },
  'prob/the-bell-curve': { bg: '#0F3D4C', dark: true, bar: '#FFC93C', el: Ringer },
  'prob/a-zoo-of-distributions': { bg: '#DDF0C4', dark: false, bar: '#2E8B3D', el: Zoo },
  'prob/more-useful-shapes': { bg: '#FFDDE8', dark: false, bar: '#D0246B', el: Flam },
  'prob/heavy-tails': { bg: '#0A3A5E', dark: true, bar: '#7BE0F2', el: Whale },
  'prob/moving-together': { bg: '#4A1766', dark: true, bar: '#FFC93C', el: Dance },
  'prob/which-kind-of-together': { bg: '#BFE3F7', dark: false, bar: '#E0452F', el: Socks },
  'prob/middle-ground': { bg: '#F6E3C5', dark: false, bar: '#C93A2B', el: Bar },
  'prob/samples-and-populations': { bg: '#D3F0DC', dark: false, bar: '#D2452C', el: Pond },
  'prob/the-central-limit-theorem': { bg: '#E4DBFA', dark: false, bar: '#7B4FE0', el: DiceHill },
  'prob/how-sure-are-you': { bg: '#CDEBFB', dark: false, bar: '#E5484D', el: Hoops },
  'prob/real-or-just-luck': { bg: '#0F3B5C', dark: true, bar: '#FFD84A', el: Octo },
  'prob/which-test-do-i-use': { bg: '#E6ECFA', dark: false, bar: '#2F6FE0', el: LabRoom },
  'prob/a-b-testing': { bg: '#FFF3C2', dark: false, bar: '#E0452F', el: Lemon },
  'prob/a-b-tests-for-grown-ups': { bg: '#EADCF5', dark: false, bar: '#E5484D', el: Oven },
  'prob/maximum-likelihood': { bg: '#121C3D', dark: true, bar: '#FFD257', el: Torch },
  'prob/how-much-can-data-tell-you': { bg: '#E3F0BE', dark: false, bar: '#D9402B', el: Squeeze },
  'prob/entropy': { bg: '#1B1246', dark: true, bar: '#FFD257', el: Hunt },
  'prob/cross-entropy-and-kl': { bg: '#5A1420', dark: true, bar: '#FFCE3A', el: Ring },
  'prob/more-ways-to-compare': { bg: '#E2DBFA', dark: false, bar: '#E5484D', el: Blocks },
  'prob/shared-information': { bg: '#CDEEE8', dark: false, bar: '#E4572E', el: Secret },
  'prob/clever-dice': { bg: '#24124F', dark: true, bar: '#FF5C8A', el: Laser },
  'prob/where-do-chains-settle': { bg: '#F7E1C4', dark: false, bar: '#D94F30', el: Wander },
  'prob/famous-guarantees': { bg: '#F2DFB6', dark: false, bar: '#C73528', el: Seal },
  'prob/up-to-here': { bg: '#D4F0E6', dark: false, bar: '#D8433B', el: Broom },
  'prob/lopsided-and-spiky': { bg: '#F6E3C3', dark: false, bar: '#A8743A', el: Hedgehog },
  'prob/how-long-until-it-happens': { bg: '#D9E4F7', dark: false, bar: '#D8433B', el: Buses },
  'prob/averages-that-add-up': { bg: '#E6DFFB', dark: false, bar: '#6E56CF', el: Cloakroom },
  'prob/tests-without-a-bell': { bg: '#D9F2E0', dark: false, bar: '#17905A', el: Shuffle },
  'prob/two-ways-to-be-wrong': { bg: '#1B2150', dark: true, bar: '#FFC93C', el: Guard },
  'prob/believe-look-update': { bg: '#1A2147', dark: true, bar: '#FFD34D', el: Lantern },
  'prob/more-ways-to-guess': { bg: '#FFF0EA', dark: false, bar: '#C8234A', el: Circus },
  'data/kinds-of-data': { bg: '#F9DCCB', dark: false, bar: '#E2513C', el: Adder },
  'data/explore-first': { bg: '#C4E2F2', dark: false, bar: '#2C7BC0', el: Misty },
  'data/missing-values': { bg: '#FFF0C4', dark: false, bar: '#D5432B', el: Cheese },
  'data/outliers': { bg: '#CDEBD0', dark: false, bar: '#2E9A52', el: Shears },
  'data/dirty-data': { bg: '#CDE9F7', dark: false, bar: '#DC4636', el: Tumble },
  'data/data-highways': { bg: '#1B2B4A', dark: true, bar: '#FF9A3D', el: Depot },
  'data/scaling': { bg: '#FBD9E6', dark: false, bar: '#D93A54', el: Tug },
  'data/encoding-categories': { bg: '#2A1C4B', dark: true, bar: '#FFD84D', el: Lamps },
  'data/too-many-categories': { bg: '#F6D5D8', dark: false, bar: '#C22B45', el: Cloak },
  'data/feature-engineering': { bg: '#FBE3BE', dark: false, bar: '#D9462B', el: Pot },
  'data/choosing-features': { bg: '#C8EAE4', dark: false, bar: '#148C8C', el: Jenga },
  'data/train-validation-test': { bg: '#E9F1FB', dark: false, bar: '#3D70CF', el: Safe },
  'data/data-leakage': { bg: '#10364A', dark: true, bar: '#5CC8E8', el: Plumber },
  'data/fair-splits': { bg: '#FCE0E8', dark: false, bar: '#D93E5C', el: Slicer },
  'data/imbalanced-data': { bg: '#0A2545', dark: true, bar: '#FF6FA0', el: Heavy },
  'data/pipelines': { bg: '#EBE0F7', dark: false, bar: '#3F78D8', el: Marble },
  'data/labels': { bg: '#DCE4F8', dark: false, bar: '#7D55C7', el: Jury },
  'data/data-augmentation': { bg: '#F6D3EA', dark: false, bar: '#DB3F6B', el: Kitty },
  'data/the-right-picture': { bg: '#ECE6D6', dark: false, bar: '#D03A3A', el: Gazette },
  'data/fill-gaps-like-a-pro': { bg: '#EAE3FF', dark: false, bar: '#D6336C', el: Fairy },
  'data/the-missing-planes': { bg: '#D7E9F7', dark: false, bar: '#D8433B', el: Hangar },
  'data/bend-crooked-numbers': { bg: '#EFE8FB', dark: false, bar: '#C2325A', el: Spoon },
  'data/let-the-computer-choose': { bg: '#DCE7F8', dark: false, bar: '#D8433B', el: Magnet },
  'classic/linear-regression': { bg: '#FFE3B0', dark: false, bar: '#E0523A', el: Skewer },
  'classic/how-wrong-are-we': { bg: '#DDF0FA', dark: false, bar: '#2D7FC1', el: Curling },
  'classic/many-clues-at-once': { bg: '#262B52', dark: true, bar: '#FFC94A', el: Lift },
  'classic/bending-the-line': { bg: '#A9E0F2', dark: false, bar: '#1E86B8', el: Dolphin },
  'classic/the-regression-family': { bg: '#EFD9F2', dark: false, bar: '#B8429A', el: Reunion },
  'classic/how-long-does-it-last': { bg: '#CFE4FA', dark: false, bar: '#3C77C9', el: Snowman },
  'classic/logistic-regression': { bg: '#FBD7D9', dark: false, bar: '#D84A5B', el: Purr },
  'classic/learning-from-being-wrong': { bg: '#BDEBE3', dark: false, bar: '#149084', el: Splash },
  'classic/more-than-two-classes': { bg: '#FFE4EC', dark: false, bar: '#E04D7C', el: Gelato },
  'classic/the-confusion-matrix': { bg: '#F3E3C8', dark: false, bar: '#C25A26', el: Toaster },
  'classic/precision-and-recall': { bg: '#A6D8E8', dark: false, bar: '#D9583A', el: Fisher },
  'classic/f1-and-friends': { bg: '#E4E7EC', dark: false, bar: '#DB3A34', el: Racer },
  'classic/roc-and-auc': { bg: '#DCD0F7', dark: false, bar: '#E04458', el: Climber },
  'classic/can-you-trust-90': { bg: '#C3DDF6', dark: false, bar: '#DF4B3C', el: Umbrella },
  'classic/scores-for-special-cases': { bg: '#4A3020', dark: true, bar: '#FFCF4D', el: Escape },
  'classic/too-simple-too-wild': { bg: '#D5EBC8', dark: false, bar: '#D94A38', el: Bears },
  'classic/bias-and-variance': { bg: '#FFE9A8', dark: false, bar: '#E5484D', el: Carnival },
  'classic/cross-validation': { bg: '#16213E', dark: true, bar: '#F58A3C', el: Camp },
  'classic/ridge-keep-it-small': { bg: '#BFE3F7', dark: false, bar: '#E2473F', el: Kites },
  'classic/lasso-throw-it-out': { bg: '#CFECF2', dark: false, bar: '#1F7FB8', el: Raft },
  'classic/tuning-the-knobs': { bg: '#D8E8B4', dark: false, bar: '#D9502F', el: Truffle },
  'classic/stop-the-losers-early': { bg: '#CDE9BE', dark: false, bar: '#2B9A5C', el: Derby },
  'classic/start-simple': { bg: '#F8DDE3', dark: false, bar: '#DB4B57', el: Teddy },
  'classic/is-the-line-healthy': { bg: '#D5F0EE', dark: false, bar: '#12866B', el: Checkup },
  'classic/many-lines-one-truth': { bg: '#E9E2F7', dark: false, bar: '#D8433B', el: Liars },
  'classic/bendy-rulers': { bg: '#D3E8F5', dark: false, bar: '#B9793D', el: Shipyard },
  'classic/repair-the-confidence': { bg: '#D6E8FB', dark: false, bar: '#2F6FE0', el: Weather },
  'classic/more-score-cards': { bg: '#14533F', dark: true, bar: '#FFD34D', el: Deck },
  'forest/k-nearest-neighbours': { bg: '#A9C8E8', dark: false, bar: '#D9482F', el: Hungry },
  'forest/the-curse-of-dimensions': { bg: '#1B1846', dark: true, bar: '#B79BFF', el: Cosmos },
  'forest/naive-bayes': { bg: '#3E1859', dark: true, bar: '#FFCF4A', el: Oracle },
  'forest/lda-and-qda': { bg: '#9BD8EE', dark: false, bar: '#E0533F', el: Volcano },
  'forest/decision-trees': { bg: '#F6C9B8', dark: false, bar: '#D63A4A', el: Guess },
  'forest/taming-a-tree': { bg: '#CFE6BC', dark: false, bar: '#3E9A4E', el: Bonsai },
  'forest/random-forests': { bg: '#CFE8F2', dark: false, bar: '#CF4A2C', el: Ox },
  'forest/boosting': { bg: '#151D47', dark: true, bar: '#FFD24D', el: Rocket },
  'forest/what-does-the-forest-think': { bg: '#1F4636', dark: true, bar: '#FFD15C', el: Owlet },
  'forest/support-vector-machines': { bg: '#DCE6EE', dark: false, bar: '#2F74D0', el: Street },
  'forest/the-kernel-trick': { bg: '#34195E', dark: true, bar: '#FFD65A', el: Magic },
  'forest/k-means': { bg: '#B5DE8D', dark: false, bar: '#E04B4B', el: Picnic },
  'forest/trees-of-clusters': { bg: '#F9CFD8', dark: false, bar: '#D9466A', el: Kin },
  'forest/dbscan': { bg: '#111838', dark: true, bar: '#FFD766', el: Citylights },
  'forest/gaussian-mixtures-and-em': { bg: '#BCD8F6', dark: false, bar: '#E2508C', el: Clouds },
  'forest/pca-in-practice': { bg: '#4A2A1C', dark: true, bar: '#FFD36B', el: Shadow },
  'forest/maps-of-data': { bg: '#A7DCC6', dark: false, bar: '#F28A2E', el: Globe },
  'forest/finding-oddballs': { bg: '#FBD79C', dark: false, bar: '#D4442E', el: Oddball },
  'forest/unmixing-the-world': { bg: '#F6D6EC', dark: false, bar: '#E8468E', el: Party },
  'forest/time-series': { bg: '#A6E0EE', dark: false, bar: '#E5533D', el: Kiosk },
  'forest/forecasting-tools': { bg: '#F5B98A', dark: false, bar: '#2C82BE', el: Canyon },
  'forest/hidden-states': { bg: '#222A4C', dark: true, bar: '#6DB6FF', el: Sleuth },
  'forest/forecasting-grown-up': { bg: '#33216E', dark: true, bar: '#66DDA4', el: Timewiz },
  'forest/recommenders': { bg: '#5B1E34', dark: true, bar: '#FFCE4E', el: Cinema },
  'forest/ranking': { bg: '#D9CCF5', dark: false, bar: '#8757D6', el: Ribbon },
  'forest/learning-to-rank': { bg: '#B9E3B0', dark: false, bar: '#DA4E3E', el: Paddock },
  'forest/learn-from-your-slips': { bg: '#FFE9A8', dark: false, bar: '#E0A100', el: Banana },
  'forest/race-of-the-boosters': { bg: '#DCE6F7', dark: false, bar: '#2F6FE0', el: Motocross },
  'forest/a-tube-around-the-points': { bg: '#FFE0EA', dark: false, bar: '#D8334F', el: Tube },
  'forest/grade-the-groups': { bg: '#E3ECFA', dark: false, bar: '#2F6FE0', el: Grades },
  'forest/more-ways-to-group': { bg: '#D8EFD3', dark: false, bar: '#17905A', el: Hikers },
  'forest/unroll-the-map': { bg: '#F6E3C4', dark: false, bar: '#B9722E', el: Scroll },
  'forest/odd-among-neighbours': { bg: '#FFDCE9', dark: false, bar: '#D6336C', el: Flamingo },
  'forest/one-cause-many-answers': { bg: '#4B2360', dark: true, bar: '#FFD34D', el: Masks },
  'forest/take-time-apart': { bg: '#FFE8CC', dark: false, bar: '#E07A1F', el: Clockwork },
  'forest/a-click-is-not-a-heart': { bg: '#FBDDEB', dark: false, bar: '#D6336C', el: Heartless },
  'vision/a-picture-is-a-grid': { bg: '#CFE6F5', dark: false, bar: '#2F6FE0', el: Mosaic },
  'vision/the-sliding-window': { bg: '#DCE8FA', dark: false, bar: '#2F6FE0', el: Loupe },
  'vision/edges-blurs-sharpening': { bg: '#E9E2FA', dark: false, bar: '#7D3FC4', el: Filters },
  'vision/padding-and-stride': { bg: '#FBE4C6', dark: false, bar: '#C0702B', el: Kangaroo },
  'vision/pooling': { bg: '#FFE9DC', dark: false, bar: '#D8433B', el: Sumo },
  'vision/many-channels': { bg: '#D3EEF2', dark: false, bar: '#17905A', el: Sushi },
  'vision/building-a-cnn': { bg: '#D9EFE9', dark: false, bar: '#17905A', el: Spyglass },
  'vision/the-hall-of-fame': { bg: '#F7E7CF', dark: false, bar: '#C93A2E', el: Museum },
  'vision/smarter-blocks': { bg: '#E2E6F3', dark: false, bar: '#2F6FE0', el: Tuner },
  'vision/transfer-learning': { bg: '#EFE9CF', dark: false, bar: '#8A7A2E', el: Forager },
  'vision/trickier-practice-pictures': { bg: '#F2DFF6', dark: false, bar: '#A23FC4', el: Scissors },
  'vision/object-detection': { bg: '#DFF0D2', dark: false, bar: '#17905A', el: Warden },
  'vision/one-look-is-enough': { bg: '#EAE0F7', dark: false, bar: '#8E4CC4', el: Radar },
  'vision/pixel-by-pixel': { bg: '#E3EDFB', dark: false, bar: '#2F6FE0', el: Colouring },
  'vision/masks-with-sharp-edges': { bg: '#CFE6F7', dark: false, bar: '#1F78B4', el: Submarine },
  'vision/boxes-at-every-size': { bg: '#FCEFC9', dark: false, bar: '#B8780A', el: Bees },
  'vision/pixel-magic': { bg: '#FBE3EE', dark: false, bar: '#D8265E', el: Stamps },
  'vision/sharper-and-in-another-style': { bg: '#F0E4D6', dark: false, bar: '#C8372D', el: Forger },
  'vision/vision-transformers': { bg: '#DDE4FA', dark: false, bar: '#2F6FE0', el: Jigsaw },
  'vision/learning-without-labels': { bg: '#CFE9E5', dark: false, bar: '#0F8A80', el: Peekaboo },
  'vision/teach-yourself-to-see': { bg: '#E6DCF8', dark: false, bar: '#7A4CC4', el: Keyhole },
  'vision/clip': { bg: '#FBE2D5', dark: false, bar: '#D8433B', el: Polaroid },
  'vision/guess-the-missing-meaning': { bg: '#D9E8F5', dark: false, bar: '#2F6FE0', el: Gist },
  'vision/pictures-that-talk': { bg: '#D5F0DF', dark: false, bar: '#17905A', el: Parrot },
  'vision/faces-and-look-alikes': { bg: '#E8E0F6', dark: false, bar: '#7A4CC4', el: Doorman },
  'vision/what-did-it-look-at': { bg: '#DCE6F4', dark: false, bar: '#2F6FE0', el: Snowwolf },
  'vision/video-3d-and-beyond': { bg: '#F6E9D3', dark: false, bar: '#C4761B', el: Flipbook },
  'vision/depth-worlds-and-words': { bg: '#D8EBF0', dark: false, bar: '#1F7F96', el: Diorama },
  'vision/clouds-of-points': { bg: '#132238', dark: true, bar: '#FFD24A', el: Sweeper },
  'vision/vision-in-the-wild': { bg: '#D9EFE7', dark: false, bar: '#17905A', el: Hoover },
  'vision/eyes-before-deep-learning': { bg: '#F4ECCF', dark: false, bar: '#B8780A', el: Scanner },
  'vision/two-eyes-and-a-chase': { bg: '#1B2445', dark: true, bar: '#FFD24A', el: Pirate },
  'vision/old-school-eyes': { bg: '#D6E7EC', dark: false, bar: '#1F7F96', el: Flood },
  'lang/chop-it-up': { bg: '#FBE6D6', dark: false, bar: '#D8433B', el: Karate },
  'lang/building-tokens': { bg: '#E4F0FA', dark: false, bar: '#2F6FE0', el: Glue },
  'lang/more-ways-to-chop': { bg: '#D8EEF6', dark: false, bar: '#1B87B8', el: Lifeboat },
  'lang/bags-of-words': { bg: '#FBF1DA', dark: false, bar: '#C98A1F', el: Sieve },
  'lang/predict-the-next-word': { bg: '#D5F0F2', dark: false, bar: '#1C93A0', el: Goldfish },
  'lang/tidy-up-text': { bg: '#F0E4F8', dark: false, bar: '#8D5FB3', el: Trimmer },
  'lang/the-classic-search-engine': { bg: '#F6E8DA', dark: false, bar: '#A65A2C', el: Librarian },
  'lang/word-embeddings': { bg: '#FBF0D3', dark: false, bar: '#C98A1F', el: Atlas },
  'lang/the-other-word-vectors': { bg: '#FBE0EA', dark: false, bar: '#D3305F', el: Dating },
  'lang/meaning-of-sentences': { bg: '#ECE6F8', dark: false, bar: '#7A4FD0', el: Taffy },
  'lang/recurrent-networks': { bg: '#DDEBF6', dark: false, bar: '#2F6FE0', el: Bucket },
  'lang/lstm-and-gru': { bg: '#DCEFF2', dark: false, bar: '#1C7FA0', el: Locks },
  'lang/sequence-to-sequence': { bg: '#F3E6F5', dark: false, bar: '#9B3FB0', el: Suitcase },
  'lang/attention': { bg: '#E1E7FB', dark: false, bar: '#3D5BD9', el: Leash },
  'lang/queries-keys-values': { bg: '#EAE5FA', dark: false, bar: '#7A4FD0', el: Keyring },
  'lang/many-heads': { bg: '#DDF3EA', dark: false, bar: '#1E9E6A', el: Hydra },
  'lang/where-am-i': { bg: '#FBE1E6', dark: false, bar: '#C62F4F', el: Seats },
  'lang/the-full-block': { bg: '#E2E9F1', dark: false, bar: '#44607F', el: Engine },
  'lang/the-family-tree': { bg: '#EDE5F9', dark: false, bar: '#7A4FD0', el: Jobfair },
  'lang/famous-cousins': { bg: '#E9E5F6', dark: false, bar: '#5B4FA3', el: Swindler },
  'lang/cheaper-attention': { bg: '#D9F0EC', dark: false, bar: '#1C8C82', el: Thrift },
  'lang/search-by-meaning': { bg: '#FBE9DB', dark: false, bar: '#C76A2A', el: Funnel },
  'lang/choosing-the-next-word': { bg: '#1E1B3A', dark: true, bar: '#FFC93C', el: Crossroads },
  'lang/is-this-text-any-good': { bg: '#DCE9F4', dark: false, bar: '#2F6FE0', el: Referee },
  'lang/the-language-toolbox': { bg: '#FBEBD9', dark: false, bar: '#C96A2B', el: Postmark },
  'lang/themes-sound-and-answers': { bg: '#E2F3E4', dark: false, bar: '#2E8B57', el: Songbird },
  'lang/long-text-short-text': { bg: '#ECEAE4', dark: false, bar: '#55555F', el: Newsroom },
  'lang/chatbots-before-llms': { bg: '#FDE6DC', dark: false, bar: '#D8433B', el: Hotline },
  'lang/tags-and-trees': { bg: '#DDE8F7', dark: false, bar: '#2F6FE0', el: Wagons },
  'lang/who-belongs-to-whom': { bg: '#F1E4F7', dark: false, bar: '#8E44AD', el: Puppeteer },
  'lang/the-rules-of-language': { bg: '#E6E6F8', dark: false, bar: '#4B4A9E', el: Brickwords },
  'lang/sound-and-speech': { bg: '#14233F', dark: true, bar: '#FFC93C', el: Chord },
  'lang/talk-to-me': { bg: '#FBE3EB', dark: false, bar: '#D3305F', el: Accordion },
  'lang/who-said-that': { bg: '#DDF1EF', dark: false, bar: '#1F8A84', el: Moderator },
  'lang/signals-filters-and-aliasing': { bg: '#EFE9F8', dark: false, bar: '#6B4FB3', el: Strobe },
  'llm/pretraining': { bg: '#ECE6FB', dark: false, bar: '#6741D9', el: Gobbler },
  'llm/the-data-recipe': { bg: '#FFEBD6', dark: false, bar: '#C2571A', el: Stew },
  'llm/scaling-laws': { bg: '#DDF3E1', dark: false, bar: '#17905A', el: Beanstalk },
  'llm/inside-a-modern-llm': { bg: '#DCEFF6', dark: false, bar: '#1C7FA6', el: Infirmary },
  'llm/the-memory-trick': { bg: '#F6EBDD', dark: false, bar: '#A06A35', el: Desk },
  'llm/shorter-looks-longer-texts': { bg: '#FFE3D3', dark: false, bar: '#D9572B', el: Relay },
  'llm/under-newer-hoods': { bg: '#DEE9FB', dark: false, bar: '#3B6FD4', el: Duvet },
  'llm/endless-pages': { bg: '#DDEFE9', dark: false, bar: '#2B8577', el: Switchboard },
  'llm/instruction-tuning': { bg: '#CDEBDD', dark: false, bar: '#D8433B', el: ParrotSchool },
  'llm/learning-from-feedback': { bg: '#FBE3EE', dark: false, bar: '#D13C6B', el: Critic },
  'llm/when-the-critic-gets-fooled': { bg: '#3A1E5C', dark: true, bar: '#FFD23F', el: Flattery },
  'llm/dpo-and-constitutions': { bg: '#DCE6FB', dark: false, bar: '#2F6BE0', el: Gate },
  'llm/reward-every-step': { bg: '#D6EDF5', dark: false, bar: '#0B8A5B', el: FishPond },
  'llm/fine-tune-on-a-budget': { bg: '#F0E3F7', dark: false, bar: '#7A4BD8', el: Loom },
  'llm/steer-without-training': { bg: '#12324A', dark: true, bar: '#FFD23F', el: SteerMap },
  'llm/smaller-and-faster': { bg: '#FBEFD3', dark: false, bar: '#C8401F', el: Shrink },
  'llm/fit-it-on-your-laptop': { bg: '#E3EAF8', dark: false, bar: '#2F7DE1', el: Laptop },
  'llm/models-that-think': { bg: '#E9E0FA', dark: false, bar: '#7A4BD8', el: Ponder },
  'llm/fresh-from-the-lab': { bg: '#F6EEDC', dark: false, bar: '#C8401F', el: CopyShop },
  'llm/averages-and-shortcuts': { bg: '#D5EDF0', dark: false, bar: '#0B8A5B', el: Vessels },
  'llm/strange-new-models': { bg: '#CFEBD8', dark: false, bar: '#0B8A5B', el: ModelZoo },
  'llm/prompting-well': { bg: '#33206B', dark: true, bar: '#FFD23F', el: Genie },
  'llm/prompts-like-a-pro': { bg: '#FBE4D5', dark: false, bar: '#C8321F', el: Hats },
  'llm/fence-the-words': { bg: '#0F2F38', dark: true, bar: '#FFD23F', el: WordFence },
  'llm/look-it-up-first': { bg: '#DDEEFB', dark: false, bar: '#2F7DE1', el: LookUp },
  'llm/finding-neighbours-fast': { bg: '#3A1D12', dark: true, bar: '#FFD23F', el: Nearby },
  'llm/shrink-the-search': { bg: '#DDF0CF', dark: false, bar: '#0B8A5B', el: Buckets },
  'llm/look-it-up-better': { bg: '#FBE9CF', dark: false, bar: '#C8321F', el: Digger },
  'llm/agents': { bg: '#DCE9F5', dark: false, bar: '#2F7DE1', el: Butler },
  'llm/plug-it-in': { bg: '#1B2550', dark: true, bar: '#FFD23F', el: Sockets },
  'llm/many-thoughts-many-helpers': { bg: '#E6EFD2', dark: false, bar: '#0B8A5B', el: Council },
  'llm/the-harness': { bg: '#F6E7D2', dark: false, bar: '#C8321F', el: Rig },
  'llm/agents-at-work': { bg: '#12382F', dark: true, bar: '#4FE0A0', el: Workbench },
  'llm/how-good-is-it-really': { bg: '#EFE3FA', dark: false, bar: '#7A4BD8', el: Arena },
  'llm/tricks-and-attacks': { bg: '#221A48', dark: true, bar: '#FFD23F', el: Siege },
  'llm/eyes-and-ears': { bg: '#DDF0F8', dark: false, bar: '#2F7DE1', el: Senses },
  'llm/eyes-that-make-things-up': { bg: '#FBE9CF', dark: false, bar: '#C8321F', el: Mirage },
  'llm/serving-millions': { bg: '#4A1A32', dark: true, bar: '#FFD23F', el: Diner },
  'llm/a-model-in-pieces': { bg: '#DCEBEA', dark: false, bar: '#0B8A5B', el: Yard },
  'dream/judge-or-artist': { bg: '#E4F2D5', dark: false, bar: '#0B8A5B', el: Butterflies },
  'dream/squeeze-and-redraw': { bg: '#E6E3F8', dark: false, bar: '#7A4BD8', el: Telegram },
  'dream/a-smooth-dream-world': { bg: '#251B4C', dark: true, bar: '#FFD23F', el: DreamMap },
  'dream/two-networks-at-war': { bg: '#EDE6F3', dark: false, bar: '#C8321F', el: Forgers },
  'dream/when-the-game-breaks': { bg: '#FBE3D0', dark: false, bar: '#C8321F', el: Breakdown },
  'dream/from-horse-to-zebra': { bg: '#F6EAD6', dark: false, bar: '#7A4BD8', el: ZebraRide },
  'dream/one-piece-at-a-time': { bg: '#E1EAF8', dark: false, bar: '#2F7DE1', el: PixelByPixel },
  'dream/a-book-of-tiny-tiles': { bg: '#12393F', dark: true, bar: '#4FE0A0', el: TileBook },
  'dream/hills-and-valleys': { bg: '#FCEBCB', dark: false, bar: '#C8321F', el: Dunes },
  'dream/follow-the-arrows': { bg: '#DCEFD0', dark: false, bar: '#0B8A5B', el: LostSheep },
  'dream/diffusion': { bg: '#18304D', dark: true, bar: '#FFD23F', el: Snowstorm },
  'dream/the-maths-of-diffusion': { bg: '#1F2352', dark: true, bar: '#FFD23F', el: Rewind },
  'dream/say-what-you-want': { bg: '#F5E4F7', dark: false, bar: '#8B3FC4', el: Wishes },
  'dream/not-this-but-like-that': { bg: '#E4EED6', dark: false, bar: '#0B8A5B', el: Sketch },
  'dream/edit-and-remix': { bg: '#DCE8F7', dark: false, bar: '#2F7DE1', el: PhotoLab },
  'dream/teach-it-your-style': { bg: '#221C45', dark: true, bar: '#FFD23F', el: Cartridge },
  'dream/faster-and-beyond': { bg: '#DDEFF1', dark: false, bar: '#0B8A5B', el: Shortcut },
  'dream/shorter-roads-out-of-the-fog': { bg: '#F8E7D2', dark: false, bar: '#C8321F', el: Untangle },
  'dream/sound-shape-and-film': { bg: '#F3E6FA', dark: false, bar: '#8B3FC4', el: Studio3 },
  'dream/real-or-fake': { bg: '#E3EAF6', dark: false, bar: '#2F7DE1', el: RealFake },
  'dream/grade-the-artist': { bg: '#FBE6DC', dark: false, bar: '#C8321F', el: Critics },
  'reward/trial-and-error': { bg: '#F9DCC4', dark: false, bar: '#C8321F', el: MarsRover },
  'reward/the-rules-of-the-game': { bg: '#E8F6FC', dark: false, bar: '#2F7DE1', el: Penguins },
  'reward/who-decides-and-what-do-you-see': { bg: '#EEF5D8', dark: false, bar: '#0B8A5B', el: Cups },
  'reward/now-or-later': { bg: '#FCE3EC', dark: false, bar: '#D0342C', el: Icecream },
  'reward/how-good-is-it-here': { bg: '#D8EFEA', dark: false, bar: '#0B8A5B', el: HeatMap },
  'reward/planning-ahead': { bg: '#17344F', dark: true, bar: '#FFD23F', el: Ripple },
  'reward/search-before-you-move': { bg: '#F8ECD2', dark: false, bar: '#C8321F', el: Thinker },
  'reward/explore-or-exploit': { bg: '#DDF0F7', dark: false, bar: '#2F7DE1', el: Ponds },
  'reward/curious-minds': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: CuriousMinds },
  'reward/bosses-and-mind-readers': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: MindReaders },
  'reward/let-it-evolve': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: LetItEvolve },
  'reward/learn-from-every-step': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: EveryStep },
  'reward/q-learning': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: QCliff },
  'reward/dqn': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: DqnGame },
  'reward/when-learning-wobbles': { bg: '#E3E9EC', dark: false, bar: '#C8321F', el: Wobble },
  'reward/upgrades-for-a-champion': { bg: '#1E2429', dark: true, bar: '#7BE07B', el: GarageUp },
  'reward/policy-gradients': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: Slices },
  'reward/actor-and-critic': { bg: '#3A1526', dark: true, bar: '#FFC24A', el: Theatre },
  'reward/the-fine-print-of-deep-rl': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: FinePrint },
  'reward/gloomy-critics-wishful-text': { bg: '#2A1740', dark: true, bar: '#FFB03A', el: Gloomy },
  'reward/many-players-at-once': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: ManyScreens },
  'reward/alphago-and-world-models': { bg: '#12322A', dark: true, bar: '#FFD75E', el: GoLegend },
  'reward/even-cleverer-agents': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: Cleverer },
  'reward/luck-risk-and-limits': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: LuckRisk },
  'reward/out-in-the-real-world': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: RealWorld },
  'reward/when-agents-cheat-and-compete': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: Cheaters },
  'reward/copy-the-expert': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: CopyExpert },
  'reward/team-play': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: TeamPlay },
  'ship/do-we-even-need-ml': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: NeedMl },
  'ship/from-question-to-decision': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: Decide },
  'ship/keep-track-of-everything': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: LabBook },
  'ship/follow-the-data': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: Trail },
  'ship/test-your-ml': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: TestPilot },
  'ship/serving-a-model': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: Waiter },
  'ship/thousands-at-once': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: RushHour },
  'ship/letters-calls-and-limits': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: Post },
  'ship/it-works-on-my-machine': { bg: '#E3E9EC', dark: false, bar: '#C8321F', el: Boxed },
  'ship/cloud-and-craft': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: CloudCraft },
  'ship/keys-and-conductors': { bg: '#3A1526', dark: true, bar: '#FFC24A', el: Conductor },
  'ship/faster-please': { bg: '#2A1740', dark: true, bar: '#FFB03A', el: FastCat },
  'ship/ai-on-tiny-things': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: TinyThings },
  'ship/release-without-fear': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: Canary },
  'ship/break-it-before-they-do': { bg: '#1E2429', dark: true, bar: '#7BE07B', el: Breaker },
  'ship/the-world-moves-on': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: WorldMoves },
  'ship/watch-it-closely': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: OnCall },
  'ship/models-that-shape-the-world': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: LoopBreaker },
  'ship/feature-stores': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: FeatureShop },
  'ship/llms-in-production': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: ChatKeeper },
  'ship/remember-and-fall-back': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: PlanB },
  'ship/promises-to-your-users': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: PromiseMe },
  'ship/inside-a-gpu': { bg: '#1E2429', dark: true, bar: '#7BE07B', el: GpuTour },
  'ship/numbers-for-chips': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: ChipNumbers },
  'ship/feed-the-beast': { bg: '#3A1526', dark: true, bar: '#FFC24A', el: BeastFeeder },
  'ship/share-the-work': { bg: '#DDF0F7', dark: false, bar: '#C8321F', el: Teamwork },
  'ship/cut-the-giant': { bg: '#2A1740', dark: true, bar: '#FFB03A', el: LineManager },
  'ship/memory-tricks': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: MemorySaver },
  'ship/split-it-even-further': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: CakeSplit },
  'ship/squeeze-out-the-last-drop': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: LemonSqueeze },
  'ship/train-for-tight-shoes': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: TightShoes },
  'ship/tune-small-train-big': { bg: '#12322A', dark: true, bar: '#FFD75E', el: TinyTuner },
  'ship/design-a-whole-system': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: CityPlanner },
  'trust/where-bias-comes-from': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: BiasRoots },
  'trust/measuring-fairness': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: FairScale },
  'trust/more-ways-to-be-fair': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: FairMore },
  'trust/making-it-fairer': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: Fairer },
  'trust/explain-yourself': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: Explainers },
  'trust/shap-and-lime': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: Share },
  'trust/what-if': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: WhatIf },
  'trust/read-its-mind': { bg: '#2A1740', dark: true, bar: '#FFB03A', el: MindRead },
  'trust/surgery-on-a-thought': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: Surgery },
  'trust/private-by-design': { bg: '#E3E9EC', dark: false, bar: '#C8321F', el: Private },
  'trust/noise-as-a-shield': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: Noise },
  'trust/learn-without-looking': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: NoLook },
  'trust/count-without-seeing': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: Unseen },
  'trust/fooled-by-a-sticker': { bg: '#3A1526', dark: true, bar: '#FFC24A', el: Fooled },
  'trust/poison-in-the-data': { bg: '#1E2429', dark: true, bar: '#7BE07B', el: Poison },
  'trust/stronger-shields': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: Shields },
  'trust/take-it-back': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: TakeBack },
  'frontier/networks-on-networks': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: NetOnNet },
  'frontier/more-from-networks': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: MoreNets },
  'frontier/who-fits-together': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: FitTogether },
  'frontier/a-zoo-of-graph-networks': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: NetZoo },
  'frontier/friends-films-and-molecules': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: FilmFriends },
  'frontier/draw-all-possible-curves': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: AllCurves },
  'frontier/guess-with-a-plan': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: PlanGuess },
  'frontier/doubting-networks': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: Doubters },
  'frontier/networks-of-chance': { bg: '#E3E9EC', dark: false, bar: '#C8321F', el: ChanceNets },
  'frontier/roll-through-the-possible': { bg: '#12322A', dark: true, bar: '#FFD75E', el: Rolling },
  'frontier/cause-and-effect': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: Causes },
  'frontier/how-much-did-it-do': { bg: '#DDF0F7', dark: false, bar: '#C8321F', el: HowMuch },
  'frontier/arrows-of-cause': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: CauseArrows },
  'frontier/compare-without-an-experiment': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: Compare },
  'frontier/just-above-just-below': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: JustAbove },
  'frontier/cause-meets-machine-learning': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: CauseML },
  'frontier/games-and-regret': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: Regrets },
  'frontier/markets-and-fair-deals': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: Deals },
  'frontier/deep-learning-on-tables': { bg: '#12322A', dark: true, bar: '#FFD75E', el: Tables },
  'frontier/recommend-with-networks': { bg: '#3A1526', dark: true, bar: '#FFC24A', el: FilmNets },
  'frontier/forecast-with-networks': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: NetForecast },
  'frontier/just-a-few-examples': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: FewShot },
  'frontier/learning-to-learn': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: MetaLearn },
  'frontier/make-labels-go-further': { bg: '#1E2429', dark: true, bar: '#7BE07B', el: MoreLabels },
  'frontier/learn-without-forgetting': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: NoForget },
  'frontier/machines-that-design-machines': { bg: '#E3E9EC', dark: false, bar: '#C8321F', el: AutoDesign },
  'frontier/when-the-world-shifts': { bg: '#DDF0F7', dark: false, bar: '#C8321F', el: WorldShift },
  'frontier/is-it-always-true': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: Proofs },
  'frontier/the-laws-of-learning': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: Laws },
  'frontier/can-it-be-learned-at-all': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: Learnable },
  'frontier/four-beautiful-theorems': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: FourTheorems },
  'frontier/deep-learning-puzzles': { bg: '#2A1740', dark: true, bar: '#FFB03A', el: Puzzles },
  'frontier/infinite-width-lucky-tickets': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: Tickets },
  'frontier/deep-ideas-in-one-line': { bg: '#F9EBCF', dark: false, bar: '#C8321F', el: DeepIdeas },
  'frontier/two-clouds-one-number': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: TwoClouds },
  'frontier/few-numbers-same-signal': { bg: '#ECE4FA', dark: false, bar: '#8B3FC4', el: FewNumbers },
  'frontier/physics-and-more': { bg: '#0F2F3F', dark: true, bar: '#5BE0C0', el: Physics },
  'frontier/faster-than-the-simulation': { bg: '#FDE3D2', dark: false, bar: '#C8321F', el: FastSim },
  'frontier/shapes-with-symmetry': { bg: '#E2EBFB', dark: false, bar: '#D0342C', el: SymShapes },
  'frontier/layers-that-melt': { bg: '#3A1526', dark: true, bar: '#FFC24A', el: Melting },
  'frontier/machines-of-tomorrow': { bg: '#1E2429', dark: true, bar: '#7BE07B', el: Tomorrow },
  'frontier/ai-gets-a-body': { bg: '#FBF3C4', dark: false, bar: '#B5540A', el: Bodies },
  'frontier/old-ideas-new-life': { bg: '#E9F3D3', dark: false, bar: '#C8321F', el: OldIdeas },
  'frontier/where-it-changes-the-world': { bg: '#DDF0F7', dark: false, bar: '#C8321F', el: World },
  'frontier/read-a-paper': { bg: '#E3E9EC', dark: false, bar: '#C8321F', el: PaperRead },
  'frontier/do-research': { bg: '#FCE2E8', dark: false, bar: '#D0342C', el: Research },
  'frontier/tell-the-world': { bg: '#DBF1E3', dark: false, bar: '#0B7A50', el: TellWorld },
  'frontier/show-what-you-can-do': { bg: '#2A1740', dark: true, bar: '#FFB03A', el: ShowIt },
  'frontier/which-job-is-yours': { bg: '#12322A', dark: true, bar: '#FFD75E', el: Jobs },
  'frontier/your-path-from-here': { bg: '#161D3F', dark: true, bar: '#FFD23F', el: PathOn },
  'neuron/meet-the-neuron': { bg: '#FFC3D6', dark: false, bar: '#E0457B', el: Sneeze },
  'neuron/logic-with-neurons': { bg: '#BFE0F7', dark: false, bar: '#8A3FD1', el: Castle },
  'neuron/activation-functions': { bg: '#CDEBC5', dark: false, bar: '#E8622C', el: Straw },
  'neuron/more-ways-to-bend': { bg: '#A9DCEB', dark: false, bar: '#D8433B', el: Faucet },
  'neuron/the-xor-puzzle': { bg: '#2A2350', dark: true, bar: '#FFD23F', el: Stairs },
  'neuron/going-deep': { bg: '#F9DDA0', dark: false, bar: '#7A3FD1', el: Merger },
  'neuron/the-forward-pass': { bg: '#BFDDF2', dark: false, bar: '#D8433B', el: Tramline },
  'neuron/backpropagation': { bg: '#F6CFA8', dark: false, bar: '#CE3B2C', el: Postman },
  'neuron/do-it-by-hand': { bg: '#17352A', dark: true, bar: '#FFE066', el: Chalk },
  'neuron/a-slope-made-of-mistakes': { bg: '#E6D3F5', dark: false, bar: '#8A3FD1', el: Rubber },
  'neuron/autograd': { bg: '#1F4A36', dark: true, bar: '#FFD257', el: Crumbs },
  'neuron/batches-and-epochs': { bg: '#C3E6F5', dark: false, bar: '#E4572E', el: Ferry },
  'neuron/vanishing-and-exploding': { bg: '#A8E0CF', dark: false, bar: '#E0503C', el: Whisper },
  'neuron/the-right-start': { bg: '#2B0F3A', dark: true, bar: '#FF5FA2', el: Soundcheck },
  'neuron/better-optimisers': { bg: '#F7E3CE', dark: false, bar: '#D2432B', el: Ravine },
  'neuron/the-optimiser-zoo': { bg: '#D2ECC0', dark: false, bar: '#D9502F', el: Keeper },
  'neuron/lion-and-muon': { bg: '#FBDFA8', dark: false, bar: '#CF4A22', el: Pride },
  'neuron/big-batches-big-steps': { bg: '#BDE4F2', dark: false, bar: '#E0503C', el: Shower },
  'neuron/learning-rate-schedules': { bg: '#CFE0EF', dark: false, bar: '#E5484D', el: Motorway },
  'neuron/normalisation-layers': { bg: '#DCE4FF', dark: false, bar: '#3E7BE0', el: Choir },
  'neuron/a-norm-for-every-taste': { bg: '#FFE9F1', dark: false, bar: '#E0457B', el: Cakes },
  'neuron/dropout-and-friends': { bg: '#C9EBC0', dark: false, bar: '#E5484D', el: Football },
  'neuron/residual-connections': { bg: '#DDE9F7', dark: false, bar: '#2F7FE0', el: Copier },
  'neuron/share-and-skip': { bg: '#F1E2FC', dark: false, bar: '#8A3FD1', el: Floors },
  'neuron/networks-with-odd-ideas': { bg: '#D9F1EF', dark: false, bar: '#0E8C8C', el: Recall },
  'neuron/sets-pointers-and-mixtures': { bg: '#F6E7C6', dark: false, bar: '#DB4B35', el: Fork },
  'neuron/when-training-goes-wrong': { bg: '#CFEAF0', dark: false, bar: '#2C7BD0', el: Clinic },
  'neuron/same-or-different': { bg: '#251B45', dark: true, bar: '#FF6FA8', el: Selfie },
  'neuron/the-curious-cousins': { bg: '#1B2A4A', dark: true, bar: '#FFD257', el: Tent },
  'neuron/pytorch-tensors': { bg: '#FCE8C8', dark: false, bar: '#E8632B', el: Islands },
  'neuron/one-line-for-any-product': { bg: '#FBE6EE', dark: false, bar: '#D63E78', el: Tailor },
  'neuron/your-first-network': { bg: '#E3E9FA', dark: false, bar: '#E5484D', el: Bricks },
  'neuron/save-load-reuse': { bg: '#BFE3FF', dark: false, bar: '#7D3FC4', el: Pixel },
  'neuron/the-framework-family': { bg: '#FCEBCF', dark: false, bar: '#D9432F', el: Dinner },
};
