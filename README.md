# Congestion Pricing in NYC: What Changed After the Toll?

CS-GY 6313 B Information Visualization, Fall 2026, final project of **Team 3: cyro**

- Praneeth Yashovardhan Kadem (pk3206)
- Bhavana Peruri (bp2847)
- Likhith Vardhan Goruputi (lvg8030)

On January 5, 2025 New York began tolling vehicles entering Manhattan at or below 60th Street (the
Congestion Relief Zone, CRZ). This project uses public data to look at how traffic, speeds, safety and
transit use changed, and where.

## Milestones

| Milestone | Where to find it |
|---|---|
| **Final report (Milestone 4 + recommendations)** | **Interactive page: [`milestone4/index.html`](milestone4/index.html)** · report with screenshots: [`milestone4/README.md`](milestone4/README.md) · PDF: [`milestone4/Team_cyro_Final_Report.pdf`](milestone4/Team_cyro_Final_Report.pdf) |
| **Poster (Dec 11 session)** | [`poster/Team_cyro_Poster.pdf`](poster/Team_cyro_Poster.pdf) (36 × 24 in) · preview: [`poster/Team_cyro_Poster_preview.png`](poster/Team_cyro_Poster_preview.png) · source: [`poster/poster.html`](poster/poster.html) |
| Milestone 3 – D3 visualizations (submitted, unchanged) | Interactive page: [`milestone3/index.html`](milestone3/index.html) · write-up: [`milestone3/README.md`](milestone3/README.md) |
| Milestone 2 – Data handling & sketches (submitted, unchanged) | [`report/Team_cyro_Milestone2.pdf`](report/Team_cyro_Milestone2.pdf), sketches in `sketches/`, pipelines described below |
| Milestone 1 – Proposal | Submitted on Brightspace (topic, datasets and questions are repeated below) |

**Code version for each milestone** (all on branch `main`; view one with `git checkout <tag>` or GitHub → Tags):
Milestone 2 = tag `milestone2` (commit `be5072d`) · Milestone 3 = `milestone3` (`ee6d9ea`) · Milestone 4 = `milestone4` (`e68258b`) ·
Final report and poster = `final` (latest commit on `main`).

### How to view the visualizations (Milestone 4, final)

```bash
git clone https://github.com/likhith2366/cyro.git
cd cyro                       # serve from the repository root
python3 -m http.server 8000   # any static server works
```

Open **http://localhost:8000/milestone4/** (final version). The Milestone 3 version is still at http://localhost:8000/milestone3/,
and the poster's web version is at http://localhost:8000/poster/poster.html.
Nothing needs to be installed: D3 v7 is bundled in `milestone3/vendor/` and used by both pages. Opening `index.html` directly from disk does not work because browsers
block `fetch` on `file://` URLs. Details, screenshots and the full written report are in [`milestone4/README.md`](milestone4/README.md).

### Milestone 3: how to view the D3 visualizations

```bash
git clone https://github.com/likhith2366/cyro.git
cd cyro                      # serve from the repository root
python -m http.server 8000   # any static server works
```

Open **http://localhost:8000/milestone3/**. The page has one section per domain question (Q1–Q8), each with the D3
visualization, a description of what it shows, and a "Show the D3 code" panel. D3 v7 is bundled in `milestone3/vendor/`, so
nothing needs to be installed. (Opening `index.html` directly from disk does not work because browsers block `fetch` on
`file://` URLs.) The visualizations read the Milestone 2 tables in `data/processed/` directly; the only new data files are the
map boundaries in `milestone3/data/`, built by `python scripts/m3_build_geo.py`.

## What is in this repository

