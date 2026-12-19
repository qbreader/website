import { CLIENT_MESSAGE_TYPE, ROOM_MESSAGE_TYPE } from '../protocol/room.js';

export default class Room {
  /**
   * @param {string} name - The name of the room
   */
  constructor (name) {
    this.name = name;

    this.players = Object.create(null);
    this.sockets = Object.create(null);
    this.teams = Object.create(null);
    this.timer = {
      interval: null,
      timeRemaining: 0
    };
  }

  /**
   * @param {{userId: string, username: string}} player
   */
  async message ({ userId, username }, message) {
    switch (message.type) {
      case ROOM_MESSAGE_TYPE.CLEAR_STATS: return this.clearStats({ userId, username }, message);
      case ROOM_MESSAGE_TYPE.SET_USERNAME: return this.setUsername({ userId, username }, message);
    }
  }

  clearStats ({ userId }) {
    const player = this.players[userId];
    player.clearStats();
    this.emitMessage({ type: ROOM_MESSAGE_TYPE.CLEAR_STATS, userId, player, team: this.teams[player.teamId] });
  }

  /**
   * Sends a message to all sockets
   * @param {{}} message
   */
  emitMessage (message) {
    message = JSON.stringify(message);
    for (const socket of Object.values(this.sockets)) {
      socket.send(message);
    }
  }

  leave (userId) {
    if (!this.players[userId]) { return; }
    const player = this.players[userId];
    const username = player.username;
    delete this.sockets[userId];
    player.online = false;
    if (!player.hasActivity()) {
      // delete this.players[userId];
      // delete this.teams[userId];
      this.emitMessage({ type: CLIENT_MESSAGE_TYPE.LEAVE, userId, username, remove: true });
    } else {
      this.emitMessage({ type: CLIENT_MESSAGE_TYPE.LEAVE, userId, username });
    }
  }

  /**
   * Sends a message to a socket at a specific userId
   * @param {string} userId
   * @param {{}} message
   */
  sendToSocket (userId, message) {
    message = JSON.stringify(message);
    this.sockets[userId].send(message);
  }

  setUsername ({ userId }, { username }) {
    if (typeof username !== 'string') { return false; }
    const oldUsername = this.players[userId].username;
    const newUsername = this.players[userId].safelySetUsername(username);
    this.emitMessage({ type: ROOM_MESSAGE_TYPE.SET_USERNAME, userId, oldUsername, newUsername });
  }

  /**
   * @param {number} time - time in ticks, where 10 ticks = 1 second
   * @param {(time: number) => void} ontick - called every tick
   * @param {() => void} callback - called when timer is up
   * @returns {void}
   */
  startServerTimer (time, ontick, callback) {
    clearInterval(this.timer.interval);
    this.timer.timeRemaining = time;

    this.timer.interval = setInterval(() => {
      if (this.timer.timeRemaining <= 0) {
        clearInterval(this.timer.interval);
        callback();
      }
      ontick(this.timer.timeRemaining);
      this.timer.timeRemaining--;
    }, 100);
  }
}
