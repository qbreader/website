import { MAX_ONLINE_PLAYERS, MAX_CONNECTIONS_PER_IP, PERMANENT_ROOMS, VERIFIED_ROOMS, ROOM_NAME_MAX_LENGTH, WEBSOCKET_PING_INTERVAL_MS } from './constants.js';
import ServerTossupBonusRoom from './ServerTossupBonusRoom.js';
import { configurePermanentRoomSettings } from './configure-permanent-room.js';
import { checkToken } from '../authentication.js';
import CategoryManager from '../../shared/category-manager.js';
import getRandomName from '../../shared/get-random-name.js';
import hasValidCharacters from '../moderation/has-valid-characters.js';
import { clientIp, isBannedIp } from '../moderation/ip-filter.js';
import isAppropriateString from '../moderation/is-appropriate-string.js';
import { MULTIPLAYER_CLIENT_MESSAGE_TYPE } from '../../shared/protocol/multiplayer-room.js';

// below is used for type annotation
// eslint-disable-next-line no-unused-vars
import http from 'http';
import url from 'url';
import * as uuid from 'uuid';

export const tossupBonusRooms = new Map();
const connectionsByIp = new Map();
for (const room of PERMANENT_ROOMS) {
  const { name, categories, subcategories } = room;
  const permanentRoom = new ServerTossupBonusRoom(
    name, Symbol('unique permanent room owner'), true, new CategoryManager(categories, subcategories), false
  );
  configurePermanentRoomSettings(permanentRoom, name);
  tossupBonusRooms.set(name, permanentRoom);
}
for (const room of VERIFIED_ROOMS) {
  const { name, categories, subcategories } = room;
  const verifiedRoom = new ServerTossupBonusRoom(
    name, Symbol('unique verified room owner'), true, new CategoryManager(categories, subcategories), true
  );
  configurePermanentRoomSettings(verifiedRoom, name);
  tossupBonusRooms.set(name, verifiedRoom);
}

/**
 * Returns the room with the given room name.
 * If the room does not exist, it is created.
 * @param {String} roomName
 * @returns {ServerTossupBonusRoom}
 */
function createAndReturnRoom (roomName, userId, isPrivate = false, isControlled = false) {
  roomName = roomName?.substring(0, ROOM_NAME_MAX_LENGTH) ?? '';

  if (!tossupBonusRooms.has(roomName)) {
    const room = new ServerTossupBonusRoom(roomName, userId, false, new CategoryManager());
    // A room cannot be both public and controlled
    room.settings.public = !isPrivate && !isControlled;
    room.settings.controlled = isControlled;
    // Remove the room once it empties out so it doesn't leak (see closeConnection).
    room.onEmpty = () => { tossupBonusRooms.delete(roomName); };
    tossupBonusRooms.set(roomName, room);
  }

  return tossupBonusRooms.get(roomName);
}

function getCookie (req, name) {
  const cookies = req.headers.cookie?.split(';') ?? [];
  return cookies.find(cookie => cookie.trim().startsWith(`${name}=`))?.split('=')[1];
}

/**
 * Handle WebSocket connection
 * @param {WebSocket} ws
 * @param {http.IncomingMessage} req
 */
export default function handleWssConnection (ws, req) {
  let isAlive = true;
  ws.on('pong', () => { isAlive = true; });
  const pingIntervalId = setInterval(() => {
    if (!isAlive) { return ws.terminate(); }
    isAlive = false;
    ws.ping();
  }, WEBSOCKET_PING_INTERVAL_MS);
  ws.on('close', () => clearInterval(pingIntervalId));

  const parsedUrl = new url.URL(req.url, process.env.BASE_URL ?? 'http://localhost');
  const isPrivate = parsedUrl.searchParams.get('private') === 'true';
  const isControlled = parsedUrl.searchParams.get('controlled') === 'true';
  const roomName = parsedUrl.searchParams.get('roomName');
  const userSecret = getCookie(req, 'userSecret');
  let username = parsedUrl.searchParams.get('username') ?? getRandomName();

  // other players see userId, so it is derived from a secret that only this player's browser has
  const userId = uuid.validate(userSecret) ? uuid.v5(userSecret, uuid.v5.URL) : uuid.v4();

  if (!hasValidCharacters(roomName)) {
    ws.send(JSON.stringify({
      type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR,
      message: 'The room name contains an invalid character. Only A-Z, a-z, 0-9, - and _ are allowed.'
    }));
    return false;
  }

  if (!isAppropriateString(roomName)) {
    ws.send(JSON.stringify({
      type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR,
      message: 'The room name contains an inappropriate word.'
    }));
    return false;
  }

  const room = createAndReturnRoom(roomName, userId, isPrivate, isControlled);
  const roomOwner = { id: room.ownerId };

  if (room.settings.lock === true) {
    ws.send(JSON.stringify({
      type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR,
      message: 'The room is locked.',
      roomOwner
    }));
    return false;
  }

  if (room.settings.loginRequired === true) {
    let valid = true;
    try {
      const cookieBuffer = Buffer.from(getCookie(req, 'session'), 'base64');
      const cookies = JSON.parse(cookieBuffer.toString('utf-8'));
      valid = checkToken(cookies.token, true);
    } catch (e) { valid = false; }

    if (!valid) {
      ws.send(JSON.stringify({
        type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR,
        message: 'You must be logged in with a verified email to join this room.',
        roomOwner
      }));
      return false;
    }
  }

  if (!isAppropriateString(username)) {
    username = getRandomName();
    ws.send(JSON.stringify({
      type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.FORCE_USERNAME,
      username,
      message: 'Your username contains an inappropriate word, so it has been reset.'
    }));
  }

  if (MAX_ONLINE_PLAYERS <= Object.values(room.players).filter(p => p.online).length) {
    ws.send(JSON.stringify({
      type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR,
      message: `The room has hit the maximum online players of ${MAX_ONLINE_PLAYERS}.`,
      roomOwner
    }));
    return false;
  }

  const ip = clientIp(req);
  if (isBannedIp(ip)) { return false; }

  const ipConnections = connectionsByIp.get(ip) ?? 0;
  if (ipConnections >= MAX_CONNECTIONS_PER_IP) {
    ws.send(JSON.stringify({
      type: MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR,
      message: `Too many connections from your IP address. The limit is ${MAX_CONNECTIONS_PER_IP}.`
    }));
    return false;
  }

  const userAgent = req.headers['user-agent'];
  if (!userAgent) { return false; }

  connectionsByIp.set(ip, ipConnections + 1);
  ws.on('close', () => {
    const current = connectionsByIp.get(ip) ?? 0;
    if (current <= 1) {
      connectionsByIp.delete(ip);
    } else {
      connectionsByIp.set(ip, current - 1);
    }
  });

  room.connection(ws, userId, username, ip, userAgent);

  ws.on('error', (err) => {
    if (err instanceof RangeError) {
      console.log(`[WEBSOCKET] WARNING: Max payload exceeded from ip ${ip}`);
      ws.close();
    } else {
      console.log(err);
    }
  });
}
