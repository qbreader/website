import BonusRoom from '../../../shared/rooms/BonusRoom.js';
import api from '../../scripts/api/index.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import { getStarredQuestion } from './get-starred-question.js';

export default class SoloBonusRoom extends BonusRoom {
  checkAnswer = api.checkAnswer;
  getPacket = ({ setName, packetNumber }) => api.getPacket(setName, packetNumber);
  getPacketCount = api.getNumPackets;
  getRandomBonuses = api.getRandomBonus;
  getStarredBonus = () => getStarredQuestion('bonuses');

  constructor (name, categoryManager) {
    super(name, categoryManager, ['bonuses']);

    this.settings = {
      ...this.settings,
      skip: true,
      showHistory: true,
      typeToAnswer: true
    };
  }

  async message ({ userId, username }, message) {
    switch (message.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER: return this.toggleTypeToAnswer({ userId, username }, message);
      default: super.message({ userId, username }, message);
    }
  }

  get liveAnswer () {
    return document.getElementById('answer-input').value;
  }

  set liveAnswer (value) {
    document.getElementById('answer-input').value = value;
  }

  startBonusAnswer ({ userId, username }) {
    const teamId = this.players[userId].teamId;
    if (!this.settings.typeToAnswer) {
      this.giveBonusAnswer({ userId: teamId, username }, { givenAnswer: this.bonus.answers_sanitized[this.currentPartNumber] });
      return;
    }

    super.startBonusAnswer({ userId: teamId, username });
  }

  toggleTypeToAnswer ({ userId, username }, { typeToAnswer }) {
    this.settings.typeToAnswer = typeToAnswer;
    this.emitMessage({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER, typeToAnswer });
  }
}
