// Poster charts: static, print-sized D3 versions of the final report's key views, drawn from the same processed tables.
/* global d3 */
const DATA = "../data/processed/";
const GEO = "../milestone3/data/";
const C = { blue: "#2a78d6", orange: "#eb6834", aqua: "#1baf7a", red: "#c63b3a", ink: "#0b0b0b", ink2: "#3f3e3b",
  muted: "#77766f", grid: "#e2e1dc", land: "#ecebe7", neutral: "#efeeea" };
const AREA = { inside: { label: "Inside the zone", color: C.blue }, adjacent: { label: "Adjacent (≤ 2 km)", color: C.orange },
  elsewhere: { label: "Rest of NYC", color: C.aqua } };
AREA.rest_of_nyc = AREA.elsewhere;
const BLUE_RAMP = ["#e3eefc", "#cde2fb", "#9ec5f4", "#6da7ec", "#3987e5", "#256abf", "#184f95", "#0d366b"];
const DIV_RAMP = ["#184f95", "#3987e5", "#9ec5f4", "#efeeea", "#f4b0ae", "#e66767", "#b52f2f"];
const parseYM = d3.timeParse("%Y-%m");
const pct = v => (v > 0 ? "+" : v < 0 ? "−" : "") + d3.format(".0f")(Math.abs(v)) + "%";
const pct1 = v => (v > 0 ? "+" : v < 0 ? "−" : "") + d3.format(".1f")(Math.abs(v)) + "%";
const k = v => d3.format(",.0f")(v / 1000) + "k";

function svgIn(sel, W, H) {
  const node = document.querySelector(sel);
  return d3.select(node).append("svg").attr("width", W).attr("height", H).attr("viewBox", `0 0 ${W} ${H}`);
}
const width = sel => Math.floor(document.querySelector(sel).getBoundingClientRect().width);
function yGrid(g, y, iw, ticks, fmt) {
  g.append("g").call(d3.axisLeft(y).ticks(ticks).tickSize(-iw).tickFormat(fmt).tickPadding(10))
    .call(a => a.select(".domain").remove());
}

const SHORT = {
  "East 60th St": "East 60th St", "FDR Drive at 60th St": "FDR Drive", "West Side Highway at 60th St": "West Side Hwy",
  "Queens Midtown Tunnel": "Queens Midtown Tun.", "Lincoln Tunnel": "Lincoln Tunnel", "Holland Tunnel": "Holland Tunnel",
  "Williamsburg Bridge": "Williamsburg Br.", "West 60th St": "West 60th St", "Queensboro Bridge": "Queensboro Br.",
  "Manhattan Bridge": "Manhattan Br.", "Brooklyn Bridge": "Brooklyn Br.", "Hugh L. Carey Tunnel": "Hugh L. Carey Tun.",
};

