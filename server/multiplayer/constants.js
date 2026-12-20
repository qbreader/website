import { CATEGORIES, CATEGORY_TO_SUBCATEGORY, SUBCATEGORIES } from '../../shared/categories.js';

export const ROOM_NAME_MAX_LENGTH = 32;
export const USERNAME_MAX_LENGTH = 32;

export const MAX_ONLINE_PLAYERS = 500;
export const MAX_CONNECTIONS_PER_IP = 50;

export const EARLY_CORRECT_CELERITY_THRESHOLD = 0.95;

// Heroku closes connections that are idle for 55 seconds
export const WEBSOCKET_PING_INTERVAL_MS = 30000;

export const BAN_DURATION = 1000 * 60 * 30; // 30 minutes

/**
 * List of multiplayer permanent room names.
 */
export const PERMANENT_ROOMS = [
  {
    name: 'msquizbowl',
    categories: CATEGORIES,
    subcategories: SUBCATEGORIES
  },
  {
    name: 'hsquizbowl',
    categories: CATEGORIES,
    subcategories: SUBCATEGORIES
  },
  {
    name: 'collegequizbowl',
    categories: CATEGORIES,
    subcategories: SUBCATEGORIES
  },
  {
    name: 'literature',
    categories: ['Literature'],
    subcategories: CATEGORY_TO_SUBCATEGORY.Literature
  },
  {
    name: 'history',
    categories: ['History'],
    subcategories: CATEGORY_TO_SUBCATEGORY.History
  },
  {
    name: 'science',
    categories: ['Science'],
    subcategories: CATEGORY_TO_SUBCATEGORY.Science
  },
  {
    name: 'fine-arts',
    categories: ['Fine Arts'],
    subcategories: CATEGORY_TO_SUBCATEGORY['Fine Arts']
  },
  {
    name: 'rmpss',
    categories: ['Religion', 'Mythology', 'Philosophy', 'Social Science'],
    subcategories: ['Religion', 'Mythology', 'Philosophy', 'Social Science']
  },
  {
    name: 'geography',
    categories: ['Geography'],
    subcategories: CATEGORY_TO_SUBCATEGORY.Geography
  },
  {
    name: 'pop-culture',
    categories: ['Pop Culture'],
    subcategories: CATEGORY_TO_SUBCATEGORY['Pop Culture']
  }
];

/**
 * Verified rooms
 * Same categories as permanent rooms, with verified- prefix.
 */
export const VERIFIED_ROOMS = PERMANENT_ROOMS.map(room => ({
  ...room,
  name: `verified-${room.name}`
}));
