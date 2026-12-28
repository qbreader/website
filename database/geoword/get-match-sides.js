import getUserId from '../account-info/get-user-id.js';
import getUsername from '../account-info/get-username.js';
import getTeamByName from './get-team-by-name.js';

/**
 * The two sides of a head-to-head: the viewer and another player (each a team of one), or two teams.
 * @param {Object} options
 * @param {String} [options.opponentName] - the other team
 * @param {String} [options.opponentPlayer] - the other player's username; takes precedence over the teams
 * @param {ObjectId} options.setId
 * @param {String} [options.teamName]
 * @param {ObjectId} options.viewerId
 * @returns {Promise<Array<{ teamName: string, members: ObjectId[] }> | null>} null if a name matches no one
 */
async function getMatchSides ({ opponentName, opponentPlayer, setId, teamName, viewerId }) {
  if (opponentPlayer) {
    const opponentId = await getUserId(opponentPlayer);
    if (!opponentId) { return null; }
    return [
      { teamName: await getUsername(viewerId), members: [viewerId] },
      { teamName: opponentPlayer, members: [opponentId] }
    ];
  }

  const teams = await Promise.all([teamName, opponentName].map(name => getTeamByName(setId, name)));
  return teams.every(Boolean) ? teams : null;
}

export default getMatchSides;
