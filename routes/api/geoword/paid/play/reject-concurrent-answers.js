const pendingAnswers = new Set();

/** Stops parallel requests from recording several buzzes for the same question. */
export default function rejectConcurrentAnswers (req, res, next) {
  const key = `${res.locals.userId} ${req.query.packetName}`;
  if (pendingAnswers.has(key)) {
    return res.status(409).send('Your previous answer is still being checked.');
  }

  pendingAnswers.add(key);
  res.once('close', () => pendingAnswers.delete(key));
  next();
}