// ---------------------------------------------------------------- locator map
async function locator(geo, nta, entries) {
  const W = width("#locator"), H = 470;
  const svg = svgIn("#locator", W, H);
  const areaOf = new Map(nta.map(d => [d.nta, d.area]));
  const focus = { type: "MultiPoint", coordinates: [[-74.12, 40.645], [-73.86, 40.83]] };
  const proj = d3.geoMercator().fitExtent([[4, 4], [W - 4, H - 4]], focus);
  svg.append("defs").append("clipPath").attr("id", "locclip").append("rect").attr("width", W).attr("height", H).attr("rx", 12);
  const root = svg.append("g").attr("clip-path", "url(#locclip)");
  root.append("rect").attr("width", W).attr("height", H).attr("fill", "#eef4f8");
  const path = d3.geoPath(proj);
  const fill = { inside: "#6da7ec", adjacent: "#f6a37f", elsewhere: "#cfeee2" };
  root.append("g").selectAll("path").data(geo.nta.features).join("path").attr("d", path)
    .attr("fill", d => fill[areaOf.get(d.properties.nta_name) || "elsewhere"]).attr("stroke", "#fff").attr("stroke-width", 0.7);
  root.append("path").datum(geo.zone.features[0]).attr("d", path).attr("fill", "none").attr("stroke", C.ink)
    .attr("stroke-width", 2.5).attr("stroke-dasharray", "7 4");
  root.append("g").selectAll("circle").data(entries).join("circle")
    .attr("cx", d => proj([d.lon, d.lat])[0]).attr("cy", d => proj([d.lon, d.lat])[1]).attr("r", 5.5)
    .attr("fill", C.ink).attr("stroke", "#fff").attr("stroke-width", 1.5);
  // legend (bottom right: open water / Staten Island side is empty)
  const lg = svg.append("g").attr("transform", `translate(18,${H - 190})`);
  lg.append("rect").attr("x", -10).attr("y", -12).attr("width", 300).attr("height", 186).attr("rx", 8).attr("fill", "#fff").attr("opacity", 0.92);
  [["Congestion Relief Zone", fill.inside], ["Within 2 km (adjacent)", fill.adjacent], ["Rest of NYC", fill.elsewhere]].forEach(([t, c], i) => {
    lg.append("rect").attr("y", i * 40).attr("width", 28).attr("height", 28).attr("rx", 4).attr("fill", c).attr("stroke", "#fff");
    lg.append("text").attr("x", 40).attr("y", i * 40 + 21).attr("class", "lbl-s").text(t);
  });
  lg.append("circle").attr("cx", 14).attr("cy", 3 * 40 + 14).attr("r", 6).attr("fill", C.ink);
  lg.append("text").attr("x", 40).attr("y", 3 * 40 + 21).attr("class", "lbl-s").text("Vehicle entry point");
}

// ---------------------------------------------------------------- Q1 heatmap
async function q1() {
  const rows = await d3.csv(DATA + "q1_weekday_profile.csv", d => ({ e: d.entry_point, h: +d.hour, v: +d.avg_weekday_entries }));
  const tot = d3.rollup(rows, v => d3.sum(v, d => d.v), d => d.e);
  const ents = [...tot.keys()].sort((a, b) => tot.get(b) - tot.get(a));
  const W = width("#p-q1"), H = 392, M = { top: 32, right: 140, bottom: 62, left: 222 };
  const iw = W - M.left - M.right, ih = H - M.top - M.bottom;
  const svg = svgIn("#p-q1", W, H), g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);
  const x = d3.scaleBand().domain(d3.range(24)).range([0, iw]).paddingInner(0.06);
  const y = d3.scaleBand().domain(ents).range([0, ih]).paddingInner(0.12);
  const max = d3.max(rows, d => d.v);
  const col = d3.scaleSequential(d3.interpolateRgbBasis(BLUE_RAMP)).domain([0, max]);
  g.selectAll("rect.c").data(rows).join("rect").attr("x", d => x(d.h)).attr("y", d => y(d.e))
    .attr("width", x.bandwidth()).attr("height", y.bandwidth()).attr("fill", d => col(d.v));
  g.append("g").selectAll("text").data(ents).join("text").attr("class", "lbl-s").attr("x", -10)
    .attr("y", d => y(d) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => SHORT[d] || d);
  const hrs = [0, 6, 12, 18];
  const hl = h => h === 0 ? "12 a.m." : h === 12 ? "noon" : h < 12 ? h + " a.m." : (h - 12) + " p.m.";
  g.append("g").selectAll("text").data(hrs).join("text").attr("class", "lbl-s").attr("x", d => x(d)).attr("y", -10).text(hl);
  // 8 a.m. peak marker
  g.append("text").attr("class", "lbl-b").attr("x", x(8) + x.bandwidth() / 2).attr("y", ih + 26).attr("text-anchor", "middle").text("▲ 8 a.m. peak");
  // daily totals
  const bx = d3.scaleLinear().domain([0, d3.max(tot.values())]).range([0, M.right - 70]);
  const bg = g.append("g").attr("transform", `translate(${iw + 12},0)`);
  bg.append("text").attr("class", "note").attr("y", -10).text("per day");
  bg.selectAll("rect").data(ents).join("rect").attr("y", d => y(d)).attr("height", y.bandwidth()).attr("width", d => bx(tot.get(d)))
    .attr("fill", "#9ec5f4");
  bg.selectAll("text.v").data(ents).join("text").attr("class", "lbl-s").attr("x", d => bx(tot.get(d)) + 6)
    .attr("y", d => y(d) + y.bandwidth() / 2).attr("dy", "0.35em").text(d => k(tot.get(d)));
  // color legend
  const lw = 220, lgx = 0, lgy = ih + 56;
  const defs = svg.append("defs"), gr = defs.append("linearGradient").attr("id", "q1g");
  BLUE_RAMP.forEach((c, i) => gr.append("stop").attr("offset", i / (BLUE_RAMP.length - 1)).attr("stop-color", c));
  const lg = g.append("g").attr("transform", `translate(${iw - lw},${lgy - 14})`);
  lg.append("rect").attr("width", lw).attr("height", 14).attr("fill", "url(#q1g)");
  lg.append("text").attr("class", "note").attr("x", -8).attr("y", 13).attr("text-anchor", "end").text("entries per hour: 0");
  lg.append("text").attr("class", "note").attr("x", lw + 6).attr("y", 13).text(d3.format(",.0f")(Math.round(max / 100) * 100));
  return { total: d3.sum(tot.values()) };
}

