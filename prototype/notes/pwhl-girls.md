# Check #004: "Did the PWHL increase girls' hockey registration?"

Sports theme (new). Research date: Dec 6, 2026 (America/Toronto). Files: `index.html` (page, open with `?still` for no animation), `page.png` (full-page still), `graph-fragment.json` (merge into site/graph.json), `analysis.py` + `data-youth-by-member.json` + `results.json` (every computed number), `research/` (text extracted from the Hockey Canada PDFs, page images, parsers' output), `shot.py` (renders page.png).
Follows /workspace/did-it-work/card-standard.md. Nothing in /workspace/did-it-work/site was edited.

## Verdict
Badge: **UNCLEAR**. Our estimate **55%** that the league added some girls (calls at 90% / 10%). Upper bound about 13 extra girls per 100 in team provinces (about 4,700 girls), 2022-23 to 2024-25. Probably far fewer.

Why Unclear (all numbers below are sourced further down):
1. Girls' registration was already rising before the league: +9.2% in 2022-23 (88,141 to 96,217), no league yet. Hockey Québec's own biggest jump (+16.3%) was also 2022-23.
2. Team provinces (Québec, Ontario) and the other eight provinces grew the same before the league (+8.0% vs +8.7%, 2021-22 to 2022-23) and diverged after (+16.0% vs +5.2% in 2023-24, +5.9% vs +4.3% in 2024-25). That is the only point in favour of an effect.
3. BC, with no team until fall 2025, grew +15.6%, nearly Québec's +17.1%.
4. Team provinces fell 15.4% from 2019-20 to 2021-22 while BC, AB, SK, MB were flat (-0.1%), so some post-2022 growth may be a bounce-back. Against 2019-20, Ontario is only +8.6% while BC/AB/SK/MB are +22.4% (Québec +37.7%).
5. Data limits: Ontario data gaps (Hockey Canada says so), 2019-20 is on an older system and age buckets, 2020-21 has no gender split, 2018-19 added about 16,000 uncounted players.

## Design
- Measure: girls ages 7 to 17 = U9, U11, U13, U15, U18 columns, "GIRL/WOMAN" (2022-23 on) or "FEMALE" (2021-22) or "F" (2019-20) rows of Hockey Canada's player registration table by Member. U7 excluded (First Shift counted separately; in 2019-20 the U7 column includes First Shift). Adults, seniors, college, para, "other" excluded (2024-25 table set adult recreational to 0 for several Members). Hockey North excluded (parser could not read its rows in 2022-23 onward; tiny).
- Treated ("team provinces"): Québec (Montréal Victoire) = Hockey Québec; Ontario (Toronto Sceptres, Ottawa Charge) = Ontario Hockey Federation + Hockey Eastern Ontario + Hockey Northwestern Ontario.
- Comparison ("other provinces"): BC, AB, SK, MB, NB, NS, PEI, NL. Vancouver and Seattle joined in 2025-26 (after our data). Neutral-site games: Vancouver Jan 8, 2025, Québec City Jan 19, 2025, Edmonton Feb 16, 2025 (spillover worry, noted on page).
- Before = 2022-23 (last season before the June 29, 2023 announcement). 2023-24 is partly after (first game Jan 1, 2024; season count runs Jul 1 to Jun 30). 2024-25 is the first full season. 2025-26 by Member not published yet (annual report not posted as of Dec 6, 2026: https://www.hockeycanada.ca/en-ca/corporate/about/annual-reporting lists 2024-25 as newest).
- Not done: boys as a control. Québec's boys U9-U18 fall 12.3% in 2024-25 because Hockey Québec's age groups moved (Junior column up from 6,504 to 7,372, U15 down), so a girls/boys ratio is unreliable there.
- DAG: confounders (arrows into both the league and the outcome): "Girls' hockey boom already under way", "Big hockey cities". Tied: "The big push for women's hockey" (package) to "More girls-only teams and starter programs". Tray (outcome only, same everywhere): Olympics, cost of hockey, pandemic bounce-back. Leftover worry: deeper slump in Québec and Ontario.

## Numbers: girls ages 7 to 17, sums by group (computed by analysis.py)
| Group | 2019-20 | 2021-22 | 2022-23 | 2023-24 | 2024-25 |
| --- | --- | --- | --- | --- | --- |
| Québec | 4,840 | 4,677 | 5,690 | 6,075 | 6,664 |
| Ontario | 34,334 | 28,474 | 30,121 | 35,450 | 37,303 |
| British Columbia | 5,708 | 5,629 | 6,005 | 6,435 | 6,940 |
| Alberta | 7,165 | 7,333 | 8,080 | 8,618 | 8,703 |
| Sask. + Man. | 7,713 | 7,613 | 8,554 | 9,000 | 9,561 |
| Atlantic (4 provinces) | 6,193 | 8,225 | 8,674 | 8,901 | 9,156 |
| Team provinces (Québec + Ontario) | 39,174 | 33,151 | 35,811 | 41,525 | 43,967 |
| Other eight provinces | 26,779 | 28,800 | 31,313 | 32,954 | 34,360 |
| BC + AB + SK + MB only | 20,586 | 20,575 | 22,639 | 24,053 | 25,204 |

By Member (girls ages 7 to 17):
| Member | 2019-20 | 2021-22 | 2022-23 | 2023-24 | 2024-25 |
| --- | --- | --- | --- | --- | --- |
| BC Hockey | 5,708 | 5,629 | 6,005 | 6,435 | 6,940 |
| Hockey Alberta | 7,165 | 7,333 | 8,080 | 8,618 | 8,703 |
| Hockey Saskatchewan | 3,986 | 4,031 | 4,696 | 4,902 | 5,165 |
| Hockey Manitoba | 3,727 | 3,582 | 3,858 | 4,098 | 4,396 |
| Hockey Northwestern Ontario | 406 | 457 | 423 | 502 | 524 |
| Ontario Hockey Federation | 33,061 | 27,260 | 28,902 | 34,138 | 35,968 |
| Hockey Eastern Ontario | 867 | 757 | 796 | 810 | 811 |
| Hockey Québec | 4,840 | 4,677 | 5,690 | 6,075 | 6,664 |
| Hockey New Brunswick | 1,412 | 2,348 | 2,357 | 2,037 | 2,195 |
| Hockey Nova Scotia | 2,334 | 2,651 | 2,791 | 2,894 | 2,997 |
| Hockey PEI | 1,014 | 1,252 | 1,280 | 1,310 | 1,373 |
| Hockey Newfoundland and Labrador | 1,433 | 1,974 | 2,246 | 2,660 | 2,591 |

Derived (page numbers):
- Index, 2022-23 = 100: team [92.6, 100.0, 116.0, 122.8], other [92.0, 100.0, 105.2, 109.7] for 2021-22, 22-23, 23-24, 24-25.
- Growth 2021-22 to 2022-23: team 8.0%, other 8.7%.
- Growth 2022-23 to 2023-24: team 16.0%, other 5.2%. 2023-24 to 2024-25: team 5.9%, other 4.3%.
- Growth 2022-23 to 2024-25: team 22.8%, other 9.7%, gap 13.0 points. By group: {'Québec': 17.1, 'Ontario': 23.8, 'British Columbia': 15.6, 'Alberta': 7.7, 'Sask. + Man.': 11.8, 'Atlantic (4 provinces)': 5.6}.
- Extra girls if team provinces had grown like the others: 4,671 (43,967 minus 35,811 x 1.097).
- Québec vs all other provinces, 2022-23 to 2024-25: +7.4 points.
- Versus 2019-20: {'Québec': 37.7, 'Ontario': 8.6, 'British Columbia': 21.6, 'Alberta': 21.5, 'Sask. + Man.': 24.0, 'Atlantic (4 provinces)': 47.8, 'no-team ex Atlantic (BC, AB, SK, MB)': 22.4}. Drop 2019-20 to 2021-22: {'team': -15.4, 'noteam_ex_atlantic': -0.1, 'atlantic': 32.8} (Atlantic +32.8% shows 2019-20 is not comparable).
- National girls ages 7 to 17 (12 Members, no North): 61,951 (2021-22), 67,124, 74,479, 78,327 (2024-25): +8.4%, +11.0%, +5.2% a year.

National girls and women, all ages, all player categories (Hockey Canada annual reports):
| Season | Registered |
| --- | --- |
| 2008-09 | 85,308 |
| 2009-10 | 85,624 |
| 2010-11 | 85,827 |
| 2011-12 | 86,675 |
| 2012-13 | 87,230 |
| 2013-14 | 86,612 |
| 2014-15 | 87,494 |
| 2015-16 | 86,925 |
| 2016-17 | 88,541 |
| 2017-18 | 83,711 |
| 2018-19 | 102,959 |
| 2019-20 | 101,879 |
| 2021-22 | 88,141 |
| 2022-23 | 96,217 |
| 2023-24 | 108,313 |
| 2024-25 | 114,758 |
| 2025-26 | over 121,000 (news release only, up 5%) |

Page 1 numbers 88,141; 96,217; 108,313; 114,758; "almost a third" = 114,758 / 88,141 = +30.2%. 2022-23 +9.2% (96,217 / 88,141). 2023-24 +12.6%. 2024-25 +6.0% (but 2024-25 left out adult players in several Members, so partly counting).
The 2024-25 news release says "more than 115,000" women and girls; the report's table sums to 114,758 (difference not explained by Hockey Canada; we plot the table).

## Sources and where each number comes from
Hockey Canada annual reports (PDF page numbers in the PDF viewer):
- 2018-19: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2018-19-hockey-canada-annual-report-e.pdf. Registration by year, M/F by Member, 2007-08 to 2018-19: p.17. Players by age: p.18 (not used). Footnote on p.18: "Approximately 16,000 registrants previously not included in the annual report have been added in the 2018-19 data. Historical data has not been adjusted." National F 102,959.
- 2019-20: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2019-20-hockey-canada-annual-report-e.pdf. Registration by year, players, 2007-08 to 2019-20: p.20 (national F series 77,461 (2007-08), 85,308, 85,624, 85,827, 86,675, 87,230, 86,612, 87,494, 86,925, 88,541, 83,711, 102,959, 101,879 (2019-20)). Player table by Member and age (F rows, U18, U15, U13, U11, U9, U7 incl. First Shift): p.21.
- 2020-21: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2020-21-annual-report-e.pdf. p.25 player table has totals only, no gender (so the year is missing). Pilot of Hockey Canada Registry 3.0 listed in the report.
- 2021-22: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2021-22-hockey-canada-annual-report-e.pdf. Player registrations by Member, gender and age: p.24-25. National FEMALE total 88,141. Note on the page: "COVID-19 continued to have an impact on registration in some areas".
- 2022-23: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2022-23-hockey-canada-annual-report-e.pdf. p.28-29. National GIRL/WOMAN 96,217 (total 550,137).
- 2023-24: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2023-24-hockey-canada-annual-report-e.pdf. p.23-24. National GIRL/WOMAN 108,313 (total 589,012). Hockey Canada says 108,313 was 19.9% of players.
- 2024-25: https://cdn.hockeycanada.ca/hockey-canada/Corporate/About/Downloads/2024-25-hockey-canada-annual-report-e.pdf. p.20-21. National GIRL/WOMAN 114,758 (total 603,149).
- Hockey Canada news release, June 30, 2025: https://www.hockeycanada.ca/en-ca/news/player-registration-grows-2025-corp (115,000+ women and girls, +30% since 2022, boys and men +12%, 603,000+ players).
- Hockey Canada news release, June 30, 2026: http://www.hockeycanada.ca/en-ca/news/player-registration-grows-2026-corp (121,000+ women and girls, +5%, 615,000+ players, 4,002 girls in First Shift). Also https://thehockeynews.com/womens/other-news/121-000-women-and-girls-playing-hockey-in-canada-a-new-record
- Hockey Canada, Rise as One (data gaps "especially with the Ontario Women's Hockey Association"; 2024-25 detail, Vision 2030 of 170,000): https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Female/Downloads/rise-as-one-e.pdf
- Hockey Canada, Building the future of women's and girls' hockey (108,313 players, 19.9%; Ontario about 45% of them): https://cdn.hockeycanada.ca/hockey-canada/Hockey-Programs/Female/Downloads/womens-and-girls-paper-e.pdf
- CBC News, Jan 29, 2026, headline "Girls hockey in Ontario is at an all-time high, and the PWHL is helping"; OWHA 41,019 in 2024-25; coach quotes ("It's absolutely exploding, especially with the PWHL coming up", "I think it's affected it"): https://www.cbc.ca/news/canada/windsor/girls-hockey-ontario-popularity-pwhl-windsor-essex-women-9.7064148
- Radio-Canada, Jan 15, 2026 (page says "Publié le 15 janvier"): Hockey Québec +11.4% a year, teams 114 to 242; Cathy Poirier (Rocher-Percé): "Les jeunes filles ont maintenant la possibilité de rêver devenir une Marie-Philip Poulin ou une Ann-Renée Desbiens": https://ici.radio-canada.ca/nouvelle/2220799/hockey-femme-filles-region-ligue
- Noovo Info (translation of CTV), Feb 19, 2026: Hockey Québec 6,072 girls (2021-22) to 9,342 (2025-26), +11.4% a year, biggest rise +16.3% in 2022-23, teams 114 to 242, PWHL credited "in part", Olympic years bigger: https://www.noovo.info/nouvelles/sport/article/le-hockey-feminin-en-plein-essor-au-quebec/ ; original https://www.ctvnews.ca/montreal/article/girls-hockey-surges-in-quebec/ (page text did not load for us; numbers also on Hockey Québec's LinkedIn post https://fr.linkedin.com/posts/hockey-quebec_le-hockey-f%C3%A9minin-continue-de-prendre-de-activity-7436387768311910400-_zcw )
- Noovo Info, May 21, 2026, Karell Émard: https://www.noovo.info/nouvelles/sport/article/limpact-du-triomphe-de-la-victoire-de-montreal-sur-le-hockey-feminin-au-quebec/ (not quoted on page)
- La Presse, Aug 19, 2026, camp d'été: girl watching the Victoire in her basement; Hockey Québec preliminary 6,500 girls on a team vs 6,100 a year earlier at this date: https://www.lapresse.ca/sports/hockey/2026-08-19/victoire-de-montreal/franc-succes-pour-le-camp-d-ete.php
- PWHL Takeover Tour, Nov 18, 2024 (Vancouver Jan 8, Québec City Jan 19, Edmonton Feb 16, 2025): https://www.thepwhl.com/en/news/2024/november/18/pwhl-heads-to-new-cities-in-takeover-tour-of-neutral-site-games . League launched Jan 1, 2024, six teams Boston, Minnesota, Montréal, New York, Ottawa, Toronto (same page). Formed June 2023 and first game Jan 1, 2024 (Wikipedia: https://en.wikipedia.org/wiki/Professional_Women%27s_Hockey_League; the June 29, 2023 date is from memory of the press release, https://www.prnewswire.com/news-releases/professional-womens-hockey-league-pwhl-sets-foundation-for-inaugural-season-301912598.html, not re-opened). Vancouver and Seattle expansion teams for 2025-26 (NHL.com, announced April 30, 2025): https://www.nhl.com/news/pwhl-notebook-expansion-teams-announced-for-vancouver-and-seattle-april-30
- RBC, $4,478 a year and $933 registration, a scenario for a competitive (AA/AAA) player in Toronto leagues: https://www.rbcroyalbank.com/en-ca/my-money-matters/life-events/finances-and-relationships/parenthood/where-did-my-money-go-the-financial-reality-of-raising-a-hockey-player-in-canada/
- Olympic gold, Feb 17, 2022: https://olympic.ca/2022/02/17/team-canada-wins-womens-hockey-gold-at-beijing-2022/
- USA Hockey (not used on page, context): girls and women 91,254 (2022-23), 93,610 (2023-24), 98,394 (2024-25, +5.11%): https://thehockeynews.com/womens/other-news/girls-hockey-in-north-america-hit-new-record-numbers and https://soundofhockey.com/2025/06/11/usa-hockey-membership-report-2024-25-season/ . US numbers not used as a comparison: US teams (Boston, Minnesota, New York) started the same day, and a Canada vs US comparison would not add a clean "no league" group.
- Careful studies: Reilly and Rodriguez, SSRN, WNBA and high school basketball (1.2 to 2.1 players per school; SSRN blocked our fetch with a 403, so figures are from the abstract as returned by search, please re-check): https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4814099 . Ishigami (2019), Japan 2011 Women's World Cup, "no quantitative evidence supporting the role-modelling effect" (abstract read): https://www.tandfonline.com/doi/full/10.1080/19406940.2019.1581650

## Things to verify before publishing
- SSRN abstract numbers (1.2 to 2.1) and the PWHL announcement date (June 29, 2023).
- Hockey Canada's report figures for Hockey North rows (not read).
- Ontario girls counts: OHF + HEO + NWO versus the OWHA's own series (OWHA 41,019 in 2024-25 vs OHF's 50,009 all categories, 43,193 ages 7 to 17).
- Whether Hockey Canada's 2025-26 annual report (by Member) is out; rerun analysis.py with that year, then Vancouver/BC becomes treated.
- Rounded "1 in 3" on the hero is all-ages: 88,141 to 114,758 (+30%).

## Caveats the page states
2022-23 baseline, one before-pair only; 2019-20 unreliable; Ontario data gaps; U7 and adults excluded; Hockey Québec's own counts differ in definition from Hockey Canada's tables (6,072 vs table 6,044 all categories in 2021-22).
