import CategoryManager from '../../../shared/category-manager.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import { QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import SoloTossupBonusRoom from '../solo/SoloTossupBonusRoom.js';
import SoloTossupBonusClient from '../solo/SoloTossupBonusClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { tossupBonusStorage } from '../solo/solo-storage.js';
import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { TOSSUP_BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-bonus-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

const room = new SoloTossupBonusRoom('', new CategoryManager());

const socket = createSoloSocket({ room, ClientClass: SoloTossupBonusClient, storage: tossupBonusStorage });

addKeyboardShortcuts({ room, getQuestionIdFn: () => (room.currentQuestionType === QUESTION_TYPE_ENUM.BONUS ? room.bonus : room.tossup)._id });

tossupBonusStorage.restore('mode', (savedMode) => {
  socket.sendToServer({ ...savedMode, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MODE });
});

let startingDifficulties = [];
tossupBonusStorage.restore('query', (savedQuery) => {
  room.categoryManager.import(savedQuery);
  room.query = savedQuery;
  // need to set min year first to avoid conflicts between saved max year and default min year
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_POWERMARK_ONLY });
  socket.sendToServer({ ...savedQuery, type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_THREE_PART_BONUSES });
  startingDifficulties = savedQuery.difficulties;
});

tossupBonusStorage.restore('settings', (savedSettings) => {
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED });
  socket.sendToServer({ ...savedSettings, type: TOSSUP_BONUS_ROOM_MESSAGE_TYPE.TOGGLE_ENABLE_BONUSES });
  socket.sendToServer({ ...savedSettings, type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_READ_BONUSES_LIKE_TOSSUPS });
  socket.sendToServer({ ...savedSettings, type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_REBUZZ });
  socket.sendToServer({ ...savedSettings, type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_STOP_ON_POWER });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER });
  socket.sendToServer({ ...savedSettings, type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER });
});

renderQueryControls({ room, socket, startingDifficulties });