// ---------------------------------------------------------------- Q2 change by class
async function q2() {
  const [w, bt] = await Promise.all([
    d3.csv(DATA + "q2_weekly_by_class.csv", d => ({ wk: d.week_start, cls: d.vehicle_class, per: d.time_period, e: +d.entries,
      p: d.entries_same_week_prev_year === "" ? null : +d.entries_same_week_prev_year })),
    d3.csv(DATA + "q2_bt_yoy.csv", d => ({ fac: d.facility, c: +d.crossings, p: +d.crossings_same_month_2024 })),
  ]);
  // Jan–Sep 2026 vs the same weeks of 2025; weeks after Sep 27, 2026 were preliminary (see report, Q2)
  const use = w.filter(d => d.p != null && d.wk >= "2026-01-01" && d.wk <= "2026-09-27");
  const ch = d3.rollup(use, v => 100 * (d3.sum(v, d => d.e) / d3.sum(v, d => d.p) - 1), d => d.cls, d => d.per);
  const NAME = { "1 - Cars, Pickups and Vans": "Cars, pickups, vans", "TLC Taxi/FHV": "Taxis & ride-hail", "4 - Buses": "Buses",
    "2 - Single-Unit Trucks": "Single-unit trucks", "3 - Multi-Unit Trucks": "Multi-unit trucks", "5 - Motorcycles": "Motorcycles" };
  const order = Object.keys(NAME);
  const W = width("#p-q2"), H = 340, M = { top: 46, right: 172, bottom: 36, left: 236 };
  const iw = W - M.left - M.right, ih = H - M.top - M.bottom;
  const svg = svgIn("#p-q2", W, H), g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);
  const x = d3.scaleLinear().domain([-36, 10]).range([0, iw]);
  const y = d3.scaleBand().domain(order).range([0, ih]).paddingInner(0.28);
  const y1 = d3.scaleBand().domain(["Peak", "Overnight"]).range([0, y.bandwidth()]).paddingInner(0.1);
  const PC = { Peak: C.blue, Overnight: C.orange };
  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).tickValues([-30, -20, -10, 0, 10]).tickSize(-ih)
    .tickFormat(pct).tickPadding(8)).call(a => a.select(".domain").remove());
  g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", -6).attr("y2", ih).attr("stroke", C.ink).attr("stroke-width", 1.5);
  order.forEach(cls => {
    const gg = g.append("g").attr("transform", `translate(0,${y(cls)})`);
    gg.append("text").attr("class", cls === order[0] || cls === order[1] ? "lbl-b" : "lbl").attr("x", -12).attr("y", y.bandwidth() / 2)
      .attr("dy", "0.35em").attr("text-anchor", "end").text(NAME[cls]);
    ["Peak", "Overnight"].forEach(per => {
      const v = ch.get(cls).get(per);
      gg.append("rect").attr("x", x(Math.min(0, v))).attr("width", Math.abs(x(v) - x(0))).attr("y", y1(per)).attr("height", y1.bandwidth())
        .attr("fill", PC[per]);
      gg.append("text").attr("class", "lbl-b").attr("x", iw + (per === "Peak" ? 78 : 166)).attr("y", y.bandwidth() / 2)
        .attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", PC[per]).text(pct(v));
    });
  });
  const lg = svg.append("g").attr("transform", `translate(0,14)`);
  [["Peak (full toll)", PC.Peak], ["Overnight (reduced toll)", PC.Overnight]].forEach(([t, c], i) => {
    lg.append("rect").attr("x", i * 220).attr("y", -2).attr("width", 20).attr("height", 20).attr("fill", c);
    lg.append("text").attr("class", "lbl-s").attr("x", i * 220 + 28).attr("y", 15).text(t);
  });
  svg.append("text").attr("class", "note").attr("x", M.left + iw + 78).attr("y", M.top - 12).attr("text-anchor", "end").text("peak");
  svg.append("text").attr("class", "note").attr("x", M.left + iw + 166).attr("y", M.top - 12).attr("text-anchor", "end").text("night");
  // before/after at the two tunnels with pre-toll counts (2025 vs 2024)
  const tun = d3.rollup(bt, v => 100 * (d3.sum(v, d => d.c) / d3.sum(v, d => d.p) - 1), d => d.fac);
  d3.select("#p-q2-cap").html(`Jan–Sep 2026 vs. same weeks of 2025. <b>Before vs. after</b> (2025 vs. 2024): Hugh L. Carey Tunnel
    ${pct1(tun.get("Hugh L. Carey Tunnel"))}, Queens Midtown Tunnel ${pct1(tun.get("Queens Midtown Tunnel"))}. Source: MTA CRZ Entries; B&amp;T Crossings.`);
}

