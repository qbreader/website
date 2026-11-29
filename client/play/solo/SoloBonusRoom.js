import BonusRoom from '../../../shared/rooms/BonusRoom.js';
import SoloRoomMixin from './SoloRoomMixin.js';

/**
 * @template {typeof BonusRoom} TBase
 * @param {TBase} RoomClass
 */
export const SoloBonusRoomMixin = (RoomClass) => class extends RoomClass {
  startBonusAnswer ({ userId, username }) {
    // without typing, revealing the answer counts it as correct
    if (!this.settings.typeToAnswer) {
      this.giveBonusAnswer({ userId, username }, { givenAnswer: this.bonus.answers_sanitized[this.currentPartNumber] });
      return;
    }

    super.startBonusAnswer({ userId, username });
  }
};

export default class SoloBonusRoom extends SoloBonusRoomMixin(SoloRoomMixin(BonusRoom)) {
  constructor (name, categoryManager) {
    super(name, categoryManager, ['bonuses']);
  }
}
