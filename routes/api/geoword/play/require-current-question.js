import validate, { rules } from '../../../validators/schema.js';
import getBuzzCount from '../../../../database/geoword/buzzes/get-buzz-count.js';

export default async function requireCurrentQuestion (req, res, next) {
  const { packetName, questionNumber } = validate(req.query, { packetName: rules.string(), questionNumber: rules.int.questionNumber });

  if (!questionNumber) {
    return res.status(400).send('Invalid question number');
  }

  const { userId } = res.locals;
  const buzzCount = await getBuzzCount(packetName, userId);
  if (questionNumber !== buzzCount + 1) {
    return res.status(403).send('You can only access the question you are on.');
  }

  res.locals.questionNumber = questionNumber;
  next();
}
