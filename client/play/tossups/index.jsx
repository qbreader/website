import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import CategoryManager from '../../../shared/category-manager.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import aiBots from './ai-mode/ai-bots.js';
import AIBot from './ai-mode/AIBot.js';
import SoloTossupRoom from '../solo/SoloTossupRoom.js';
import SoloTossupClient from '../solo/SoloTossupClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { tossupStorage } from '../solo/solo-storage.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

const room = new SoloTossupRoom('', new CategoryManager());
const aiBot = new AIBot(room);
aiBot.setAIBot(aiBots['average-high-school'][0]);
aiBot.active = false;

const socket = createSoloSocket({ room, ClientClass: SoloTossupClient, clientArgs: [aiBot], storage: tossupStorage });

document.getElementById('choose-ai').addEventListener('change', function () {
  const prefix = 'ai-choice-';
  const choice = this.querySelector('input:checked').id.slice(prefix.length);
  aiBot.setAIBot(aiBots[choice][0]);
});

addKeyboardShortcuts({ room, getQuestionIdFn: () => room.tossup._id });

tossupStorage.restore('mode', (savedMode) => {
  socket.sendToServer({ ...savedMode, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MODE });
});

let startingDifficulties = [];
tossupStorage.restore('query', (savedQuery) => {
  room.categoryManager.import(savedQuery);
  room.query = savedQuery;
  // need to set min year first to avoid conflicts between saved max year and default min year
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY, doNotFetch: true });
  socket.sendToServer({ ...savedQuery, type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_POWERMARK_ONLY });
  startingDifficulties = savedQuery.difficulties;
});

tossupStorage.restore('settings', (savedSettings) => {
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED });
  socket.sendToServer({ ...savedSettings, type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE });
  socket.sendToServer({ ...savedSettings, type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_REBUZZ });
  socket.sendToServer({ ...savedSettings, type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_STOP_ON_POWER });
  socket.sendToServer({ ...savedSettings, type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER });
  socket.sendToServer({ ...savedSettings, type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER });
});

renderQueryControls({ room, socket, startingDifficulties });
