# Motion-graphics mechanisms

Use these independently; combine only where supported by evidence. Coordinates may be normalized to 480×270 for comparison, translating to actual export resolution consistently. Do not train a component from held-out footage.

| Mechanism | Observe / quantify | Suggested implementation | Test |
|---|---|---|---|
| Narrative type and semantic color | Per-glyph first visible frame, text bbox, baseline, stroke style, accent color | SVG glyphs or spans with proportional width; independent opacity and optional RGB fringe | No exaggerated gaps in decimal numbers; text doesn't move with world camera |
| World/screen coordinates | World anchor, vanishing point, zoom, camera offsets, fixed HUD | Single transform or perspective camera for scene; screen overlay separate | Before/after anchors agree within chosen tolerance |
| Reflection and wet surfaces | Reflector plane, source/reflection positions, intensity, distortion | Mirror transform then plane clipping, independently adjustable blur and directional distortion | Turning reflection off preserves object; report horizontal/vertical residuals |
| Deterministic event state | Counters, labels, discrete events and transitions | Pure frame/time lookup on immutable events; seeded random for particles | Seek backwards then forwards; same state; glow toggle cannot change numbers |
| Paths and curves | Endpoint, peak, reveal start/end, scale and axes | SVG stroke reveal or data-driven polyline with independent axes/labels | Same data state controls line and numeric labels |
| Stable anchors and particles | Object center, outline/eyes, trajectory, particle distribution | Keep object anchors; masks/textures/particles subordinate to geometry | Disable particles, preserve subject identity |
| Local light versus global exposure | Local peak ROI and unaffected background, blur falloff | Core, halo, haze and full-screen exposure as independent layers | Disabling exposure leaves local highlights; preserve dark floor |
| Array/grid and topology | Grid origin/spacing, row/col or node ID, state colors | One layout function plus stable data IDs; distinct topologies | Seek reproducibility; semantic colors map to correct states |
| Chapter/card/recording highlights | Screen layout, selected area, clipping, foreground title | Preserve original layout; mask/spotlight and caption independently | Highlight moves without changing underlying content/scale |

## Common pitfalls

Source image hue and luminescence are not necessarily material properties. Brightening everything can worsen match even when a single peak improves. Calibrate local ROI and shadow color before adding bloom. Use camera projection for parallax and consistent track markings; a time axis should map the same world coordinates as the moving data, not have guessed tick values. Maintain fractional-width numerals and punctuation in per-character subtitles. Never infer private tools or exact font from visual appearance. Treat source watermark differences separately and do not add them to the recreation.