All results come from one data pipeline: the Python scripts listed under [How to run](#how-to-run), with shared
helpers in `scripts/m2_common.py`. They download the public data, aggregate it, and write the tables in
`data/processed/` that every chart reads (a Markdown sample of each table goes to `output/samples/`).

- **Areas:** every location is labelled *inside the zone*, *adjacent* (outside it but within 2 km of our
  hand-digitized zone outline) or *rest of NYC*.
- **Before vs. after (Q2):** the zone entry counts start on toll day, so the 2024-vs-2025 comparison uses
  Manhattan-bound crossings at the Hugh L. Carey and Queens Midtown tunnels. `scripts/q2_overlap_check.py`
  checks that those crossings track zone entries over the period both sources cover.
- **Sketches:** the hand-drawn Milestone 2 sketches are in `sketches/hand_drawn/`.

**Milestone 2 report (submitted):** [`report/Team_cyro_Milestone2.pdf`](report/Team_cyro_Milestone2.pdf).

> **Archived draft pipeline.** During Milestone 2 we also built an earlier draft pipeline (`scripts/fetch_data.py`,
> `process_citibike.py`, `process_data.py`, `make_sketches.py`, `build_report.py`, helpers in `scripts/common.py`).
> It used a 1.5 km adjacent ring around the official MTA geofence and produced a draft report
> (`report/Milestone2_Report.pdf`) and the Vega-Lite sketches in `sketches/`. It is kept only as a record of
> Milestone 2; none of its tables are used in Milestones 3 or 4.

## Domain questions

| # | Question |
|---|----------|
| Q1 | When and where do vehicles enter the zone on a typical weekday? |
| Q2 | How have entries changed since the toll, by vehicle class and peak/off-peak? |
| Q3 | How has the share of entries on the untolled FDR Drive / West Side Highway changed since tolling began? |
| Q4 | Is traffic in the zone faster than before, and than the rest of the city? |
| Q5 | Did traffic or crashes get worse just outside the zone? |
| Q6 | Did more people take the subway / Citi Bike into the zone, and from where? |
| Q7 | Have crashes and injuries inside the zone gone down compared with the rest of the city? |
| Q8 | Which areas gained and which carried the costs? |

## How to run

Requires Python 3.10+.

You only need this to rebuild the data. The processed tables are already committed, so the visualizations
run without it.

```bash
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Then run the scripts in this order from the repository root (the same commands work on Windows, macOS and Linux;
about 20–40 minutes in total, and the Citi Bike step downloads about 1 GB):

```bash
python scripts/q1_q3_crz_entries.py   # zone entries (Q1-Q3)
python scripts/q2_bt_crossings.py     # tunnel crossings, 2024 vs 2025 (Q2)
python scripts/q2_overlap_check.py    # checks tunnel crossings against zone entries (Q2)
python scripts/q4_speeds.py           # taxi/FHV speeds (Q4)
python scripts/q5_q7_collisions.py    # crashes (Q5, Q7)
python scripts/q6_subway.py           # subway fare entries (Q6)
python scripts/q6_subway_od.py        # subway trips into the zone by origin (Q6)
python scripts/q6_citibike.py         # Citi Bike trips into the zone (Q6)
python scripts/q8_summary.py          # neighborhood summary (Q8)
```

On macOS or Linux, `bash run_all.sh` runs the same list. A free Socrata app token avoids rate limits: set
`SOCRATA_APP_TOKEN` before running (`export SOCRATA_APP_TOKEN=...` on macOS/Linux,
`$env:SOCRATA_APP_TOKEN="..."` in Windows PowerShell).

`data/raw/` is not committed (it is large and can be regenerated). `data/processed/` is committed.

## Data access

All datasets are public. No API key is needed; the scripts use the Socrata SODA API with server-side
aggregation (`$select`, `$group`, `within_polygon`) so only small summaries are downloaded.

**Access limits:** the raw data is too large for this repository (the crash and ridership tables have millions of rows, and the
Citi Bike files are about 1 GB), so the scripts fetch it from the sources below. The processed tables that the charts read are
committed in `data/processed/`. A free Socrata app token is optional and only avoids rate limits.

| Dataset | Publisher | URL | Used for |
|---------|-----------|-----|----------|
| MTA Congestion Relief Zone Vehicle Entries: Beginning 2025 | NY State Open Data | https://data.ny.gov/d/t6yz-b64h | Q1, Q2, Q3 |
| MTA Bridges and Tunnels Hourly Crossings | NY State Open Data | https://data.ny.gov/d/ebfx-2m7v | Q2 before/after |
| MTA CBD Taxi and For-Hire Vehicle Speeds: Beginning October 2019 | NY State Open Data | https://data.ny.gov/d/6p29-6xqn | Q4, Q5, Q8 |
| MTA Subway Hourly Ridership: 2020-2024 | NY State Open Data | https://data.ny.gov/d/wujg-7c2s | Q6, Q8 |
| MTA Subway Hourly Ridership: Beginning 2025 | NY State Open Data | https://data.ny.gov/d/5wq4-mkjj | Q6, Q8 |
| MTA Subway Origin-Destination Ridership Estimate: 2024 | NY State Open Data | https://data.ny.gov/d/jsu2-fbtj | Q6 |
| MTA Subway Origin-Destination Ridership Estimate: 2025 | NY State Open Data | https://data.ny.gov/d/y2qv-fytt | Q6 |
| Motor Vehicle Collisions - Crashes | NYC Open Data (NYPD) | https://data.cityofnewyork.us/d/h9gi-nx95 | Q5, Q7, Q8 |
| 2020 Neighborhood Tabulation Areas (NTAs) | NYC Open Data (DCP) | https://data.cityofnewyork.us/d/9nt8-h7nd | maps, neighborhood joins |
| Citi Bike System Data (monthly trip files) | Citi Bike / Lyft | https://citibikenyc.com/system-data (files at https://s3.amazonaws.com/tripdata/) | Q6 |

Data was retrieved on 2026-11-02. Coverage at that time: CRZ entries to 2026-10-24, speeds to 2025-08,
subway ridership to 2026-09, crashes to 2026-10-27. (The archived draft pipeline also used MTA Vehicle Miles
Traveled in the CBD, https://data.ny.gov/d/jbxx-kxff, and the MTA CBD Geofence, https://data.ny.gov/d/srxy-5nxn.)

## Key processing decisions

- **Areas.** Points are assigned to inside the zone, adjacent (within 2 km of the zone outline), or rest of NYC.
- **Peak / off-peak.** Weekdays 5 a.m.-9 p.m. and weekends 9 a.m.-9 p.m. are peak (the toll schedule).
- **Seasonality.** Comparisons use the same calendar months in each year; partial months are dropped.
- **Cleaning.** Crashes without valid coordinates are dropped (about 6%); Citi Bike trips without
  coordinates, shorter than 1 minute or longer than 3 hours are dropped.
- **Known data limits.** CRZ entries start on the toll's first day (no pre-toll baseline); the speeds dataset
  is monthly with no peak/off-peak split; excluded-roadway entries also occur at the Brooklyn Bridge and
  Hugh L. Carey Tunnel (traffic that stays on the FDR / West Side Highway).

## Observable

We did not use Observable notebooks. All visualizations are the D3 pages in `milestone3/`, `milestone4/` and `poster/`.

## AI use

All three team members used Claude (Claude Opus 5.5), each for the different tasks they worked on.

### Poster

Claude (Claude Opus 5.5, through the Claude app) built the poster layout and its print-sized D3 charts (`poster/poster.html`, `poster/poster.js`)
from our existing chart code, processed data and report text, and exported the PDF. The team chose what the poster shows and reviewed the
text and every number on it. The poster's short AI disclosure points to this section.

### Final submission

Claude (Claude Opus 5.5, through the Claude app) drafted the Recommendations section of the final report from our findings and re-exported
the report to PDF. The team reviewed and edited the recommendations.

### Milestone 4

Per the course AI policy, this is how AI was used for Milestone 4 (the same statement is at the end of
[`milestone4/index.html`](milestone4/index.html) and [`milestone4/README.md`](milestone4/README.md)):

- **Model and tool:** Claude Opus 5.5 (Anthropic), used through the Claude app with its agent tools (it could read our repository, run
  Python and a headless browser, and edit files that we then reviewed and committed).
- **Coding:** Claude made the Milestone 4 changes to the D3 code (data-table views, menus for keyboard access, ARIA states, removal of the
  two preliminary Q2 weeks), the new page structure and CSS (overview cards, chapters, scrollspy navigation, mobile and print styles), and
  wrote and ran the browser test and screenshot scripts.
- **Data checking:** Claude queried the MTA's public dataset to check the two flagged Q2 weeks and recomputed every number quoted in the
  report from our processed CSVs.
- **Writing:** Claude drafted the introduction, the "In short" lines, the Answer paragraphs, the Data and Conclusion sections, the "What
  changed" list and the Milestone 4 README, and exported the page to PDF. The team reviewed every number and edited the wording.
- **Not AI:** the topic, the questions and their order, the datasets and processing rules (Milestones 1–2), the hand-drawn sketches, and the
  interpretation decisions (results are associations, not causal effects).
- **Split of work:** most of the Milestone 4 code and first-draft text came from Claude; the team decided what to change, reviewed and
  corrected the drafts, verified the results and tested the page.

### Milestone 3

Per the course AI policy, this is how AI was used for Milestone 3 (the same statement is at the end of
[`milestone3/index.html`](milestone3/index.html) and [`milestone3/README.md`](milestone3/README.md)):

- **Model:** Claude (Anthropic), Claude Opus 5.5, used through the Claude app.
- **Coding:** Claude wrote the first drafts of all D3 code in `milestone3/js/` (the eight charts and the shared helpers in
  `common.js`), the page layout and CSS (`milestone3/index.html`, `milestone3/css/style.css`), and `scripts/m3_build_geo.py`,
  which converts the 2020 NTA boundaries to GeoJSON. The team specified the chart type, encodings and interactions for each
  question (from our Milestone 2 sketches), ran the page, checked tooltip numbers against the CSVs, and asked for fixes where a
  chart was wrong or unclear.
- **Writing:** Claude drafted the "What the visualization shows" paragraphs from summary numbers computed from our processed
  tables, the Milestone 3 introduction and this README section. The team reviewed every number and edited the wording.
- **Not AI:** the choice of questions, datasets and processing rules (Milestones 1–2), the hand-drawn sketches, and the
  interpretation decisions (e.g., presenting results as associations, not causal effects).
- **Split of work:** most of the first-draft code and text for Milestone 3 came from Claude; the team's work was the design
  decisions, the data preparation behind every chart (Milestone 2 pipelines), testing and verification, and editing.

### Milestone 2 and earlier

Per the course AI policy: we used **Claude (Anthropic)** as an assistant for:

- writing the data download and processing scripts for both pipelines (`scripts/`);
- writing the Vega-Lite specifications for the Pipeline A sketches (`sketches/*.vl.json` and their PNGs);
- drafting the Milestone 2 report(s) and this README;
- brainstorming the topic and drafting parts of the proposal (Milestone 1).

The hand-drawn sketches (`sketches/hand_drawn/`) were made by the team. The team chose the questions,
reviewed the transformations, ran the scripts, checked the outputs against the source data, and edited all text.
