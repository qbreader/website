import TossupBonusRoom from '../../../shared/rooms/TossupBonusRoom.js';
import { QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import { TOSSUP_BONUS_CLIENT_MESSAGE_TYPE } from '../../../shared/protocol/tossup-bonus-room.js';
import SoloRoomMixin from './SoloRoomMixin.js';
import { SoloTossupRoomMixin } from './SoloTossupRoom.js';
import { SoloBonusRoomMixin } from './SoloBonusRoom.js';

export default class SoloTossupBonusRoom extends SoloBonusRoomMixin(SoloTossupRoomMixin(SoloRoomMixin(TossupBonusRoom))) {
  constructor (name, categoryManager) {
    super(name, categoryManager, ['tossups', 'bonuses']);

    this.settings = {
      ...this.settings,
      enableBonuses: true
    };
  }

  startBonusAnswer ({ userId, username }) {
    if (!this.canUserAnswerBonus({ userId, username })) { return false; }
    super.startBonusAnswer({ userId, username });
  }

  // users can toggle correct in solo bonuses, so the bonus must follow the final decision by the player if it was toggled.
  toggleCorrect ({ userId, username }, { targetUserId }) {
    if (this.currentQuestionType !== QUESTION_TYPE_ENUM.TOSSUP) { return; }
    // previousTossup is stale if the player never buzzed on the current tossup
    if (this.previousTossup.tossup?._id !== this.tossup?._id) { return; }
    const wasCorrect = this.previousTossup.isCorrect;
    super.toggleCorrect({ userId, username }, { targetUserId });
    if (this.previousTossup.isCorrect === wasCorrect) { return; }

    this.bonusEligibleTeamId = this.previousTossup.isCorrect ? this.players[targetUserId].teamId : null;
    this.emitMessage({ type: TOSSUP_BONUS_CLIENT_MESSAGE_TYPE.SET_BONUS_ELIGIBLE_TEAM_ID, teamId: this.bonusEligibleTeamId });
  }
}
