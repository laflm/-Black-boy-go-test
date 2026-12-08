// src/config/network.js — CONFIG — online timings (presence/snapshot send rate, boss-intro wait).
// presenceEvery / snapshotEvery: send every N frames (60 fps -> 3 = 20/s, 6 = 10/s). introWaitMax: seconds the boss intro waits for slow allies.
export const NET={presenceEvery:3,snapshotEvery:6,introWaitMax:45};
