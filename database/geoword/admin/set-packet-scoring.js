import { buzzes, packets } from '../collections.js';

import scoreBuzz, { DEFAULT_SCORING_SCHEME } from '../../../shared/geoword-scoring.js';

/**
 * Sets a packet's scoring scheme, re-scoring its existing buzzes if `rescore`.
 * @param {{ packetName: string, rescore: boolean, scoring: string }} params
 * @returns {Promise<{ previous: string, rescored: number } | null>} `null` if the packet doesn't exist
 */
async function setPacketScoring ({ packetName, rescore, scoring }) {
  const packet = await packets.findOne({ name: packetName }, { projection: { scoring: 1 } });
  if (!packet) { return null; }

  const operations = [];

  if (rescore) {
    for await (const buzz of buzzes.find({ 'packet.name': packetName })) {
      // Buzzes recorded before isCorrect existed were only ever positive when correct.
      const isCorrect = buzz.isCorrect ?? buzz.points > 0;
      operations.push({
        updateOne: {
          filter: { _id: buzz._id },
          update: { $set: { isCorrect, points: scoreBuzz(scoring, { celerity: buzz.celerity, isCorrect }) } }
        }
      });
    }

    if (operations.length > 0) { await buzzes.bulkWrite(operations); }
  }

  await packets.updateOne({ _id: packet._id }, { $set: { scoring } });
  return { previous: packet.scoring ?? DEFAULT_SCORING_SCHEME, rescored: operations.length };
}

export default setPacketScoring;
