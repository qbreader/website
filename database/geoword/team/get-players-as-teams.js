import getUserId from '../../account-info/users/get-user-id.js';
import getUsername from '../../account-info/users/get-username.js';

/**
 * Two players, each as a team of one, so that they are scored the same way as a team match.
 * @param {Object} options
 * @param {String} options.opponentUsername
 * @param {ObjectId} options.viewerId
 * @returns {Promise<Array<{ teamName: string, members: ObjectId[] }> | null>} null if no one has that username
 */
async function getPlayersAsTeams ({ opponentUsername, viewerId }) {
  const opponentId = await getUserId(opponentUsername);
  if (!opponentId) { return null; }

  return [
    { teamName: await getUsername(viewerId), members: [viewerId] },
    { teamName: opponentUsername, members: [opponentId] }
  ];
}

export default getPlayersAsTeams;
