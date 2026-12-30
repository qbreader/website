import { accountInfo } from '../databases.js';

export const bonusStars = accountInfo.collection('bonus-stars');
export const ipBans = accountInfo.collection('ip-bans');
export const perBonusData = accountInfo.collection('per-bonus-data');
export const perTossupData = accountInfo.collection('per-tossup-data');
export const soloTossupData = accountInfo.collection('solo-tossup-data');
export const tossupStars = accountInfo.collection('tossup-stars');
export const users = accountInfo.collection('users');

export const starCollections = { bonus: bonusStars, tossup: tossupStars };

export const usernameToId = new Map();
export const idToUsername = new Map();
