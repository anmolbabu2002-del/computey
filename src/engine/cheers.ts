import { pick } from './util';
const C = {
  right: ['Yes! Nailed it!', 'Boom! Correct!', 'You got it!', 'Beautiful thinking!', 'Exactly right!', 'Your neurons are glowing!', 'Look at you go!', 'That was sharp!', 'Smooth as a convex curve!', 'Certified correct!', 'Loss just went DOWN!', 'Brilliant!', 'Gold star brain!', 'Spot on!', 'Too easy for you!', 'That click? That was learning.', 'Chef’s kiss!', 'Wow, clean!', 'You make this look easy!', 'High five through the screen!'],
  combo: { 3: ['3 in a row! Warming up!', 'Hat-trick! Keep rolling!', 'Three straight! You’re locked in!'], 5: ['5 in a row! You’re ON FIRE!', 'Five straight! Unreal!', 'High five... times five!'], 8: ['8 in a row! Somebody stop you!', 'Eight straight! Computey is speechless!'], 10: ['TEN IN A ROW! LEGENDARY!', 'Double digits! You’re a machine!'], 15: ['15!! Is this even legal?!', 'Fifteen straight. Bow down, robots.'], 20: ['TWENTY! Hall of fame stuff!', '20 in a row! History books, please!'] } as Record<number, string[]>,
  wrong: ['So close! This is how models learn too.', 'No stress. Mistakes are training data!', 'Good try! Your brain just updated.', 'Oops! But now you’ll never forget it.', 'Every expert missed this one once.', 'That’s a gradient, not a failure!', 'Almost! Read this and you’ve got it.', 'Error found. Error fixed. That’s growth.'],
  retry: ['Comeback! You fixed it!', 'Redemption! That’s how it’s done!', 'You came back stronger!', 'Mistake: deleted. Knowledge: saved.'],
  flash: ['You still remember! Incredible!', 'Memory: rock solid!', 'Locked in long-term storage!', 'Past-you would be so proud!', 'Elephant-level memory!'],
  lab: ['You just did real machine learning!', 'Hands-on hero!', 'You felt that one, didn’t you?', 'Scientist mode: activated!'],
  done: ['Lesson complete! You’re 1% further!', 'Another brick in your ML brain!', 'Done and dusted! So proud of you!', 'That’s one more thing 99% of people don’t know!', 'You showed up. You leveled up.', 'Today’s you > yesterday’s you!'],
  perfect: ['PERFECT! Not a single mistake!', 'FLAWLESS! Zero loss!', 'Perfect run! Frame this one!', '100%! Computey is doing cartwheels!'],
  review: ['Memory recharged!', 'Forgetting curve: defeated!', 'Your brain just hit SAVE.', 'Those ideas aren’t going anywhere now!'],
  boss: ['BOSS DEFEATED! What a fight!', 'The bug is squashed! You’re a hero!', 'Down it goes! Victory is yours!'],
  fail: ['That boss got lucky. Round two?', 'You’re closer than you think. One more go!', 'Even AlphaGo lost practice games. Again!'],
  hello: ['Ready to get 1% better?', 'I saved your seat!', 'Your brain called. It wants more!', 'Tiny step today, giant leap later!', 'I missed you! Let’s learn!', 'One lesson. That’s all it takes.', 'Let’s make some neurons fire!', 'The best time to learn is right now!'],
  mid: ['Halfway there! You’re flying!', 'Look how far you’ve come already!', 'Keep going, this is where it sticks!'],
  hard: ['This one’s spicy. You can take it!', 'Take your time. I believe in you!', 'Deep breath. You’ve got this!'],
};
let last = '';
const p = (a: string[]) => { let s = pick(a); if (s === last && a.length > 1) s = a[(a.indexOf(s) + 1) % a.length]; last = s; return s; };
export const cheer = (k: Exclude<keyof typeof C, 'combo'>) => p(C[k]);
export const comboCheer = (n: number): string | null => (C.combo[n] ? p(C.combo[n]) : n > 20 && n % 5 === 0 ? `${n} in a row! You broke the scoreboard!` : null);
