import getDivisionChoice from '../play/get-division-choice.js';
import getMatch from './get-match.js';

/**
 * The match between two teams on each packet, in the division the viewer played it in.
 * @param {Object} options
 * @param {Boolean} [options.includeInactive] - count buzzes excluded from rankings
 * @param {String[]} options.packetNames
 * @param {Array<{ teamName: string, members: ObjectId[] }>} options.teams
 * @param {ObjectId} options.viewerId
 * @returns {Promise<Array<{ division: string, packetName: string, teams: Object[] }>>} only packets that both teams have finished
 */
async function getSetMatches ({ includeInactive, packetNames, teams, viewerId }) {
  const matches = await Promise.all(packetNames.map(async packetName => {
    const division = await getDivisionChoice(packetName, viewerId);
    const match = await getMatch({ division, includeInactive, packetName, teams });
    return match && { division, packetName, teams: match.teams };
  }));
  return matches.filter(match => match !== null);
}

export default getSetMatches;
