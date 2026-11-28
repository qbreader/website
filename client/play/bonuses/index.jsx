import renderQueryControls from '../common/render-query-controls.jsx';
import CategoryManager from '../../../shared/category-manager.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import SoloBonusRoom from '../solo/SoloBonusRoom.js';
import SoloBonusClient from '../solo/SoloBonusClient.js';
import connectSoloClient from '../solo/connect-solo-client.js';
import { bonusStorage } from '../solo/solo-storage.js';

const room = new SoloBonusRoom('', new CategoryManager());

const socket = connectSoloClient({ room, ClientClass: SoloBonusClient, storage: bonusStorage });

document.getElementById('local-packet-input').addEventListener('change', function (event) {
  const file = this.files[0];
  if (!file) { return; }
  const reader = new window.FileReader();
  reader.onload = function (e) {
    try {
      const packet = JSON.parse(e.target.result);
      socket.sendToServer({ type: 'upload-local-packet', packet, filename: file.name });
    } catch (error) {
      window.alert('Invalid packet format');
    }
  };
  reader.readAsText(file);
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

addKeyboardShortcuts({ room, getQuestionIdFn: () => room.bonus._id });

bonusStorage.restore('mode', (savedMode) => {
  socket.sendToServer({ type: 'set-mode', ...savedMode });
});

let startingDifficulties = [];
bonusStorage.restore('query', (savedQuery) => {
  room.categoryManager.import(savedQuery);
  room.query = savedQuery;
  // need to set min year first to avoid conflicts between saved max year and default min year
  socket.sendToServer({ type: 'set-min-year', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-max-year', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-packet-numbers', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-set-name', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'toggle-standard-only', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'toggle-three-part-bonuses', ...savedQuery });
  startingDifficulties = savedQuery.difficulties;
});

bonusStorage.restore('settings', (savedSettings) => {
  socket.sendToServer({ type: 'toggle-randomize-order', ...savedSettings });
  socket.sendToServer({ type: 'set-strictness', ...savedSettings });
  socket.sendToServer({ type: 'toggle-timer', ...savedSettings });
  socket.sendToServer({ type: 'toggle-type-to-answer', ...savedSettings });
  socket.sendToServer({ type: 'toggle-read-bonuses-like-tossups', readBonusLikeATossup: savedSettings.readBonusLikeATossup });
  if (savedSettings.readingSpeed !== undefined) {
    socket.sendToServer({ type: 'set-reading-speed', readingSpeed: savedSettings.readingSpeed });
  }
});

renderQueryControls({ room, socket, startingDifficulties });
