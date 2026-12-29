// Moves the packets of several Geoword sets into one set, in whatever database MONGODB_URI points at.
// Only reports what it would do unless --apply is passed. The emptied sets are not deleted.
//
// node tools/geoword/merge-sets.js --into "New Set" --from "Set A" "Set B" "Set C" [--order 1] [--apply]
import { packets, sets, teams } from '../../database/geoword/collections.js';
import { mongoClient } from '../../database/databases.js';

import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';

const argv = yargs(hideBin(process.argv))
  .option('into', { description: 'the set to move the packets into; created if it does not exist', type: 'string', demandOption: true })
  .option('from', { description: 'the sets to move packets out of', type: 'array', string: true, demandOption: true })
  .option('order', { description: "the set's position in the set list (lower is earlier). Left as is if omitted", type: 'number' })
  .option('apply', { description: 'make the changes', type: 'boolean', default: false })
  .strict()
  .parse();

async function mergeSets ({ apply, from, into, order }) {
  const sourceSets = await sets.find({ name: { $in: from } }).toArray();
  const missing = from.filter(name => !sourceSets.some(set => set.name === name));
  if (missing.length > 0) {
    throw new Error(`No set named ${missing.join(', ')}.`);
  }

  const targetSet = await sets.findOne({ name: into });
  const allSets = targetSet ? [...sourceSets, targetSet] : sourceSets;
  if (allSets.some(set => set.payment?.perSet)) {
    throw new Error('One of these sets is sold per set, so its payments would need to be moved too.');
  }
  const sourceIds = sourceSets.map(set => set._id);
  if (await teams.countDocuments({ 'set._id': { $in: sourceIds } }) > 0) {
    throw new Error('One of these sets has teams, which would need to be moved too.');
  }

  const movingPackets = await packets.find({ 'set._id': { $in: sourceIds } }).toArray();
  const specialUsers = sourceSets.flatMap(set => set.specialUsers ?? []);
  for (const packet of movingPackets) {
    console.log(`${packet.name}: ${packet.set.name} -> ${into}`);
  }
  console.log(`${targetSet ? 'Existing' : 'New'} set "${into}" gets ${new Set(specialUsers.map(String)).size} special users.`);

  if (!apply) {
    console.log('Nothing was changed. Pass --apply to make these changes.');
    return;
  }

  const { _id } = await sets.findOneAndUpdate(
    { name: into },
    { $addToSet: { specialUsers: { $each: specialUsers } }, $set: { order } },
    // ignoreUndefined leaves the order as it is when --order is omitted
    { upsert: true, returnDocument: 'after', ignoreUndefined: true }
  );
  const { modifiedCount } = await packets.updateMany({ 'set._id': { $in: sourceIds } }, { $set: { set: { _id, name: into } } });
  console.log(`Moved ${modifiedCount} packets.`);
}

try {
  await mergeSets(argv);
} finally {
  await mongoClient.close();
}
