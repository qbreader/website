import validate, { rules } from '../../validators/schema.js';
import unstarQuestion from '../../../database/account-info/stars/unstar-question.js';

import { Router } from 'express';

const router = Router();

router.put('/unstar-tossup', async (req, res) => {
  const { userId } = res.locals;
  const { tossup_id: tossupId } = validate(req.body, { tossup_id: rules.objectId() });
  if (!tossupId) { return res.status(400).send('Invalid Tossup ID'); }
  await unstarQuestion({ questionId: tossupId, questionType: 'tossup', userId });
  res.sendStatus(200);
});

router.put('/unstar-bonus', async (req, res) => {
  const { userId } = res.locals;
  const { bonus_id: bonusId } = validate(req.body, { bonus_id: rules.objectId() });
  if (!bonusId) { return res.status(400).send('Invalid Bonus ID'); }
  await unstarQuestion({ questionId: bonusId, questionType: 'bonus', userId });
  res.sendStatus(200);
});

export default router;
