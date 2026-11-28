import { MODE_ENUM } from '../../../shared/constants.js';
import account from '../../scripts/accounts.js';
import audio from '../audio.js';
import { arrayToRange, rangeToArray } from './ranges.js';
import getSetList from '../../scripts/api/get-set-list.js';
import reportQuestion from '../../scripts/api/report-question.js';
import { addSliderEventListeners, setYear } from '../year-slider.js';
import { QUESTION_CLIENT_MESSAGE_TYPE, QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import Client from './Client.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

const SET_LIST = await getSetList();
document.getElementById('set-list').innerHTML = SET_LIST.map(setName => `<option>${setName}</option>`).join('');

export default class QuestionClient extends Client {
  constructor (room, userId, socket) {
    super(room, userId, socket);
    attachEventListeners(room, socket);
  }

  onmessage (message) {
    const data = JSON.parse(message);
    switch (data.type) {
      case QUESTION_CLIENT_MESSAGE_TYPE.ALERT: return window.alert(data.message);
      case QUESTION_CLIENT_MESSAGE_TYPE.END_OF_SET: return this.endOfSet(data);
      case QUESTION_CLIENT_MESSAGE_TYPE.NO_QUESTIONS_FOUND: return this.noQuestionsFound(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_CATEGORIES: return this.setCategories(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_DIFFICULTIES: return this.setDifficulties(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_MODE: return this.setMode(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS: return this.setPacketNumbers(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED: return this.setReadingSpeed(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME: return this.setSetName(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS: return this.setStrictness(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR: return this.setMaxYear(data);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR: return this.setMinYear(data);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER: return this.toggleRandomizeOrder(data);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_SKIP: return this.toggleSkip(data);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY: return this.toggleStandardOnly(data);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER: return this.toggleTimer(data);
      default: return super.onmessage(message);
    }
  }

  endOfSet () {
    window.alert('You have reached the end of the set');
  }

  giveAnswer ({ directive, directedPrompt, score, userId }) {
    document.getElementById('answer-input').value = '';
    document.getElementById('answer-input').blur();
    document.getElementById('answer-input').placeholder = 'Enter answer';
    document.getElementById('answer-input-group').classList.add('d-none');

    if (directive === 'prompt' && userId === this.USER_ID) {
      document.getElementById('answer-input-group').classList.remove('d-none');
      document.getElementById('answer-input').focus();
      document.getElementById('answer-input').placeholder = directedPrompt ? `Prompt: "${directedPrompt}"` : 'Prompt';
    }

    if (audio.soundEffects && userId === this.USER_ID) {
      if (directive === 'accept' && score && score > 10) {
        audio.power.play();
      } else if (directive === 'accept') {
        audio.correct.play();
      } else if (directive === 'reject') {
        audio.incorrect.play();
      }
    }
  }

  noQuestionsFound () {
    window.alert('No questions found');
  }

  setCategories () {
    this.room.categoryManager.loadCategoryModal();
  }

  // the difficulty dropdown already shows the player's own choice, so there is nothing to update here
  setDifficulties () {}

  setMode ({ mode }) {
    document.getElementById('set-mode').value = mode;
    switch (mode) {
      case MODE_ENUM.SET_NAME:
        document.getElementById('difficulty-settings').classList.add('d-none');
        document.getElementById('set-settings').classList.remove('d-none');
        break;
      case MODE_ENUM.RANDOM:
        document.getElementById('difficulty-settings').classList.remove('d-none');
        document.getElementById('set-settings').classList.add('d-none');
        break;
    }
  }

  setPacketNumbers ({ packetNumbers }) {
    document.getElementById('packet-number').value = arrayToRange(packetNumbers);
  }

  setSetName ({ setName, setLength }) {
    document.getElementById('set-name').value = setName;
    // make border red if set name is not in set list
    const valid = !setName || SET_LIST.includes(setName);
    document.getElementById('packet-number').placeholder = 'Packet Numbers' + (setLength ? ` (1-${setLength})` : '');
    document.getElementById('set-name').classList.toggle('is-invalid', !valid);
  }

  setStrictness ({ strictness }) {
    // document.getElementById('set-strictness').value = strictness;
    // document.getElementById('strictness-display').textContent = strictness;
  }

  setMaxYear ({ maxYear }) {
    setYear(maxYear, 'max-year');
  }

  setMinYear ({ minYear }) {
    setYear(minYear, 'min-year');
  }

  startNextQuestion ({ packetLength, question }) {
    document.getElementById('question').textContent = '';
    document.getElementById('answer').textContent = '';
    document.getElementById('settings').classList.add('d-none');
    document.getElementById('packet-length-info').textContent = this.room.mode === MODE_ENUM.SET_NAME ? packetLength : '-';
    document.getElementById('packet-number-info').textContent = question.packet.number;
    document.getElementById('question-number-info').textContent = question.number;
    document.getElementById('set-name-info').textContent = question.set.name;
  }

  setReadingSpeed ({ readingSpeed }) {
    document.getElementById('reading-speed').value = readingSpeed;
    document.getElementById('reading-speed-display').textContent = readingSpeed;
  }

  toggleRandomizeOrder ({ randomizeOrder }) {
    // only singleplayer pages have this switch
    const toggle = document.getElementById('toggle-randomize-order');
    if (toggle) { toggle.checked = randomizeOrder; }
  }

  toggleSkip ({ skip }) {
    document.getElementById('toggle-skip').checked = skip;
    document.getElementById('next').disabled = !skip && document.getElementById('next').textContent === 'Skip';
  }

  toggleStandardOnly ({ standardOnly }) {
    document.getElementById('toggle-standard-only').checked = standardOnly;
  }

  toggleTimer ({ timer }) {
    document.getElementById('timer').classList.toggle('d-none', !timer);
    document.getElementById('toggle-timer').checked = timer;
  }
}

const fontSize = window.localStorage.getItem('font-size');
if (fontSize) {
  document.getElementById('question').style.setProperty('font-size', `${fontSize}px`);
}

if (window.localStorage.getItem('high-contrast-question-text') === 'true') {
  document.getElementById('question').classList.add('high-contrast-question-text');
}

function polyfillSetNameInput () {
  // eslint-disable-next-line no-unused-vars
  function fillSetName (event) {
    const setNameInput = document.getElementById('set-name');
    const name = event.target.innerHTML;
    setNameInput.value = name;
    setNameInput.focus();
  }

  function removeDropdown () {
    document.getElementById('set-dropdown')?.remove();
  }

  if (window.navigator.userAgent.match(/Mobile.*Firefox/)) {
    const setNameInput = document.getElementById('set-name');
    setNameInput.addEventListener('input', function () {
      document.getElementById('set-dropdown')?.remove();
      const set = this.value.toLowerCase();
      const dropdownItems = SET_LIST
        .filter(setName => setName.toLowerCase().includes(set))
        .map(setName => `<a class="dropdown-item" onclick="fillSetName(event)">${setName}</a>`)
        .join('');
      const dropdownHtml = dropdownItems === ''
        ? ''
        : `
        <div id="set-dropdown" class="dropdown-menu" style="display: inline" aria-labelledby="set-name">
            ${dropdownItems}
        </div>
        `;
      setNameInput.insertAdjacentHTML('afterend', dropdownHtml);
    });
    setNameInput.addEventListener('blur', removeDropdown);
  }
}
polyfillSetNameInput();

function toggleShowSetName (showSetName) {
  document.getElementById('set-name-info').classList.toggle('d-none', !showSetName);
  document.getElementById('toggle-show-set-name').checked = showSetName;
  document.getElementById('packet-number-info').classList.toggle('d-none', !showSetName);
  document.getElementById('question-number-info').classList.toggle('d-none', !showSetName);
  document.getElementById('packet-length-info').classList.toggle('d-none', !showSetName);
  for (const e of document.getElementsByClassName('placeholder')) {
    e.classList.toggle('d-none', showSetName);
  }
}

const banners = {};

account.getUsername().then(username => {
  const toast = new bootstrap.Toast(document.getElementById('funny-toast'));
  const toastText = document.getElementById('funny-toast-text');

  if (username in banners) {
    toastText.textContent = banners[username];
    toast.show();
  }
});

function uploadLocalPacket (file, room, socket) {
  const reader = new window.FileReader();
  reader.onload = function (e) {
    try {
      const packet = JSON.parse(e.target.result);
      if (!room.supportedQuestionTypes.every(type => Array.isArray(packet[type]))) {
        window.alert(`The packet must contain ${room.supportedQuestionTypes.join(' and ')}`);
        return;
      }
      socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.UPLOAD_LOCAL_PACKET, packet, filename: file.name });
    } catch (error) {
      window.alert('Invalid packet format');
    }
  };
  reader.readAsText(file);
}

function attachEventListeners (room, socket) {
  document.getElementById('answer-form').addEventListener('submit', function (event) {
    event.preventDefault();
    event.stopPropagation();
    const answer = document.getElementById('answer-input').value;
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.GIVE_ANSWER, givenAnswer: answer });
  });

  document.getElementById('next').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.NEXT });
  });

  document.getElementById('packet-number').addEventListener('change', function () {
    const range = rangeToArray(this.value.trim(), room.setLength);
    if (range.some(num => num < 1 || num > room.setLength)) {
      document.getElementById('packet-number').classList.add('is-invalid');
      return;
    }
    document.getElementById('packet-number').classList.remove('is-invalid');
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS, packetNumbers: range });
  });

  document.getElementById('reading-speed').addEventListener('change', function () {
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED, readingSpeed: this.value });
  });

  document.getElementById('reading-speed').addEventListener('input', function () {
    document.getElementById('reading-speed-display').textContent = this.value;
  });

  document.getElementById('report-question-submit').addEventListener('click', function () {
    reportQuestion(
      document.getElementById('report-question-id').value,
      document.getElementById('report-question-reason').value,
      document.getElementById('report-question-description').value
    );
  });

  document.getElementById('set-mode').addEventListener('change', function () {
    this.blur();
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_MODE, mode: this.value });
  });

  document.getElementById('set-name').addEventListener('change', function () {
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME, setName: this.value.trim() });
  });

  // only singleplayer pages have local packets, randomize order and type to answer
  document.getElementById('local-packet-input')?.addEventListener('change', function () {
    const file = this.files[0];
    if (file) { uploadLocalPacket(file, room, socket); }
  });

  document.getElementById('toggle-randomize-order')?.addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER, randomizeOrder: this.checked });
  });

  document.getElementById('type-to-answer')?.addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER, typeToAnswer: this.checked });
  });

  document.getElementById('toggle-settings').addEventListener('click', function () {
    this.blur();
    document.getElementById('buttons').classList.toggle('col-lg-9');
    document.getElementById('buttons').classList.toggle('col-lg-12');
    document.getElementById('content').classList.toggle('col-lg-9');
    document.getElementById('content').classList.toggle('col-lg-12');
    document.getElementById('settings').classList.toggle('d-none');
    document.getElementById('settings').classList.toggle('d-lg-none');
  });

  document.getElementById('toggle-show-history').addEventListener('click', function () {
    this.blur();
    document.getElementById('room-history').classList.toggle('d-none', !this.checked);
  });

  document.getElementById('toggle-show-set-name')?.addEventListener('click', function () {
    this.blur();
    toggleShowSetName(this.checked);
  });

  document.getElementById('toggle-standard-only').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY, standardOnly: this.checked });
  });

  document.getElementById('toggle-timer').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER, timer: this.checked });
  });

  addSliderEventListeners((year, which) => {
    const type = which === 'min-year' ? QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR : QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR;
    socket.sendToServer({ type, [which === 'min-year' ? 'minYear' : 'maxYear']: year });
  });
}
