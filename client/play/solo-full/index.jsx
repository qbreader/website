import CategoryManager from '../../../shared/category-manager.js';
import addKeyboardShortcuts from '../common/add-keyboard-shortcuts.js';
import { QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import renderQueryControls from '../common/render-query-controls.jsx';
import SoloTossupBonusRoom from '../solo/SoloTossupBonusRoom.js';
import SoloTossupBonusClient from '../solo/SoloTossupBonusClient.js';
import createSoloSocket from '../solo/create-solo-socket.js';
import { tossupBonusStorage } from '../solo/solo-storage.js';
import restoreSoloState from '../solo/restore-solo-state.js';

const room = new SoloTossupBonusRoom('', new CategoryManager());

const socket = createSoloSocket({ room, ClientClass: SoloTossupBonusClient, storage: tossupBonusStorage });

addKeyboardShortcuts({ room, getQuestionIdFn: () => (room.currentQuestionType === QUESTION_TYPE_ENUM.BONUS ? room.bonus : room.tossup)._id });

const { startingDifficulties } = restoreSoloState({ room, socket, storage: tossupBonusStorage });

renderQueryControls({ room, socket, startingDifficulties });
