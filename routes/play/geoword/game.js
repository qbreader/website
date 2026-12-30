import paidMiddleware from './paid-middleware.js';
import getBuzzCount from '../../../database/geoword/buzzes/get-buzz-count.js';
import getDivisionChoice from '../../../database/geoword/play/get-division-choice.js';
import getQuestionCount from '../../../database/geoword/packets/get-question-count.js';

import { Router } from 'express';
const router = Router();

router.use(/^\/[^.]*$/, paidMiddleware);

router.get('/', async (req, res, next) => {
  const packetName = req.query.packetName;
  const { userId } = res.locals;
  const divisionChoice = await getDivisionChoice(packetName, userId);

  if (!divisionChoice) {
    return res.redirect(`/play/geoword/division/?packetName=${packetName}`);
  }

  const [buzzCount, questionCount] = await Promise.all([
    getBuzzCount(packetName, userId),
    getQuestionCount(packetName, divisionChoice)
  ]);

  if (buzzCount >= questionCount) {
    return res.redirect(`/play/geoword/results/?packetName=${packetName}`);
  }

  next();
});

export default router;
