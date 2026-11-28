/**
 * Saves and restores a singleplayer page's state in localStorage.
 * Changing a version discards what users have saved under the old one.
 */
function createSoloStorage (prefix, versions) {
  // the JSON of each object when it was last seen
  const last = {};

  return Object.freeze({
    /** Calls back with the saved object, if there is a current one. */
    restore (name, callback) {
      const key = `${prefix}-${name}`;
      const saved = window.localStorage.getItem(key);
      if (!saved) { return; }
      try {
        const parsed = JSON.parse(saved);
        if (parsed.version !== versions[name]) { throw new Error(); }
        callback(parsed);
      } catch {
        window.localStorage.removeItem(key);
      }
    },

    /** Saves whatever has changed since the last call. The first call only records the state. */
    update (room) {
      for (const [name, version] of Object.entries(versions)) {
        // query and settings are objects on the room; mode is a plain string, so wrap it
        const value = name === 'mode' ? { mode: room.mode } : room[name];
        const serialized = JSON.stringify(value);
        if (name in last && serialized !== last[name]) {
          window.localStorage.setItem(`${prefix}-${name}`, JSON.stringify({ ...value, version }));
        }
        last[name] = serialized;
      }
    }
  });
}

export const tossupStorage = createSoloStorage('singleplayer-tossup', { mode: '2025-01-14', query: '2025-05-07', settings: '2024-11-02' });
export const bonusStorage = createSoloStorage('singleplayer-bonus', { mode: '2025-01-14', query: '2025-05-07', settings: '2026-05-10' });
export const tossupBonusStorage = createSoloStorage('singleplayer', { mode: '2026-10-18', query: '2026-10-18', settings: '2026-10-18' });
