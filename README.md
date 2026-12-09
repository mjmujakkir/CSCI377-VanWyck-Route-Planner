# Jamaica–Van Wyck Route Planner (CSCI 377)

## Project overview
A route-planning demonstration for Computer Algorithms at John Jay College of Criminal Justice (CUNY). The program compares BFS, Dijkstra and A* on a directed road graph around Jamaica and the Van Wyck Expressway in Queens, using historical traffic speeds rather than live traffic.

Team members: MD MUJAKKIR (MJ) and Denise Feliz. This repository contains MJ's recovered V4 demonstration, separate from the team's other implementation.

## Run the program
1. Download [Map_Preview_V4.html](docs/Map_Preview_V4.html) using GitHub's Download raw file button.
2. Open the downloaded HTML file in a modern browser such as Chrome or Edge.
3. Select a start and destination from the intersection suggestions.
4. Select a historical departure period and click Calculate routes.
5. Scroll down to compare estimated travel time, distance, edges, nodes processed and mean computation time.

The HTML/JavaScript interface contains a precompiled C++ WebAssembly routing engine and embedded road graph. No installation or compilation is needed for the browser demo. The original standalone C++ source has not been recovered in this repository, so rebuilding the engine from source is not currently documented.

## Algorithms
- BFS: minimizes the number of road edges, not travel time.
- Dijkstra: minimizes total nonnegative travel-time weight.
- A*: guides weighted shortest-path search using a straight-line travel-time estimate.

## Sample input and observed output
Start: Jamaica Avenue & Sutphin Boulevard.
Destination: Jewel Avenue & Main Street (point 7990).
Departure period: 06:00–11:59 (Morning). Motorway avoidance off.

| Algorithm | Estimated time (min) | Distance (mi) | Edges | Nodes processed | Mean compute time (µs) |
|---|---:|---:|---:|---:|---:|
| BFS | 6.36 | 2.67 | 157 | 13883 | 665 |
| Dijkstra | 5.50 | 2.32 | 175 | 11890 | 1125 |
| A* | 5.50 | 2.32 | 175 | 5681 | 410 |

Observed in MJ's browser demo, December 9, 2026; the interface averages 20 searches, excluding graph preparation and rendering. Timing depends on machine and browser. A second observed test from 101st Avenue & 104th Street to 101st Avenue & 106th Street (point 702), afternoon, gave the same 527-foot route and 0.2-minute rounded estimate for all three algorithms.

## Runtime experiment
Run [V4_Benchmark.html](docs/V4_Benchmark.html) in Chrome and click Run benchmark. The actual December 9 browser run tested 100, 500, 1,000, 5,000, 10,000 and 17,690 reachable vertices using five warm-ups and three batches of 50 searches per algorithm. All six weighted-route checks passed. [Recorded measurements (transcribed from MJ's screenshots)](results/V4_Runtime_Results.csv). Zero-valued trials at small sizes reflect the browser timer resolution, not zero computational work.

## Data and verification
- Embedded graph: 18,566 nodes, 29,158 directed edges, 2,411 searchable intersections.
- The interface reports 295,139 historical traffic records and 263,476 positive readings; the original raw CSV is not present for independent recounting.
- [Independent reference calculations](results/v4_reference_results.csv) on the embedded graph.
- To run the supplied WebAssembly verification script, install Node.js and run `node tests/verify-v4.js` from the repository root. This script was prepared but its execution has not yet been independently confirmed. The browser demo has been run by MJ.
- [NYC DOT Traffic Speeds](https://data.cityofnewyork.us/d/i4gi-tjb9)
- [OpenStreetMap](https://www.openstreetmap.org/copyright) — © OpenStreetMap contributors, ODbL.

Historical modeled travel times are not actual driving times. Turn restrictions and grade separation are not fully verified.

## Report and AI disclosure
[V4 project report — text-only review copy](docs/CSCI377_V4_Report_Review.txt). This extracted copy omits personal emails and embedded figures. The full reviewed Word document (including screenshots) still needs to be uploaded under `docs/`. ChatGPT assisted with development, documentation, recovery of the HTML, and independent reference calculations. The team must accurately disclose this assistance and its own verification/modifications in the report.
