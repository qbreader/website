import { MODE_ENUM } from '../../../shared/constants.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { SOLO_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/solo-room.js';

// eslint-disable-next-line no-unused-vars
import QuestionClient from '../common/QuestionClient.js';

function uploadLocalPacket (file, room, socket) {
  const reader = new window.FileReader();
  reader.onload = function (e) {
    try {
      const packet = JSON.parse(e.target.result);
      if (!room.supportedQuestionTypes.every(type => Array.isArray(packet[type]))) {
        window.alert(`The packet must contain ${room.supportedQuestionTypes.join(' and ')}`);
        return;
      }
      socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.UPLOAD_LOCAL_PACKET, packet, filename: file.name });
    } catch (error) {
      window.alert('Invalid packet format');
    }
  };
  reader.readAsText(file);
}

function attachEventListeners (room, socket) {
  document.getElementById('local-packet-input').addEventListener('change', function () {
    const file = this.files[0];
    if (file) { uploadLocalPacket(file, room, socket); }
  });

  document.getElementById('toggle-randomize-order').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER, randomizeOrder: this.checked });
  });

  document.getElementById('type-to-answer').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER, typeToAnswer: this.checked });
  });
}

/**
 * What every singleplayer client shares: local packets, starred questions and typing answers.
 * @template {typeof QuestionClient} TBase
 * @param {TBase} ClientClass
 */
const SoloClientMixin = (ClientClass) => class extends ClientClass {
  constructor (room, userId, socket) {
    super(room, userId, socket);
    this.socket = socket;
    attachEventListeners(room, socket);
  }

  onmessage (message) {
    const data = JSON.parse(message);
    switch (data.type) {
      case SOLO_ROOM_MESSAGE_TYPE.TOGGLE_TYPE_TO_ANSWER: return this.toggleTypeToAnswer(data);
      default: return super.onmessage(message);
    }
  }

  setMode ({ mode }) {
    document.getElementById('local-packet-settings').classList.toggle('d-none', mode !== MODE_ENUM.LOCAL);

    // starred and local questions ignore the filters that only apply to database queries
    if (mode === MODE_ENUM.STARRED || mode === MODE_ENUM.LOCAL) {
      document.getElementById('difficulty-settings').classList.add('d-none');
      document.getElementById('set-settings').classList.add('d-none');
      // each page only has the switches for its question types
      for (const id of ['toggle-powermark-only', 'toggle-standard-only', 'toggle-three-part-bonuses']) {
        const toggle = document.getElementById(id);
        if (toggle) { toggle.disabled = true; }
      }
    }

    super.setMode({ mode });
  }

  toggleTypeToAnswer ({ typeToAnswer }) {
    document.getElementById('type-to-answer').checked = typeToAnswer;
  }
};

export default SoloClientMixin;
