import recordProtest from '../../../../../database/geoword/paid/play/record-protest.js';
import validate, { rules } from '../../../../validators/schema.js';

import { Router } from 'express';

const MAX_EXPLANATION_LENGTH = 250;

const router = Router();

router.put('/', async (req, res) => {
  const { packetName, questionNumber } = validate(req.query, {
    packetName: rules.string(),
    questionNumber: rules.int({ defaultValue: 1, lowerBound: 1 })
  });
  const { explanation } = validate(req.body, { explanation: rules.string({ maxLength: MAX_EXPLANATION_LENGTH }) });

  const { userId } = res.locals;
  const result = await recordProtest({ packetName, questionNumber, userId, explanation });

  if (result.matchedCount > 0) {
    res.sendStatus(200);
  } else {
    // the buzz doesn't exist, was correct, or has already been protested
    res.sendStatus(409);
  }
});

export default router;
