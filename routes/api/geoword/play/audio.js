import getAudio from '../../../../database/geoword/get-audio.js';
import logPlayEvent from '../../../../database/geoword/paid/play/log-play-event.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName, questionNumber } = req.query;
  const { division, userId } = res.locals;
  try {
    const audio = await getAudio({ packetName, division, questionNumber });

    logPlayEvent({ type: 'audio', packetName, questionNumber, userId }).catch(console.error);

    res.set('Content-Type', 'audio/mpeg');
    res.send(audio);
  } catch (error) {
    res.status(404).send('Audio not found');
  }
});

export default router;
