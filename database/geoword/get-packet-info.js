import { geoword } from '../collections.js';
import getQuestionCount from './get-question-count.js';
import { DEFAULT_SCORING_SCHEME } from '../../shared/geoword-scoring.js';

/**
 * @param {String} packetName
 * @returns {Promise<{
 *   name: string,
 *   hidden: boolean,
 *   active: boolean,
 *   scoring: string,
 *   divisions: string[],
 *   questionCount: number,
 *   costInCents: number,
 *   set: { name: string, teamsEnabled: boolean }
 * } | null>} null if the packet doesn't exist
 */
async function getPacketInfo (packetName) {
  const packet = await geoword.packets.findOne({ name: packetName });
  if (!packet) { return null; }

  const [questionCount, set] = await Promise.all([
    getQuestionCount(packetName),
    geoword.sets.findOne({ _id: packet.set._id }, { projection: { name: 1, teams: 1 } })
  ]);

  return {
    name: packet.name,
    hidden: packet.test === true,
    active: packet.active === true,
    scoring: packet.scoring ?? DEFAULT_SCORING_SCHEME,
    divisions: packet.divisions ?? [],
    questionCount,
    costInCents: packet.costInCents ?? 0,
    set: { name: set.name, teamsEnabled: set.teams?.enabled === true }
  };
}

export default getPacketInfo;
