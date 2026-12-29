import TossupBonusRoom from '../../../shared/rooms/TossupBonusRoom.js';
import { QUESTION_TYPE_ENUM } from '../../../shared/constants.js';
import { TOSSUP_BONUS_CLIENT_MESSAGE_TYPE } from '../../../shared/protocol/tossup-bonus-room.js';
import SoloDeadTossupMixin from './SoloDeadTossupMixin.js';
import SoloRoomMixin from './SoloRoomMixin.js';

export default class SoloTossupBonusRoom extends SoloDeadTossupMixin(SoloRoomMixin(TossupBonusRoom)) {
  constructor (name, categoryManager) {
    super(name, categoryManager, ['tossups', 'bonuses']);

    this.settings = {
      ...this.settings,
      enableBonuses: true
    };
  }

  buzz ({ userId, username }) {
    if (!this.settings.typeToAnswer && this.buzzes.includes(userId)) {
      this.giveTossupAnswer({ userId, username }, { givenAnswer: this.tossup.answer_sanitized });
      return;
    }

    super.buzz({ userId, username });
  }

  startBonusAnswer ({ userId, username }) {
    if (!this.canUserAnswerBonus({ userId, username })) { return false; }

    if (!this.settings.typeToAnswer) {
      this.giveBonusAnswer({ userId, username }, { givenAnswer: this.bonus.answers_sanitized[this.currentPartNumber] });
      return;
    }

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
