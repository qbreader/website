import getTeamSetNames from '../../../database/geoword/get-team-set-names.js';
import { checkToken } from '../../../server/authentication.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const userId = checkToken(req.session.token);
  if (!userId) {
    return res.json({ setNames: [] });
  }

  res.json({ setNames: await getTeamSetNames(userId) });
});

export default router;
