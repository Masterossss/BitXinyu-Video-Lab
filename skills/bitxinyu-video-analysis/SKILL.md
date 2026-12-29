---
name: bitxinyu-video-analysis
description: "Analyze and independently recreate reference motion graphics with traceable frames, shot segmentation, typography, lighting, camera and state mechanisms; use for 比特新语, 视频分析, 视频复刻, 样片, HTML/SVG/Canvas 动画, 20秒复刻, 抽帧, 对拍, 逐帧校准, MP4 export, or evidence-backed visual quality review."
---

# Video analysis and recreation

## Establish the evidence

Locate the explicitly supplied or authorized source video. If this is an existing project, read its current runbook, ledger, latest checkpoint and frozen versions before editing. Never assume a drive letter, an accessible source, or a previous task's completion. Use only accessible files and avoid duplicate work. If evidence is missing, identify the blocked range and do not invent observations or measurements.

For each source record filename/ID, duration, resolution, frame rate, SHA-256, timestamp basis and sampling interval. Use `scripts/prepare-evidence.cjs` when Node.js, FFmpeg and FFprobe are available; it extracts decoded frames with actual presentation timestamps and a manifest. Distinguish nominal time, nearest frame, actual PTS and approximate segment boundary. In an environment without these tools, use the available authorized decoder or existing frames, and mark limits.

## Analyze

### Mandatory overview gate

Before any local corrections, preview the whole requested time range (and the full source's broad structure when it is relevant). Use `scripts/review-overview.cjs` to generate evenly sampled contact sheets and coarse 4×3 luminance/error diagnostics from a source and optional replica. Visually inspect all pages. Write a concise prioritized work plan with scope, evidence, target, acceptance gate, and next action. Do not start pixel-level tuning before this gate. See [overview and prioritization](references/overview.md).

Order work by user-visible impact: missing scene or timing/state errors → composition, motion, camera and hierarchy → global/local light and palette → typography and edges → small particles/texture. Check render/export color metadata before interpreting brightness differences as renderer defects. Preserve working behavior; if a large correction regresses the overview, reject or revise it instead of adding more local fixes.

1. First cover the entire requested range with contiguous near-boundary segments. Describe subject, composition, color, typography, movement, transitions, layering and probable implementation.
2. Select one or two key windows. Densify sampling around start, peak, and end. Quantify anchor position/bounds, ROI size and RGB/luma (decoded pixels, not material color), text baseline/width, timing and state numbers.
3. Prefix observation (O), measurement (M), and implementation hypothesis (I) where ambiguity matters. Unknown author font, software, assets, or private source code remain unknown. Do not equate depicted figures with verified real-world claims.
4. Use [visual mechanism reference](references/mechanisms.md) to choose an approach. Treat its parameters as starting hypotheses, not universal measurements. If a project has a designated holdout, exclude it from mechanism selection and parameter fitting; freeze the component version before testing.

## Recreate

Map source time to frame: sourceStart + frameIndex/fps. For 20 seconds at 30 fps, use 600 frames indexed 0–599. For a new selection, choose a coherent sequence that includes at least one significant transition. Preserve frozen samples, creating a distinct derivative for updates.

Make an editable self-contained HTML/SVG/Canvas implementation when requested. Separate world coordinates, camera, screen-aligned HUD/subtitles, state, lighting, texture and overlays. Keep object IDs across camera changes. Use proportional character widths for digits/Latin/punctuation, and full-width CJK as an initial candidate. Animate text, paths, counters and effects from frame and a fixed seed, not wall-clock state.

Expose a seekFrame(frameIndex) API with fps, frameCount and sourceStart, playback/pause, timeline, frame step, and a capture mode without controls. Recompute visible and hidden state explicitly. Check initial frame, key transitions, mid/end frames, reverse seeks and repeated rendering. Read [render and acceptance](references/acceptance.md) for export and comparison.

## Deliver and verify

Use a real renderer to test, not just syntax checking. Export a playable MP4 if requested and the authorized environment supports it; otherwise deliver the HTML and describe what is blocked. Use `scripts/verify-recreation.cjs` to check output dimensions, frame rate, decoded frame count, duration and framewise diagnostic scores. Never claim technical validity is visual fidelity. Never substitute source video frames into the recreation unless expressly requested as an overlay for comparison. Keep original audio separate; if no appropriate audio is provided, mark the result silent.

Compare at least start, peak and end of each major transition and record specific local geometry, state, type, color and movement residuals. Fix highest-impact differences first, recheck after changes, preserve earlier versions and avoid endless rework. Report which checks passed and which failed. Save independent checkpoint before updating the current ledger. Do not report the workflow as installed, invoked, or validated if only a package or draft exists.
