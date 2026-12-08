# Final Report (Milestone 4): D3 Visualizations, Findings and Recommendations

**Team cyro (Team 3)**, CS-GY 6313 B Information Visualization, Fall 2026
Praneeth Yashovardhan Kadem (pk3206) · Bhavana Peruri (bp2847) · Likhith Vardhan Goruputi (lvg8030)

**Project:** Congestion Pricing in New York City: What Changed After the Toll?

> **The interactive version of this report is [`milestone4/index.html`](index.html).** It contains all D3 visualizations with
> hover tooltips, toggles, brushing, linked views, a sortable data table under every chart, and the same text as below. This Markdown
> file repeats the text with static screenshots so it can be read directly on GitHub. Milestone 2 (`report/`) and Milestone 3
> (`milestone3/`) are kept unchanged.

## How to run the visualizations

The page loads CSV files with `fetch`, so it must be served over HTTP; opening `index.html` by double-clicking (`file://`) will not work.
D3 v7 is bundled in the repository (`milestone3/vendor/`, shared by both pages), so no install and no internet connection is needed.

```bash
git clone https://github.com/likhith2366/cyro.git
cd cyro                      # serve from the repository ROOT (the page reads ../data/processed/)
python3 -m http.server 8000  # any static web server works
```

Open **http://localhost:8000/milestone4/** in Chrome, Firefox, Edge or Safari.

If GitHub Pages is turned on for the repository (Settings → Pages → Deploy from branch `main`, folder `/ (root)`), the same page is
available at `https://likhith2366.github.io/cyro/milestone4/` with no setup at all.

A PDF print of the page is in [`Team_cyro_Final_Report.pdf`](Team_cyro_Final_Report.pdf).

## Files

| Path | What it is |
|---|---|
| `milestone4/index.html` | The interactive report (overview, data, Q1–Q8, conclusion, limitations, changes, team, AI use) |
| `milestone4/js/common.js` | Shared helpers: colors, tooltip, legends, maps, data-table view |
| `milestone4/js/q1.js` … `q8.js` | One D3 file per domain question |
| `milestone4/css/style.css` | Page, chart, mobile and print styles |
| `milestone3/data/*.geojson` | Map boundaries (2020 NTAs, zone outline), built by `scripts/m3_build_geo.py`; shared with Milestone 3 |
| `milestone3/vendor/d3.v7.min.js` | D3 v7 (local copy); shared with Milestone 3 |
| `milestone4/screenshots/` | Images used in this README |
| `data/processed/*.csv` | Input tables from the Milestone 2 pipeline (Pipeline B), unchanged |

## Introduction

On **January 5, 2025**, New York became the first U.S. city to charge drivers for entering its core. Most vehicles that enter Manhattan at
or below 60th Street, the **Congestion Relief Zone**, pay a toll: $9 for a car at peak times (5 a.m.–9 p.m. on weekdays, 9 a.m.–9 p.m. on
weekends) and less overnight. Two roads inside the zone, the **FDR Drive** and the **West Side Highway**, are not tolled.

The toll has been argued about loudly: supporters point to faster, safer streets and new transit money, critics say it burdens commuters
from the outer boroughs and New Jersey. Our project lets a reader look at the public evidence directly, using MTA, NYPD, Citi Bike and NYC
Planning data. The eight questions move from **who still drives in** (Q1–Q3), to **whether the streets changed** (Q4–Q5), **where trips
went** (Q6), **whether it got safer** (Q7) and finally **which neighborhoods gained or paid** (Q8). Because 2025 also brought
return-to-office changes, weather and construction, we always compare the zone with the ring just outside it (within 2 km) and with the
rest of the city, and we describe differences as associations, not proof that the toll caused them.

![Overview of the eight answers](screenshots/overview.png)

## Data

