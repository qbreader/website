import recordProtest from '../../../../database/geoword/play/record-protest.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const MAX_JUSTIFICATION_LENGTH = 250;

const router = Router();

router.put('/', async (req, res) => {
  const { packetName, questionNumber } = validate(req.query, {
    packetName: rules.string(),
    questionNumber: rules.int.questionNumber
  });
  const { justification } = validate(req.body, { justification: rules.string({ maxLength: MAX_JUSTIFICATION_LENGTH }) });

  if (!questionNumber) { return res.status(400).send('Invalid question number'); }

  const { userId } = res.locals;
  const result = await recordProtest({ packetName, questionNumber, userId, justification });

  if (result.matchedCount > 0) {
    res.sendStatus(200);
  } else {
    // the buzz doesn't exist, was correct, or has already been protested
    res.sendStatus(409);
  }
});

export default router;
