import CategoryManager from '../../../shared/category-manager.js';
import Player from '../../../shared/Player.js';
import { getDropdownValues } from '../../scripts/utilities/dropdown-checklist.js';
import CategoryModal from '../../scripts/components/CategoryModal.jsx';
import DifficultyDropdown from '../../scripts/components/DifficultyDropdown.jsx';
import aiBots from './ai-mode/ai-bots.js';
import AIBot from './ai-mode/AIBot.js';
import SoloTossupRoom from '../solo/SoloTossupRoom.js';
import SoloTossupClient from '../solo/SoloTossupClient.js';
import { tossupStorage } from '../solo/solo-storage.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

const USER_ID = 'user';

const room = new SoloTossupRoom('', new CategoryManager());
room.players[USER_ID] = new Player(USER_ID);
const aiBot = new AIBot(room);
aiBot.setAIBot(aiBots['average-high-school'][0]);
aiBot.active = false;

const socket = { sendToServer: (message) => room.message({ userId: USER_ID, username: room.players[USER_ID]?.username }, message) };
const client = new SoloTossupClient(room, USER_ID, socket, aiBot);
socket.send = (message) => {
  client.onmessage(message);
  tossupStorage.update(room);
};
room.sockets[USER_ID] = socket;
// record the starting state, so that only later changes are saved
tossupStorage.update(room);

document.getElementById('choose-ai').addEventListener('change', function () {
  const prefix = 'ai-choice-';
  const choice = this.querySelector('input:checked').id.slice(prefix.length);
  aiBot.setAIBot(aiBots[choice][0]);
});

document.addEventListener('keydown', (event) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

  switch (event.key?.toLowerCase()) {
    case ' ':
      document.getElementById('buzz').click();
      // Prevent spacebar from scrolling the page
      if (event.target === document.body) { event.preventDefault(); }
      break;

    case 'e': return document.getElementById('toggle-settings').click();
    case 'k': return document.getElementsByClassName('card-header-clickable')[0].click();
    case 'n': return document.getElementById('next').click();
    case 'p': return document.getElementById('pause').click();
    case 's': return document.getElementById('next').click();
    case 't': return document.getElementsByClassName('star-tossup')[0].click();
    case 'y': return navigator.clipboard.writeText(room.tossup._id ?? '');
  }
});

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

ReactDOM.createRoot(document.getElementById('category-modal-root')).render(
  <CategoryModal
    categoryManager={room.categoryManager}
    onClose={() => socket.sendToServer({ type: 'set-categories', ...room.categoryManager.export() })}
  />
);

ReactDOM.createRoot(document.getElementById('difficulty-dropdown-root')).render(
  <DifficultyDropdown
    startingDifficulties={startingDifficulties ?? []}
    onChange={() => socket.sendToServer({ type: 'set-difficulties', difficulties: getDropdownValues('difficulties') })}
  />
);
