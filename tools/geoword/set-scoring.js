// Changes the scoring scheme of a Geoword packet.
//
// Buzzes store their points, so this recomputes every existing buzz's points under the
// new scheme. Pass --no-rescore to change only the packet, which leaves buzzes already
// recorded scored under the old scheme.
import { buzzes } from '../../database/geoword/collections.js';
import { geoword, mongoClient } from '../../database/databases.js';
import setPacketScoring from '../../database/geoword/admin/set-packet-scoring.js';
import { SCORING_SCHEMES } from '../../shared/geoword-scoring.js';

import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';

const argv = yargs(hideBin(process.argv))
  .option('name', {
    alias: 'n',
    description: 'the packet name',
    type: 'string',
    demandOption: true
  })
  .option('scoring', {
    alias: 's',
    description: 'the scoring scheme: celerity is 10-20 points for a correct answer, neg5 is +10 / -5 (0 once the audio has ended)',
    choices: Object.keys(SCORING_SCHEMES),
    demandOption: true
  })
  .option('rescore', {
    description: "recompute the points of the packet's existing buzzes under the new scheme; --no-rescore skips this",
    type: 'boolean',
    default: true
  })
  .epilog(`Examples:
  node tools/geoword/set-scoring.js -n soundtracks -s neg5
      Switch a packet and re-score the buzzes already recorded
  node tools/geoword/set-scoring.js -n soundtracks -s neg5 --no-rescore
      Switch a packet and leave recorded buzzes as they are

This writes to whatever MONGODB_URI points at.`)
  .wrap(100)
  .help()
  .alias('help', 'h')
  .argv;

console.log(`Target database: "${geoword.databaseName}", packet "${argv.name}"`);

const buzzCount = await buzzes.countDocuments({ 'packet.name': argv.name });

const result = await setPacketScoring({ packetName: argv.name, rescore: argv.rescore, scoring: argv.scoring });
if (!result) {
  throw new Error(`Packet "${argv.name}" does not exist.`);
}

if (buzzCount > 0 && !argv.rescore) {
  console.warn(`Warning: ${buzzCount} existing buzzes stay scored under ${result.previous}.`);
}
if (argv.rescore && result.rescored > 0) {
  console.log(`Re-scored ${result.rescored} buzzes.`);
}
console.log(`"${argv.name}" scoring: ${result.previous} -> ${argv.scoring}.`);

await mongoClient.close();
