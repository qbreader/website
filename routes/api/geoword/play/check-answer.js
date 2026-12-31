import getTossup from '../../../../database/geoword/play/get-tossup.js';
import logPlayEvent from '../../../../database/geoword/play/log-play-event.js';
import recordBuzz from '../../../../database/geoword/play/record-buzz.js';

import { Router } from 'express';
import checkAnswer from 'qb-answer-checker';

const router = Router();

router.get('/', async (req, res) => {
  const { givenAnswer, packetName } = req.query;
  const { division, questionNumber, userId } = res.locals;
  const tossup = await getTossup({ division, packetName, questionNumber });
  const answer = tossup?.answer ?? '';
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
    console.error(error);
  }

  res.json({ actualAnswer: answer, directive, directedPrompt, saved });
});

export default router;
