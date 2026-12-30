# Taurewild 9.1.53 — HD-2D depth and lighting

This is a presentation-only update to the main overhead 2D map renderer. It leaves first-person WebGL experiments disabled and preserves the 9.1.52 optional first-person renderer.

- Match Verdant and Riverlands prop depth ordering to authored sprite-foot offsets. Near overlapping tree canopy becomes gently translucent so a player remains readable, while actual depth sorting and solid collisions remain intact. Static TV cache continues for other props.
- Reinforce existing directional silhouettes and use bounded soft contacts for ground creatures/people when directional shadows are absent. Region-local cached contact sheet for additional coastal, volcanic, storm, and Duskshore props and existing home floor. Flying/swimming sprites skip duplicate contact. Stronger baked cliff-face shading retains exact authored boundaries.
- Refine the existing solar and source-light effects with soft tree-gap anchored rays, warmer window and lantern light, temple crystal pools, soft and cached Duskshore and guardian glows. The current native low tier stays lightweight and no duplicate full-screen effect has been added.
- Ray textures, contact sheets and emitter/window textures are bounded caches. No GPU path activation, save schema changes, added map geometry or story/collision changes. Existing region lifecycle releases cached textures.

## Validation
Full-engine representative tests: 14 scene cases in each of mobile landscape, mobile portrait, simulated native TV, and desktop HD (56 total) with zero uncaught JS errors or missing HTTP assets. Sampled map geometry hash matched 9.1.52 across all four layouts. Actual first-person renderer source and cloud-save integration are unchanged (staged accounts still disabled). Duskshore cache-release route and all three Drowned Temple floors independently exercised. Real phones and Fire TV have not been benchmarked; browser timing measurements are not device framerate guarantees.
