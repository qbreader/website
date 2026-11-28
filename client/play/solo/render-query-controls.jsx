import { getDropdownValues } from '../../scripts/utilities/dropdown-checklist.js';
import CategoryModal from '../../scripts/components/CategoryModal.jsx';
import DifficultyDropdown from '../../scripts/components/DifficultyDropdown.jsx';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';

/**
 * Renders the category modal and difficulty dropdown, which are React components.
 * @param {object} options
 * @param {import('../../../shared/rooms/QuestionRoom.js').default} options.room
 * @param {{sendToServer: Function}} options.socket
 * @param {number[]} options.startingDifficulties
 */
export default function renderQueryControls ({ room, socket, startingDifficulties }) {
  ReactDOM.createRoot(document.getElementById('category-modal-root')).render(
    <CategoryModal
      categoryManager={room.categoryManager}
      onClose={() => socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_CATEGORIES, ...room.categoryManager.export() })}
    />
  );

  ReactDOM.createRoot(document.getElementById('difficulty-dropdown-root')).render(
    <DifficultyDropdown
      startingDifficulties={startingDifficulties ?? []}
      onChange={() => socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_DIFFICULTIES, difficulties: getDropdownValues('difficulties') })}
    />
  );
}
