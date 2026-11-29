import TossupBonusClient from '../common/TossupBonusClient.js';
import SoloClientMixin from './SoloClientMixin.js';
import { SoloTossupClientMixin } from './SoloTossupClient.js';
import { SoloBonusClientMixin } from './SoloBonusClient.js';
import { countBonuses, formatBonusStats, formatTossupStats } from './stat-lines.js';

export default class SoloTossupBonusClient extends SoloBonusClientMixin(SoloTossupClientMixin(SoloClientMixin(TossupBonusClient))) {
  startNextBonus ({ bonus, packetLength }) {
    super.startNextBonus({ bonus, packetLength });
    this.resetAnswerInput();
    document.getElementById('buzz').disabled = true;
    document.getElementById('pause').disabled = true;
    document.getElementById('toggle-correct').classList.add('d-none');
  }

  startNextTossup ({ packetLength, tossup }) {
    super.startNextTossup({ tossup, packetLength });
    this.resetAnswerInput();
  }

  toggleReadBonusesLikeTossups ({ readBonusLikeATossup }) {
    // the reading speed slider is always visible here, so skip the parent's show/hide of it
    document.getElementById('toggle-read-bonuses-like-tossups').checked = readBonusLikeATossup;
  }

  /**
   * Renders both stat lines from the room state: tossups for the player, bonuses for their team.
   */
  updateStatDisplay () {
    const player = this.room.players[this.USER_ID];
    const bonusStats = this.room.teams[player.teamId].bonusStats;
    document.getElementById('statline').textContent = formatTossupStats(player);
    document.getElementById('bonus-statline').textContent = formatBonusStats(bonusStats);

    // disable clear stats button if no stats
    document.getElementById('clear-stats').disabled = (player.tuh === 0 && countBonuses(bonusStats) === 0);
  }

  resetAnswerInput () {
    document.getElementById('answer-input').value = '';
    document.getElementById('answer-input-group').classList.add('d-none');
  }
}
