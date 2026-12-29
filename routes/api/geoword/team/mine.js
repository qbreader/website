import getTeam from '../../../../database/geoword/team/get-team.js';
import formatTeam from './format-team.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { set, userId } = res.locals;
  const team = await getTeam(set._id, userId);
  res.json({ team: team && await formatTeam(team, userId), maxSize: set.teams?.maxSize ?? null });
});

export default router;
