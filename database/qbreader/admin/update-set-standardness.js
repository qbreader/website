import { qbreader } from '../../collections.js';

export default async function updateSetStandardness (setName, standard) {
  const set = await qbreader.sets.findOneAndUpdate(
    { name: setName },
    { $set: { standard } }
  );

  if (!set) { return false; }

  const _id = set._id;

  await qbreader.tossups.updateMany(
    { 'set._id': _id },
    { $set: { 'set.standard': standard, updatedAt: new Date() } }
  );

  await qbreader.bonuses.updateMany(
    { 'set._id': _id },
    { $set: { 'set.standard': standard, updatedAt: new Date() } }
  );

  return true;
}
