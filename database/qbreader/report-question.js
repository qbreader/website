import { qbreader } from '../collections.js';

/**
 * Report question with given id to the database.
 * @param {ObjectId} _id - the id of the question to report
 * @param {'wrong-category' | 'text-error' | 'answer-checking' | 'other'} reason - the reason for reporting
 * @param {string} description - a description of the problem
 * @param {boolean} [verbose=false] - whether to log the result to the console
 * @returns {Promise<boolean>} true if successful, false otherwise.
 */
async function reportQuestion (_id, reason, description, verbose = false) {
  await qbreader.tossups.updateOne(
    { _id },
    { $push: { reports: { reason, description } } }
  );

  await qbreader.bonuses.updateOne(
    { _id },
    { $push: { reports: { reason, description } } }
  );

  if (verbose) {
    console.log('Reported question with id ' + _id);
  }

  return true;
}

export default reportQuestion;
