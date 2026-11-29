import TossupRoom from '../../../shared/rooms/TossupRoom.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';
import SoloRoomMixin from './SoloRoomMixin.js';

export default class SoloTossupRoom extends SoloRoomMixin(TossupRoom) {
  constructor (name, categoryManager) {
    super(name, categoryManager, ['tossups']);

    this.settings = {
      ...this.settings,
      aiMode: false
    };
  }

  async message ({ userId, username }, message) {
    switch (message.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE: return this.toggleAiMode({ userId, username }, message);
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

  toggleAiMode ({ userId, username }, { aiMode }) {
    this.settings.aiMode = aiMode;
    this.emitMessage({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_AI_MODE, aiMode, userId, username });
  }
}
