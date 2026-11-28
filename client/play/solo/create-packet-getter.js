import api from '../../scripts/api/index.js';

const FETCHERS = { tossups: api.getPacketTossups, bonuses: api.getPacketBonuses };

/**
 * @param {('tossups' | 'bonuses')[]} questionTypes - the question types the room plays
 * @returns {(args: {setName: string, packetNumber?: number}) => Promise<object>} gets a packet's questions of those types
 */
export default function createPacketGetter (questionTypes) {
  return async function ({ setName, packetNumber }) {
    const questions = await Promise.all(questionTypes.map(type => setName ? FETCHERS[type](setName, packetNumber ?? 1) : []));
    return Object.fromEntries(questionTypes.map((type, i) => [type, questions[i]]));
  };
}
