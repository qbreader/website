import getUserId from '../../../../../database/account-info/get-user-id.js';
import recordProtest from '../../../../../database/geoword/paid/play/record-protest.js';
import validateString from '../../../../validators/string.js';

import { Router } from 'express';

const MAX_EXPLANATION_LENGTH = 1000;

const router = Router();

router.put('/', async (req, res) => {
  const { username } = req.session;
  req.query.questionNumber = parseInt(req.query.questionNumber);
  validateString(req.query, 'explanation');
  const { packetName, questionNumber, explanation } = req.query;
  if (explanation.length > MAX_EXPLANATION_LENGTH) { return res.status(400).send(`Explanation must be at most ${MAX_EXPLANATION_LENGTH} characters`); }

  const userId = await getUserId(username);
  const result = await recordProtest({ packetName, questionNumber, userId, explanation });

  if (result.matchedCount > 0) {
    res.sendStatus(200);
  } else {
    // the buzz doesn't exist, was correct, or has already been protested
    res.sendStatus(409);
  }
});

export default router;
