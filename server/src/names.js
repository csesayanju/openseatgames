// Player names are public: on the open-tables list, the weekly board and at the table. This keeps out
// abusive names (English, Hindi and Bengali, in Roman and in their own scripts). It is a filter, not a
// guarantee: players can also report a name on the weekly board, and the admin page can hide it.

// Matched anywhere in the name once it is squashed (lower case, look-alike digits turned into letters,
// spaces and symbols dropped, repeated letters collapsed): long enough not to sit inside ordinary names.
const ANYWHERE = [
  'fuck', 'phuck', 'motherf', 'shithead', 'bullshit', 'cunt', 'bitch', 'bastard', 'asshole', 'dickhead', 'whore', 'slut', 'nigger', 'nigga',
  'faggot', 'retard', 'pedophile', 'paedo', 'hitler', 'penis', 'vagina', 'porn', 'pussy', 'wanker',
  'chutiya', 'chutiye', 'chutia', 'madarchod', 'maderchod', 'behenchod', 'bhenchod', 'bahenchod', 'benchod', 'bhosd',
  'bhosad', 'gandu', 'gaandu', 'randibaz', 'lavda', 'lawda', 'lauda', 'harami', 'haramzada', 'haramjada',
  'jhaatu', 'jhatu', 'chinal', 'khanki', 'bokachoda', 'bokachod', 'chodna', 'shuorerbaccha',
  'suarkebacche', 'kuttekibacc', 'kuttakabacc',
  'चूतिया', 'चुतिया', 'मादरचोद', 'बहनचोद', 'भेनचोद', 'भोसड़', 'भोसड', 'गांडू', 'गाण्डू', 'रंडी', 'लौड़ा', 'लौडा', 'लवड़ा',
  'हरामी', 'हरामज़ादा', 'हरामजादा', 'कुत्तेकीऔलाद',
  'খানকি', 'মাগি', 'মাগী', 'চোদ', 'চুদ', 'বোকাচোদা', 'বাঁড়া', 'বাড়া', 'হারামজাদা', 'হারামি', 'শুয়োরেরবাচ্চা', 'গুদ',
];
// Matched only as a whole word: these also turn up inside ordinary names (Lundgren, Brandi, Assam, Nazia,
// Ashita, Tatiana once letters are squashed...).
const WHOLE = ['fck', 'fuk', 'shit', 'nazi', 'rapist', 'tatti', 'loda', 'choda', 'chodu', 'ass', 'dick', 'cock', 'fag', 'rape', 'sex', 'lund', 'randi', 'kutti', 'kamini', 'chut', 'gaand', 'gand', 'magi', 'baal'];

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
/** Lower case, look-alikes turned into letters, invisible characters gone. */
const plain = s => String(s).normalize('NFKC').toLowerCase().replace(/[​-‏⁠﻿]/g, '').replace(/[0-9@$!|]/g, c => LEET[c] || c);
/** Squashed: only letters (any script) and combining marks, with runs of the same character collapsed. */
const squash = s => plain(s).replace(/[^\p{L}\p{M}]/gu, '').replace(/(.)\1+/gu, '$1');
const ANY = ANYWHERE.map(squash), WORDS = new Set(WHOLE.map(squash));

/** Does this name contain an abusive word? */
export function badName(name) {
  const sq = squash(name);
  if (ANY.some(w => w && sq.includes(w))) return true;
  return plain(name).split(/[^\p{L}\p{M}]+/u).some(t => t && WORDS.has(squash(t)));
}

/** A name fit to show: control characters and angle brackets gone, 20 characters at most, 'Player' if empty or abusive. */
export function cleanName(s) {
  const n = String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 20);
  return n && !badName(n) ? n : 'Player';
}
