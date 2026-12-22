# Steamreach words: before and after

Rewritten to `docs/WORDS.md`. Bangla is কু ঝিক ঝিক (the first railways of Bengal), Desi is Rail Gaadi (India's first
railways). **Riya** stands for any player's name. "(English)" means the look showed the English line unchanged: before
this pass the Desi look renamed towns and goods but left every sentence on the board in English. It now has its own
rewording look (`DESI_RW` in `web/games/steamreach/desi.js`), wired in `view.js` the same way as Bangla.

Desi words: line (a link of track), trip (one haul), maal (goods), kamai (income), kharcha (bills), share becho
(issue a share), chhota station (a town). Bangla: লাইন, খেপ, মাল, আয়, খরচ, শেয়ার ছাড়ো, ছোট স্টেশন; রাউন্ড for round.

| # | Where | English | Bangla before | Bangla after | Desi before | Desi after |
|---|---|---|---|---|---|---|
| 1 | Game name | Steamreach | কু ঝিক ঝিক | (kept) | Rail Gaadi | (kept) |
| 2 | Round label | Round 3 of 8 | দফা 3 / 8 | রাউন্ড 3 / 8 | (English) | Round 3 / 8 |
| 3 | Phases | Building · First haul · Second haul | লাইন পাতা · প্রথম খেপ · দ্বিতীয় খেপ | (kept) | (English) | Line bichhao · Pehli trip · Doosri trip |
| 4 | Hint | Tap a glowing route to lay track. The number on a route is its cost. | জ্বলজ্বলে কোনো পথ ছুঁয়ে লাইন পাতো। পথের ওপরের সংখ্যাটা তার দাম। | জ্বলজ্বলে কোনো পথ ছুঁয়ে লাইন পাতো। পথের গায়ে লেখা সংখ্যাটাই তার দাম। | (English) | Chamakta route dabao aur line bichhao. Route pe likha number uska daam hai. |
| 5 | Hint, broke | No route you can afford. Issue a share, or finish building. | কেনার মতো কোনো পথ নেই। শেয়ার ছাড়ো, নয়তো লাইন পাতা শেষ করো। | পকেটে কুলোয় এমন পথ নেই। শেয়ার ছাড়ো, নয়তো লাইন পাতা শেষ করো। | (English) | Koi route budget mein nahi. Share becho, ya line ka kaam khatam karo. |
| 6 | Log | **Riya** laid track from Kolkata to Howrah for 3. | **Riya** ৳3 খরচে কলকাতা থেকে হাওড়া পর্যন্ত লাইন পাতল। | (kept) | (English, Indian towns) | **Riya** ne Kolkata se Delhi tak ₹3 mein line bichhayi. |
| 7 | Log | **Riya** hauled grain from A to B (2 links: Riya +2 income). | … (2টি লাইন; আয়: …) | … (2টা লাইন; আয়: …) | (English) | **Riya** ne Patsan Patna se Kanpur pahunchaya (2 line; kamai: Riya +2). |
| 8 | Log | **Riya** couldn't pay their bills and lost 2 income. | **Riya** খরচ মেটাতে পারল না, আয় কমল 2। | (kept) | (English) | **Riya** se kharcha nahi bhara gaya, kamai 2 ghat gayi. |
| 9 | Log, new round | Round 4. 3 new goods arrived. Riya has the lowest income, so builds first. | দফা 4। নতুন মাল এল 3টি। Riya-এর আয় সবচেয়ে কম, তাই প্রথমে লাইন পাতবে সে-ই। | রাউন্ড 4। নতুন মাল এল 3টা। Riya-এর আয় সবচেয়ে কম, তাই আগে লাইন পাতবে। | (English) | Round 4. 3 naya maal aaya. Sabse kam kamai Riya ki, isliye pehli baari bhi. |
| 10 | Someone dropped | They seem to be offline. The game waits for them to come back. | মনে হচ্ছে উনি অফলাইন। ফিরে না আসা পর্যন্ত খেলা থেমে থাকবে। | মনে হচ্ছে ওর নেট গেছে। ও ফিরলে আবার খেলা চলবে। | (English) | Lagta hai unka net chala gaya. Wapas aane tak game ruka hai. |
| 11 | Share sheet | Get 10 now. From now on you pay 1 more every round, and the share costs you 2 points at the end. | এখনই পাবে ৳10। তবে এখন থেকে প্রতি দফায় খরচ ৳1 বেশি, আর খেলা শেষে এই শেয়ারের জন্য 2 পয়েন্ট কাটা যাবে। | এখনই পাবে ৳10। তবে এখন থেকে প্রতি রাউন্ডে খরচ ৳1 বেশি, আর খেলা শেষে এই শেয়ার কাটবে 2 পয়েন্ট। | (English) | Abhi milenge ₹10. Par ab se har round ₹1 zyada kharcha, aur aakhir mein yeh share 2 point kaatega. |
| 12 | Results line (negative income too) | Income -10×3 + 4 links − 2×2 shares | আয় -10×3 + 4টি লাইন − 2×2 শেয়ার | আয় -10×3 + 4টা লাইন − 2×2 শেয়ার | (English) | Kamai -10×3 + 4 line − 2×2 share |
| 13 | Game over | Your railway rules India | (Bangla) …জুড়ে এখন তোমার রেলের রাজত্ব | (kept, with !) | Your railway rules India | Poore India pe ab tumhari railway ka raaj! |
| 14 | Rules card, first line | Each round has three phases… | প্রতি দফায় (round) তিনটে পালা… খেপ (haul) | **লক্ষ্য:** শেষ রাউন্ডের পর সবচেয়ে বেশি পয়েন্ট… (goal first, no glosses) | (English) | **Goal:** aakhri round ke baad sabse zyada points. Points = kamai ×3, plus har bichhayi line pe 1, minus har share pe 2. |
| 15 | A goods story (tea / chai) | Coal was by far the biggest freight… (each look has its own goods) | (kept, digits now 0-9) | (kept) | Tea plants were found growing wild in Assam in the 1820s… | 1820s mein Assam ke jungle mein chai ke paudhe khud ugte mile, jahan Singpho log pehle se unki chai banaate the. |

## The two best

- **#9** Desi: "Sabse kam kamai Riya ki, isliye pehli baari bhi." Short, Hindi flow, and no guess at Riya's gender.
- **#5** Bangla: "পকেটে কুলোয় এমন পথ নেই।" What a player says when they're broke, not a shop notice.
