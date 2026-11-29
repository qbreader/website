/*
 * Naming convention for the message types in this folder:
 * - `*_ROOM_MESSAGE_TYPE`: messages a client sends to a room. A room may send the same type back to announce the change.
 * - `*_CLIENT_MESSAGE_TYPE`: messages only a room sends.
 */
export const CLIENT_MESSAGE_TYPE = Object.freeze({
  LEAVE: 'leave',
  TIMER_UPDATE: 'timer-update'
});

export const ROOM_MESSAGE_TYPE = Object.freeze({
  CLEAR_STATS: 'clear-stats',
  SET_USERNAME: 'set-username'
});

/**
 * @typedef {typeof ROOM_MESSAGE_TYPE[keyof typeof ROOM_MESSAGE_TYPE]} RoomMessageType
 */
