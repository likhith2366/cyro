# Poster: Congestion Pricing in NYC: What Changed After the Toll?

Team cyro (Team 3) poster for the final poster session (Dec 11, 2026). Size: **36 × 24 in**, landscape.

| File | What it is |
|---|---|
| [`Team_cyro_Poster.pdf`](Team_cyro_Poster.pdf) | Print file: vector PDF, 36 × 24 in, fonts embedded (RGB) |
| [`Team_cyro_Poster_300dpi.png`](Team_cyro_Poster_300dpi.png) | The same poster as a 10,800 × 7,200 px image (300 DPI at full size), in case the printer prefers an image |
| [`Team_cyro_Poster_preview.png`](Team_cyro_Poster_preview.png) | Small preview for viewing on screen |
| `poster.html`, `poster.css`, `poster.js` | Source: the layout and the D3 v7 charts, drawn from the same tables in `data/processed/` as the final report |
| `qr_repo.svg` | QR code linking to this repository |

## What the poster covers

The course asked for these four parts; here is where each one is on the poster.

- **Problem and motivation:** left column ("The problem", "Where we compare").
- **Key visualizations and findings:** center. There are six print-sized versions of the report's charts (Q1, Q2, Q4, Q7, Q6, Q5 + Q8). The left column also has a summary of all eight answers.
- **Conclusions and recommendations:** right column. They match the Conclusion and Recommendations sections of the final report (`milestone4/`).
- **AI disclosure:** a short statement in the bottom right, which points to the full statement in the root `README.md` under "AI use".

## Rebuilding the PDF

1. Serve the repository root: `python3 -m http.server 8000`.
2. Open http://localhost:8000/poster/poster.html in Chrome.
3. Print to PDF with **Paper size: Custom 36 × 24 in**, **Margins: None** and **Background graphics: on**.

The page is laid out at 96 CSS px per inch (3456 × 2304 px). Fonts: Inter, with a system sans-serif as the fallback.

## Printing notes

- The PDF is in RGB. The course recommends CMYK, and print shops normally convert RGB to CMYK when they print. If the shop asks for CMYK, export from the PDF in Acrobat (Print Production → Convert Colors) or ask the shop to convert it.
- The poster must be rigid enough to stand on an easel: print it on foam board, or mount a paper print on foam board.
