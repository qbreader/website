import { getDropdownValues } from '../../scripts/utilities/dropdown-checklist.js';
import CategoryModal from '../../scripts/components/CategoryModal.jsx';
import DifficultyDropdown from '../../scripts/components/DifficultyDropdown.jsx';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';

export default function renderQueryControls ({ room, socket, startingDifficulties }) {
  let oldCategories = JSON.stringify(room.categoryManager.export());

  function sendCategoriesIfChanged () {
    const categories = JSON.stringify(room.categoryManager.export());
    if (categories === oldCategories) { return; }
    oldCategories = categories;
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_CATEGORIES, ...room.categoryManager.export() });
  }

  ReactDOM.createRoot(document.getElementById('category-modal-root')).render(
    <CategoryModal
      categoryManager={room.categoryManager}
      onClose={sendCategoriesIfChanged}
    />
  );

  ReactDOM.createRoot(document.getElementById('difficulty-dropdown-root')).render(
    <DifficultyDropdown
      startingDifficulties={startingDifficulties ?? []}
      onChange={() => socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_DIFFICULTIES, difficulties: getDropdownValues('difficulties') })}
    />
  );
}
