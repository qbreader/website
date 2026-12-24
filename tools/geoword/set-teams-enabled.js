import { geoword, mongoClient } from '../../database/databases.js';
import setTeamRegistrationOpen from '../../database/geoword/set-team-registration-open.js';

import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';

const argv = yargs(hideBin(process.argv))
  .option('set', {
    alias: 's',
    description: 'the set name, e.g. september',
    type: 'string',
    demandOption: true
  })
  .option('enabled', {
    description: 'whether team registration is open; --no-enabled closes it',
    type: 'boolean',
    default: true
  })
  .epilog(`Examples:
  node tools/geoword/set-teams-enabled.js -s september
      Open team registration for the "september" set
  node tools/geoword/set-teams-enabled.js -s september --no-enabled
      Close it

This writes to whatever MONGODB_URI points at.`)
  .wrap(100)
  .help()
  .alias('help', 'h')
  .argv;

console.log(`Target database: "${geoword.databaseName}"`);

const found = await setTeamRegistrationOpen(argv.set, argv.enabled);
if (!found) {
  throw new Error(`Set "${argv.set}" does not exist.`);
}

console.log(`Team registration for "${argv.set}" is now ${argv.enabled ? 'open' : 'closed'}.`);

await mongoClient.close();
