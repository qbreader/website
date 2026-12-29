import validate, { rules } from '../validators/schema.js';
import getPacket from '../../database/qbreader/packets/get-packet.js';

import { Router } from 'express';
const router = Router();

router.get('/', async (req, res) => {
  const options = validate(req.query, {
    _id: rules.objectId._id,
    modaq: rules.boolean.modaq,
    packetNumber: rules.int.packetNumber,
    questionTypes: rules.array({ allowedValues: ['tossups', 'bonuses'] }),
    setName: rules.string()
  });

  const packet = await getPacket(options);

  if (packet.tossups.length === 0 && packet.bonuses.length === 0) {
    res.statusCode = 404;
  }

  res.json(packet);
});

export default router;
