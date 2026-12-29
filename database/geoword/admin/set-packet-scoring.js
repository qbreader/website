import { geoword } from '../../collections.js';
import scoreBuzz, { DEFAULT_SCORING_SCHEME } from '../../../shared/geoword-scoring.js';

/**
 * Sets a packet's scoring scheme and re-scores its existing buzzes.
 * @param {{ packetName: string, scoring: string }} params
 * @returns {Promise<{ previous: string, rescored: number } | null>} `null` if the packet doesn't exist
 */
async function setPacketScoring ({ packetName, scoring }) {
  const packet = await geoword.packets.findOne({ name: packetName }, { projection: { scoring: 1 } });
  if (!packet) { return null; }

  const operations = [];

  for await (const buzz of geoword.buzzes.find({ 'packet.name': packetName })) {
    // Buzzes recorded before isCorrect existed were only ever positive when correct.
    const isCorrect = buzz.isCorrect ?? buzz.points > 0;
    operations.push({
      updateOne: {
        filter: { _id: buzz._id },
        update: { $set: { isCorrect, points: scoreBuzz(scoring, { celerity: buzz.celerity, isCorrect }) } }
      }
    });
  }

  if (operations.length > 0) { await geoword.buzzes.bulkWrite(operations); }

  await geoword.packets.updateOne({ _id: packet._id }, { $set: { scoring } });
  return { previous: packet.scoring ?? DEFAULT_SCORING_SCHEME, rescored: operations.length };
}

export default setPacketScoring;
