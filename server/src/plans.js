/* What each plan may use. [per day, per month]. Change a number, run the setup file again, done. */
export const PLANS = {
  free: { food: [0, 0], coach: [0, 0], ask: [0, 0], report: [0, 0] },
  plus: { food: [15, 200], coach: [40, 500], ask: [10, 100], report: [2, 20] },
};
/* which limit each AI request counts towards */
export const GROUP = {
  food: 'food', label: 'food',
  trainer: 'coach', session: 'coach', targets: 'coach', recovery: 'coach', why: 'coach', recap: 'coach',
  chat: 'ask',
  report: 'report', checkin: 'report', fix: 'report', review: 'report',
};
export const GROUP_NAME = { food: 'food photo', coach: 'AI coaching', ask: 'question', report: 'report' };
/* real money, in US dollars a month: one person, and everyone together.
   CAP_ALL is only the start value: the owner changes it in Flowfit Dev › Settings › Account › People */
export const CAP_USER = 0.75, CAP_ALL = 15;
export const MODELS = { fast: 'claude-haiku-5-5', smart: 'claude-sonnet-5-5' };
/* US dollars per million tokens: [input, output, cache write, cache read] */
export const PRICE = { 'claude-haiku-5-5': [0.1, 0.5, 0.125, 0.01], 'claude-sonnet-5-5': [2, 10, 2.5, 0.2] };
/* room for one person who is saved online. A normal year is about 1 MB of rows and a backup well under 1 MB */
export const SAVE = { backup: 5000000, dayRows: 40000, dayBytes: 12000000, space: 25000000 };
