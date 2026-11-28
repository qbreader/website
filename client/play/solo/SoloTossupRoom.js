import api from '../../scripts/api/index.js';
import TossupRoom from '../../../shared/rooms/TossupRoom.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import { getStarredQuestion } from './get-starred-question.js';

export default class SoloTossupRoom extends TossupRoom {
  checkAnswer = api.checkAnswer;
  getPacket = ({ setName, packetNumber }) => api.getPacket(setName, packetNumber);
  getPacketCount = api.getNumPackets;
  getRandomTossups = async (args) => await api.getRandomTossup({ ...args });
  getStarredTossup = () => getStarredQuestion('tossups');

  constructor (name, categoryManager) {
    super(name, categoryManager, ['tossups']);

    this.settings = {
      ...this.settings,
      aiMode: false,
      skip: true,
      showHistory: true,
      typeToAnswer: true
    };
  }

  async message ({ userId, username }, message) {
    switch (message.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE: return this.toggleAiMode({ userId, username }, message);
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER: return this.toggleTypeToAnswer({ userId, username }, message);
      default: super.message({ userId, username }, message);
    }
  }

  buzz ({ userId, username }) {
    if (!this.settings.typeToAnswer && this.buzzes.includes(userId)) {
      this.giveTossupAnswer({ userId, username }, { givenAnswer: this.tossup.answer_sanitized });
      return;
    }

    super.buzz({ userId, username });
  }

  get liveAnswer () {
    return document.getElementById('answer-input').value;
  }

  set liveAnswer (value) {
    document.getElementById('answer-input').value = value;
  }

  toggleAiMode ({ userId, username }, { aiMode }) {
    this.settings.aiMode = aiMode;
    this.emitMessage({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE, aiMode, userId, username });
  }

  toggleTypeToAnswer ({ userId, username }, { typeToAnswer }) {
    this.settings.typeToAnswer = typeToAnswer;
    this.emitMessage({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER, typeToAnswer, userId, username });
  }
}
