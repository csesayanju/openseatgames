# Emberdeep words: before and after

A quick check of the rewrite, following `docs/WORDS.md`. **Riya** stands for any player's name. "(English)" means the
look showed the English line unchanged. Bangla (রানিগঞ্জ) needed the approved choices: রাউন্ড, চাল, টা / টো / টে,
0-9 digits (1774, not ১৭৭৪), ফল and আরেকবার. Desi (Golconda) had its card names and stories but the rest of the board was
English, because the board never ran the Desi rewording at all; `view.js` now does (a one-line hook that picks which
words to show), and every line is Hinglish, with a rules card and slides.

Desi log lines use **ko** and **ki** ("Riya ko Panna mila", "Riya ki tokri gayi") so they never guess a player's gender.

| # | Where | English | Bangla before | Bangla after | Desi before | Desi after |
|---|---|---|---|---|---|---|
| 1 | Game name and gems | Emberdeep · Quartz, Amber, Jade, Sapphire, Ruby | রানিগঞ্জ · কয়লা, কড়ি, রুপোর টাকা, সোনার মোহর, হীরে | (kept) | Golconda · Sphatik, Pukhraj, Panna, Neelam, Heera | (kept) |
| 2 | Status | Your turn to dig | তোমার খোঁড়ার দান | তোমার দান, খোঁড়ো | (English) | Tumhari baari, khodo |
| 3 | Buttons | Dig · Haul out · bank 7 · Peek (2 left) | খোঁড়ো · ঝুড়ি তোলো · জমা 7 · উঁকি দাও (2টি বাকি) | খোঁড়ো · ঝুড়ি তোলো · জমা 7 · উঁকি দাও (2টা বাকি) | (English) | Khodo · Tokri upar · 7 jama · Jhaanko (2 baaki) |
| 4 | Log | **Riya** found Jade (3 +2 deep). | **Riya** রুপোর টাকা পেল (3, গভীরে +2)। | (kept) | **Riya** found Panna (3 +2 deep). | **Riya** ko Panna mila (3, gehraai ka +2). |
| 5 | Log | **Riya** hit 2 cracks: 3 of 4. | **Riya** খুঁড়তেই 2টি ফাটল দেখা দিল: মোট 3/4। | **Riya** খুঁড়তেই 2টে ফাটল দেখা দিল: মোট 3/4। | (English) | **Riya** ko 2 daraarein mili: ab 3/4. |
| 6 | Log, cave-in | Cave-in! **Riya** lost an empty cart. | ধস নামল! **Riya** খালি ঝুড়ি ফেলে কোনোমতে প্রাণে বাঁচল। | ধস নামল! **Riya** কিছু হারায়নি, ঝুড়ি খালিই ছিল। | Mitti dhans gayi! **Riya** lost an empty tokri. | Mitti dhans gayi! **Riya** ka kuch nahi gaya, tokri khaali thi. |
| 7 | Log, cave-in | Cave-in! **Riya** lost a cart worth 7. | ধস নামল! **Riya** 7 দামের ধনভরা ঝুড়ি হারাল। | ধস নামল! **Riya** 7 দামের ধনভরা ঝুড়ি খোয়াল। | Mitti dhans gayi! **Riya** lost a tokri worth 7. | Mitti dhans gayi! **Riya** ki tokri gayi, 7 ke ratan samet. |
| 8 | Odds | Next card: 34% chance of a cave-in. | পরের তাস: 34% ধসের ভয়। | (kept) | Next card: 34% chance of a collapse. | Agla patta: 34% dhasaan ka chance. |
| 9 | Lantern | Your lantern shows the next card means a cave-in. Haul out! | লণ্ঠনের আলোয় দেখা যাচ্ছে, পরের তাসেই ধস! ঝুড়ি তোলো! | (kept) | Your lalten shows the next card means a collapse. Haul out! | Lalten ki roshni mein dikha: agle patte pe dhasaan! Tokri upar karo! |
| 10 | Someone's turn | Watch their cart, and hope for a cave-in. | ওর ঝুড়ির দিকে চোখ রাখো, আর মনে মনে চাও যেন ধস নামে। | (kept) | Watch their tokri, and hope for a collapse. | Unki tokri pe nazar rakho, aur dua karo ki dhasaan ho jaaye. |
| 11 | Last round | **Riya** reached 60! The round is finished, then the mine closes. | **Riya** 60 ছুঁয়ে ফেলল! এই দফা শেষ হলেই খাদ বন্ধ। | **Riya** 60 ছুঁয়ে ফেলল! এই রাউন্ড শেষ হলেই খাদ বন্ধ। | (English) | **Riya** ne 60 chhoo liya! Yeh round poora hote hi khadaan band. |
| 12 | Results note | Gems banked after 7 rounds. | 7 দফা শেষে কার কত ধন জমা। | 7 রাউন্ড শেষে কার কত ধন জমা। | (English) | 7 round ke baad kiske kitne ratan jama. |
| 13 | Error | Unknown move. | এই দান চলে না। | এই চাল চলবে না। | (English) | Yeh chaal nahi chalegi. |
| 14 | Story | (the prologue) | … ১৭৭৪ সালে ইস্ট ইন্ডিয়া কোম্পানির … | … 1774 সালে ইস্ট ইন্ডিয়া কোম্পানির … | For hundreds of years the richest diamond pits … | Sainkdon saal tak duniya ki sabse ameer heere ki khadaanein Krishna nadi ke kinare bajri mein khodi gayin … |
