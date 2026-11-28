import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import CategoryManager from '../../../shared/category-manager.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import aiBots from './ai-mode/ai-bots.js';
import AIBot from './ai-mode/AIBot.js';
import SoloTossupRoom from '../solo/SoloTossupRoom.js';
import SoloTossupClient from '../solo/SoloTossupClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { tossupStorage } from '../solo/solo-storage.js';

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
