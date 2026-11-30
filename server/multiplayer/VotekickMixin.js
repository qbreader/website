import Votekick from './VoteKick.js';
import { BAN_DURATION } from './constants.js';
import { MULTIPLAYER_CLIENT_MESSAGE_TYPE, MULTIPLAYER_ROOM_MESSAGE_TYPE } from '../../shared/protocol/multiplayer-room.js';

// eslint-disable-next-line no-unused-vars
import ServerMultiplayerRoomMixin from './ServerMultiplayerRoomMixin.js';

/**
 * @template {ReturnType<typeof ServerMultiplayerRoomMixin>} TBase
 * @param {TBase} RoomClass
 */
const VotekickMixin = (RoomClass) => class extends RoomClass {
  constructor (...args) {
    super(...args);
    this.votekickList = [];
    this.lastVotekickTime = {};
  }

  async message ({ userId, username }, message) {
    switch (message.type) {
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.VOTEKICK_INIT: return this.votekickInit({ userId, username }, message);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.VOTEKICK_VOTE: return this.votekickVote({ userId, username }, message);
      default: return super.message({ userId, username }, message);
    }
  }

  cleanupExpiredBansAndKicks () {
    super.cleanupExpiredBansAndKicks();
    const now = Date.now();
    this.votekickList = this.votekickList.filter(votekick => now - votekick.createdAt <= BAN_DURATION);
  }

  votekickInit ({ userId }, { targetId }) {
    if (this.players[userId].tens === 0 && this.players[userId].powers === 0) { return; }
    if (!this.players[targetId]) { return; }
    const targetUsername = this.players[targetId].username;

    const currentTime = Date.now();
    if (this.lastVotekickTime[userId] && (currentTime - this.lastVotekickTime[userId] < 90000)) {
      return;
    }

    for (const votekick of this.votekickList) {
      if (votekick.exists(targetId)) { return; }
    }
    let activePlayers = 0;
    Object.keys(this.players).forEach(playerId => {
      if (this.players[playerId].online) {
        activePlayers += 1;
      }
    });

    const threshold = Math.max(Math.floor(activePlayers * 3 / 4), 2);
    this.lastVotekickTime[userId] = currentTime;
    const votekick = new Votekick(targetId, threshold, []);
    votekick.vote(userId);
    this.votekickList.push(votekick);
    if (votekick.check()) {
      this.emitMessage({ type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.SUCCESSFUL_VK, targetUsername, targetId });
      this.kickedUserList.set(targetId, Date.now());
      this.votekickList = this.votekickList.filter(vk => !vk.exists(targetId));
    } else {
      this.kickedUserList.set(targetId, Date.now());
      this.emitMessage({ type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.INITIATED_VK, targetUsername, threshold });
    }
  }

  votekickVote ({ userId }, { targetId }) {
    if (this.players[userId].tens === 0 && this.players[userId].powers === 0) {
      this.emitMessage({ type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.NO_POINTS_VOTEKICK_ATTEMPT, userId });
      return;
    }
    if (!this.players[targetId]) { return; }
    const targetUsername = this.players[targetId].username;

    let exists = false;
    let thisVotekick;
    for (const votekick of this.votekickList) {
      if (votekick.exists(targetId)) {
        thisVotekick = votekick;
        exists = true;
      }
    }
    if (!exists) { return; }

    thisVotekick.vote(userId);
    if (thisVotekick.check()) {
      this.emitMessage({ type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.SUCCESSFUL_VK, targetUsername, targetId });
      this.kickedUserList.set(targetId, Date.now());
      this.votekickList = this.votekickList.filter(vk => !vk.exists(targetId));

      setTimeout(() => this.closeConnection({ userId: targetId, username: targetUsername }), 1000);

      if (targetId === this.ownerId) {
        const onlinePlayers = Object.keys(this.players).filter(playerId => this.players[playerId].online && playerId !== targetId);
        const newHost = onlinePlayers.reduce(
          (maxPlayer, playerId) => (this.players[playerId].tuh || 0) > (this.players[maxPlayer].tuh || 0) ? playerId : maxPlayer,
          onlinePlayers[0]
        );
        // ^^ highest tuh player becomes new host

        this.ownerId = newHost;

        this.emitMessage({ type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.OWNER_CHANGE, newOwner: newHost });
      }
    }
  }
};

export default VotekickMixin;
