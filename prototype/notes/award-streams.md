# Check #005, Music: Does winning a music award (Félix, Juno) boost an artist's streams?

Built Dec 6, 2026. Verdict: **Unclear, leans no**. Our estimate that a win gives a lasting boost: **25%** (judgement call; calls are made at 10% or 90%).
Main page: `index.html` (standalone; open it directly). Still: `still.png` (top of page), `stills/` (full page and each chart). Merge file: `graph-fragment.json`.
Code and raw data: `data/` (scripts below). To rebuild the page: `python3 build_page.py`. For static charts with no animation open `index.html#still`.

## What was tested (set before looking at results)

- Contest = one category in one gala year. One winner against nominees in the same category who won **nothing else that night** ("clean losers"). Winners who won several categories appear once per category.
- Outcome = monthly Wikipedia page views of the artist (proxy for attention, NOT streams). English Wikipedia for Juno, French Wikipedia for Félix. Metric: Wikimedia REST API, per-article, `all-access`, agent `user`, monthly.
- Windows (month 0 = the month of the gala): before = months -9 to -4 (mean). After = months 1 to 6 (mean). Month 0 reported separately (gala spike). Months -3 to -1 skipped (nominations announced).
- Effect per contest = ln(after/before) of the winner minus the mean ln(after/before) of the clean losers. Reported as the average over contests, shown as %, so "+5%" means the winner's visits grew 5% more than the typical loser's.
- Skip pages under 300 views a month in the before window (noise). Skip contests with no winner or fewer than 2 clean losers with data.
- Plausible range ("90% range") = 5th to 95th percentile of 4,000 resamples of whole galas (cluster bootstrap, so one night's contests stay together). `perm p` = share of 5,000 random "who is the winner" shuffles inside each contest that gave an average at least as big.
- Fake test (placebo): the same method with the gala moved 12 months earlier. If winners already pulled ahead then, trophy-vs-no-trophy is not the only difference.

## Funnel

- Galas: Juno [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]; Félix [2020, 2021, 2022, 2023, 2024, 2025] (42e to 47e). Félix 2018 and 2019 (40e, 41e) skipped: the French Wikipedia tables there do not parse the same way.
- Entries kept after category filter: 1186. Winners listed: 227. No Wikipedia article found: 35. Nominees who also won another category that night (dropped as losers): 123.
- Contests used (main window): **169** = 142 distinct winner-category-years against 536 nominee rows. Per gala: {'Felix 2020': 3, 'Felix 2021': 2, 'Felix 2022': 5, 'Felix 2023': 6, 'Felix 2024': 5, 'Felix 2025': 5, 'Juno 2018': 14, 'Juno 2019': 18, 'Juno 2020': 17, 'Juno 2021': 18, 'Juno 2022': 13, 'Juno 2023': 16, 'Juno 2024': 14, 'Juno 2025': 15, 'Juno 2026': 18}.
- Median winner baseline (before window): 7,446 views a month.
- Single-contest spread of the effect: 10th to 90th percentile -47% to +120%, min -87%, max +751%.
- Sensitivity note: a first run, before fixing a table-parsing gap (single-cell category tables such as Rock Album 2025 and 2026, Rap Recording 2018 to 2020, and the South Asian and Latin categories were wrongly handled), gave 164 contests and +1.9% (range -3.4% to +8.0%). The fixed run gives +4.9%. Small differences are not stable.

## Results (Wikipedia page views, winner vs clean losers)

| Window | Contests | Average gap | Median gap | 90% range | Winner beat losers' typical | perm p |
|---|---|---|---|---|---|---|
| Gala month (month 0) | 169 | +33.4% | +24.9% | +15.3% to +58.6% | 109 of 169 | 0.000 |
|   Juno only | 143 | +23.9% | +15.5% | +6.9% to +47.6% | 87 of 143 | 0.000 |
|   Félix only | 26 | +100.2% | +73.3% | +46.7% to +155.0% | 22 of 26 | 0.000 |
| Months 1 to 3 after | 169 | +5.6% | +5.4% | -2.2% to +14.2% | 89 of 169 | 0.185 |
| **Months 1 to 6 after (main, set in advance)** | 169 | +4.9% | +1.4% | -0.8% to +11.0% | 86 of 169 | 0.226 |
|   Juno only | 143 | +4.5% | -0.0% | -1.5% to +10.9% | 71 of 143 | 0.296 |
|   Félix only | 26 | +7.0% | +11.9% | -8.2% to +25.9% | 15 of 26 | 0.546 |
| Months 7 to 12 after | 151 | -3.2% | -7.0% | -10.8% to +5.9% | 64 of 151 | 0.531 |
| FAKE gala, 12 months too early (check) | 135 | +26.4% | +19.7% | +14.4% to +41.4% | 86 of 135 | 0.000 |
| Main window, only contests with similar pre-trend (fake gap under 15%) | 34 | -0.4% | -10.7% | -9.4% to +8.8% | 11 of 34 | 0.957 |
| Main window, without 2020 and 2021 galas | 129 | +5.4% | +4.6% | -1.2% to +12.2% | 68 of 129 | 0.251 |
| Hint: new-artist prizes | 9 | +65.7% | +30.7% | +2.7% to +154.7% | 7 of 9 | 0.034 |
| Hint: Artist/Group of the Year, Félix artist/group | 30 | +10.7% | +13.9% | -0.8% to +24.5% | 19 of 30 | 0.317 |
| Hint: album and song prizes | 130 | +0.4% | -2.3% | -6.2% to +7.8% | 60 of 130 | 0.932 |
| Hint: winners under median baseline | 84 | +9.7% | +5.6% | +0.1% to +19.6% | 46 of 84 | 0.109 |
| Hint: winners at or over median baseline | 85 | +0.3% | -1.9% | -9.1% to +11.0% | 40 of 85 | 0.957 |

Gala-month line chart (geometric mean of each artist's visits that month / own before-mean): month 0 winners 125%, losers 94%. Month 6: winners 75%, losers 75%. Month 12: winners 76%, losers 74%. Full series in `data/results.json` key `traj` (rows are [month, mean ln ratio, number of artists]).

### Worked example (chart A, Tate McRae)
Juno 2025, Artist of the Year (nominees who won nothing else that night):
- Tate McRae (winner): 202,103 to 265,287 visits a month = +31%
- Kaytranada: 31,687 to 23,456 = -26%
- Shawn Mendes: 138,175 to 92,476 = -33%
- The Weeknd: 210,595 to 246,433 = +17%
- others' typical change -17%, winner minus others = +57.4%

Juno 2026, Artist of the Year:
- Tate McRae (winner): 263,954 to 111,533 visits a month = -58%
- Justin Bieber: 305,929 to 335,921 = +10%
- The Weeknd: 218,556 to 159,750 = -27%
- others' typical change -10%, winner minus others = -52.8%

## Spotify check (real listeners, superstars only)

Source: kworb.net "Spotify - Top Artists by Monthly Listeners" (top 2,500 artists only, cut-off about 4.5 million listeners), read from 53 monthly Internet Archive snapshots (202208 to 202612). Snapshot list: https://web.archive.org/cdx/search/cdx?url=kworb.net/spotify/listeners.html&output=json&collapse=timestamp:6 . Each snapshot URL looks like https://web.archive.org/web/20240401120402/https://kworb.net/spotify/listeners.html . Raw parsed rows: `data/kworb/snap_YYYYMM.json`.
Before = mean of snapshots 3 to 1 months before the gala month. After = mean of snapshots 2 to 4 months after. Needs the artist in all six snapshots (so only artists above the cut-off). Names matched by normalised name (see `data/streams.py`).
Winners with data: 7 winner-gala pairs, all Junos. Average gap +10.0%, median +9.6%, 4 of 7 beat rivals. Window 1 to 3 months after: average +14.4%. Window 5 to 7 months after: average +4.7%. Fake gala 12 months early (only 4 winners possible): average -5.0%.

| Winner | Gala | Categories won in the contests | Listeners before | Listeners after | Gap vs clean losers | Nominees who lost used |
|---|---|---|---|---|---|---|
| The Weeknd | Juno 2023 | Artist of the Year, Album of the Year, Pop Album of the Year, Single of the Year | 88.72 M | 107.16 M | +15.6% | Alessia Cara, Ali Gatie, Carly Rae Jepsen, Lauren Spencer-Smith, Nav (rapper), Shawn Mendes, Tate McRae |
| Kaytranada | Juno 2023 | Rap Single of the Year | 5.13 M | 8.55 M | +37.2% | Freddie Dredd, Nav (rapper) |
| Tate McRae | Juno 2024 | Artist of the Year | 54.54 M | 48.31 M | -1.6% | Lauren Spencer-Smith, Shania Twain |
| New West (band) | Juno 2024 | Breakthrough Group of the Year | 13.62 M | 12.55 M | +9.6% | Men I Trust |
| Tate McRae | Juno 2025 | Artist of the Year, Pop Album of the Year, Single of the Year | 39.99 M | 53.36 M | +37.2% | Karan Aujla, Kaytranada, Shawn Mendes, The Weeknd |
| Tate McRae | Juno 2026 | Artist of the Year, Album of the Year, Pop Album of the Year, Single of the Year | 52.61 M | 44.67 M | -21.0% | Justin Bieber, Nelly Furtado, The Weeknd |
| Daniel Caesar | Juno 2026 | Contemporary R&B/Soul Recording of the Year | 39.94 M | 43.09 M | -6.7% | Jessie Reyez, Majid Jordan |

Félix: no winner or loser with data (cut-off excludes most Québec artists).

## External evidence and claims (all opened Dec 6, 2026 unless noted)

1. The claim. Journal de Québec, "Impact significatif: plus de 25 000 nouveaux auditeurs pour Lou-Adriane Cassidy sur Spotify après ses 12 Félix au Gala de l'ADISQ", Cédric Bélanger, Nov 20, 2025: "Au moins 25 000 personnes ont écouté pour la première fois la musique de Lou-Adriane Cassidy sur Spotify dans les 24 heures qui ont suivi" the gala of Nov 9; quote «L'impact est significatif» by Emilie Darveau (Bravo Musique); average 9 listens per new listener; 10 times more tickets the week after; manager says "rien de tout cela n'est magique". Also Klô Pelgag +50% daily listening after 13 Félix in 2021. https://www.journaldequebec.com/2025/11/20/impact-significatif--plus-de-25-000-nouveaux-auditeurs-pour-lou-adriane-cassidy-sur-spotify-apres-ses-12-felix-a-ladisq
2. The claim. Nielsen Music numbers for the 2017 Junos, weekend of Mar 31 to Apr 2 vs Mar 24 to 26: Dallas Smith +19%, Shawn Mendes +17%, July Talk +18%, Strumbellas +47%, Ruth B +35%, Bryan Adams +24%, Leonard Cohen album +46%, Alessia Cara +24%, Billy Talent +31%. "Other than the Leonard Cohen album, each song in the above list was performed by the artist." Mathew Kahansky on Alan Cross's site, Apr 6, 2017. https://www.ajournalofmusicalthings.com/junos-matter-statistics-2017/
3. Luminate, day-over-day, Monday after the 2025 Grammys: Doechii +187% ODA streaming (+5.9 million), after she performed and won Best Rap Album. https://luminatedata.com/blog/music-with-a-mission-the-grammys-raises-9-million-for-la-fire-relief/ . Billboard, same weekend (Jan 26 vs Feb 3 Mondays): Doechii catalog 2.84 M to 8.01 M daily streams (+182%); Charli XCX "Von Dutch" +130% after performing. https://www.billboard.com/music/chart-beat/grammy-gains-2025-beyonce-doechii-chappell-roan-1235893499/
4. ADISQ, Règlements 2026, "Nomination - Album Succès populaire": 25% sales, 75% streams. Albums in other categories: jury 75 points, sales 12.5, streams 12.5. https://www.adisq.com/wp-content/uploads/2026/02/1Regl2026VF.pdf (seen in a search excerpt of the PDF; the PDF itself was not opened in full).
5. Negro, Kovács, Carroll (2022), "What's Next? Artists' Music after Grammy Awards", American Sociological Review 87(4): 644-674, Table 7, model 7.1: Grammy nomination +21.8 chart positions (peak Billboard 200), Grammy win +27.3; F-test on the extra five positions p = .59. https://journals.sagepub.com/doi/10.1177/00031224221103257 ; open copy https://gwern.net/doc/psychology/novelty/2022-negro.pdf (numbers read from the open copy's text via search excerpt).
6. Winner and nominee lists: en.wikipedia.org "Juno Awards of 2018" ... "Juno Awards of 2026" (wikitext via the MediaWiki API); fr.wikipedia.org "42e gala des prix Félix" ... "47e gala des prix Félix". Dates used: Juno 2018-03-25, 2019-03-17, 2020-06-29 (online, ceremony cancelled), 2021-06-06, 2022-05-15, 2023-03-13, 2024-03-24, 2025-03-30, 2026-03-29. Félix 2020-10-30, 2021-11-07, 2022-11-06, 2023-11-05, 2024-11-03, 2025-11-09. Example: https://en.wikipedia.org/wiki/Juno_Awards_of_2025 and https://fr.wikipedia.org/wiki/46e_gala_des_prix_Félix . Raw pages saved in `data/juno*.json` and `data/felix*.json`. Category list per gala as parsed: `data/entries_raw.json`.
7. Zuzana Jurkovičová (2014), "The influence of awards on the demand for recorded music", Erasmus University master's thesis, US nominees 2008 to 2013: abstract: "a nomination or winning a prize has a weak positive effect on successive chart performance" (opened the PDF, read the abstract; a student thesis, not peer reviewed). https://thesis.eur.nl/pub/18003/Jurkovicova.pdf
8. Page views: https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/{lang}.wikipedia/all-access/user/{Title}/monthly/20150701/20261130 . Titles resolved through redirects with the MediaWiki API. Saved: `data/pageviews.json`, `data/resolved.json`.
9. La Presse, Alain de Repentigny, "Le gala de l'ADISQ, un gala qui a toujours de l'impact", Nov 2010: Félix winners' disc sales +125% on average the month after the 2009 gala; producer Céline Laberge: an artist selling 100 a week sells double for each of the four weeks after; she also says sales rise as soon as nominations are announced (about Sept 15). https://www.lapresse.ca/arts/dossiers/gala-de-ladisq-2016/201011/05/01-4339791-le-gala-de-ladisq-un-gala-qui-a-toujours-de-limpact.php (search excerpt).
10. kworb.net: https://kworb.net/spotify/listeners.html (see Spotify check).

## Proxies and gaps, plainly

- Wikipedia visits are not streams. They track curiosity, and can move for reasons unrelated to music (a death, a scandal, a film).
- Winning can change who edits and links a page, and Google shows Wikipedia boxes for award news. Both can add visits that are not listening.
- Not used: Google Trends (not pulled), Spotify charts (charts.spotify.com needs a sign-in), Billboard Canada and Luminate charts (paywalled or no history), chartmasters (not fetched). kworb has current Spotify monthly listeners only; history came from Internet Archive snapshots, top 2,500 artists only.
- Félix coverage is thin: French Wikipedia only lists the main prizes (and some pages list fewer genre albums), so 26 of 169 contests are Félix.
- 2020 Juno: no ceremony (cancelled), winners announced Jun 29, 2020. 2020 and 2021 galas ran in the pandemic. Result without them: +5.4% (-1.2% to +12.2%).
- The nomination announcement and the gala sometimes fall in the same or adjacent months. All nominees get the nomination bump equally.
- What would settle it: daily streams by artist for winners and nominees (Luminate, label Spotify for Artists dashboards) plus exact nomination dates; rerun the same design on streams.

## Why the estimate is 25%

Start 50%. Down: no clear lasting gap in a 169-contest attention test (+4.9%, range -0.8% to +11.0%, one in five random shuffles gives something as big); the gap is only +5.6% in months 1 to 3 and -3.2% in months 7 to 12; the Grammy study finds most lift comes from being nominated. Up/held above 10%: the proxy is attention, not streams; winners were already pulling ahead (fake test +26.4%), which can hide a small real effect; seven superstar winners on Spotify averaged +10% (too few, swings from -21% to +37%, window-sensitive: +4.7% at months 5 to 7); a small effect for less-known artists is plausible (hint only: +9.7% for winners under the median size, range +0.1% to +19.6%).

## Files

- `index.html`: page. `src/` (page.css, charts.js, doodle.js copied from site/assets). `build_page.py` builds the page from `data/results.json`. `make_notes.py` rewrote this file.
- `data/parse_juno.py`, `parse_felix.py`, `build_events.py` (lists), `fetch_pv.py` (pageviews), `analyze.py`, `extras.py`, `final_numbers.py` (Wikipedia analysis), `kworb/dl.py`, `streams.py`, `streams_final.py` (Spotify check). Results: `data/results.json`.
- `stills/`: `still-full.png` and `chart-*.png`. `still.png`: top of the page.
