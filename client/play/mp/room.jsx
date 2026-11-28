import MultiplayerTossupBonusClient from './MultiplayerTossupBonusClient.js';
import createMultiplayerSocket from './create-multiplayer-socket.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import renderQueryControls from '../common/render-query-controls.jsx';

import CategoryManager from '../../../shared/category-manager.js';
import { MODE_ENUM, QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import getRandomName from '../../../shared/get-random-name.js';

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

const socket = createMultiplayerSocket({ room, roomName: ROOM_NAME, userId: USER_ID, ClientClass: MultiplayerTossupBonusClient });
window.history.pushState({}, '', './' + encodeURIComponent(ROOM_NAME));

addKeyboardShortcuts({
  room,
  getQuestionIdFn: () => (room.currentQuestionType === QUESTION_TYPE_ENUM.BONUS ? room.bonus : room.tossup)._id
});

renderQueryControls({ room, socket, startingDifficulties: room.difficulties });
