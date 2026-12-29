import { qbreader } from '../collections.js';

/**
 * Replaces the `_id` of each set stat with the name of that set.
 * @param {{ _id: ObjectId | null }[]} setStats
 * @returns {Promise<Object[]>} copies of the stats, in the same order
 */
export default async function replaceSetIdsWithNames (setStats) {
  const setIds = setStats.map(stat => stat._id);
  const namedSets = await qbreader.sets.find({ _id: { $in: setIds } }, { projection: { name: 1 } }).toArray();
  const namesById = new Map(namedSets.map(set => [String(set._id), set.name]));

  return setStats.map(stat => ({ ...stat, _id: namesById.get(String(stat._id)) || null }));
}
