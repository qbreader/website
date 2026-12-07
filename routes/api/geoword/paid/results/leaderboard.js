import getUserId from '../../../../../database/account-info/get-user-id.js';
import getLeaderboard from '../../../../../database/geoword/paid/results/get-leaderboard.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = req.query;
  const viewerId = await getUserId(req.session.username);
  const leaderboard = await getLeaderboard({ packetName, viewerId });
  res.json({ leaderboard });
});

export default router;
