import { sets } from './collections.js';

const setsById = {};
for (const set of await sets.find({}).toArray()) {
  setsById[set._id] = set.name;
}

/**
 * Renames the `_id` of each set stat from a set id to a set name.
 * @param {Object[]} setStats
 */
export default function nameSetStats (setStats) {
  for (const stat of setStats) {
    stat._id = setsById[stat._id] || null;
  }
}