All data is public. We downloaded it through the Socrata API, aggregated it with Python scripts in `scripts/` (Pipeline B; the commands to rerun it are in the repository [README](../README.md#how-to-run)), and every chart reads the resulting tables in `data/processed/`. The tables were extracted on **November 2, 2026**.

| Dataset | Publisher | Coverage used | Used in |
|---|---|---|---|
| [Congestion Relief Zone Vehicle Entries](https://data.ny.gov/d/t6yz-b64h) | MTA | Jan 5, 2025 – Oct 2026; entries by entry point, hour, vehicle class, tolled vs. untolled roadway | Q1, Q2, Q3 |
| [Bridges and Tunnels Hourly Crossings](https://data.ny.gov/d/ebfx-2m7v) | MTA | 2024–2025, Manhattan-bound, Hugh L. Carey and Queens Midtown tunnels | Q2 (before vs. after) |
| [CBD Taxi and For-Hire Vehicle Speeds](https://data.ny.gov/d/6p29-6xqn) | MTA / NYC TLC | Oct 2019 – Aug 2025, monthly, three areas | Q4, Q5, Q8 |
| [Motor Vehicle Collisions – Crashes](https://data.cityofnewyork.us/d/h9gi-nx95) | NYPD | Jan 2023 – Sep 2026, crashes with coordinates | Q5, Q7, Q8 |
| Subway Hourly Ridership ([2020–2024](https://data.ny.gov/d/wujg-7c2s), [2025+](https://data.ny.gov/d/5wq4-mkjj)) | MTA | Jan 2024 – Sep 2026, fare entries per station | Q6, Q8 |
| Subway Origin-Destination Ridership Estimates ([2024](https://data.ny.gov/d/jsu2-fbtj), [2025](https://data.ny.gov/d/y2qv-fytt)) | MTA | October 2024 and October 2025, weekday trips into the zone | Q6 |
| [Citi Bike System Data](https://citibikenyc.com/system-data) | Citi Bike / Lyft | October 2024 and October 2025, trips ending in the zone | Q6, Q8 |
| [2020 Neighborhood Tabulation Areas](https://data.cityofnewyork.us/d/9nt8-h7nd) | NYC Planning | Neighborhood boundaries | Maps, Q5, Q6, Q8 |

**Areas.** Every location is labelled *inside the zone*, *adjacent* (outside it but within 2 km of our zone outline) or *rest of NYC*. Comparisons always use the same calendar months in each year, and partial months are dropped. Detailed processing notes for each question are in its "Methods and caveats" panel and in the repository README.

## Q1. When and where do vehicles enter the zone on a typical weekday, and which entry points are the busiest?

> **In short:** about 496,000 tolled entries a weekday, with East 60th St alone taking 15%. Entries build from a 2 a.m. low to an 8 a.m. peak and stay high until evening.

**Average weekday entries by entry point and hour**

![Average weekday entries by entry point and hour](screenshots/q1.png)

*Data: MTA Congestion Relief Zone Vehicle Entries, average over 452 non-holiday weekdays from Jan 5, 2025 to Oct 23, 2026 (`q1_weekday_profile.csv`).*

**D3 code:** [`milestone4/js/q1.js`](js/q1.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

The heatmap has one row per entry point (sorted by daily volume) and one column per hour; darker cells mean more vehicles. The bars on the right give each entry point's daily total, and the line chart below compares the selected entry point's hourly profile with the average of all twelve.

**East 60th St** is by far the busiest entry (about 76,000 a day), followed by the FDR Drive, the West Side Highway, the Queens Midtown Tunnel and the Lincoln Tunnel (43,000–52,000 each). Across all points traffic is lowest around **2 a.m.** (about 5,600 entries an hour) and highest at **8 a.m.** (about 31,000). The tunnels from New Jersey and Brooklyn have a sharp morning peak, while East 60th St stays high from late morning into the evening. Switching to **excluded-roadway entries** shows that untolled traffic is concentrated at four points: the FDR Drive (≈29,500 a day), the Brooklyn Bridge (≈20,000), the Hugh L. Carey Tunnel (≈10,200) and the West Side Highway (≈5,300).

### Answer

On a typical weekday about half a million tolled vehicles enter the zone. Entry is concentrated at the northern boundary (East 60th St, FDR Drive, West Side Highway) and the Queens Midtown and Lincoln tunnels. Commuter crossings from New Jersey and Brooklyn drive a sharp 7–9 a.m. peak, while the 60th Street entries carry steady traffic through the middle of the day. Untolled traffic exists at only four entry points, which is the starting point for Q3.

<details><summary>Methods and caveats</summary>

Federal holidays are excluded from the 452-day denominator. The MTA applies the same 5 a.m.–9 p.m. peak window on a holiday weekday as on any other weekday, so the *peak* and *overnight* labels used in Q2 and Q3 are unaffected by this choice. The processed table covers weekdays only, which is why the weekday/weekend toggle from our Milestone 2 sketch became the tolled/untolled toggle.

</details>

## Q2. How has the number of entries changed since the toll started, and is the change different by vehicle class or for peak vs. overnight?

> **In short:** entries kept falling in the toll's second year, mostly private cars (−8% at peak) and trucks (−25% for multi-unit), while taxis and ride-hail stayed flat. Before vs. after, the two tunnels we can compare carried 1–3% fewer vehicles in 2025.

**Since the toll: weekly entries by vehicle class, peak vs. overnight**

![Since the toll: weekly entries by vehicle class, peak vs. overnight](screenshots/q2.png)

*Data: MTA CRZ Vehicle Entries, weekly sums by vehicle class and toll period, weeks starting Jan 5, 2025 – Sep 27, 2026 (`q2_weekly_by_class.csv`). Each panel has its own y-axis because volumes differ by 100×.*

**Before vs. after: Manhattan-bound tunnel crossings, each 2025 month vs. the same month of 2024**

![Before vs. after: Manhattan-bound tunnel crossings, each 2025 month vs. the same month of 2024](screenshots/q2-bt.png)

*Data: MTA Bridges and Tunnels Hourly Crossings, all vehicle classes (`q2_bt_yoy.csv`). These two tunnels are the only entry points with counts from before the toll.*

**D3 code:** [`milestone4/js/q2.js`](js/q2.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

The small multiples show weekly entries for each vehicle class, split into the **peak** period (blue) and **overnight** (orange). Cars, pickups and vans make up 56% of all entries and taxis/for-hire vehicles 38%; both dip around holidays. Comparing Jan–Sep 2026 with the same weeks of 2025, car entries were **8% lower at peak** and 7% lower overnight, while **taxis and for-hire vehicles stayed flat** (+0.1% peak, +5% overnight). Multi-unit trucks (−25%) and motorcycles (−33%) fell the most; single-unit trucks dropped at peak (−7%) but rose overnight (+7%).

The zone counts only start on toll day, so the bar chart provides the before/after view. Manhattan-bound crossings at the **Hugh L. Carey Tunnel were 3.4% lower in 2025** than in 2024 and at the **Queens Midtown Tunnel 0.9% lower**. The drop was largest in the first months (about −7% in February at both) and faded later in the year.

### Answer

Entries fell when the toll started and kept falling in its second year, but the change is modest and uneven by class. Private cars and trucks account for the decline; taxis and ride-hail vehicles, whose trips are paid for by passengers, did not change. Single-unit trucks moved slightly from peak to the cheaper overnight period, which is consistent with some deliveries shifting their timing. For cars the peak and overnight declines are similar, so we see no broad shift of car trips into the night.

<details><summary>Methods and caveats: the two dropped weeks, tunnel-vs-zone check, vehicle classes</summary>

**Two preliminary weeks removed (resolved since Milestone 3).** In our extraction of Nov 2, 2026 the weeks starting Oct 4 and Oct 11, 2026 showed every class suddenly shifting from peak to overnight. On Nov 30, 2026 we re-queried the MTA's live dataset: those weeks have since been revised and now look normal. The weekly totals barely changed; only the peak/overnight split had been preliminary.

| Week starting | Overnight share, our Nov 2 extract | Overnight share, MTA source on Nov 30 | Total entries, difference |
|---|--:|--:|--:|
| Aug 2, 2026 | 24.6% | 24.3% | 0.0% |
| Sep 27, 2026 | 24.4% | 24.0% | +0.1% |
| Oct 4, 2026 | **27.0%** | 23.9% | +1.4% |
| Oct 11, 2026 | **29.7%** | 24.1% | 0.0% |


We therefore end the chart at the week of Sep 27, 2026. The comparison also shows that the MTA re-labels a small share of entries between peak and overnight after first publication (about 0.3–0.4 percentage points in ordinary weeks), so the class-by-period percentages above can move by roughly a point if the pipeline is re-run (`scripts/q1_q3_crz_entries.py`).

**Can the tunnel counts stand in for zone entries?** Only if they count the same traffic. From February 2025 on we compared them month by month (`scripts/q2_overlap_check.py`): both tunnels record about 98 crossings for every 100 zone entries at that point, with a month-to-month spread of 1.4% (Queens Midtown) and 2.3% (Hugh L. Carey) and correlations of 0.98 and 0.96. At the Carey Tunnel this holds only once excluded-roadway entries are counted, because about a third of its traffic exits straight onto the untolled West Side Highway and FDR Drive. The two tunnels carry about 14% of zone entries, so this before/after view says nothing about the other ten entry points.

**Vehicle classes.** The tunnel data uses axle-based classes and has no taxi/FHV class (a yellow cab is a 2-axle car there), so the before/after chart uses all classes combined rather than mixing taxis into “cars”.

</details>

## Q3. How has the share of entries recorded on the untolled FDR Drive and West Side Highway changed since tolling began?

> **In short:** there is no sign of growing use of the untolled roads. About 11.6% of all entries are on them, and that share in October 2026 (11.4%) was about the same as in January 2025 (11.5%).

**Tolled vs. untolled entries by entry point, and the untolled share over time**

![Tolled vs. untolled entries by entry point, and the untolled share over time](screenshots/q3.png)

*Data: MTA CRZ Vehicle Entries, tolled vs. excluded-roadway entries (`q1_weekday_profile.csv`, `q3_excluded_share.csv`). Entry-point locations are approximate.*

**D3 code:** [`milestone4/js/q3.js`](js/q3.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

Each circle on the map is an entry point; its size is the weekday volume and the orange slice is the share of vehicles recorded on an **excluded roadway** (they stay on the FDR Drive or West Side Highway and do not pay). The line chart shows that share week by week; the dashed line marks its January 2025 level.

For all entry points together the monthly share moves between 11.0% and 12.4%, with a seasonal bump each August, and was 11.4% in October 2026, almost exactly its January 2025 level (11.5%). It is high at the Brooklyn Bridge (about 42%) and the FDR Drive (about 36%), but stable there too.

### Answer

The share has not changed: untolled-road use is no larger now than in the toll's first month. If traffic were increasingly moving onto the untolled roads, the orange share would climb, and it has not. The data cannot say *why* a vehicle is on the FDR (it may simply be driving up the east side), and because these counts start on toll day they cannot rule out a one-time shift on day one that then held steady.

<details><summary>Methods and caveats</summary>

We reworded this question after the Milestone 3 feedback. Our proposal asked whether drivers were *avoiding* the toll, which is a motive; the data can only show how much traffic is recorded on the untolled roadways and whether that is changing. Partial weeks (under 80% of the median weekly volume) are dropped from the line chart. Overlapping entry points near 60th Street are nudged apart on the map, with a leader line to their true location.

</details>

## Q4. Has traffic inside the zone become faster compared with 2019–2024, and compared with the rest of the city?

> **In short:** yes, modestly. Taxi speeds in the zone rose from 8.7 to 9.0 mph (+3%, Jan–Aug 2025 vs. Jan–Aug 2024), reversing a multi-year slowdown, while the ring outside the zone and the rest of NYC got slightly slower.

**Average taxi/FHV speed by area, Oct 2019 – Aug 2025**

![Average taxi/FHV speed by area, Oct 2019 – Aug 2025](screenshots/q4.png)

*Data: MTA CBD Taxi and FHV Speeds, monthly (`m2_q4_speeds_monthly.csv`). Speeds are computed from taxi and for-hire-vehicle trips, not all traffic. The published series ends in August 2025.*

**2025 vs. 2024 speed change, relative to the rest of NYC (difference-in-differences)**

![2025 vs. 2024 speed change, relative to the rest of NYC (difference-in-differences)](screenshots/q4-did.png)

**D3 code:** [`milestone4/js/q4.js`](js/q4.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

The line chart shows monthly speeds inside the zone (blue), in the adjacent ring (orange) and in the rest of the city (aqua). The grey band is the spring 2020 lockdown, when streets were empty, and the black line is the start of tolling. The bar chart takes each 2025 month's change from the same month of 2024 and subtracts the rest-of-city change, so a bar above zero means the area improved more than the rest of NYC did.

Inside-zone speeds fell every year from 11.8 mph in 2020 (when streets were emptied by the pandemic) to **8.5 mph in 2024**. Jan–Aug 2025 averaged **9.0 mph**, **+0.27 mph (+3%)** over Jan–Aug 2024, while the adjacent ring and the rest of NYC each lost 0.14 mph. Inside the zone the relative gain was positive in **every month** of 2025 (+0.17 to +0.65 mph); the adjacent ring hovers around zero.

### Answer

Traffic in the zone became somewhat faster after the toll: it broke a multi-year decline and outperformed the rest of the city in every month we can observe. The gain is small in absolute terms (about a quarter of a mile per hour) and did not extend to the ring around the zone. Because the published speeds stop in August 2025, we cannot say whether the gain lasted into 2026.

<details><summary>Methods and caveats</summary>

The index view divides each month by the 2022–2024 average for the same calendar month. The publisher describes its three areas as the Manhattan CBD, the areas adjacent to it and the rest of New York City, so “rest of NYC” excludes both the zone and its ring. The dataset has no peak/off-peak split, which is why the planned peak toggle became the index toggle.

</details>

## Q5. Did traffic or crashes get worse in neighborhoods just outside the zone?

> **In short:** not overall. Across the 12 neighborhoods within 2 km, crashes fell 1.5% and injuries 10%, and taxi speeds there barely moved. But 7 of the 12 had more crashes, led by Central Park and Brooklyn Heights.

**Change in crashes per neighborhood, 2025 vs. the same months of 2024**

![Change in crashes per neighborhood, 2025 vs. the same months of 2024](screenshots/q5.png)

*Data: NYPD Motor Vehicle Collisions per 2020 Neighborhood Tabulation Area (`q5_nta_crash_change.csv`); speeds from Q4. Hatched Manhattan neighborhoods are more than 2 km from the zone.*

**D3 code:** [`milestone4/js/q5.js`](js/q5.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

The map colors each neighborhood inside the zone or within 2 km of it by its change in crashes (or injuries): red means more, blue means fewer. The ranked bars list the same neighborhoods; the dot next to each name marks whether it is inside the zone or adjacent.

Summed over the 12 adjacent neighborhoods, crashes went from 4,605 to 4,535 (**−1.5%**) and injuries from 2,318 to 2,088 (**−10%**). The change is uneven: **Central Park (+26%)**, **Brooklyn Heights (+24%)** and the Brooklyn Navy Yard (+15%) had more crashes, while Queensbridge–Ravenswood (−21%) and Greenpoint (−12%) improved. Adjacent-area taxi speed changed by only −0.14 mph (callout above the map).

### Answer

We see no general worsening just outside the zone, either in traffic speed or in crashes. A few neighborhoods did have noticeably more crashes in 2025, but they are small areas where a 20–25% rise is a few dozen crashes, and other neighbors improved by similar amounts. The ring as a whole looks like the rest of the city.

<details><summary>Methods and caveats</summary>

Roughly 6% of NYPD crash records have no coordinates and are dropped before the neighborhood join, so every count is an undercount, and we cannot tell whether the dropped records fall evenly across neighborhoods. A single neighborhood's percentage is therefore less reliable than the ring total, which is what the answer leans on. The tooltip shows the counts behind each percentage.

</details>

## Q6. Did more people take the subway or Citi Bike into the zone, and from which neighborhoods?

> **In short:** subway trips into the zone rose 3.4% (Oct 2025 vs. Oct 2024), led by Canarsie, Long Island City and Downtown Brooklyn, but subway use grew just as much everywhere in the city. Citi Bike trips into the zone fell 7%.

**Change in trips into the zone, by origin neighborhood, October 2024 → October 2025**

![Change in trips into the zone, by origin neighborhood, October 2024 → October 2025](screenshots/q6.png)

*Data: MTA Subway Origin-Destination Ridership Estimates (`q6_subway_od_into_zone.csv`) and Citi Bike trip data (`q6_citibike_origins.csv`), October of each year.*

**Subway fare entries by station area, each month vs. the same month of 2024**

![Subway fare entries by station area, each month vs. the same month of 2024](screenshots/q6-trend.png)

*Data: MTA Subway Hourly Ridership (`q6_subway_by_area.csv`). Entries count where riders start, not where they go.*

**D3 code:** [`milestone4/js/q6.js`](js/q6.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

The map colors each origin neighborhood by the change in trips **into the zone** (blue = more, red = fewer, hatched = too few trips to color reliably); neighborhoods inside the zone are destinations and stay grey. The bars list the nine largest gains and losses.

**Subway:** estimated weekday riders into the zone rose from about 985,000 to 1,018,000 (**+3.4%**). The largest gains came from Canarsie (+2,900 a day), Long Island City–Hunters Point (+2,600), Downtown Brooklyn and the Upper East Side (about +2,400 each); the largest losses from the Bronx and Queens (Concourse −1,400, Flushing Meadows–Corona −900). The line chart shows that fare entries grew in every area, by 7–8% in 2025 and 11–13% in 2026 compared with 2024, at stations inside and outside the zone alike.

**Citi Bike:** trips ending in the zone fell from 2.46 M to 2.28 M (**−7%**), and trips from outside the zone fell more (−11%). Only 15 of 106 origin neighborhoods outside the zone grew, by at most about 130 trips a month.

### Answer

More people took the subway into the zone, from Brooklyn and Queens neighborhoods in particular, but subway ridership rose by a similar amount across the whole city, so this growth is not specific to trips into the tolled area. Citi Bike trips into the zone went down, not up. These data therefore do not show a clear mode shift caused by the toll; post-pandemic ridership recovery, weather and Citi Bike pricing are at least as plausible explanations.

<details><summary>Methods and caveats</summary>

Both comparisons use a single month (October) in each year, chosen to avoid holiday and summer effects. The subway origin–destination table was rebuilt under our final zone outline and is identical row for row to the earlier version, since no station lies in the roughly 100 m strip where the two outlines disagree. The Citi Bike bar list shows origins outside the zone only, because trips that start inside it are within-zone trips.

</details>

## Q7. Have crashes and injuries inside the zone gone down compared with the rest of the city?

> **In short:** only briefly. Zone crashes fell 3% in Jan–Sep 2025 (the rest of NYC fell 1.5%), then returned to the 2024 level in 2026 while the rest of the city kept falling.

**Crashes relative to the same month of 2024 (left) and Jan–Sep totals by year (right)**

![Crashes relative to the same month of 2024 (left) and Jan–Sep totals by year (right)](screenshots/q7.png)

*Data: NYPD Motor Vehicle Collisions, monthly by area, Jan 2023 – Sep 2026 (`q7_monthly_by_area.csv`). Below 100 means fewer than in 2024.*

**D3 code:** [`milestone4/js/q7.js`](js/q7.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

Both charts divide by 2024 so the three areas share one scale even though the rest of the city has ten times more crashes. Inside the zone, crashes in Jan–Sep 2025 were **3% lower** than in 2024 (5,212 vs. 5,378) and injuries 3% lower, against −1.5% for the rest of NYC. In Jan–Sep 2026 the zone was back at its 2024 level (5,387 crashes; injuries 5% *above* 2024) while the rest of NYC was 4% below. The adjacent ring was above its 2024 level in both years (+6% in 2025, +5% in 2026). Deaths are small numbers (10–18 in Jan–Sep of each year in the zone) and too noisy to compare.

### Answer

No lasting safety gain is visible. Crashes and injuries in the zone dipped slightly in the toll's first year, by about as much as in the rest of the city, and in 2026 the zone did worse than the rest of NYC. Whatever effect fewer vehicles had on safety is too small to stand out from ordinary year-to-year variation in these data.

## Q8. Putting everything together, which areas gained the most and which carried the costs?

> **In short:** the clearest pattern is by outcome, not by place: subway use rose almost everywhere, Citi Bike fell almost everywhere, speed rose only inside the zone. Safety is what separates neighborhoods.

**Neighborhood scorecard: blue = moved in the direction the policy was argued for, red = the opposite**

![Neighborhood scorecard: blue = moved in the direction the policy was argued for, red = the opposite](screenshots/q8.png)

*Data: `q8_nta_summary.csv`, joined from the Q4–Q7 outputs. Each column has its own color scale and unit; hatched = no data. Speed is one value per area repeated for each neighborhood, so that column is much coarser than the others.*

**D3 code:** [`milestone4/js/q8.js`](js/q8.js) (shared helpers in [`js/common.js`](js/common.js))

### What the visualization shows

One row per neighborhood inside the zone or within 2 km, one column per outcome, each signed so that blue means fewer crashes, more subway or Citi Bike use, or higher speed. Subway use went up almost everywhere (+4% to +22%), Citi Bike trips into the zone went down almost everywhere, and speed improved inside the zone (+0.27 mph) but not in the ring (−0.14 mph).

- **Mostly improving:** Lower East Side, Tribeca–Civic Center, Gramercy and Chelsea–Hudson Yards inside the zone (11–19% fewer crashes plus more subway use and faster taxis), and Queensbridge–Ravenswood, Greenpoint, South Williamsburg and Upper West Side–Lincoln Square outside it (12–21% fewer crashes and 4–22% more subway entries).
- **Mostly worsening:** Central Park, Brooklyn Heights, the Brooklyn Navy Yard and Downtown Brooklyn–DUMBO, all in the adjacent ring (12–26% more crashes, fewer Citi Bike trips into the zone, slightly slower taxis). Inside the zone, Stuyvesant Town, the East Village and Greenwich Village also had 16–27% more crashes even though traffic there got faster.

### Answer

Neighborhoods inside the zone on the Lower East Side, in Tribeca, Gramercy and Chelsea gained the most: 11–19% fewer crashes, more subway use and faster taxis (their Citi Bike trips fell, as almost everywhere). The places that look worse off are mostly in the ring just outside the zone in Brooklyn (Brooklyn Heights, the Navy Yard, Downtown Brooklyn) and around Central Park, chiefly because of more crashes. We do not read this as a list of winners and losers created by the toll: these are one-year differences in neighborhoods that differ in many other ways, and several have only a few hundred crashes a year.

<details><summary>What we mean by “benefit”</summary>

Blue means the number moved in the direction the policy was argued for. That is our interpretation, not something in the data, and it is debatable for the transit columns: more subway entries may mean residents switched from driving, or simply that more people live and travel there now. The columns are not comparable to each other, which is why each has its own scale, and nothing here shows that the toll *caused* any change.

</details>

## Conclusion

Taken together, the public data show a toll that changed traffic **modestly, and mostly where it applies**. About half a million vehicles still enter the zone each weekday, but fewer private cars and trucks do so than a year earlier, and the two tunnels we can follow from before the toll carried 1–3% fewer vehicles in 2025. Taxi speeds inside the zone rose by about a quarter of a mile per hour, reversing a multi-year slowdown, while the rest of the city did not speed up. We found no sign of a growing shift onto the untolled FDR Drive and West Side Highway, and no general worsening in the neighborhoods just outside the zone.

Other hoped-for effects are not visible in these data. Crashes inside the zone dipped in 2025 by about as much as in the rest of the city and were back at their 2024 level in 2026. Subway trips into the zone rose, but subway ridership rose just as much everywhere, and Citi Bike trips into the zone fell. Where neighborhoods differ, the difference is mostly in crashes, which are small, noisy counts at that scale.

All of these are associations. Return-to-office trends, weather, construction and fare changes overlap with the toll, and the zone entry counts start on toll day, so most of our before/after evidence rests on two tunnels and taxi speeds. Settling cause and effect would need pre-toll counts at every entry point, all-vehicle speeds beyond August 2025, and a comparison city or a longer post-toll period. The toll is scheduled to rise to $12 in 2028, which will give a second change to measure the same way.

## Recommendations

These follow from what the data do and do not show. Because every finding is an association, they are about **where to look and what to
measure next**, not verdicts on the toll itself.

1. **Do not treat the toll as a safety measure on its own (Q7, Q8).** Crashes in the zone fell only briefly and were back at the 2024 level
   in 2026. If safer streets are a goal, they need street design and enforcement inside the zone, starting with the neighborhoods where
   crashes rose (Stuyvesant Town, the East Village, Greenwich Village).
2. **Watch the ring just outside the zone at the neighborhood level (Q5, Q8).** The ring as a whole did not get worse, but Central Park,
   Brooklyn Heights, the Brooklyn Navy Yard and Downtown Brooklyn–DUMBO had 12–26% more crashes. These are small counts, so the right
   response is closer monitoring there before concluding anything.
3. **No case yet for tolling the FDR Drive or West Side Highway to stop avoidance (Q3).** The untolled share has stayed at 11–12.4% since
   toll day. It is worth re-checking after the 2028 rise to $12, when the incentive to avoid the toll grows.
4. **Look beyond the toll for cycling (Q6).** Citi Bike trips into the zone fell 7%, so the toll has not pushed people onto bikes. Pricing,
   dock capacity and weather are more likely levers than the toll.
5. **Publish the data needed to measure cause and effect (Q2, Q4).** The MTA could release pre-toll counts for all twelve entry points and
   extend the speed series past August 2025, including all vehicles and a peak/off-peak split. With those, the 2028 increase could be
   evaluated properly, using this report's method as a template.

## Data gaps and limitations

- **Correlation, not causation.** Return-to-office trends, weather, construction and fare changes all coincide with 2025.
- **No pre-toll baseline** in the zone entry or excluded-roadway counts; the before/after views rely on two tunnels (Q2) and taxi speeds (Q4).
- **Speeds** come from taxi/FHV trips, are monthly with no peak/off-peak split, and the published series ends in August 2025.
- **Zone outline** on the maps is hand-digitized (about 100 m accuracy) and entry-point locations are approximate. We kept this outline rather
  than switching to the official MTA geofence so that every result stays consistent with the processed tables from Milestone 2; the two
  outlines differ only in a strip of about 100 m. For the Q6 subway table we checked that the result is identical under both; crashes and Citi Bike docks within that strip could
  be assigned to a different area, which would shift the Q5, Q7 and Q8 counts slightly.
- **Crashes** without coordinates (about 6%) are dropped; deaths are small counts and noisy.
- **Citi Bike and subway origin–destination** comparisons use one month (October) in each year.
- **Data snapshot.** Tables were extracted on Nov 2, 2026; the MTA revises recent weeks after publication (see Q2).

## What changed since Milestone 3

**Final submission (Dec 7, 2026).** Added the [Recommendations](#recommendations) section and relabelled this report as final. Nothing
else changed: the charts, numbers and data are the same as in Milestone 4.

**Milestone 4 (Nov 30, 2026):**

- **Narrative and structure.** Added an introduction, an "eight answers at a glance" overview, five chapter dividers, an "In short" line
  and a separate **Answer** for every question. Detailed methods (overlap checks, class mapping, data cleaning) moved into collapsible
  "Methods and caveats" panels so the main text stays short.
- **Data and conclusion sections.** Added a Data section listing every source with links and coverage, and a Conclusion that draws the
  eight answers together.
- **Q2 data issue resolved.** The two weeks flagged "under review" in Milestone 3 were preliminary data. We re-queried the live MTA source on
  Nov 30, 2026, found they had been revised to a normal peak/overnight split (table in Q2), and removed them from the chart.
- **Table view for every chart.** Each visualization has a sortable "Data table" panel with the exact values drawn and a link to download
  the CSV (13 tables in total), for screen-reader users and for anyone checking our numbers.
- **Keyboard and touch access.** Every click-only interaction now has a menu alternative (Q1 entry point, Q3 entry point, Q6 flow origin);
  toggle buttons announce their state (`aria-pressed`); visible focus outlines and a skip link were added.
- **Responsive layout.** Wide charts keep a readable size on phones and scroll sideways; the navigation bar scrolls, highlights the current
  section and shows reading progress; tooltips hide on scroll on touch devices; a print stylesheet produces the PDF version.
- **Milestone 3 feedback.** Q3 is reworded from "Are drivers avoiding the toll…?" to the question the data can answer: how the share of
  entries on the untolled roads has changed. In Q1 the selected entry point is now outlined as one row instead of cell by cell, with a
  clearer instruction above the chart. The repository README now presents Pipeline B as the only pipeline (Pipeline A is archived) and
  lists plain Python commands that also work on Windows.
- **Titles and labels.** Every chart now has a title and a "How to use" line; captions were shortened; the Q3 reference-line label no
  longer overlaps the line.
- **Numbers re-verified.** Every number in the text was recomputed from the processed CSVs. This tightened a few statements: the Q3
  monthly share range is 11.0–12.4%, 2026 subway growth is 11–13% by area, and the Q4 2024 baseline is stated as Jan–Aug (8.7 mph; the
  full-year 2024 average is 8.5 mph).
- **Testing.** Automated test in Chrome at four window sizes (details below).
- **Not changed:** the domain questions, datasets and processed tables from Milestone 2 (Pipeline B). Milestone 2 and Milestone 3 are kept
  unchanged in `report/` and `milestone3/`.

## Testing

Automated test (Playwright driving Google Chrome) at four window sizes; at each size it clicks every toggle, uses every menu, opens all
13 data tables and records console errors and sideways page scrolling.

| Size | Width × height | Console errors | Sideways page scroll | Data tables filled |
|---|---|---|---|---|
| Desktop | 1440 × 900 | none | no | 13 / 13 |
| Laptop | 1024 × 768 | none | no | 13 / 13 |
| Tablet | 768 × 1024 | none | no | 13 / 13 |
| Phone | 390 × 844 | none | no (wide charts scroll inside their own box) | 13 / 13 |

The page has not been tested in Firefox or Safari. It uses only standard D3 v7, SVG and CSS features.

## Division of responsibilities

All three of us chose the topic, the eight questions and the datasets together, reviewed each other's charts and numbers, and agreed on how to interpret the results. Within that, the work was divided as follows.

**Praneeth Yashovardhan Kadem (pk3206)** built the main data-processing pipeline (Pipeline B): the scripts that download and aggregate the zone entries, tunnel crossings, taxi speeds, crashes, subway ridership and Citi Bike trips into the tables every chart reads. He led the speed and safety questions (Q4, Q5 and Q7), including the comparison with the rest of the city and the crash analysis by neighborhood, assembled the Milestone 2 report, and set up the first version of the D3 page in Milestone 3.

**Bhavana Peruri (bp2847)** led the transit and neighborhood questions (Q6 and Q8): the subway origin–destination and Citi Bike comparisons, the origin map, and the neighborhood scorecard that brings the other results together. She drew the hand-drawn sketches that set the chart types and interactions for Milestone 2, and reviewed the charts for readability and labelling.

**Likhith Vardhan Goruputi (lvg8030)** led the vehicle-entry questions (Q1–Q3): the entry-point heatmap, the vehicle-class trends and the untolled-roadway view. He built the early data pipeline and Vega-Lite sketches (Pipeline A), handled the response to the Milestone 2 feedback (choosing the final pipeline, the tunnel comparison check and the rebuilt subway table), and put together the final report: the Data and Conclusion sections, the README files, the PDF and the repository.

## AI use statement

**Final submission:** Claude (Claude Opus 5.5, through the Claude app) drafted the Recommendations section from our findings and
re-exported the page to PDF. The team reviewed and edited the recommendations before submitting.

Per the course AI policy, this is where and how we used AI in Milestone 4. The same statement is at the end of
[`milestone4/index.html`](index.html) and in the repository [`README.md`](../README.md) (section "AI use"), together with the statements
for earlier milestones.

- **Model and tool:** Claude Opus 5.5 (Anthropic), used through the Claude app with its agent tools (it could read our repository, run
  Python and a headless browser, and edit files that we then reviewed and committed).
- **Coding:** Claude made the Milestone 4 changes to the D3 code (data-table views, menus for keyboard access, ARIA states, removal of the
  two preliminary Q2 weeks), the new page structure and CSS (overview cards, chapters, scrollspy navigation, mobile and print styles), and
  wrote and ran the browser test and screenshot scripts. The Milestone 3 chart code it builds on was also first drafted by Claude.
- **Data checking:** Claude queried the MTA's public dataset to check the two flagged Q2 weeks and recomputed every number quoted in this
  report from our processed CSVs.
- **Writing:** Claude drafted the introduction, the "In short" lines, the Answer paragraphs, the Data and Conclusion sections, the "What
  changed" list and this README from our Milestone 3 text and the recomputed numbers, and exported the page to PDF. We reviewed every number
  and edited the wording.
- **Not AI:** the topic, the eight questions and the order they are told in, the choice of datasets and processing rules (Milestones 1–2),
  the hand-drawn sketches, and the interpretation decisions (treating every result as an association, not a causal effect).
- **Split of work:** for Milestone 4, most of the code and first-draft text came from Claude; the team's work was deciding what to change,
  reviewing and correcting the drafts, verifying the results and testing the page.
