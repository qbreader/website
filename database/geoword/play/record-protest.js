import { geoword } from '../../collections.js';

/**
 * Marks an incorrect buzz as protested. Buzzes that are correct, that have
 * already been protested (pending or resolved), or that an admin has overridden are left untouched.
 * @param {object} params
 * @param {string} params.packetName
 * @param {number} params.questionNumber
 * @param {ObjectId} params.userId
 * @param {string} params.justification - the player's justification of why their answer should count; empty if none was given
 * @returns {Promise<import('mongodb').UpdateResult>} `matchedCount` is 0 if the buzz cannot be protested.
 */
async function recordProtest ({ packetName, questionNumber, userId, justification }) {
  return await geoword.buzzes.updateOne(
    {
      'packet.name': packetName,
      questionNumber,
      user_id: userId,
      points: { $lte: 0 },
      pendingProtest: { $exists: false },
      override: { $exists: false }
    },
    {
      $set: {
        pendingProtest: true,
        ...(justification && { protestJustification: justification })
      }
    }
  );
}

export default recordProtest;
