import { MODE_ENUM } from '../../../shared/constants.js';
import formatCelerity from '../../scripts/utilities/format-celerity.js';
import questionStats from '../../scripts/auth/question-stats.js';
import upsertPlayerItem from '../common/upsert-player-item.js';
import TossupClient from '../common/TossupClient.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import aiBots from '../tossups/ai-mode/ai-bots.js';

export default class SoloTossupClient extends TossupClient {
  constructor (room, userId, socket, aiBot) {
    super(room, userId, socket);
    this.aiBot = aiBot;
    attachEventListeners(aiBot);
  }

  onmessage (message) {
    const data = JSON.parse(message);
    switch (data.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE: return this.toggleAiMode(data);
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER: return this.toggleTypeToAnswer(data);
      default: return super.onmessage(message);
    }
  }

  buzz ({ timer, userId, username }) {
    if (userId !== this.USER_ID) { return; }

    super.buzz({ userId });

    if (this.room.settings.typeToAnswer) {
      document.getElementById('answer-input-group').classList.remove('d-none');
      document.getElementById('answer-input').focus();
    } else {
      document.getElementById('buzz').disabled = false;
      document.getElementById('buzz').textContent = 'Reveal';
    }
  }

  clearStats ({ userId }) {
    this.updateStatDisplay(this.room.players[userId]);
  }

  endCurrentTossup ({ isSkip, starred, tossup }) {
    super.endCurrentTossup({ starred, tossup });
    if (!isSkip && this.room.previousTossup.userId === this.USER_ID && (this.room.mode !== MODE_ENUM.LOCAL)) {
      const previous = this.room.previousTossup;
      const pointValue = previous.isCorrect
        ? (previous.inSuperpower ? previous.superpowerValue : (previous.inPower ? previous.powerValue : 10))
        : (previous.endOfQuestion ? 0 : previous.negValue);
      questionStats.recordTossup({
        _id: previous.tossup._id,
        celerity: previous.celerity,
        isCorrect: previous.isCorrect,
        multiplayer: false,
        pointValue
      });
    }
  }

  async giveTossupAnswer ({ directive, directedPrompt, perQuestionCelerity, score, tossup, userId }) {
    super.giveTossupAnswer({ directive, directedPrompt, score, userId });

    if (directive === 'prompt') { return; }

    if (userId === this.USER_ID) {
      this.updateStatDisplay(this.room.players[this.USER_ID]);
    } else if (this.aiBot.active) {
      upsertPlayerItem(this.aiBot.player);
    }

    if (this.room.settings.rebuzz && directive === 'reject') {
      document.getElementById('buzz').disabled = false;
      document.getElementById('buzz').textContent = 'Buzz';
      document.getElementById('pause').disabled = false;
    }
  }

  async startNextTossup ({ packetLength, tossup }) {
    super.startNextTossup({ tossup, packetLength });
    document.getElementById('next').disabled = false;
    document.getElementById('toggle-correct').textContent = 'I was wrong';
    document.getElementById('toggle-correct').classList.add('d-none');
    document.getElementById('next').textContent = 'Skip';
  }

  revealTossupAnswer ({ answer, question }) {
    super.revealTossupAnswer({ answer, question });

    document.getElementById('buzz').disabled = true;
    document.getElementById('buzz').textContent = 'Buzz';
    document.getElementById('next').disabled = false;
    document.getElementById('next').textContent = 'Next';

    document.getElementById('toggle-correct').classList.remove('d-none');
    document.getElementById('toggle-correct').textContent = this.room.previousTossup.isCorrect ? 'I was wrong' : 'I was right';
  }

  toggleAiMode ({ aiMode }) {
    if (aiMode) { upsertPlayerItem(this.aiBot.player); }

    this.aiBot.active = aiMode;
    document.getElementById('ai-settings').disabled = !aiMode;
    document.getElementById('toggle-ai-mode').checked = aiMode;
    document.getElementById('player-list-group').classList.toggle('d-none', !aiMode);
    document.getElementById('player-list-group-hr').classList.toggle('d-none', !aiMode);
  }

  toggleCorrect ({ correct, userId }) {
    this.updateStatDisplay(this.room.players[this.USER_ID]);
    document.getElementById('toggle-correct').textContent = correct ? 'I was wrong' : 'I was right';
  }

  // the only player who can leave is the AI bot, and toggleAiMode already updates the page
  leave () {}

  setMode ({ mode }) {
    switch (mode) {
      case MODE_ENUM.SET_NAME:
        document.getElementById('local-packet-settings').classList.add('d-none');
        break;
      case MODE_ENUM.RANDOM:
        document.getElementById('local-packet-settings').classList.add('d-none');
        break;
      case MODE_ENUM.STARRED:
        document.getElementById('difficulty-settings').classList.add('d-none');
        document.getElementById('local-packet-settings').classList.add('d-none');
        document.getElementById('set-settings').classList.add('d-none');
        document.getElementById('toggle-powermark-only').disabled = true;
        document.getElementById('toggle-standard-only').disabled = true;
        break;
      case MODE_ENUM.LOCAL:
        document.getElementById('difficulty-settings').classList.add('d-none');
        document.getElementById('local-packet-settings').classList.remove('d-none');
        document.getElementById('set-settings').classList.add('d-none');
        document.getElementById('toggle-powermark-only').disabled = true;
        document.getElementById('toggle-standard-only').disabled = true;
        break;
    }
    super.setMode({ mode });
  }

  toggleTypeToAnswer ({ typeToAnswer }) {
    document.getElementById('type-to-answer').checked = typeToAnswer;
  }

  /**
   * Updates the displayed stat line.
   */
  updateStatDisplay ({ superpowers, powers, tens, negs, tuh, points, celerity }) {
    const averageCelerity = formatCelerity(celerity.correct.average);
    const plural = (tuh === 1) ? '' : 's';
    const statPrefix = superpowers > 0 ? `${superpowers}/${powers}/${tens}/${negs}` : `${powers}/${tens}/${negs}`;
    document.getElementById('statline').innerHTML = `${statPrefix} with ${tuh} tossup${plural} seen (${points} pts, celerity: ${averageCelerity})`;

    // disable clear stats button if no stats
    document.getElementById('clear-stats').disabled = (tuh === 0);
  }
}

function attachEventListeners (aiBot) {
  document.getElementById('choose-ai').addEventListener('change', function () {
    const prefix = 'ai-choice-';
    const choice = this.querySelector('input:checked').id.slice(prefix.length);
    aiBot.setAIBot(aiBots[choice][0]);
  });
}
