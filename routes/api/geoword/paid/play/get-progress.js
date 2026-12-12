import getProgress from '../../../../../database/geoword/paid/play/get-progress.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const packetName = req.query.packetName;
  const { userId } = res.locals;
  const { division, numberCorrect, points, scoring, teamsEnabled, totalCorrectCelerity, tossupsHeard } = await getProgress(packetName, userId);
  res.json({ division, numberCorrect, points, scoring, teamsEnabled, totalCorrectCelerity, tossupsHeard });
});

export default router;
