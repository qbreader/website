import addTossupGameCard from './add-tossup-game-card.js';
import QuestionClient from './QuestionClient.js';
import audio from '../audio.js';
import { MODE_ENUM } from '../../../shared/constants.js';
import { TOSSUP_CLIENT_MESSAGE_TYPE, TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import attachToggleListener from './attach-toggle-listener.js';

/**
 * @template {typeof QuestionClient} TBase
 * @param {TBase} ClientClass
 */
export const TossupClientMixin = (ClientClass) => class extends ClientClass {
  constructor (room, userId, socket) {
    super(room, userId, socket);
    attachEventListeners(room, socket, userId);
  }

  onmessage (message) {
    const data = JSON.parse(message);
    this.trackOwnAnswer(data);
    switch (data.type) {
      case TOSSUP_ROOM_MESSAGE_TYPE.BUZZ: return this.buzz(data);
      case TOSSUP_CLIENT_MESSAGE_TYPE.END_CURRENT_TOSSUP: return this.endCurrentTossup(data);
      case TOSSUP_CLIENT_MESSAGE_TYPE.GIVE_TOSSUP_ANSWER: return this.giveTossupAnswer(data);
      case TOSSUP_ROOM_MESSAGE_TYPE.PAUSE: return this.pause(data);
      case TOSSUP_CLIENT_MESSAGE_TYPE.REVEAL_TOSSUP_ANSWER: return this.revealTossupAnswer(data);
      case TOSSUP_CLIENT_MESSAGE_TYPE.START_NEXT_TOSSUP: return this.startNextTossup(data);
      case TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT: return this.toggleCorrect(data);
      case TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_POWERMARK_ONLY: return this.togglePowermarkOnly(data);
      case TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_REBUZZ: return this.toggleRebuzz(data);
      case TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_STOP_ON_POWER: return this.toggleStopOnPower(data);
      case TOSSUP_CLIENT_MESSAGE_TYPE.UPDATE_QUESTION: return this.updateQuestion(data);
      default: return super.onmessage(message);
    }
  }

  buzz ({ userId }) {
    document.getElementById('buzz').disabled = true;
    document.getElementById('next').disabled = true;
    document.getElementById('pause').disabled = true;
    if (userId === this.USER_ID && audio.soundEffects) { audio.buzz.play(); }
  }

  trackOwnAnswer ({ correct, directive, perQuestionCelerity, tossup, type, userId }) {
    if (userId !== this.USER_ID) { return; }
    if (type === TOSSUP_CLIENT_MESSAGE_TYPE.GIVE_TOSSUP_ANSWER) {
      this.ownAnswer = { celerity: perQuestionCelerity, isCorrect: directive === 'accept', tossupId: tossup._id };
    } else if (type === TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT && this.ownAnswer) {
      this.ownAnswer.isCorrect = correct;
    }
  }

  endCurrentTossup ({ starred, tossup }) {
    const answeredCorrectly = this.ownAnswer?.isCorrect && this.ownAnswer.tossupId === tossup?._id;
    const celerity = answeredCorrectly ? this.ownAnswer.celerity : null;
    addTossupGameCard({ celerity, starred, tossup });
  }

  giveTossupAnswer ({ directive, directedPrompt, score, userId }) {
    super.giveAnswer({ directive, directedPrompt, score, userId });

    if (directive !== 'prompt') {
      document.getElementById('next').disabled = false;
    }
  }

  pause ({ paused }) {
    const icon = document.getElementById('pause').querySelector('i');
    if (icon) { icon.className = paused ? 'bi bi-play-fill' : 'bi bi-pause-fill'; }
  }

  revealTossupAnswer ({ answer, question }) {
    document.getElementById('question').innerHTML = question;
    document.getElementById('answer').innerHTML = 'ANSWER: ' + answer;
    document.getElementById('pause').disabled = true;
  }

  setMode ({ mode }) {
    super.setMode({ mode });
    switch (mode) {
      case MODE_ENUM.SET_NAME:
        document.getElementById('toggle-powermark-only').disabled = true;
        document.getElementById('toggle-standard-only').disabled = true;
        break;
      case MODE_ENUM.RANDOM:
        document.getElementById('toggle-powermark-only').disabled = false;
        document.getElementById('toggle-standard-only').disabled = false;
        break;
    }
  }

  setReadingSpeed ({ readingSpeed }) {
    document.getElementById('reading-speed').value = readingSpeed;
    document.getElementById('reading-speed-display').textContent = readingSpeed;
  }

  startNextTossup ({ tossup, packetLength }) {
    this.startNextQuestion({ question: tossup, packetLength });
    document.getElementById('buzz').textContent = 'Buzz';
    document.getElementById('buzz').disabled = false;
    document.getElementById('pause').disabled = false;
    this.pause({ paused: false });
    this.room.tossup = tossup;
  }

  toggleCorrect ({ isCorrect, targetUserId, player }) {
    throw new Error('toggleCorrect should be implemented in a subclass of TossupClientMixin');
  }

  togglePowermarkOnly ({ powermarkOnly }) {
    document.getElementById('toggle-powermark-only').checked = powermarkOnly;
  }

  toggleRebuzz ({ rebuzz }) {
    document.getElementById('toggle-rebuzz').checked = rebuzz;
  }

  toggleStopOnPower ({ stopOnPower }) {
    document.getElementById('toggle-stop-on-power').checked = stopOnPower;
  }

  updateQuestion ({ word }) {
    if (word === '(*)' || word === '[*]' || word === '(+)') { return; }
    document.getElementById('question').innerHTML += word + ' ';
  }
};

function attachEventListeners (room, socket, userId) {
  document.getElementById('buzz').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: TOSSUP_ROOM_MESSAGE_TYPE.BUZZ });
  });

  document.getElementById('pause').addEventListener('click', function () {
    this.blur();
    const seconds = parseFloat(document.querySelector('.timer .face').textContent);
    const tenths = parseFloat(document.querySelector('.timer .fraction').textContent);
    const pausedTime = (seconds + tenths) * 10;
    socket.sendToServer({ type: TOSSUP_ROOM_MESSAGE_TYPE.PAUSE, pausedTime });
  });

  attachToggleListener({ socket, id: 'toggle-powermark-only', type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_POWERMARK_ONLY, field: 'powermarkOnly' });
  attachToggleListener({ socket, id: 'toggle-rebuzz', type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_REBUZZ, field: 'rebuzz' });
  attachToggleListener({ socket, id: 'toggle-stop-on-power', type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_STOP_ON_POWER, field: 'stopOnPower' });

  // only singleplayer pages have AI mode and this button; multiplayer toggles correctness from its event log
  document.getElementById('toggle-ai-mode')?.addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE, aiMode: this.checked });
  });

  document.getElementById('toggle-correct')?.addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT, correct: this.textContent === 'I was right', targetUserId: userId });
  });
}

const TossupClient = TossupClientMixin(QuestionClient);
export default TossupClient;
