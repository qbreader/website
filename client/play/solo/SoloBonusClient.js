import { MODE_ENUM } from '../../../shared/constants.js';
import questionStats from '../../scripts/auth/question-stats.js';
import BonusClient from '../common/BonusClient.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';

export default class SoloBonusClient extends BonusClient {
  onmessage (message) {
    const data = JSON.parse(message);
    switch (data.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER: return this.toggleTypeToAnswer(data);
      default: return super.onmessage(message);
    }
  }

  clearStats ({ teamId }) {
    this.updateStatDisplay({ 0: 0, 10: 0, 20: 0, 30: 0 });
  }

  endCurrentBonus ({ bonus, lastPartRevealed, pointsPerPart, starred, stats }) {
    super.endCurrentBonus({ bonus, starred });
    this.updateStatDisplay(stats);
    if (lastPartRevealed && (this.room.mode !== MODE_ENUM.LOCAL)) {
      questionStats.recordBonus({ _id: bonus._id, pointsPerPart, multiplayer: false });
    }
  }

  revealNextPart ({ bonusEligibleTeamId, currentPartNumber, part, value }) {
    super.revealNextPart({ bonusEligibleTeamId, currentPartNumber, part, value });
    const room = this.room;
    const USER_ID = this.USER_ID;
    const input = document.getElementById(`checkbox-${currentPartNumber + 1}`);
    input.addEventListener('click', function () {
      room.message(USER_ID, { type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_BONUS_PART, partNumber: currentPartNumber, correct: this.checked });
    });
  }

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
        document.getElementById('toggle-standard-only').disabled = true;
        document.getElementById('toggle-three-part-bonuses').disabled = true;
        break;
      case MODE_ENUM.LOCAL:
        document.getElementById('difficulty-settings').classList.add('d-none');
        document.getElementById('local-packet-settings').classList.remove('d-none');
        document.getElementById('set-settings').classList.add('d-none');
        document.getElementById('toggle-standard-only').disabled = true;
        document.getElementById('toggle-three-part-bonuses').disabled = true;
        break;
    }
    super.setMode({ mode });
  }

  startNextBonus ({ bonus, packetLength }) {
    super.startNextBonus({ packetLength, bonus });
    document.getElementById('next').disabled = false;
  }

  toggleTypeToAnswer ({ typeToAnswer }) {
    document.getElementById('type-to-answer').checked = typeToAnswer;
  }

  /**
 * Calculates the points per bonus and updates the display.
 */
  updateStatDisplay (stats) {
    const numBonuses = stats[0] + stats[10] + stats[20] + stats[30];
    const points = 30 * stats[30] + 20 * stats[20] + 10 * stats[10];
    const ppb = Math.round(100 * points / numBonuses) / 100 || 0;
    const includePlural = (numBonuses === 1) ? '' : 'es';
    document.getElementById('statline').textContent = `${ppb} PPB with ${numBonuses} bonus${includePlural} seen (${stats[30]}/${stats[20]}/${stats[10]}/${stats[0]}, ${points} pts)`;
  }
}
