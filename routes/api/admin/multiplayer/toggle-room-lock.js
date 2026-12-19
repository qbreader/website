import { tossupBonusRooms } from '../../../../server/multiplayer/handle-wss-connection.js';

import { Router } from 'express';
const router = Router();

router.post('/', (req, res) => {
  const { roomName, lock } = req.body;

  if (typeof lock !== 'boolean') {
    return res.status(400).send('Invalid lock value');
  }

  if (!roomName || typeof roomName !== 'string' || !tossupBonusRooms.has(roomName)) {
    return res.status(400).send('Invalid room name');
  }

  const room = tossupBonusRooms.get(roomName);
  room.settings.lock = lock;
  if (lock) { room.removeAllPlayers(); }
  res.send(`Room ${roomName} lock status set to ${lock}`);
});

export default router;
