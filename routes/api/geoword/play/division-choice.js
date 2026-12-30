import getDivisionChoice from '../../../../database/geoword/play/get-division-choice.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = req.query;
  const { userId } = res.locals;
  const division = await getDivisionChoice(packetName, userId);

  res.json({ division });
});

export default router;
