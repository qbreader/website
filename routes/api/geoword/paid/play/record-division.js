import recordDivision from '../../../../../database/geoword/paid/play/record-division.js';

import { Router } from 'express';

const router = Router();

router.put('/', async (req, res) => {
  const { packetName, division } = req.query;
  const { userId } = res.locals;
  const result = await recordDivision(packetName, division, userId);

  if (result) {
    res.sendStatus(200);
  } else {
    res.sendStatus(500);
  }
});

export default router;
