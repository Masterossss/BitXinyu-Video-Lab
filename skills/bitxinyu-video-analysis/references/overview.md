# Overview-first planning

Use before detailed analysis or detail refinement, including on an existing recreation. Sample evenly across the entire requested range, plus representative full-source frames if useful. Inspect the board, not just statistics. For many videos, use existing valid sparse evidence, review corpus coverage, prioritize missing or nonredundant mechanisms, and avoid repetitive re-analysis.

```
node scripts/review-overview.cjs source.mp4 replica.mp4 14 20 2 overview-pair
node scripts/review-overview.cjs source.mp4 - 0 168 12 overview-source
```

Inputs are existing source, replica (or `-` for source only), source-start seconds, duration seconds, sample spacing, and a new output directory. Source time equals source start + relative time; replica starts at relative 0. Each numbered JPG is a contact sheet; paired source left/replica right, each row one sample; source-only row-major. Read `overview.json` for exact nominal sample labels and 4×3 luminance/MAE grid. Up to 100 samples; split longer ranges or coarsen. Do not claim nominal seek times are exact PTS. Use prepare-evidence.cjs for the exact decoded frame index/PTS and denser key windows.

## Plan before making changes

1. Summarize narrative arc, dominant scenes and missing transitions, scene ownership and data/state logic.
2. Inspect layout/relative proportions and motion. Compare stable camera/subject/HUD anchors. Check alignment first; a temporal offset invalidates pixel diagnosis.
3. Compare global luminance, coarse grid and palette. If dark regions disagree consistently, separate CSS/renderer behavior from video encoding/decoding. Test encoded RGB against actual canvas and inspect color range metadata; don't automatically brighten every layer.
4. List candidates in a table: priority, scope, evidence, proposed correction, acceptance test, and residual. Example: P0 missing scene/state, P1 camera/anchor, P2 lighting/color, P3 subtitle/edge, P4 tiny details.
5. Select a small batch of the highest-impact issues, preserve stable baseline, generate a distinct candidate. Use overview recheck before fine comparisons. If correction improves one point but degrades broad coverage, record tradeoff or reject it.
6. Keep finite stopping gates: address differences affecting narrative readability or major mechanisms first. Record unresolved lower-impact differences instead of endless pixel chasing. Save checkpoint before updating the ledger.

## World and chapter examples

When a landscape sequence uses a shared ground line, reused tree/character anchors and split panels, first reconstruct the world/camera and clipping geometry; then assign each chapter palette, then add particles or edge effects. A split-screen reveal changes which scene is visible, and average luminance may jump without a global flash. Avoid treating every source as dark gold graphics. For a comparison with two trajectories, use one world axis and two immutable states, not independently animated label offsets.

Use diagnostics to select work; do not make MAE/PSNR the sole fidelity gate. Preserve scene timing, state numbers, geometry and subjective readability. Prefer coarse diagnostic tiles then local ROI and actual PTS after a specific hypothesis is selected.
