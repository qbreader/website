import { CATEGORIES, CATEGORY_TO_ALTERNATE_SUBCATEGORIES, CATEGORY_TO_SUBCATEGORY } from '../../shared/categories.js';

function isStrings (values) {
  return values.every(value => typeof value === 'string');
}

function hasValidTossupText ({
  answer,
  answer_sanitized: answerSanitized,
  question,
  question_sanitized: questionSanitized
}) {
  return isStrings([answer, answerSanitized, question, questionSanitized]);
}

function hasValidBonusText ({
  answers,
  answers_sanitized: answersSanitized,
  difficultyModifiers = [],
  leadin,
  leadin_sanitized: leadinSanitized,
  parts,
  parts_sanitized: partsSanitized,
  values = []
}) {
  function isMatchingArray (array) {
    return Array.isArray(array) &&
      array.length === answers.length &&
      isStrings(array);
  }

  return [answers, answersSanitized, parts, partsSanitized].every(isMatchingArray) &&
    isStrings([leadin, leadinSanitized]) &&
    Array.isArray(difficultyModifiers) &&
    isStrings(difficultyModifiers) &&
    Array.isArray(values) &&
    values.every(Number.isFinite);
}

function hasValidCategory ({ alternate_subcategory: alternateSubcategory, category, subcategory }) {
  return CATEGORIES.includes(category) &&
    CATEGORY_TO_SUBCATEGORY[category].includes(subcategory) &&
    (!alternateSubcategory || CATEGORY_TO_ALTERNATE_SUBCATEGORIES[category].includes(alternateSubcategory));
}

function getQuestionErrors ({ isTextValid, label, question }) {
  if (!isTextValid) { return [`${label} has a missing or malformed field`]; }
  if (!hasValidCategory(question)) { return [`${label} has an invalid category or subcategory`]; }
  return [];
}

function getPacketErrors ({ data, packetName }) {
  if (
    !packetName ||
    !Array.isArray(data?.tossups) ||
    !Array.isArray(data?.bonuses)
  ) {
    return [`${packetName ?? 'A packet'}: needs a name, a tossups array and a bonuses array`];
  }

  const tossupErrors = data.tossups.flatMap((tossup, index) => getQuestionErrors({
    isTextValid: hasValidTossupText(tossup ?? {}),
    label: `${packetName}: tossup ${index + 1}`,
    question: tossup
  }));
  const bonusErrors = data.bonuses.flatMap((bonus, index) => getQuestionErrors({
    isTextValid: hasValidBonusText(bonus ?? {}),
    label: `${packetName}: bonus ${index + 1}`,
    question: bonus
  }));
  return [...tossupErrors, ...bonusErrors];
}

/**
 * Validates that a field is a list of packets that `upsertPacket` can write.
 * A value that is not an array becomes an empty one.
 * @param {object} object - The object containing the field to validate.
 * @param {string} field - The name of the field to validate.
 * @returns {{ [field: string]: { data: object, errors: string[], packetName: string }[] }} The updated object, where each packet lists its human-readable problems in `errors`.
 */
export default function validatePackets (object, field) {
  const packets = Array.isArray(object[field]) ? object[field] : [];
  object[field] = packets.map(packet => ({ data: packet?.data, errors: getPacketErrors(packet ?? {}), packetName: packet?.packetName }));
  return object;
}
