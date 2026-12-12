import { sets } from './collections.js';

/**
 * Replaces the `_id` of each set stat, in place, with the name of that set.
 * @param {{ _id: ObjectId | null }[]} setStats
 */
export default async function replaceSetIdsWithNames (setStats) {
  const setIds = setStats.map(stat => stat._id);
  const namedSets = await sets.find({ _id: { $in: setIds } }, { projection: { name: 1 } }).toArray();
  const namesById = new Map(namedSets.map(set => [String(set._id), set.name]));

  for (const stat of setStats) {
    stat._id = namesById.get(String(stat._id)) || null;
  }
}