// ---------------------------------------------------------------- Q4 speeds
async function q4() {
  const rows = await d3.csv(DATA + "m2_q4_speeds_monthly.csv", d => ({ m: parseYM(d.year_month), a: d.area, s: +d.avg_speed_mph }));
  const W = width("#p-q4"), H = 300, M = { top: 20, right: 150, bottom: 38, left: 86 };
  const iw = W - M.left - M.right, ih = H - M.top - M.bottom;
  const svg = svgIn("#p-q4", W, H), g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);
  const x = d3.scaleTime().domain(d3.extent(rows, d => d.m)).range([0, iw]);
  const y = d3.scaleLinear().domain([6, 22]).range([ih, 0]);
  g.append("rect").attr("x", x(new Date(2020, 2, 1))).attr("width", x(new Date(2020, 5, 30)) - x(new Date(2020, 2, 1)))
    .attr("height", ih).attr("fill", C.neutral);
  g.append("text").attr("class", "note").attr("x", x(new Date(2020, 6, 15))).attr("y", 18).text("2020 lockdown");
  yGrid(g, y, iw, 5, d => d + " mph");
  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(d3.timeYear).tickSizeOuter(0).tickPadding(8));
  const toll = x(new Date(2025, 0, 5));
  g.append("line").attr("x1", toll).attr("x2", toll).attr("y1", 0).attr("y2", ih).attr("stroke", C.ink).attr("stroke-width", 2);
  g.append("text").attr("class", "lbl-b").attr("x", toll - 8).attr("y", 18).attr("text-anchor", "end").text("Toll starts →");
  const by = d3.group(rows, d => d.a);
  const line = d3.line().x(d => x(d.m)).y(d => y(d.s)).curve(d3.curveMonotoneX);
  ["rest_of_nyc", "adjacent", "inside"].forEach(a => {
    const s = by.get(a);
    g.append("path").datum(s).attr("d", line).attr("fill", "none").attr("stroke", AREA[a].color).attr("stroke-width", a === "inside" ? 4.5 : 3);
    const last = s[s.length - 1];
    g.append("text").attr("class", "lbl-b").attr("x", iw + 10).attr("y", y(last.s)).attr("dy", "0.35em").attr("fill", AREA[a].color)
      .text(a === "inside" ? "Zone" : a === "adjacent" ? "Ring" : "Rest of NYC");
  });
  // Jan–Aug 2024 vs Jan–Aug 2025 inside the zone
  const ja = yr => d3.mean(by.get("inside").filter(d => d.m.getFullYear() === yr && d.m.getMonth() <= 7), d => d.s);
  const a24 = ja(2024), a25 = ja(2025);
  const cg = g.append("g").attr("transform", `translate(${x(new Date(2020, 8, 1))},${y(6.7)})`);
  cg.append("text").attr("class", "lbl").text(`Zone, Jan–Aug: ${d3.format(".1f")(a24)} → `)
    .append("tspan").attr("font-weight", 800).attr("fill", C.blue).text(`${d3.format(".1f")(a25)} mph`);
}

