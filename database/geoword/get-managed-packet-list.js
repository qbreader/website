import { packets } from './collections.js';
import getManagedSetList from './get-managed-set-list.js';

async function getManagedPacketList (userId) {
  return await packets.aggregate([
    { $match: { 'set.name': { $in: await getManagedSetList(userId) } } },
    { $lookup: { from: 'sets', localField: 'set._id', foreignField: '_id', as: 'setInfo' } },
    { $sort: { 'setInfo.order': 1, name: 1 } },
    { $project: { name: 1, divisions: 1, excludeFromSetStats: 1, test: 1, 'set.name': 1, _id: 0 } }
  ], { collation: { locale: 'en', numericOrdering: true } }).toArray();
}

export default getManagedPacketList;
