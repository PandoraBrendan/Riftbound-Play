# Riftbound — Player House & Indoor Interiors V1

Original grid-authored, rustic fantasy pixel-art asset pack. 238 individual RGBA PNG assets, 8 animation sequences with strip sheets, seven room previews, reference atlases, and layout/animation metadata. Artwork uses a 24-pixel logical grid enlarged 2× with nearest-neighbour sampling to the 48-pixel game tile grid. No external copyrighted game art is included.

## Import
- Use 48×48 world tiles. Multi-tile sprites are exact multiples of 48.
- Import individual files as textures, not the labeled reference atlases. Use nearest-neighbour filtering, clamp texture edges, no mipmap smoothing.
- Base floor tiles intentionally fill their entire tile; props and overlays have real alpha. Preview images are assembled examples, not gameplay tiles.
- Draw floor → floor overlay → walls → objects (depth-sort by foot/base) → decor/wall overlays → actors with depth sorting → lighting/UI. Wall upper sections may be overhangs. Use actual collision data instead of alpha bounds.
- Catalogue coordinates are local tile coordinates from top-left. A value such as `0,1;1,1` blocks two tiles in the second row. Interaction coordinates can be outside the sprite. `none` means no extra collision; walls/room perimeter may still block access.
- Use `room_layouts.json` to reconstruct the preview placements; coordinates are zero-based tile positions; pixel offsets are in final 48px units. Entries are drawn in listed order for exact preview reproduction. For gameplay, replace preview ordering with your engine's depth rules.

## Files
01 flooring: seamless surfaces and border masks; 02 walls; 03 doors/windows; 04 furniture; 05 player-specific assets; 06 creature den; 07 decorations; 08 individual animation frames and strips; 09 labeled reference atlases; 10 seven modular room previews; 11 documentation.

See IMPLEMENTATION.md for sleep, roaming and doors, and animation_manifest.json for frame timings. This is an art/data pack, not an engine-integrated or playtested build. Verify sprite scale against existing Riftbound characters before shipping.
