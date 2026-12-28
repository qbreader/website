/**
 * @param {object} params
 * @param {boolean} params.againstPlayer - the sides are two players, not two teams
 * @param {Array<{ members: ObjectId[] }> | null} params.sides - from `getMatchSides`
 * @returns {{ status: number, message: string } | null} null if the two sides can be compared
 */
export default function getMatchSidesError ({ againstPlayer, sides }) {
  if (!sides) {
    return { status: 404, message: againstPlayer ? 'No player has that username.' : 'No team has that name.' };
  }
  if (String(sides[0].members) === String(sides[1].members)) {
    return { status: 400, message: 'Choose two different sides.' };
  }
  return null;
}
