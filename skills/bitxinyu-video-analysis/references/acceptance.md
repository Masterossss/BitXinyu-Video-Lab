# Render and acceptance

## Evidence extraction

Prerequisites: Node.js and FFmpeg/FFprobe available on PATH in the selected authorized environment.

```
node scripts/prepare-evidence.cjs source.mp4 evidence-new --interval 4 --window 14 20 0.25 --window 27 34 0.25
```

Use distinct output directories. Each output has real decoded PTS plus relative time and source SHA-256; review evidence manually, not an automatic shot-cut detector. For finer timing, use the actual source fps and choose a smaller positive step. Do not misinterpret a high-luminance change as a cut.

## Reproducible export

Before changing light levels, check the encoder and muxer. Use ffprobe to read `color_range,color_space,color_transfer,color_primaries,pix_fmt` from source and replica; inspect actual decoded RGB against canvas RGB at a few aligned frames. Untagged full-range H.264 can be interpreted as limited-range by a decoder, crushing shadows. Verify the actual encoder behavior rather than assuming a range. If evidence shows a metadata-only mismatch, remux with correct metadata and compare again, preserving the original. For H.264 demonstrated to carry full-range BT.709 samples, FFmpeg's h264_metadata bitstream filter can signal the missing range; do not apply that flag universally or relabel truly limited-range data. Preserve actual transfer/matrix or explicitly convert; check the decoded export against the renderer and source before selecting a correction.

Render by frame index rather than recording wall-clock playback. For browser SVG, clone/serialize the current SVG, include its CSS and internal defs, rasterize to a canvas at fixed dimensions (check actual font/fallback, filters and clipping). Use authorized renderer and local file paths only. WebCodecs, when available, can encode each frame with timestamp round(index × 1e6 / fps), then mux the H.264 Annex B stream with FFmpeg. Alternatively render ordered PNG frames and encode with FFmpeg at specified fps. Avoid encoding unintended player chrome or source image layers.

Verify the output with:

```
node scripts/verify-recreation.cjs source.mp4 replica.mp4 14 20 30 960 540 0 150 300 420 599
```

Arguments are source, replica, source-start seconds, duration, fps, output width, output height, and optional frame indices. The tool reads both videos, reports decoded frame count and nominal seek comparisons at 480×270. For VFR or precise boundaries, consult actual PTS. RGB MAE and PSNR are diagnostic regressions, affected by source watermark, compression and fonts; not single pass/fail measures.

## Per-window evidence

Record:

- Source ID/hash; source time, relative output time, frame/PTS; original and replica paths.
- Scene/camera anchors in one normalized coordinate system; the same ROI size/position for each image; color values, object bounds, text width/baseline, relevant event number.
- Observed transition start/peak/end, actual motion direction, semantic color and layer ordering. Compare the state before and after a seek to a different time.
- Pass/fail and residual with a next action. Explicitly label incomplete evidence, unknowns, and unsupported effects. Do not say 'pixel-perfect' on the basis of screenshots or a metric.

## Minimum handoff

Deliver editable implementation, optional MP4, verification report and source references. Preserve v1 for comparison when making v2, and explain regressions even if other details improve. Avoid unrequested deletion or public release. For a frozen holdout, save test-specific parameters separately; don't update the training component and call the revised result blind.
