import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import CategoryManager from '../../../shared/category-manager.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import aiBots from './ai-mode/ai-bots.js';
import AIBot from './ai-mode/AIBot.js';
import SoloTossupRoom from '../solo/SoloTossupRoom.js';
import SoloTossupClient from '../solo/SoloTossupClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { tossupStorage } from '../solo/solo-storage.js';
import restoreSoloState from '../solo/restore-solo-state.js';

const room = new SoloTossupRoom('', new CategoryManager());
const aiBot = new AIBot(room);
aiBot.setAIBot(aiBots['average-high-school'][0]);
aiBot.active = false;

const socket = createSoloSocket({ room, ClientClass: SoloTossupClient, clientArgs: [aiBot, aiBots], storage: tossupStorage });

addKeyboardShortcuts({ room, getQuestionIdFn: () => room.tossup._id });

const { startingDifficulties } = restoreSoloState({ room, socket, storage: tossupStorage });

renderQueryControls({ room, socket, startingDifficulties });
