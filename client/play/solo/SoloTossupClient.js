import upsertPlayerItem from '../common/upsert-player-item.js';
import TossupClient from '../common/TossupClient.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import SoloClientMixin from './SoloClientMixin.js';
import { formatTossupStats } from './stat-lines.js';
import { MODE_ENUM } from '../../../shared/constants.js';
import { TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import questionStats from '../../scripts/auth/question-stats.js';

function attachEventListeners (socket, aiBot, aiBots) {
  document.getElementById('toggle-ai-mode').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE, aiMode: this.checked });
  });

  document.getElementById('choose-ai').addEventListener('change', function () {
    const prefix = 'ai-choice-';
    const choice = this.querySelector('input:checked').id.slice(prefix.length);
    aiBot.setAIBot(aiBots[choice][0]);
  });
}

function attachToggleCorrectListener (socket, userId) {
  document.getElementById('toggle-correct').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT, correct: this.textContent === 'I was right', targetUserId: userId });
  });
}

/**
 * Must be applied on top of `SoloClientMixin`.
 * @template {typeof TossupClient} TBase
 * @param {TBase} ClientClass
 */
export const SoloTossupClientMixin = (ClientClass) => class extends ClientClass {
  constructor (room, userId, socket) {
    super(room, userId, socket);
    attachToggleCorrectListener(socket, userId);
  }

  /**
   * @returns {object | null} the room's record of the player's buzz on the given tossup,
   * or null if they didn't buzz on it (`previousTossup` is then about an earlier tossup)
   */
  getOwnBuzz (tossup) {
    const previous = this.room.previousTossup;
    const buzzed = previous.userId === this.USER_ID && previous.tossup._id === tossup._id;
    return buzzed ? previous : null;
  }

  buzz ({ userId }) {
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

  endCurrentTossup ({ isSkip, starred, tossup }) {
    super.endCurrentTossup({ starred, tossup });

    const buzz = this.getOwnBuzz(tossup);
    if (!isSkip && buzz && (this.room.mode !== MODE_ENUM.LOCAL)) {
      const pointValue = buzz.isCorrect
        ? (buzz.inSuperpower ? buzz.superpowerValue : (buzz.inPower ? buzz.powerValue : 10))
        : (buzz.endOfQuestion ? 0 : buzz.negValue);
      questionStats.recordTossup({
        _id: buzz.tossup._id,
        celerity: buzz.celerity,
        isCorrect: buzz.isCorrect,
        multiplayer: false,
        pointValue
      });
    }
  }

  giveTossupAnswer ({ directive, directedPrompt, score, userId }) {
    super.giveTossupAnswer({ directive, directedPrompt, score, userId });

    if (directive === 'prompt') { return; }

    this.updateStatDisplay();

    if (this.room.settings.rebuzz && directive === 'reject') {
      document.getElementById('buzz').disabled = false;
      document.getElementById('buzz').textContent = 'Buzz';
      document.getElementById('pause').disabled = false;
    }
  }

  revealTossupAnswer ({ answer, question }) {
    super.revealTossupAnswer({ answer, question });

    document.getElementById('buzz').disabled = true;
    document.getElementById('buzz').textContent = 'Buzz';
    document.getElementById('next').disabled = false;
    document.getElementById('next').textContent = 'Next';

    // there is nothing to overrule if the player never buzzed on this tossup
    const buzz = this.getOwnBuzz(this.room.tossup);
    if (!buzz) { return; }
    document.getElementById('toggle-correct').classList.remove('d-none');
    document.getElementById('toggle-correct').textContent = buzz.isCorrect ? 'I was wrong' : 'I was right';
  }

  startNextTossup ({ packetLength, tossup }) {
    super.startNextTossup({ tossup, packetLength });
    document.getElementById('next').disabled = false;
    document.getElementById('toggle-correct').textContent = 'I was wrong';
    document.getElementById('toggle-correct').classList.add('d-none');
    document.getElementById('next').textContent = 'Skip';
  }

  toggleCorrect ({ correct }) {
    this.updateStatDisplay();
    document.getElementById('toggle-correct').textContent = correct ? 'I was wrong' : 'I was right';
  }
};

export default class SoloTossupClient extends SoloTossupClientMixin(SoloClientMixin(TossupClient)) {
  // aiBots is passed in because importing it requires the AI menu, which only the tossups page has
  constructor (room, userId, socket, aiBot, aiBots) {
    super(room, userId, socket);
    this.aiBot = aiBot;
    attachEventListeners(socket, aiBot, aiBots);
  }

  onmessage (message) {
    const data = JSON.parse(message);
    switch (data.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE: return this.toggleAiMode(data);
      default: return super.onmessage(message);
    }
  }

  giveTossupAnswer ({ directive, directedPrompt, score, userId }) {
    super.giveTossupAnswer({ directive, directedPrompt, score, userId });
    if (directive !== 'prompt' && userId !== this.USER_ID && this.aiBot.active) {
      upsertPlayerItem(this.aiBot.player);
    }
  }

  // the only player who can leave is the AI bot, and toggleAiMode already updates the page
  leave () {}

  toggleAiMode ({ aiMode }) {
    if (aiMode) { upsertPlayerItem(this.aiBot.player); }

    this.aiBot.active = aiMode;
    document.getElementById('ai-settings').disabled = !aiMode;
    document.getElementById('toggle-ai-mode').checked = aiMode;
    document.getElementById('player-list-group').classList.toggle('d-none', !aiMode);
    document.getElementById('player-list-group-hr').classList.toggle('d-none', !aiMode);
  }

  updateStatDisplay () {
    const player = this.room.players[this.USER_ID];
    document.getElementById('statline').textContent = formatTossupStats(player);

    // disable clear stats button if no stats
    document.getElementById('clear-stats').disabled = (player.tuh === 0);
  }
}
