/** Units used to be saved by their number. New units moved those numbers, so old saves are translated to names once. */
const OLD: Record<string, string> = {
  boot: 'hello-machine three-ways-to-learn the-big-picture',
  nums: 'numbers-that-matter letters-and-machines math-shorthand',
  code: 'first-words-of-python building-blocks numpy-power data-in-your-hands your-workbench think-fast',
  linalg: 'arrows grids solving-puzzles hidden-directions',
  calc: 'slopes many-knobs-at-once rolling-downhill roll-like-a-pro',
  prob: 'chance shapes-of-chance things-in-pairs learning-from-samples prove-it guessing-and-surprise measure-surprise',
  data: 'meet-your-data shape-the-features play-fair',
  classic: 'drawing-lines yes-or-no keeping-score beat-overfitting tame-and-tune',
  forest: 'ask-the-neighbours trees-and-crowds wide-margins no-labels-no-problem shrink-spot-unmix time-travel',
  neuron: 'one-neuron stack-them-up how-it-learns train-like-a-pro calm-and-deep real-tools',
  vision: 'seeing-in-numbers convolutional-networks find-it-outline-it modern-vision see-further',
  lang: 'words-into-numbers meaning-on-a-map remember-the-past the-transformer speak-well',
  llm: 'growing-a-giant good-manners small-fast-clever working-with-llms serious-business',
  dream: 'learning-to-create forger-against-detective out-of-the-noise steer-the-dream',
  reward: 'life-of-an-agent learning-by-doing deep-reinforcement-learning masters-of-the-game',
  ship: 'before-the-first-line-of-code off-to-production keep-it-healthy big-iron',
  trust: 'fair-play open-the-black-box keep-secrets safe-and-sound',
  frontier: 'beyond-the-basics learn-with-less why-does-it-work your-turn',
};
export const newKey = (k: string) => k.replace(/^((?:c:|done:)?)([a-z]+):(\d+)$/, (all, pre, w, n) => { const u = OLD[w]?.split(' ')[+n]; return u ? `${pre}${w}:${u}` : all; });
export const newKeys = <T>(o: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(o).map(([k, v]) => [newKey(k), v]));
