import { accountInfo } from '../database/collections.js';

import yargs from 'yargs/yargs';

async function deleteUser (_id) {
  const { deletedCount } = await accountInfo.users.deleteOne({ _id });
  if (deletedCount === 0) {
    console.log(`No user with _id ${_id} found.`);
    return;
  } else {
    console.log(deletedCount, 'user(s) deleted.');
  }
  console.log(await accountInfo.perTossupData.deleteMany(
    { 'data.user_id': _id },
    { $pull: { data: { user_id: _id } } }
  ));
  console.log(await accountInfo.perBonusData.deleteMany(
    { 'data.user_id': _id },
    { $pull: { data: { user_id: _id } } }
  ));
  console.log(await accountInfo.tossupStars.deleteMany({ user_id: _id }));
  console.log(await accountInfo.bonusStars.deleteMany({ user_id: _id }));
}

const argv = yargs(process.argv.slice(2))
  .command(
    '$0 <userId>',
    'Delete a user and all associated data',
    (yargs) =>
      yargs.positional('userId', {
        description: 'the _id of the user to delete',
        type: 'string'
      })
  )
  .help()
  .alias('help', 'h')
  .argv;

await deleteUser(argv.userId);
