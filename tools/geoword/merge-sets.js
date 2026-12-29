// Moves the packets of several Geoword sets into one set, along with the copies of the set on their other documents, in whatever database MONGODB_URI points at.
// Only reports what it would do unless --apply is passed. The emptied sets are not deleted.
//
// node tools/geoword/merge-sets.js --into "New Set" --from "Set A" "Set B" "Set C" [--order 1] [--apply]
import { buzzes, divisionChoices, packets, payments, sets, teams, tossups } from '../../database/geoword/collections.js';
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
  const sourceIds = sourceSets.map(set => set._id);
  const setPaymentCount = await payments.countDocuments({ 'set._id': { $in: sourceIds }, packet: { $exists: false } });
  if (allSets.some(set => set.payment?.perSet) || setPaymentCount > 0) {
    throw new Error('One of these sets is sold per set, so its payments would need to be moved too.');
  }
  if (await teams.countDocuments({ 'set._id': { $in: sourceIds } }) > 0) {
    throw new Error('One of these sets has teams, which would need to be moved too.');
  }

  const inSourceSets = { 'set._id': { $in: sourceIds } };
  // these keep their own copy of their packet's set
  const copyingCollections = [buzzes, divisionChoices, payments, tossups];
  const movingPackets = await packets.find(inSourceSets).toArray();
  const specialUsers = sourceSets.flatMap(set => set.specialUsers ?? []);
  for (const packet of movingPackets) {
    console.log(`${packet.name}: ${packet.set.name} -> ${into}`);
  }
  console.log(`${targetSet ? 'Existing' : 'New'} set "${into}" gets ${new Set(specialUsers.map(String)).size} special users.`);
  for (const collection of copyingCollections) {
    console.log(`${await collection.countDocuments(inSourceSets)} ${collection.collectionName} to update.`);
  }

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
  for (const collection of [packets, ...copyingCollections]) {
    const { modifiedCount } = await collection.updateMany(inSourceSets, { $set: { set: { _id, name: into } } });
    console.log(`Updated ${modifiedCount} ${collection.collectionName}.`);
  }
}

try {
  await mergeSets(argv);
} finally {
  await mongoClient.close();
}
