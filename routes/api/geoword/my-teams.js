import getTeamsWithMember from '../../../database/geoword/team/get-teams-with-member.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  if (!userId) {
    return res.json({ teams: [] });
  }

  res.json({ teams: await getTeamsWithMember(userId) });
});

export default router;
