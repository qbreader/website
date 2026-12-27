import getAnswer from '../../../../../database/geoword/paid/play/get-answer.js';
import logPlayEvent from '../../../../../database/geoword/paid/play/log-play-event.js';
import recordBuzz from '../../../../../database/geoword/paid/play/record-buzz.js';

import { Router } from 'express';
import checkAnswer from 'qb-answer-checker';

const router = Router();

router.get('/', async (req, res) => {
  const { givenAnswer, packetName, questionNumber } = req.query;
  const { division, userId } = res.locals;
  const answer = await getAnswer(packetName, division, questionNumber);
  const { directive, directedPrompt } = checkAnswer(answer, givenAnswer);

  logPlayEvent({ type: 'check-answer', packetName, questionNumber, userId, givenAnswer, directive }).catch(console.error);

  if (directive === 'prompt') {
    return res.json({ directive, directedPrompt });
  }

  const celerity = Math.min(1, Math.max(0, parseFloat(req.query.celerity) || 0));
  const prompts = req.query.prompts ? req.query.prompts.split(',') : [];

  let saved = false;
  try {
    const isCorrect = directive === 'accept';
    saved = !!(await recordBuzz({ celerity, division, givenAnswer, isCorrect, packetName, prompts, questionNumber, userId }));
  } catch (error) {
    // the unique index on buzzes allows one per player per question
    if (error.code === 11000) { return res.status(409).send('You have already answered this question.'); }
    console.error(error);
  }

  res.json({ actualAnswer: answer, directive, directedPrompt, saved });
});

export default router;
