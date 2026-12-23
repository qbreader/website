export default function validateString (object, field, { defaultValue = '', maxLength = Infinity, trim = true } = {}) {
  function getFieldValue (value) {
    if (value === undefined) { return defaultValue; }
    if (typeof value !== 'string') { return defaultValue; }
    return (trim ? value.trim() : value).slice(0, maxLength);
  }

  object[field] = getFieldValue(object[field]);
  return object;
}

export function queryString (object) {
  if (object.q && !object.queryString) { object.queryString = object.q; }
  return validateString(object, 'queryString', { defaultValue: '' });
}

export function setName (object) {
  return validateString(object, 'setName', { defaultValue: '' });
}

export function word (object) {
  return validateString(object, 'word', { defaultValue: '' });
}
