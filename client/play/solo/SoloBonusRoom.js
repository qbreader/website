import BonusRoom from '../../../shared/rooms/BonusRoom.js';
import SoloRoomMixin from './SoloRoomMixin.js';

export default class SoloBonusRoom extends SoloRoomMixin(BonusRoom) {
  constructor (name, categoryManager) {
    super(name, categoryManager, ['bonuses']);
  }

  startBonusAnswer ({ userId, username }) {
    const teamId = this.players[userId].teamId;
    if (!this.settings.typeToAnswer) {
      this.giveBonusAnswer({ userId: teamId, username }, { givenAnswer: this.bonus.answers_sanitized[this.currentPartNumber] });
      return;
    }

    super.startBonusAnswer({ userId: teamId, username });
  }
}
