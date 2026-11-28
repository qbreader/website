export const TOSSUP_BONUS_CLIENT_MESSAGE_TYPE = Object.freeze({
  SET_BONUS_ELIGIBLE_TEAM_ID: 'set-bonus-eligible-team-id'
});

export const TOSSUP_BONUS_ROOM_MESSAGE_TYPE = Object.freeze({
  TOGGLE_ENABLE_BONUSES: 'toggle-enable-bonuses'
});

/**
 * @typedef {typeof TOSSUP_BONUS_CLIENT_MESSAGE_TYPE[keyof typeof TOSSUP_BONUS_CLIENT_MESSAGE_TYPE]} TossupBonusClientMessageType
 * @typedef {typeof TOSSUP_BONUS_ROOM_MESSAGE_TYPE[keyof typeof TOSSUP_BONUS_ROOM_MESSAGE_TYPE]} TossupBonusRoomMessageType
 */
