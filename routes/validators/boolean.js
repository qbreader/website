/**
 *
 * @param {object} object
 * @param {string} field - The name of the field in the object to validate as a boolean
 * @param {object} [options]
 * @param {boolean} [options.defaultValue=false] - if true, the field is only false when it is 'false'
 * @param {string | boolean} [options.trueValue='true'] - the value that counts as true when the default is false
 * @returns {{ [field: string]: boolean }} A new object with the specified field validated and transformed into a boolean
 */
export default function validateBoolean (object, field, { defaultValue = false, trueValue = 'true' } = {}) {
  object[field] = defaultValue ? object[field] !== 'false' : object[field] === trueValue;
  return object;
}

export function caseSensitive (object) {
  return validateBoolean(object, 'caseSensitive');
}

export function exactPhrase (object) {
  return validateBoolean(object, 'exactPhrase');
}

export function expand (object) {
  return validateBoolean(object, 'expand');
}

export function includeCounts (object) {
  return validateBoolean(object, 'includeCounts');
}

export function ignoreWordOrder (object) {
  return validateBoolean(object, 'ignoreWordOrder');
}

export function modaq (object) {
  return validateBoolean(object, 'modaq');
}

export function powermarkOnly (object) {
  return validateBoolean(object, 'powermarkOnly');
}

export function randomize (object) {
  return validateBoolean(object, 'randomize');
}

export function regex (object) {
  return validateBoolean(object, 'regex');
}

export function standardOnly (object) {
  return validateBoolean(object, 'standardOnly');
}

export function threePartBonuses (object) {
  return validateBoolean(object, 'threePartBonuses');
}
