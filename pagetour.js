// Tour for the "How to play" pages (glasshouse/, tidemark/, fogbound/). Opens by itself the first
// time a device visits one of these pages; the header Tour button replays it.
import { startTour, tourSeen } from './tour.js';

const KEY = 'osg-tour-howto';
const name = (document.querySelector('.pf-banner h1') || {}).textContent || 'this game';

const steps = [
  { title: `Learn ${name}`, text: `This page explains how ${name} plays, with tips to help you win. Here's what's on it.` },
  { sel: '.pf-facts', pad: 8, title: 'At a glance', text: 'How many players, how long a game takes, and whether bots can fill empty seats.' },
  { sel: '.pf-cta', pad: 6, title: 'Start a table', text: `Ready to play? This opens a new ${name} table and gives you a 4-letter code to send to friends. Playing alone? Add bots in the lobby.` },
  { sel: '#how', pad: 8, title: 'How to play', text: 'The rules, short and in order. The full rules are also one tap away during a game.' },
  { sel: '#tips', pad: 8, title: 'Strategy tips', text: 'A few ideas to get you started. Turn on suggested moves when you start a table and the game shows you the 3 best moves on your turn.' },
  { sel: '.pf-brand', pad: 6, title: 'All games', text: 'Go back to every game and the list of open tables waiting for players.' },
  { sel: '#pf-tour', pad: 6, title: "You're set", text: 'Tap Tour up here any time to see this again.' },
];

const go = () => startTour({ steps, key: KEY });
document.getElementById('pf-tour').addEventListener('click', go);
if (!tourSeen(KEY)) setTimeout(go, 400);
