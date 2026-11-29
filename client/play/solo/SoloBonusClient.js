import BonusClient from '../common/BonusClient.js';
import SoloClientMixin from './SoloClientMixin.js';
import { formatBonusStats } from './stat-lines.js';
import { MODE_ENUM } from '../../../shared/constants.js';
import { BONUS_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/bonus-room.js';
import questionStats from '../../scripts/auth/question-stats.js';

function attachEventListeners (socket) {
  document.getElementById('toggle-read-bonuses-like-tossups').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_READ_BONUSES_LIKE_TOSSUPS, readBonusLikeATossup: this.checked });
  });
}

/**
 * Must be applied on top of `SoloClientMixin`.
 * @template {typeof BonusClient} TBase
 * @param {TBase} ClientClass
 */
export const SoloBonusClientMixin = (ClientClass) => class extends ClientClass {
  constructor (room, userId, socket) {
    super(room, userId, socket);
    attachEventListeners(socket);
  }

  endCurrentBonus ({ bonus, lastPartRevealed, pointsPerPart, starred }) {
    super.endCurrentBonus({ bonus, starred });
    this.updateStatDisplay();
    if (lastPartRevealed && (this.room.mode !== MODE_ENUM.LOCAL)) {
      questionStats.recordBonus({ _id: bonus._id, pointsPerPart, multiplayer: false });
    }
  }

  revealNextPart ({ bonusEligibleTeamId, currentPartNumber, part, value }) {
    super.revealNextPart({ bonusEligibleTeamId, currentPartNumber, part, value });
    const socket = this.socket;
    document.getElementById(`checkbox-${currentPartNumber + 1}`).addEventListener('click', function () {
      socket.sendToServer({ type: BONUS_ROOM_MESSAGE_TYPE.TOGGLE_BONUS_PART, partNumber: currentPartNumber, correct: this.checked });
    });
  }

  startNextBonus ({ bonus, packetLength }) {
    super.startNextBonus({ bonus, packetLength });
    document.getElementById('next').disabled = false;
  }
};

export default class SoloBonusClient extends SoloBonusClientMixin(SoloClientMixin(BonusClient)) {
  updateStatDisplay () {
    const teamId = this.room.players[this.USER_ID].teamId;
    document.getElementById('statline').textContent = formatBonusStats(this.room.teams[teamId].bonusStats);
  }
}
