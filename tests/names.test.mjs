// Public names: abusive names are replaced, ordinary names (including ones that contain look-alike letters) are kept.
import { badName, cleanName } from '../server/src/names.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
const fine = ['Priya', 'Sayan', 'Asha', 'Hassan', 'Cassandra', 'Lundgren', 'Brandi', 'Randy', 'Nazia', 'Ashita', 'Tatiana', 'Scott', 'Dickens', 'Gandhi',
  'Magic Mike', 'Assam Tea', 'Chowdhury', 'Sussex', 'Kochi Kid', 'Therapist Tom', 'রাহুল', 'অনন্যা', 'প্রিয়াঙ্কা', 'राहुल', 'अनन्या', 'Bolt', 'Player 2', 'Esse', 'Peacock', 'Babli', 'Shitij', 'Fukuda'];
const abusive = ['fuck', 'F u c k', 'fuuuuck', 'phuck', 'Fck_you', 'sh1thead', 'b1tch', 'Chutiya', 'chuuutiya', 'MC madarchod', 'bhosdike', 'gaandu', 'lund',
  'Randi', 'chut', 'bokachoda', 'khanki', 'चूतिया', 'मादरचोद', 'রাহুল খানকি', 'বোকাচোদা', 'ass', 'nazi', 'Hitler', 'b.i.t.c.h'];
const wrongFine = fine.filter(badName), missed = abusive.filter(n => !badName(n));
check(!wrongFine.length, `ordinary names are kept${wrongFine.length ? ': wrongly blocked ' + wrongFine.join(', ') : ''}`);
check(!missed.length, `abusive names are caught${missed.length ? ': missed ' + missed.join(', ') : ''}`);
check(cleanName('  <b>Priya</b>  ') === 'bPriya/b' && cleanName('') === 'Player' && cleanName('chutiya') === 'Player' && cleanName('x'.repeat(30)).length === 20, 'names are cleaned, shortened, and replaced when abusive');
process.exit(bad ? 1 : 0);
