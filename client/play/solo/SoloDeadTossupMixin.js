// eslint-disable-next-line no-unused-vars
import TossupRoom from '../../../shared/rooms/TossupRoom.js';

/**
 * Counts dead tossups: ones read in full that nobody answered correctly.
 * Skipped tossups are left out of both counts.
 *
 * @template {typeof TossupRoom} TBase
 * @param {TBase} RoomClass
 */
const SoloDeadTossupMixin = (RoomClass) => class extends RoomClass {
  constructor (name, categoryManager, supportedQuestionTypes) {
    super(name, categoryManager, supportedQuestionTypes);
    // whether the last revealed tossup is dead; Clear Stats keeps it, so that it can still be recorded
    this.isDeadTossup = false;
    this.isEndingTossup = false;
    // whether overruling the last answer changes isDeadTossup
    this.canOverruleDeadTossup = false;
    this.resetDeadTossupStats();
  }

  // the stats are updated before calling super in the methods below, since super renders them

  clearStats (player) {
    this.resetDeadTossupStats();
    super.clearStats(player);
  }

  endCurrentTossup (player) {
    this.isEndingTossup = true;
    const allowed = super.endCurrentTossup(player);
    this.isEndingTossup = false;
    return allowed;
  }

  resetDeadTossupStats () {
    this.deadTossupStats = { dead: 0, total: 0 };
  }

  revealTossupAnswer () {
    this.canOverruleDeadTossup = false;
    // endCurrentTossup only reveals the answer when the tossup is skipped
    if (!this.isEndingTossup) {
      // previousTossup is stale if nobody buzzed on this tossup
      const buzzed = this.buzzes.includes(this.previousTossup.userId);
      const readInFull = this.wordIndex >= this.questionSplit.length;
      this.isDeadTossup = readInFull && !(buzzed && this.previousTossup.isCorrect);
      this.canOverruleDeadTossup = readInFull && buzzed;
      this.deadTossupStats.total++;
      if (this.isDeadTossup) { this.deadTossupStats.dead++; }
    }
    super.revealTossupAnswer();
  }

  toggleCorrect (player, message) {
    if (this.canOverruleDeadTossup && message.targetUserId === this.previousTossup.userId) {
      this.isDeadTossup = this.previousTossup.isCorrect;
      // there is nothing to adjust if the stats were cleared since this tossup was counted
      if (this.deadTossupStats.total > 0) { this.deadTossupStats.dead += this.isDeadTossup ? 1 : -1; }
    }
    super.toggleCorrect(player, message);
  }
};

export default SoloDeadTossupMixin;
