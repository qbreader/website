import getTeamsWithMember from '../../../database/geoword/get-teams-with-member.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    return res.json({ teams: [] });
  }

  res.json({ teams: await getTeamsWithMember(userId) });
});

export default router;
