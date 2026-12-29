import querystring from 'node:querystring';

/** A repeated parameter becomes one comma-separated value, so every value is a string. */
export default function parseQuery (queryString) {
  const query = querystring.parse(queryString);
  for (const key in query) {
    if (Array.isArray(query[key])) { query[key] = query[key].join(','); }
  }
  return query;
}
