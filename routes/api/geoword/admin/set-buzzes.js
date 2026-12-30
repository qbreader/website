import getSetBuzzes from '../../../../database/geoword/admin/get-set-buzzes.js';
import getSet from '../../../../database/geoword/sets/get-set.js';
import hasSetPrivileges from '../../../../database/geoword/privileges/has-set-privileges.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { setName } = validate(req.query, { setName: rules.string() });

  const set = await getSet(setName);
  if (!set) { return res.sendStatus(404); }
  if (!await hasSetPrivileges({ setId: set._id, userId: res.locals.userId })) { return res.sendStatus(403); }

  res.json({ buzzes: await getSetBuzzes(set._id) });
});

export default router;
