# Taurewild 9.1.56 – Full-party multiplayer

Hosted friendly PvP and Twinwake support an opt-in protocol capability (9156). Both participants must support it, otherwise the existing single-lead/9155 protocol continues. Choose an opening fighter and bring up to six valid Taurelings. HP, PP and the two Field Tonics (restore 35% max HP) and one Focus Ether (three PP per move) are session-only. The server validates targets, consumes one action per turn and synchronizes ordered events. Fainting requires selecting a living replacement before the next attack. A duel ends only when all available Taurelings are fainted (or a player forfeits or reaches the turn cap). Twinwake replenishes temporary HP, PP and supplies before each den, and retains existing capture receipts and crystal rules. No real bag, gold, party, progression, or paid entitlement is written by the new actions.

Supports the established offline-style arenas and HP bars; party and bag use existing touch and controller focus. Existing casual client-submitted stats remain untrusted by design: not ranked/competitive anti-cheat. LAN servers older than this change remain single-lead. Support moves beyond damage/Guard and the temporary items are not yet implemented.

Verdant Fields: one canonical Crossroads Rest sign rather than three overlapping versions. Removed redundant old edge-fog band, preserved boundary concealment and protected walkable tiles in new fog texture. Underlying map collision remains unchanged.

Verified locally: two real WebSocket clients, reciprocal matching PvP and Twinwake views, switch, HP and PP items, manual forced replacement, victory/retreat; mobile and desktop viewport menu and touch movement checks. Physical phones and Fire TV require retesting.
