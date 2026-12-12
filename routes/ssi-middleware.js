import fs from 'fs';
import path from 'path';

import { isWrappedSeason } from '../shared/stats-time.js';

const ssiDirectory = './ssi';
const ssiFileNames = fs.readdirSync(ssiDirectory).filter(fileName => path.extname(fileName) === '.html');

const wrappedFileNames = new Set(['wrapped-banner.html']);

const ssiFiles = ssiFileNames.map(fileName => fs.readFileSync(`${ssiDirectory}/${fileName}`, 'utf8'));

export function replaceSSI (html) {
  for (let i = 0; i < ssiFileNames.length; i++) {
    const include = `<!--#include virtual="/ssi/${ssiFileNames[i]}" -->`;
    if (wrappedFileNames.has(ssiFileNames[i]) && !isWrappedSeason()) {
      html = html.replace(include, '');
      continue;
    }
    html = html.replace(include, ssiFiles[i]);
  }
  return html;
}

export default function (req, res, next) {
  if (path.extname(req.path) !== '') { return next(); }

  const filePath = path.resolve('./client' + req.path + (req.path.slice(-1) === '/' ? 'index.html' : '.html'));
  // prevent directory traversal attack
  if (!filePath.startsWith(path.resolve('./client'))) { return next(); }
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return next();
    data = replaceSSI(data);
    res.send(data);
  });
}
