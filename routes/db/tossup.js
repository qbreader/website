import validate, { rules } from '../validators/schema.js';
import { replaceSSI } from '../ssi-middleware.js';
import { escapeHTML, removeParentheses } from '../../shared/string-utils.js';
import getTossup from '../../database/qbreader/questions/get-tossup.js';
import queryRedirect from '../../server/query-redirect.js';

import { Router } from 'express';
import fs from 'fs';
const router = Router();

const file = replaceSSI(fs.readFileSync('./client/db/tossup/index.html', 'utf8'));

router.get('/', async (req, res) => {
  if (req.originalUrl.split('?')[0].at(-1) !== '/') { return queryRedirect('/db/tossup/')(req, res); }

  const { _id } = validate(req.query, { _id: rules.objectId._id });
  if (!_id) { return res.status(400).send('Invalid Tossup ID'); }
  const tossup = await getTossup({ _id });
  if (!tossup) { return res.sendStatus(404); }

  const description = `Tossup: ${escapeHTML(removeParentheses(tossup.answer_sanitized))} [${tossup.set.name}]`;
  res.send(file.replace('<meta name="description" content="">', `<meta name="description" content="${description}">`));
});

export default router;
