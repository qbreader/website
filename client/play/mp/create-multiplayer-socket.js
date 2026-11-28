import { MULTIPLAYER_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/multiplayer-room.js';
import { showAlert } from './alert.js';

/**
 * Connects to a multiplayer room and passes its messages to a new client.
 * This is the multiplayer counterpart of `createSoloSocket`.
 */
export default function createMultiplayerSocket ({ room, roomName, userId, ClientClass }) {
  const socket = new window.WebSocket(
    window.location.href.replace('http', 'ws').split('?')[0] + '?' +
      new URLSearchParams({
        ...Object.fromEntries(new URLSearchParams(window.location.search)),
        roomName,
        userId,
        username: room.username
      }).toString()
  );

  // Ping server every 30 seconds to prevent socket disconnection
  const pingIntervalId = setInterval(
    () => socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.PING }),
    30000
  );

  socket.sendToServer = (data) => socket.send(JSON.stringify(data));

  socket.onclose = function (event) {
    const { code } = event;
    if (code !== 3000) { showAlert('Disconnected from server'); }
    clearInterval(pingIntervalId);
  };

  const client = new ClientClass(room, userId, socket);
  socket.onmessage = (message) => client.onmessage(message);
  return socket;
}
