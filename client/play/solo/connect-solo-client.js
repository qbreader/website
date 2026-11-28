import Player from '../../../shared/Player.js';
import Team from '../../../shared/Team.js';

export const USER_ID = 'user';

/** Adds the player to a room running in the browser and connects its client through a stand-in for a websocket. */
export default function connectSoloClient ({ room, ClientClass, clientArgs = [], storage }) {
  room.players[USER_ID] = new Player(USER_ID);
  // the team id must equal the user id, this is the same system that multiplayer uses
  room.players[USER_ID].teamId = USER_ID;
  room.teams[USER_ID] = new Team(USER_ID);

  const socket = { sendToServer: (message) => room.message({ userId: USER_ID, username: room.players[USER_ID].username }, message) };
  const client = new ClientClass(room, USER_ID, socket, ...clientArgs);
  socket.send = (message) => {
    client.onmessage(message);
    storage.update(room);
  };
  room.sockets[USER_ID] = socket;
  // record the starting state, so that only later changes are saved
  storage.update(room);
  return socket;
}
