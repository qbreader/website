import { geoword } from '../collections.js';

/**
 * @returns {Promise<Array<{ name: string }>>}
 */
async function getSetList () {
  return await geoword.packets.aggregate([
    { $match: { test: { $ne: true }, set: { $exists: true } } },
    { $group: { _id: '$set._id', name: { $first: '$set.name' } } },
    { $lookup: { from: 'sets', localField: '_id', foreignField: '_id', as: 'set' } },
    { $match: { 'set.teams.enabled': true } },
    { $sort: { 'set.order': 1, name: 1 } },
    { $project: { _id: 0, name: 1 } }
  ], { collation: { locale: 'en', numericOrdering: true } }).toArray();
}

export default getSetList;
