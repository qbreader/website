import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { TOSSUP_BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-bonus-room.js';

/** Messages from the room that change `room.query` */
const QUERY_MESSAGE_TYPES = new Set([
  QUESTION_ROOM_MESSAGE_TYPE.SET_CATEGORIES,
  QUESTION_ROOM_MESSAGE_TYPE.SET_DIFFICULTIES,
  QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR,
  QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR,
  QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS,
  QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME,
  QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY,
  BONUS_ROOM_MESSAGE_TYPE.TOGGLE_THREE_PART_BONUSES,
  TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_POWERMARK_ONLY
]);

/** Messages from the room that change `room.settings` */
const SETTINGS_MESSAGE_TYPES = new Set([
  QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED,
  QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS,
  QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER,
  BONUS_ROOM_MESSAGE_TYPE.TOGGLE_READ_BONUSES_LIKE_TOSSUPS,
  TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_REBUZZ,
  TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_STOP_ON_POWER,
  TOSSUP_BONUS_ROOM_MESSAGE_TYPE.TOGGLE_ENABLE_BONUSES,
  'toggle-ai-mode',
  'toggle-type-to-answer'
]);

/**
 * Saves and restores a singleplayer page's mode, query and settings in localStorage.
 * Changing a version discards what users have saved under the old one.
 * @param {string} prefix - the start of each localStorage key
 * @param {{mode: string, query: string, settings: string}} versions
 */
function createSoloStorage (prefix, versions) {
  function save (name, value) {
    window.localStorage.setItem(`${prefix}-${name}`, JSON.stringify({ ...value, version: versions[name] }));
  }

  return Object.freeze({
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
     * Saves whatever the room's message says has changed.
     * @param {string} message - a message emitted by the room
     * @param {import('../../../shared/rooms/QuestionRoom.js').default} room
     */
    update (message, room) {
      const { type, mode } = JSON.parse(message);
      if (type === QUESTION_ROOM_MESSAGE_TYPE.SET_MODE) { save('mode', { mode }); }
      if (QUERY_MESSAGE_TYPES.has(type)) { save('query', room.query); }
      if (SETTINGS_MESSAGE_TYPES.has(type)) { save('settings', room.settings); }
    }
  });
}

export const tossupStorage = createSoloStorage('singleplayer-tossup', { mode: '2025-01-14', query: '2025-05-07', settings: '2024-11-02' });
export const bonusStorage = createSoloStorage('singleplayer-bonus', { mode: '2025-01-14', query: '2025-05-07', settings: '2026-05-10' });
export const tossupBonusStorage = createSoloStorage('singleplayer', { mode: '2026-10-18', query: '2026-10-18', settings: '2026-10-18' });
