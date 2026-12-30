# Heartbond · 9.1.59

Access: Party → select an owned Taureling → Heartbond. When facing the visible lead companion, the existing interact action also opens its Heartbond panel where that companion interaction is available. No map or asset changes.

## Rules

- Every owned individual has one of eight temperaments: Playful, Steadfast, Curious, Gentle, Daring, Reserved, Spirited or Serene. Temperaments are individual, not species-wide, and do not change the stats, element typing, capture odds or Prismatic status.
- Care actions: play together, talk softly, show affection, share a discovery. A favourite awards 6 trust points; another action awards 3. Each individual has a three-minute active-play reward cooldown. Care is optional, free and does not replace healing.
- The active healthy visible companion earns one bond point for each 60 tiles of actual on-foot travel; no warp, flight, mount, blocked movement, debug world or rehearsal earns points. A completed ordinary encounter adds 3 to the participating owned companions, once per encounter, not per enemy or hit. No competitive stat benefit.
- Five ranks: New companions (0), Growing trust (20), Close companions (45), Trusted partners (75), Heartbond (100). Eligible offline battle XP is increased by 2%, 3% and 5% respectively at the last three ranks, rounded down. No purchase or story gate depends on bond.
- Legacy creatures receive a deterministic temperament and starting trust up to 20 based on level; save format is additive. The property is on each owned record and is retained when evolving, swapping, depositing, withdrawing or restoring. On successful multiplayer receipt, temperament is retained if the sender's metadata arrives; bond and care start over for the new trainer. An aborted trade preserves the original record. Multiplayer battle calculation and protocol are unmodified.
- Readable portrait and landscape layout, existing Rift Sign emotes and localized feature copy in English, French, Spanish, German and Italian. Existing game assets and movement remain untouched.

## QA

Local isolated Chromium test at 430×932, 932×430 and 1280×720: real Party → individual → Heartbond UI, four favorite/nonfavorite care choices, cooldown, fail-write rollback, save reload, deposit/withdraw, walk-distance award and warp rejection, offline XP bonus/stat parity, evolution retaining metadata, facing-companion entry, deterministic legacy migration, malformed metadata recovery, actual wild victory and Prismatic capture stored correctly, plus four alternate-language UI renderings. Separate TV-style controller navigation opened the Heartbond panel; the actual hatch commit produced a Prismatic Taureling with persisted individual metadata. The test fixture only uses synthetic saves in a disposable browser. Actual physical phone/Fire TV and connected multiplayer trade round-trip remain unverified.
