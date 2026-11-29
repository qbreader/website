import MultiplayerTossupBonusClient from './MultiplayerTossupBonusClient.js';
import { showAlert } from './alert.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import renderQueryControls from '../common/render-query-controls.jsx';

import CategoryManager from '../../../shared/category-manager.js';
import { MODE_ENUM, QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import getRandomName from '../../../shared/get-random-name.js';
import { MULTIPLAYER_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/multiplayer-room.js';

const room = {
  bonus: {},
  categoryManager: new CategoryManager(),
  currentQuestionType: QUESTION_TYPE_ENUM.TOSSUP,
  difficulties: [],
  mode: MODE_ENUM.RANDOM,
  muteList: [],
  ownerId: '',
  /**
   * userId to player object
   */
  players: {},
  public: true,
  setLength: 24,
  showingOffline: false,
  teams: {},
  tossup: {},
  username: window.localStorage.getItem('multiplayer-username') || getRandomName()
};

const ROOM_NAME = decodeURIComponent(window.location.pathname.split('/').at(-1));
const USER_ID = window.localStorage.getItem('USER_ID') || 'unknown';

const socket = new window.WebSocket(
  window.location.href.replace('http', 'ws').split('?')[0] + '?' +
    new URLSearchParams({
      ...Object.fromEntries(new URLSearchParams(window.location.search)),
      roomName: ROOM_NAME,
      userId: USER_ID,
      username: room.username
    }).toString()
);
socket.sendToServer = (data) => socket.send(JSON.stringify(data));

// Ping server every 30 seconds to prevent socket disconnection
const PING_INTERVAL_ID = setInterval(
  () => socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.PING }),
  30000
);

socket.onclose = function (event) {
  const { code } = event;
  if (code !== 3000) { showAlert('Disconnected from server'); }
  clearInterval(PING_INTERVAL_ID);
};

const client = new MultiplayerTossupBonusClient(room, USER_ID, socket);
socket.onmessage = (message) => client.onmessage(message);
window.history.pushState({}, '', './' + encodeURIComponent(ROOM_NAME));

addKeyboardShortcuts({
  room,
  getQuestionIdFn: () => (room.currentQuestionType === QUESTION_TYPE_ENUM.BONUS ? room.bonus : room.tossup)._id
});

renderQueryControls({ room, socket, startingDifficulties: room.difficulties });