// ---------------------------------------------------------------- Q7 safety slope
async function q7() {
  const rows = await d3.csv(DATA + "q7_monthly_by_area.csv", d => ({ y: +d.year_month.slice(0, 4), m: +d.year_month.slice(5, 7), a: d.area, c: +d.crashes }));
  const js = d3.rollup(rows.filter(d => d.m <= 9), v => d3.sum(v, d => d.c), d => d.a, d => d.y);
  const years = [2023, 2024, 2025, 2026], areas = ["elsewhere", "adjacent", "inside"];
  const idx = areas.map(a => ({ a, pts: years.map(yr => ({ yr, v: 100 * js.get(a).get(yr) / js.get(a).get(2024) })) }));
  const W = width("#p-q7"), H = 300, M = { top: 20, right: 210, bottom: 38, left: 64 };
  const iw = W - M.left - M.right, ih = H - M.top - M.bottom;
  const svg = svgIn("#p-q7", W, H), g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);
  const x = d3.scalePoint().domain(years).range([0, iw]).padding(0.15);
  const y = d3.scaleLinear().domain([94, 116]).range([ih, 0]);
  yGrid(g, y, iw, 5, d => d);
  g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", y(100)).attr("y2", y(100)).attr("stroke", C.ink2).attr("stroke-width", 1.5).attr("stroke-dasharray", "6 4");
  g.append("text").attr("class", "note").attr("x", 4).attr("y", y(100) + 26).text("2024 level = 100");
  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0).tickPadding(12).tickFormat(d => d + (d === 2026 ? " (Jan–Sep)" : "")))
    .call(a => a.select(".domain").remove());
  const tx = (x(2024) + x(2025)) / 2;
  g.append("line").attr("x1", tx).attr("x2", tx).attr("y1", 0).attr("y2", ih).attr("stroke", C.ink).attr("stroke-width", 2);
  g.append("text").attr("class", "lbl-b").attr("x", tx + 8).attr("y", 18).text("Toll starts");
  const line = d3.line().x(d => x(d.yr)).y(d => y(d.v));
  const lab = { inside: "Zone", adjacent: "Ring", elsewhere: "Rest of NYC" };
  idx.forEach(({ a, pts }) => {
    g.append("path").datum(pts).attr("d", line).attr("fill", "none").attr("stroke", AREA[a].color).attr("stroke-width", a === "inside" ? 4.5 : 3);
    g.selectAll(null).data(pts).join("circle").attr("cx", d => x(d.yr)).attr("cy", d => y(d.v)).attr("r", a === "inside" ? 8 : 6)
      .attr("fill", AREA[a].color).attr("stroke", "#fff").attr("stroke-width", 2);
    const l = pts[pts.length - 1];
    g.append("text").attr("class", "lbl-b").attr("x", iw + 14).attr("y", y(l.v)).attr("dy", "0.35em").attr("fill", AREA[a].color)
      .text(`${lab[a]} ${d3.format(".0f")(l.v)}`);
  });
  // value labels for 2025 inside
  const z25 = idx.find(d => d.a === "inside").pts[2];
  g.append("text").attr("class", "lbl-b").attr("x", x(2025) - 14).attr("y", y(z25.v) + 22).attr("text-anchor", "end").attr("fill", C.blue)
    .text(d3.format(".0f")(z25.v));
}

