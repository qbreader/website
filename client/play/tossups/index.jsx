import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import CategoryManager from '../../../shared/category-manager.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import aiBots from './ai-mode/ai-bots.js';
import AIBot from './ai-mode/AIBot.js';
import SoloTossupRoom from '../solo/SoloTossupRoom.js';
import SoloTossupClient from '../solo/SoloTossupClient.js';
import connectSoloClient, { USER_ID } from '../solo/connect-solo-client.js';
import { tossupStorage } from '../solo/solo-storage.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';

const room = new SoloTossupRoom('', new CategoryManager());
const aiBot = new AIBot(room);
aiBot.setAIBot(aiBots['average-high-school'][0]);
aiBot.active = false;

const socket = connectSoloClient({ room, ClientClass: SoloTossupClient, clientArgs: [aiBot], storage: tossupStorage });

document.getElementById('choose-ai').addEventListener('change', function () {
  const prefix = 'ai-choice-';
  const choice = this.querySelector('input:checked').id.slice(prefix.length);
  aiBot.setAIBot(aiBots[choice][0]);
});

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

document.getElementById('toggle-ai-mode').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: 'toggle-ai-mode', aiMode: this.checked });
});

document.getElementById('toggle-correct').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT, correct: this.textContent === 'I was right', targetUserId: USER_ID });
});

document.getElementById('toggle-randomize-order').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: 'toggle-randomize-order', randomizeOrder: this.checked });
});

document.getElementById('type-to-answer').addEventListener('click', function () {
  this.blur();
  socket.sendToServer({ type: 'toggle-type-to-answer', typeToAnswer: this.checked });
});

addKeyboardShortcuts({ room, getQuestionIdFn: () => room.tossup._id });

tossupStorage.restore('mode', (savedMode) => {
  socket.sendToServer({ type: 'set-mode', ...savedMode });
});

let startingDifficulties = [];
tossupStorage.restore('query', (savedQuery) => {
  room.categoryManager.import(savedQuery);
  room.query = savedQuery;
  // need to set min year first to avoid conflicts between saved max year and default min year
  socket.sendToServer({ type: 'set-min-year', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-max-year', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-packet-numbers', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'set-set-name', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'toggle-standard-only', ...savedQuery, doNotFetch: true });
  socket.sendToServer({ type: 'toggle-powermark-only', ...savedQuery });
  startingDifficulties = savedQuery.difficulties;
});

tossupStorage.restore('settings', (savedSettings) => {
  socket.sendToServer({ type: 'toggle-randomize-order', ...savedSettings });
  socket.sendToServer({ type: 'set-strictness', ...savedSettings });
  socket.sendToServer({ type: 'set-reading-speed', ...savedSettings });
  socket.sendToServer({ type: 'toggle-ai-mode', ...savedSettings });
  socket.sendToServer({ type: 'toggle-rebuzz', ...savedSettings });
  socket.sendToServer({ type: 'toggle-stop-on-power', ...savedSettings });
  socket.sendToServer({ type: 'toggle-timer', ...savedSettings });
  socket.sendToServer({ type: 'toggle-type-to-answer', ...savedSettings });
});

renderQueryControls({ room, socket, startingDifficulties });
