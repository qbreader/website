import renderQueryControls from '../common/render-query-controls.jsx';
import CategoryManager from '../../../shared/category-manager.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import SoloBonusRoom from '../solo/SoloBonusRoom.js';
import SoloBonusClient from '../solo/SoloBonusClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { bonusStorage } from '../solo/solo-storage.js';
import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

const room = new SoloBonusRoom('', new CategoryManager());

const socket = createSoloSocket({ room, ClientClass: SoloBonusClient, storage: bonusStorage });

addKeyboardShortcuts({ room, getQuestionIdFn: () => room.bonus._id });

bonusStorage.restore('mode', (savedMode) => {
  socket.sendToServer({ ...savedMode, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MODE });
});

let startingDifficulties = [];
bonusStorage.restore('query', (savedQuery) => {
  room.categoryManager.import(savedQuery);
  room.query = savedQuery;
  // need to set min year first to avoid conflicts between saved max year and default min year
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_THREE_PART_BONUSES });
  startingDifficulties = savedQuery.difficulties;
});

bonusStorage.restore('settings', (savedSettings) => {
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER });
  socket.sendToServer({ ...savedSettings, type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER });
  socket.sendToServer({ type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_READ_BONUSES_LIKE_TOSSUPS, readBonusLikeATossup: savedSettings.readBonusLikeATossup });
  if (savedSettings.readingSpeed !== undefined) {
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED, readingSpeed: savedSettings.readingSpeed });
  }
});

renderQueryControls({ room, socket, startingDifficulties });
