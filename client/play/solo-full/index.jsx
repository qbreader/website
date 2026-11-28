import CategoryManager from '../../../shared/category-manager.js';
import Player from '../../../shared/Player.js';
import Team from '../../../shared/Team.js';
import { QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import { getDropdownValues } from '../../scripts/utilities/dropdown-checklist.js';
import CategoryModal from '../../scripts/components/CategoryModal.jsx';
import DifficultyDropdown from '../../scripts/components/DifficultyDropdown.jsx';
import SoloTossupBonusRoom from '../solo/SoloTossupBonusRoom.js';
import SoloTossupBonusClient from '../solo/SoloTossupBonusClient.js';
import { tossupBonusStorage } from '../solo/solo-storage.js';
import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { TOSSUP_BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-bonus-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

const USER_ID = 'user';
// the team id must equal the user id, this is the same system that multiplayer uses
const TEAM_ID = USER_ID;

const room = new SoloTossupBonusRoom('', new CategoryManager());
room.players[USER_ID] = new Player(USER_ID);
room.players[USER_ID].teamId = TEAM_ID;
room.teams[TEAM_ID] = new Team(TEAM_ID);

const socket = { sendToServer: (message) => room.message({ userId: USER_ID, username: room.players[USER_ID]?.username }, message) };
const client = new SoloTossupBonusClient(room, USER_ID, socket);
socket.send = (message) => {
  client.onmessage(message);
  tossupBonusStorage.update(room);
};
room.sockets[USER_ID] = socket;
// record the starting state, so that only later changes are saved
tossupBonusStorage.update(room);

document.addEventListener('keydown', (event) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { return; }

  switch (event.key?.toLowerCase()) {
    case ' ':
      if (!document.getElementById('reveal').disabled) {
        document.getElementById('reveal').click();
      } else {
        document.getElementById('buzz').click();
      }
      // Prevent spacebar from scrolling the page
      if (event.target === document.body) { event.preventDefault(); }
      break;

    case 'e': return document.getElementById('toggle-settings').click();
    case 'k': return document.getElementsByClassName('card-header-clickable')[0]?.click();
    case 'n': return document.getElementById('next').click();
    case 'p': return document.getElementById('pause').click();
    case 's': return document.getElementById('next').click();
    // the newest history card is first in the DOM
    case 't': return document.querySelector('.star-tossup, .star-bonus')?.click();
    case 'y': return navigator.clipboard.writeText((room.currentQuestionType === QUESTION_TYPE_ENUM.BONUS ? room.bonus : room.tossup)._id ?? '');
    case '0': return document.getElementById(`checkbox-${room.pointsPerPart.length}`)?.click();
    case '1': return document.getElementById('checkbox-1')?.click();
    case '2': return document.getElementById('checkbox-2')?.click();
    case '3': return document.getElementById('checkbox-3')?.click();
    case '4': return document.getElementById('checkbox-4')?.click();
  }
});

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
