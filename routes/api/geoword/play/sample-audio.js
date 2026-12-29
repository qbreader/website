import getSampleAudio from '../../../../database/geoword/paid/play/get-sample-audio.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { packetName } = req.query;
  try {
    const audio = await getSampleAudio({ packetName });
    res.set('Content-Type', 'audio/mpeg');
    res.send(audio);
  } catch (error) {
    res.status(404).send('Audio not found');
  }
});

export default router;
