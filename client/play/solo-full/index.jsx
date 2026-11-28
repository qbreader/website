import CategoryManager from '../../../shared/category-manager.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import { QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import SoloTossupBonusRoom from '../solo/SoloTossupBonusRoom.js';
import SoloTossupBonusClient from '../solo/SoloTossupBonusClient.js';
import connectSoloClient, { USER_ID } from '../solo/connect-solo-client.js';
import { tossupBonusStorage } from '../solo/solo-storage.js';

const room = new SoloTossupBonusRoom('', new CategoryManager());

const socket = connectSoloClient({ room, ClientClass: SoloTossupBonusClient, storage: tossupBonusStorage });

document.getElementById('local-packet-input').addEventListener('change', function (event) {
  const file = this.files[0];
  if (!file) { return; }
  const reader = new window.FileReader();
  reader.onload = function (e) {
    try {
      const packet = JSON.parse(e.target.result);
      if (!Array.isArray(packet.tossups) || !Array.isArray(packet.bonuses)) {
        window.alert('The packet must contain both tossups and bonuses');
        return;
      }
      socket.sendToServer({ type: 'upload-local-packet', packet, filename: file.name });
    } catch (error) {
      window.alert('Invalid packet format');
    }
  };
  reader.readAsText(file);
});

document.getElementById('toggle-correct').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT, correct: this.textContent === 'I was right', targetUserId: USER_ID });
});

document.getElementById('toggle-randomize-order').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: 'toggle-randomize-order', randomizeOrder: this.checked });
});

document.getElementById('toggle-read-bonuses-like-tossups').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: 'toggle-read-bonuses-like-tossups', readBonusLikeATossup: this.checked });
});

document.getElementById('type-to-answer').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: 'toggle-type-to-answer', typeToAnswer: this.checked });
});

addKeyboardShortcuts({ room, getQuestionIdFn: () => (room.currentQuestionType === QUESTION_TYPE_ENUM.BONUS ? room.bonus : room.tossup)._id });

tossupBonusStorage.restore('mode', (savedMode) => {
  socket.sendToServer({ type: 'set-mode', ...savedMode });
});

let startingDifficulties = [];
tossupBonusStorage.restore('query', (savedQuery) => {
  room.categoryManager.import(savedQuery);
  room.query = savedQuery;
  // need to set min year first to avoid conflicts between saved max year and default min year
  socket.sendToServer({ type: 'set-min-year', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-max-year', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-packet-numbers', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-set-name', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'toggle-standard-only', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'toggle-powermark-only', ...savedQuery });
  socket.sendToServer({ type: 'toggle-three-part-bonuses', ...savedQuery });
  startingDifficulties = savedQuery.difficulties;
});

tossupBonusStorage.restore('settings', (savedSettings) => {
  socket.sendToServer({ type: 'toggle-randomize-order', ...savedSettings });
  socket.sendToServer({ type: 'set-reading-speed', ...savedSettings });
  socket.sendToServer({ type: 'toggle-enable-bonuses', ...savedSettings });
  socket.sendToServer({ type: 'toggle-read-bonuses-like-tossups', ...savedSettings });
  socket.sendToServer({ type: 'toggle-rebuzz', ...savedSettings });
  socket.sendToServer({ type: 'toggle-stop-on-power', ...savedSettings });
  socket.sendToServer({ type: 'toggle-timer', ...savedSettings });
  socket.sendToServer({ type: 'toggle-type-to-answer', ...savedSettings });
});

renderQueryControls({ room, socket, startingDifficulties });
