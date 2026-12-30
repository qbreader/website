import { buzzes } from '../collections.js';
import getUsername from '../../account-info/users/get-username.js';
import getDivisions from '../packets/get-divisions.js';
import getPacket from '../results/get-packet.js';

async function getProtestsWithUsernames ({ division, packetName }) {
  const protests = await buzzes.find(
    {
      'packet.name': packetName,
      division,
      $or: [{ pendingProtest: { $exists: true } }, { override: { $exists: true } }]
    },
    { sort: { questionNumber: 1 } }
  ).toArray();

  await Promise.all(protests.map(async protest => {
    protest.username = await getUsername(protest.user_id);
    if (protest.override) { protest.override.decidedByUsername = await getUsername(protest.override.decidedBy); }
  }));

  return protests;
}

async function getDivisionProtests ({ division, packetName }) {
  const [protests, packet] = await Promise.all([
    getProtestsWithUsernames({ division, packetName }),
    getPacket(packetName, division)
  ]);
  return { protests, packet };
}

/**
 *
 * @returns {Promise<{
 *   [division: string]: {
 *     protests: Array<buzzes>,
 *     packet: Array<tossups>
 * }>}
 */
async function getProtests ({ packetName }) {
  const divisions = await getDivisions(packetName);
  if (!divisions || divisions.length === 0) {
    return {};
  }

  const queries = divisions.map(division => getDivisionProtests({ division, packetName }));
  const results = await Promise.all(queries);

  return Object.fromEntries(
    divisions.map((division, index) => [division, results[index]])
  );
}

export default getProtests;