// ---------------------------------------------------------------- Q6 subway growth by area
async function q6() {
  const rows = await d3.csv(DATA + "q6_subway_by_area.csv", d => ({ m: parseYM(d.year_month), a: d.area, p: +d.pct_change }));
  const W = width("#p-q6"), H = 230, M = { top: 14, right: 150, bottom: 38, left: 76 };
  const iw = W - M.left - M.right, ih = H - M.top - M.bottom;
  const svg = svgIn("#p-q6", W, H), g = svg.append("g").attr("transform", `translate(${M.left},${M.top})`);
  const x = d3.scaleTime().domain(d3.extent(rows, d => d.m)).range([0, iw]);
  const y = d3.scaleLinear().domain([0, 20]).range([ih, 0]);
  yGrid(g, y, iw, 4, d => "+" + d + "%");
  g.append("g").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(d3.timeMonth.every(6)).tickFormat(d3.timeFormat("%b %Y")).tickSizeOuter(0).tickPadding(8));
  const by = d3.group(rows, d => d.a);
  const line = d3.line().x(d => x(d.m)).y(d => y(d.p)).curve(d3.curveMonotoneX);
  const lab = { inside: "Zone", adjacent: "Ring", elsewhere: "Rest of NYC" };
  const ends = [];
  ["elsewhere", "adjacent", "inside"].forEach(a => {
    const s = by.get(a);
    g.append("path").datum(s).attr("d", line).attr("fill", "none").attr("stroke", AREA[a].color).attr("stroke-width", a === "inside" ? 4.5 : 3);
    ends.push({ a, v: d3.mean(s.slice(-3), d => d.p) });
  });
  // labels spread so they never overlap
  ends.sort((p, q) => q.v - p.v).forEach((d, i) => {
    g.append("text").attr("class", "lbl-b").attr("x", iw + 10).attr("y", 24 + i * 30).attr("fill", AREA[d.a].color).text(lab[d.a]);
  });
}

