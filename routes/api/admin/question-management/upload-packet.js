import countPacketQuestions from '../../../../database/qbreader/admin/count-packet-questions.js';
import upsertPacket from '../../../../database/qbreader/admin/upsert-packet.js';
import getSetId from '../../../../database/qbreader/get-set-id.js';
import validatePacketData from '../../../../server/validate-packet-data.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const { dryRun, packetName, packetNumber, preserveCategory, setName, zeroIndexQuestions } = validate(req.body, {
    dryRun: rules.boolean(true),
    packetName: rules.string({ maxLength: 200 }),
    packetNumber: rules.int({ lowerBound: 1, upperBound: 1000 }),
    preserveCategory: rules.boolean(true),
    setName: rules.string({ maxLength: 200 }),
    zeroIndexQuestions: rules.boolean(true)
  });
  const { data } = req.body;

  if (!packetName || !packetNumber || !setName) { return res.status(400).send('A set name, packet name and packet number are required.'); }
  if (!await getSetId(setName)) { return res.status(404).send('Set not found'); }

  const errors = validatePacketData(data);
  if (errors.length > 0) { return res.status(400).json({ errors }); }

  const existing = await countPacketQuestions({ packetNumber, setName });
  const summary = { existing, uploading: { bonuses: data.bonuses.length, tossups: data.tossups.length } };
  if (dryRun) { return res.json({ ...summary, dryRun: true }); }

  const result = await upsertPacket({ data, packetName, packetNumber, preserveCategory, setName, zeroIndexQuestions });
  return res.json({ ...summary, ...result, dryRun: false });
});

export default router;
