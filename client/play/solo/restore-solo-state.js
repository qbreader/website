import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import { TOSSUP_BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-bonus-room.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';

// the message that restores each saved field. A page only has the fields that its room does.
const QUERY_MESSAGE_TYPES = {
  // need to set min year first to avoid conflicts between saved max year and default min year
  minYear: QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR,
  maxYear: QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR,
  packetNumbers: QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS,
  setName: QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME,
  standardOnly: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY,
  // these come last because they fetch questions, which must use everything restored above
  powermarkOnly: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_POWERMARK_ONLY,
  threePartBonuses: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_THREE_PART_BONUSES
};

const SETTINGS_MESSAGE_TYPES = {
  randomizeOrder: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER,
  strictness: QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS,
  readingSpeed: QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED,
  aiMode: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE,
  enableBonuses: TOSSUP_BONUS_ROOM_MESSAGE_TYPE.TOGGLE_ENABLE_BONUSES,
  readBonusLikeATossup: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_READ_BONUSES_LIKE_TOSSUPS,
  rebuzz: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_REBUZZ,
  stopOnPower: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_STOP_ON_POWER,
  timer: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER,
  typeToAnswer: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER
};

function sendSavedFields ({ socket, saved, messageTypes, extra = {} }) {
  for (const [field, type] of Object.entries(messageTypes)) {
    if (saved[field] === undefined) { continue; }
    socket.sendToServer({ ...saved, ...extra[field], type });
  }
}

/**
 * Applies a singleplayer page's saved mode, query and settings to its room.
 * @returns {{startingDifficulties: number[]}} the saved difficulties, for the difficulty dropdown
 */
export default function restoreSoloState ({ room, socket, storage }) {
  let startingDifficulties = [];

  storage.restore('mode', (savedMode) => {
    socket.sendToServer({ ...savedMode, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MODE });
  });

  storage.restore('query', (savedQuery) => {
    room.categoryManager.import(savedQuery);
    room.query = savedQuery;
    const doNotFetch = { doNotFetch: true };
    const extra = { minYear: doNotFetch, maxYear: doNotFetch, packetNumbers: doNotFetch, setName: doNotFetch, standardOnly: doNotFetch };
    sendSavedFields({ socket, saved: savedQuery, messageTypes: QUERY_MESSAGE_TYPES, extra });
    startingDifficulties = savedQuery.difficulties;
  });

  storage.restore('settings', (savedSettings) => {
    sendSavedFields({ socket, saved: savedSettings, messageTypes: SETTINGS_MESSAGE_TYPES });
  });

  return { startingDifficulties };
}