// ---------------------------------------------------------------- Q5/Q8 neighborhood map + ranked list
async function q8(geo, nta) {
  const W = width("#p-q8"), H = 372;
  const svg = svgIn("#p-q8", W, H);
  const MW = 300;
  const byName = new Map(nta.map(d => [d.nta, d]));
  const focus = { type: "MultiPoint", coordinates: [[-74.03, 40.685], [-73.925, 40.795]] };
  const proj = d3.geoMercator().fitExtent([[0, 0], [MW, H]], focus);
  const path = d3.geoPath(proj);
  const col = d3.scaleDiverging(d3.interpolateRgbBasis(DIV_RAMP)).domain([-30, 0, 30]).clamp(true);
  svg.append("defs").append("clipPath").attr("id", "q8clip").append("rect").attr("width", MW).attr("height", H).attr("rx", 10);
  const mg = svg.append("g").attr("clip-path", "url(#q8clip)");
  mg.append("rect").attr("width", MW).attr("height", H).attr("fill", "#f4f8fb");
  mg.append("g").selectAll("path").data(geo.nta.features).join("path").attr("d", path)
    .attr("fill", d => { const r = byName.get(d.properties.nta_name); return r ? col(r.ch) : C.land; })
    .attr("stroke", "#fff").attr("stroke-width", 0.8);
  mg.append("path").datum(geo.zone.features[0]).attr("d", path).attr("fill", "none").attr("stroke", C.ink).attr("stroke-width", 2.2).attr("stroke-dasharray", "6 4");
  // ranked list: biggest rises and falls among all 30 neighborhoods
  const sorted = nta.slice().sort((a, b) => b.ch - a.ch);
  const up = sorted.slice(0, 4), down = sorted.slice(-4).reverse();
  const lx = MW + 26, lw = W - lx;
  const lg = svg.append("g").attr("transform", `translate(${lx},0)`);
  const NICK = { "Stuyvesant Town-Peter Cooper Village": "Stuyvesant Town", "Queensbridge-Ravenswood-Dutch Kills": "Queensbridge",
    "Downtown Brooklyn-DUMBO-Boerum Hill": "Downtown Brooklyn", "Upper West Side-Lincoln Square": "UWS–Lincoln Sq.",
    "The Battery-Governors Island-Ellis Island-Liberty Island": "The Battery", "Tribeca-Civic Center": "Tribeca" };
  const short = s => NICK[s] || s.split("-")[0];
  const _unused = s => s.replace("-Peter Cooper Village", "").replace("Queensbridge-Ravenswood-Dutch Kills", "Queensbridge–Ravenswood")
    .replace("Downtown Brooklyn-DUMBO-Boerum Hill", "Downtown Brooklyn–DUMBO").replace("Upper West Side-Lincoln Square", "UWS–Lincoln Sq.")
    .replace("The Battery-Governors Island-Ellis Island-Liberty Island", "The Battery").replace("Tribeca-Civic Center", "Tribeca–Civic Ctr.");
  const bw = d3.scaleLinear().domain([0, 30]).range([0, 120]);
  const block = (title, list, y0, c) => {
    lg.append("text").attr("class", "lbl-b").attr("y", y0).attr("fill", c).text(title);
    list.forEach((d, i) => {
      const yy = y0 + 14 + i * 32;
      lg.append("rect").attr("x", lw - 128).attr("y", yy + 4).attr("width", bw(Math.abs(d.ch))).attr("height", 18).attr("fill", col(d.ch));
      lg.append("circle").attr("cx", 7).attr("cy", yy + 13).attr("r", 6).attr("fill", AREA[d.area].color);
      lg.append("text").attr("class", "lbl-s").attr("x", 20).attr("y", yy + 20).text(short(d.nta));
      lg.append("text").attr("class", "lbl-s").attr("x", lw - 136).attr("y", yy + 20).attr("text-anchor", "end").attr("font-weight", 700).text(pct(d.ch));
    });
  };
  block("More crashes", up, 22, "#b52f2f");
  block("Fewer crashes", down, 22 + 14 + 4 * 32 + 34, "#184f95");
  const key = lg.append("g").attr("transform", `translate(0,${H - 8})`);
  [["inside", "Inside the zone"], ["adjacent", "Adjacent"]].forEach(([a, t], i) => {
    key.append("circle").attr("cx", 7 + i * 220).attr("cy", -6).attr("r", 6).attr("fill", AREA[a].color);
    key.append("text").attr("class", "note").attr("x", 20 + i * 220).attr("y", 0).text(t);
  });
}

// ---------------------------------------------------------------- QR code
async function qr() {
  const txt = await (await fetch("qr_repo.svg")).text();
  document.querySelector("#qr").innerHTML = txt.replace(/<\?xml[^>]*>/, "").replace(/width="[^"]*" height="[^"]*"/, "");
}

(async function main() {
  const [geo, nta, entries] = await Promise.all([
    Promise.all([d3.json(GEO + "nta2020.geojson"), d3.json(GEO + "zone.geojson")]).then(([nta, zone]) => ({ nta, zone })),
    d3.csv(DATA + "q5_nta_crash_change.csv", d => ({ nta: d.nta_name, area: d.area, ch: +d.crash_change_pct })),
    d3.csv(DATA + "q1_entry_point_summary.csv", d => ({ e: d.detection_group, lat: +d.lat, lon: +d.lon })),
  ]);
  await Promise.all([locator(geo, nta, entries), q1(), q2(), q4(), q7(), q6(), q8(geo, nta), qr()]);
  document.body.dataset.ready = "1";
})().catch(e => { console.error(e); document.body.dataset.ready = "error"; });
