# Implementation guidance

## Player home / Tidewake Village
Use 07_full_player_house from room_layouts.json as the starting layout. The entry is at (10,12); connect the village exterior door to this tile and trigger exit when walking south. Add collision outside the floor and on wall/partition tiles. Clear explicit door passages. Do not block the entire image rectangle for tall furniture; use the base footprint in the catalogue and sort at the base y coordinate.

## Sleep
Player bed anchor (2,2), interaction tiles (2,4) and (3,4). When player faces the bed and confirms, play fade-out, advance to chosen morning time if appropriate, restore party HP, energy/PP and status per your existing healing rules, then fade in and save. Use player_bed_sleep_highlight as optional interaction state, bedside_lantern_night for nighttime. Keep the rug walkable. Avoid granting duplicate rewards or triggering repeatedly while holding input.

## Creature roaming
Use persistent creature IDs from storage, not species IDs; allow 0–4 unique stored creatures. Do not remove them from storage merely for display; reserve them against conflicting operations. Party creatures are excluded unless deliberately supported. Save selected IDs with the save slot. On entering, resolve the current storage records, skip invalid IDs and instantiate their actual overworld sprites on four unique spawn tiles. Use the den bounds and static collision masks; choose walkable free neighboring tiles, avoiding doorways and blocked props. Reserve movement targets so creatures cannot overlap; idle 1–4 seconds between steps, occasionally visit cushions/bowls if allowed. Revalidate after a creature is withdrawn or transferred; despawn it and free its slot. Large creatures may require smaller overworld scale or alternate anchors. No creatures are baked into the pack. The recommended den is the combined house right wing, or standalone 03_creature_roaming_room for a larger room. Spawn points and bounds are in room_layouts.json.

## Doors and animations
Closed door blocks the doorway, open state clears only the portal's collision, not surrounding wall. Play front/room door frames forward once, reverse to close. Lock interaction until animation completes. Set collision based on actual portal tile (not the visual alpha). Animation_manifest.json records each frame, strip size and suggested timing; fire, lantern, candle, shimmer and curtain loop. Sparkle is optional. Align all frames to the same top-left anchor; keep actor sorting independent of animation.

## Customisation
Store furniture placement and rotation/variant as asset IDs plus tile coordinates; reject overlap of blocking footprints and preserve passage/spawn/interaction tiles. Props marked decor_overlay may be placed on a table; wall_overlay is for wall-mounted items. Keep four spawn points and connectivity when changing a den. Border-mask suffixes name the selected edges (N/E/S/W), with none for plain tile.

## Verification before shipping
Load the asset pack in the actual Riftbound renderer; confirm scale, depth sorting, palette and collision against the current build. Test entry/exit, sleep, full/empty storage, save/reload, four creatures with collision, swapping and removal, and day/night state. This ZIP contains no changes to game code or saves.
