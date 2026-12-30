import validate, { rules } from '../validators/schema.js';
import getPacketList from '../../database/qbreader/packets/get-packet-list.js';
import getPacketMetadata from '../../database/qbreader/packets/packet-metadata-list.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { expand, set_id: setId, setName } = validate(req.query, {
    expand: rules.boolean.expand,
    set_id: rules.objectId.set_id,
    setName: rules.string.setName
  });
  if (expand) {
    if (!setId) { return res.status(400).send('Invalid Set ID'); }
    const packetList = await getPacketMetadata(setId);
    return res.json({ packetList, setName: packetList[0]?.setName });
  }
  if (!setName) { return res.sendStatus(400); }
  const packetList = await getPacketList(setName);
  return res.json({ packetList });
});

export default router;
