import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';
import checkAnswer from 'qb-answer-checker';

const router = Router();

router.get('/', (req, res) => {
  // checking two long strings blocks the server and uses hundreds of MB of memory
  const { answerline, givenAnswer } = validate(req.query, {
    answerline: rules.string({ maxLength: 2500 }),
    givenAnswer: rules.string({ maxLength: 100 })
  });
  const { directive, directedPrompt } = checkAnswer(answerline, givenAnswer);
  res.json({ directive, directedPrompt });
});

export default router;
