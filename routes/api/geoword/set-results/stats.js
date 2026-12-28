import getUserStats from '../../../../database/geoword/paid/results/get-user-stats.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetNames, userId } = res.locals;
  const stats = await Promise.all(packetNames.map(async packetName => ({ packetName, ...await getUserStats(packetName, userId) })));
  // Someone with packet privileges can view packets they haven't played
  const packets = stats.filter(({ buzzArray }) => buzzArray.length > 0);
  res.json({ packetNames, packets });
});

export default router;
