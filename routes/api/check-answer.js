import validate, { rules } from '../validators/schema.js';

import { Router } from 'express';
import checkAnswer from 'qb-answer-checker';

const router = Router();

router.get('/', (req, res) => {
  const { answerline, givenAnswer } = validate(req.query, {
    answerline: rules.string({ maxLength: 2500 }),
    givenAnswer: rules.string({ maxLength: 100 })
  });
  const { directive, directedPrompt } = checkAnswer(answerline, givenAnswer);
  res.json({ directive, directedPrompt });
});

export default router;
