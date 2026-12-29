import { qbreader } from '../databases.js';

export const sets = qbreader.collection('sets');
export const packets = qbreader.collection('packets');
export const tossups = qbreader.collection('tossups');
export const bonuses = qbreader.collection('bonuses');
export const siteConfig = qbreader.collection('site-config');
