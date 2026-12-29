import createSet from '../../../../database/qbreader/admin/create-set.js';
import upsertPacket from '../../../../database/qbreader/admin/upsert-packet.js';
import getSetId from '../../../../database/qbreader/sets/get-set-id.js';
import { DIFFICULTIES } from '../../../../shared/constants.js';
import parseSetYear from '../../../../shared/parse-set-year.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.post('/', async (req, res) => {
  const {
    difficulty,
    packets,
    preserveCategory,
    setName,
    standard,
    zeroIndexQuestions
  } = validate(req.body, {
    difficulty: rules.int({}),
    packets: rules.packets(),
    preserveCategory: rules.boolean({ trueValue: true }),
    setName: rules.string(),
    standard: rules.boolean({ trueValue: true }),
    zeroIndexQuestions: rules.boolean({ trueValue: true })
  });

  if (!setName || packets.length === 0) { return res.status(400).send('A set name and packets are required.'); }

  const errors = packets.flatMap(packet => packet.errors);
  if (errors.length > 0) { return res.status(400).send(errors.join('; ')); }

  if (!await getSetId(setName)) {
    if (parseSetYear(setName) === null) { return res.status(400).send('The set name must start with a year, e.g. "2024 ACF Fall".'); }
    if (!DIFFICULTIES.includes(difficulty)) { return res.status(400).send('Invalid difficulty level'); }
    await createSet({ difficulty, setName, standard });
  }

  const leftovers = { bonusesNotInUpload: 0, tossupsNotInUpload: 0 };
  for (const [index, { data, packetName }] of packets.entries()) {
    const packetNumber = index + 1;
    const result = await upsertPacket({ data, packetName, packetNumber, preserveCategory, setName, zeroIndexQuestions });
    leftovers.bonusesNotInUpload += result.bonusesNotInUpload;
    leftovers.tossupsNotInUpload += result.tossupsNotInUpload;
  }

  return res.json(leftovers);
});

export default router;
