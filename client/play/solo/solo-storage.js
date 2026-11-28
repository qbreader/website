/**
 * Saves and restores a singleplayer page's mode, query and settings in localStorage.
 * Changing a version discards what users have saved under the old one.
 * @param {string} prefix - the start of each localStorage key
 * @param {{mode: string, query: string, settings: string}} versions
 */
function createSoloStorage (prefix, versions) {
  // what each saved object looked like when it was last seen
  const last = {};

  function save (name, value) {
    window.localStorage.setItem(`${prefix}-${name}`, JSON.stringify({ ...value, version: versions[name] }));
  }

  function snapshot (room) {
    return { mode: { mode: room.mode }, query: room.query, settings: room.settings };
  }

  return Object.freeze({
    /**
     * Records the room's current state, so that only later changes are saved. Call this before restoring.
     * @param {import('../../../shared/rooms/QuestionRoom.js').default} room
     */
    watch (room) {
      for (const [name, value] of Object.entries(snapshot(room))) {
        last[name] = JSON.stringify(value);
      }
    },

    /**
     * @param {'mode' | 'query' | 'settings'} name
     * @param {(saved: object) => void} callback - called with the saved object if it is current
     */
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

    /**
     * Saves whatever has changed in the room since it was last seen.
     * @param {import('../../../shared/rooms/QuestionRoom.js').default} room
     */
    update (room) {
      for (const [name, value] of Object.entries(snapshot(room))) {
        const serialized = JSON.stringify(value);
        if (serialized === last[name]) { continue; }
        last[name] = serialized;
        save(name, value);
      }
    }
  });
}

export const tossupStorage = createSoloStorage('singleplayer-tossup', { mode: '2025-01-14', query: '2025-05-07', settings: '2024-11-02' });
export const bonusStorage = createSoloStorage('singleplayer-bonus', { mode: '2025-01-14', query: '2025-05-07', settings: '2026-05-10' });
export const tossupBonusStorage = createSoloStorage('singleplayer', { mode: '2026-10-18', query: '2026-10-18', settings: '2026-10-18' });
