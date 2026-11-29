import renderQueryControls from '../common/render-query-controls.jsx';
import CategoryManager from '../../../shared/category-manager.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import SoloBonusRoom from '../solo/SoloBonusRoom.js';
import SoloBonusClient from '../solo/SoloBonusClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { bonusStorage } from '../solo/solo-storage.js';
import restoreSoloState from '../solo/restore-solo-state.js';

const room = new SoloBonusRoom('', new CategoryManager());

const socket = createSoloSocket({ room, ClientClass: SoloBonusClient, storage: bonusStorage });

addKeyboardShortcuts({ room, getQuestionIdFn: () => room.bonus._id });

const { startingDifficulties } = restoreSoloState({ room, socket, storage: bonusStorage });

renderQueryControls({ room, socket, startingDifficulties });
