import getBuzzes from '../../../../database/geoword/buzzes/get-buzzes.js';
import getUserId from '../../../../database/account-info/users/get-user-id.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName, division, player1, player2 } = req.query;
  const [userId1, userId2] = await Promise.all([getUserId(player1), getUserId(player2)]);
  const [player1Buzzes, player2Buzzes] = await Promise.all([
    getBuzzes(packetName, division, userId1),
    getBuzzes(packetName, division, userId2)
  ]);
  res.json({ player1Buzzes, player2Buzzes });
});

export default router;
