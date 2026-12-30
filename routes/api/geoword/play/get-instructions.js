import getTossup from '../../../../database/geoword/play/get-tossup.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = req.query;
  const { division, questionNumber } = res.locals;
  const tossup = await getTossup({ division, packetName, questionNumber });
  res.json({ instructions: tossup?.instructions ?? '' });
});

export default router;
