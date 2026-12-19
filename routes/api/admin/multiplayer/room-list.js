import { tossupBonusRooms } from '../../../../server/multiplayer/handle-wss-connection.js';

import { Router } from 'express';
const router = Router();

router.get('/', (req, res) => {
  let activePlayers = 0;
  let activeRooms = 0;
  const roomList = [];

  for (const [roomName, room] of tossupBonusRooms) {
    const onlineCount = Object.keys(room.sockets).length;
    activePlayers += onlineCount;
    activeRooms += onlineCount > 0 ? 1 : 0;

    roomList.push({
      isPermanent: room.isPermanent,
      onlineCount,
      playerCount: Object.keys(room.players).length,
      roomName,
      settings: room.settings
    });
  }

  res.json({ activePlayers, activeRooms, roomList });
});

export default router;
