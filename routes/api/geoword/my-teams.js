import getUserTeams from '../../../database/geoword/get-user-teams.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    return res.json({ teams: [] });
  }

  res.json({ teams: await getUserTeams(userId) });
});

export default router;
