const REGEX_TOKEN = /\\.|\[\^?\]?(?:\\.|[^\\\]])*\]|./gs;

/**
 * Anchors patterns made only of `(?=.*…)` lookaheads to the start of a line.
 * They match the same text, but are no longer retried from every character, which takes quadratic time.
 * @param {string} pattern
 * @returns {string} the anchored pattern, or the original one if anchoring could change its matches
 */
export default function anchorLookaheads (pattern) {
  let depth = 0;
  for (const { 0: token, index } of pattern.matchAll(REGEX_TOKEN)) {
    if (depth === 0 && !pattern.startsWith('(?=.*', index)) { return pattern; }
    if (depth === 1 && token === '|') { return pattern; }
    if (token === '(') { depth++; }
    if (token === ')') { depth--; }
  }
  return `(?<![^\\n])${pattern}`;
}
