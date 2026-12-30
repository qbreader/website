import getStarredQuestions from '../../../database/account-info/stars/get-starred-questions.js';

import { Router } from 'express';

const router = Router();

router.get('/tossups', async (req, res) => {
  const { userId } = res.locals;
  const stars = await getStarredQuestions({ questionType: 'tossup', userId });
  res.status(200).json(stars);
});

router.get('/bonuses', async (req, res) => {
  const { userId } = res.locals;
  const stars = await getStarredQuestions({ questionType: 'bonus', userId });
  res.status(200).json(stars);
});

export default router;
