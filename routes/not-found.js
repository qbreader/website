import { replaceSSI } from './ssi-middleware.js';

import fs from 'fs';

const notFoundPage = replaceSSI(fs.readFileSync('./client/404.html', 'utf8'));

export default function notFound (_req, res) {
  return res.status(404).send(notFoundPage);
}
