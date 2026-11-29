import api from '../../scripts/api/index.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import { getStarredQuestion } from './get-starred-question.js';

// eslint-disable-next-line no-unused-vars
import QuestionRoom from '../../../shared/rooms/QuestionRoom.js';

/**
 * What every singleplayer room shares: fetching questions through the API and typing answers.
 * @template {typeof QuestionRoom} TBase
 * @param {TBase} RoomClass
 */
const SoloRoomMixin = (RoomClass) => class extends RoomClass {
  checkAnswer = api.checkAnswer;
  getPacket = ({ setName, packetNumber }) => api.getPacket(setName, packetNumber);
  getPacketCount = api.getNumPackets;
  getRandomBonuses = api.getRandomBonus;
  getRandomTossups = api.getRandomTossup;
  getStarredBonus = () => getStarredQuestion('bonuses');
  getStarredTossup = () => getStarredQuestion('tossups');

  constructor (name, categoryManager, supportedQuestionTypes) {
    super(name, categoryManager, supportedQuestionTypes);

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
      default: return await super.message({ userId, username }, message);
    }
  }

  get liveAnswer () {
    return document.getElementById('answer-input').value;
  }

  set liveAnswer (value) {
    document.getElementById('answer-input').value = value;
  }

  toggleTypeToAnswer ({ userId, username }, { typeToAnswer }) {
    this.settings.typeToAnswer = typeToAnswer;
    this.emitMessage({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER, typeToAnswer, userId, username });
  }
};

export default SoloRoomMixin;
