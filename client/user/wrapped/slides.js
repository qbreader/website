import { formatDayKey, PERSONAS } from './compute-wrapped.js';

// how much of the question (in characters) to show leading up to the best buzz
const BEST_BUZZ_CONTEXT_LENGTH = 220;

/**
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text] - set with `textContent`, so it is never parsed as HTML
 * @returns {HTMLElement}
 */
function el (tag, className, text) {
  const node = document.createElement(tag);
  if (className) { node.className = className; }
  if (text !== undefined) { node.textContent = text; }
  return node;
}

const eyebrow = text => el('div', 'wrapped-eyebrow small fw-semibold text-uppercase opacity-75', text);
const headline = text => el('div', 'fs-4 fw-bold lh-sm', text);
const sub = text => el('div', 'opacity-75', text);

/**
 * Whether the main way of pointing is a finger, so that the copy says "tap" instead of "click".
 * @returns {boolean}
 */
export function usesTouch () {
  return window.matchMedia('(pointer: coarse)').matches;
}

/**
 * @param {number} value
 * @param {number} [decimals]
 * @returns {string}
 */
export function formatNumber (value, decimals = 0) {
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function formatPercent (fraction) {
  return `${Math.round(fraction * 100)}%`;
}

function plural (count, noun, pluralNoun = noun + 's') {
  return `${formatNumber(count)} ${count === 1 ? noun : pluralNoun}`;
}

/**
 * A big number that counts up when its slide becomes active (see `startCountUps` in index.js).
 * The final value is rendered immediately so that nothing depends on the animation running.
 * @param {number} value
 * @param {{ decimals?: number, suffix?: string }} [options]
 */
function bigNumber (value, { decimals = 0, suffix = '' } = {}) {
  const node = el('div', 'wrapped-big fw-bold', formatNumber(value, decimals) + suffix);
  node.dataset.countTo = String(value);
  node.dataset.decimals = String(decimals);
  node.dataset.suffix = suffix;
  return node;
}

/**
 * @param {Array<{ label: string, value: string, fraction: number }>} rows - `fraction` (0 to 1) is the width of the bar
 */
function barList (rows) {
  const list = el('ol', 'wrapped-bars list-unstyled d-flex flex-column gap-2 mt-1 mb-0 p-0');
  rows.forEach(({ label, value, fraction }, row) => {
    const item = el('li');
    item.style.setProperty('--row', row);

    const text = el('div', 'd-flex justify-content-between gap-3 fw-semibold');
    text.append(el('span', '', label), el('span', 'wrapped-numeric text-nowrap', value));

    const track = el('div', 'progress mt-1');
    const fill = el('div', 'progress-bar');
    fill.style.setProperty('--w', `${Math.max(fraction, 0.02) * 100}%`);
    track.append(fill);

    item.append(text, track);
    list.append(item);
  });
  return list;
}

/**
 * Creates a slide. Each direct child fades in one after another.
 * @param {string} id
 * @param {string} theme - the name of a gradient, see wrapped.scss
 * @param {HTMLElement[]} children
 */
function createSlide (id, theme, children) {
  const node = el('section', `wrapped-slide wrapped-theme-${theme} position-absolute top-0 bottom-0 start-0 end-0 z-2 flex-column pe-none`);
  children.forEach((child, i) => {
    child.classList.add('wrapped-reveal');
    child.style.setProperty('--i', i);
    node.append(child);
  });
  return { id, theme, node };
}

function introSlide ({ allTime, year }) {
  return createSlide('intro', 'blue', [
    eyebrow('QBReader Wrapped'),
    el('div', 'wrapped-giant fw-bold', allTime ? 'All time' : String(year)),
    headline(allTime ? 'Your quizbowl career so far.' : 'Your year in quizbowl.'),
    sub(`${usesTouch() ? 'Tap' : 'Click'} to see how you did.`)
  ]);
}

function questionsSlide ({ tossups, bonuses, activity }) {
  const children = [eyebrow('You played')];
  if (tossups.count > 0) {
    children.push(bigNumber(tossups.count), headline(tossups.count === 1 ? 'tossup' : 'tossups'));
  }
  if (bonuses.count > 0) {
    children.push(bigNumber(bonuses.count), headline(bonuses.count === 1 ? 'bonus' : 'bonuses'));
  }
  children.push(sub(`across ${plural(activity.activeDays, 'day')}`));
  return createSlide('questions', 'green', children);
}

function pointsSlide ({ tossups }) {
  return createSlide('points', 'purple', [
    eyebrow('You scored'),
    bigNumber(tossups.points),
    headline('points on tossups'),
    sub(`That is ${formatNumber(tossups.pptu, 2)} points for every tossup you heard.`)
  ]);
}

function buzzesSlide ({ tossups }) {
  const rows = [
    { label: 'Superpowers (20)', count: tossups.superpowers },
    { label: 'Powers (15)', count: tossups.powers },
    { label: 'Tens (10)', count: tossups.tens },
    { label: 'Negs (-5)', count: tossups.negs },
    { label: 'Dead (0)', count: tossups.dead }
  ];
  const largest = Math.max(...rows.map(row => row.count), 1);

  const children = [
    eyebrow('You got'),
    bigNumber(tossups.correct / tossups.count * 100, { suffix: '%' }),
    headline('of tossups right'),
    barList(rows.map(row => ({ label: row.label, value: formatNumber(row.count), fraction: row.count / largest })))
  ];

  if (tossups.correct > 0) {
    const heard = Math.round((1 - tossups.averageCelerity) * 100);
    children.push(sub(`On average, you buzzed correctly after ${heard}% of the question.`));
  }

  return createSlide('buzzes', 'orange', children);
}

function categoriesSlide ({ topCategories }) {
  const [top] = topCategories;
  return createSlide('categories', 'red', [
    eyebrow('Your top categories'),
    headline(`${top.name} was your number one.`),
    barList(topCategories.map(category => ({
      label: category.name,
      value: `${formatNumber(category.count)} (${formatPercent(category.share)})`,
      fraction: category.count / top.count
    })))
  ]);
}

function strengthsSlide ({ strongestCategory, weakestCategory }) {
  const children = [
    eyebrow('Your strongest category'),
    el('div', 'wrapped-title display-6 fw-bold text-break', strongestCategory.name),
    bigNumber(strongestCategory.pptu, { decimals: 2 }),
    headline('points per tossup'),
    sub(`across ${plural(strongestCategory.count, 'tossup')}`)
  ];

  if (weakestCategory) {
    children.push(sub(`Room to grow: ${weakestCategory.name} (${formatNumber(weakestCategory.pptu, 2)} PPTU).`));
  }

  return createSlide('strengths', 'indigo', children);
}

function favoritesSlide ({ topSubcategory, topSet }) {
  const children = [eyebrow('Your favorites')];

  if (topSubcategory) {
    children.push(
      sub('Most played subcategory'),
      el('div', 'wrapped-title display-6 fw-bold text-break', topSubcategory.name),
      sub(plural(topSubcategory.count, 'tossup'))
    );
  }

  if (topSet) {
    children.push(
      sub('Most played set'),
      el('div', 'wrapped-title display-6 fw-bold text-break', topSet.name),
      sub(plural(topSet.count, 'tossup'))
    );
  }

  return createSlide('favorites', 'teal', children);
}

/**
 * @param {{ bestBuzz: { celerity: number, tossup: { question_sanitized: string, answer_sanitized: string, set?: { name: string } } } }} wrapped
 */
function bestBuzzSlide ({ bestBuzz }) {
  const { celerity, tossup } = bestBuzz;
  const question = tossup.question_sanitized ?? '';

  // cut at the word boundary before the buzz, and only keep the last few words for context
  const buzzPoint = Math.floor((1 - celerity) * question.length);
  const lastSpace = question.lastIndexOf(' ', buzzPoint);
  const heard = question.slice(0, lastSpace > 0 ? lastSpace : buzzPoint).trim();
  const excerpt = heard.length > BEST_BUZZ_CONTEXT_LENGTH
    ? '…' + heard.slice(heard.indexOf(' ', heard.length - BEST_BUZZ_CONTEXT_LENGTH) + 1)
    : heard;

  const quote = el('p', 'wrapped-quote fs-6 mb-0 ps-3 border-start border-3 border-light border-opacity-75');
  quote.append(excerpt + ' ', el('span', 'badge text-bg-light', 'BUZZ'));

  const children = [
    eyebrow('Your best buzz'),
    headline(`You got it after only ${Math.round((1 - celerity) * 100)}% of the question.`)
  ];
  if (excerpt) { children.push(quote); }
  children.push(el('div', 'fs-3 fw-bold lh-sm text-break', tossup.answer_sanitized));
  if (tossup.set?.name) { children.push(sub(tossup.set.name)); }

  return createSlide('best-buzz', 'violet', children);
}

function bonusesSlide ({ bonuses, topBonusCategory }) {
  const children = [
    eyebrow('On the bonus side'),
    bigNumber(bonuses.ppb, { decimals: 2 }),
    headline('points per bonus'),
    sub(`${plural(bonuses.count, 'bonus', 'bonuses')}, including ${plural(bonuses.thirties, 'perfect 30')}.`)
  ];

  if (topBonusCategory) {
    children.push(sub(`Most played: ${topBonusCategory.name}.`));
  }

  return createSlide('bonuses', 'cyan', children);
}

function activitySlide ({ activity }) {
  const { busiestDay, longestStreak, activeDays } = activity;
  return createSlide('activity', 'lime', [
    eyebrow('Your busiest day'),
    el('div', 'wrapped-title display-6 fw-bold text-break', formatDayKey(busiestDay.dayKey)),
    sub(`${plural(busiestDay.count, 'question')} in one day.`),
    bigNumber(longestStreak),
    headline(longestStreak === 1 ? 'day: your longest streak' : 'days in a row: your longest streak'),
    sub(`You showed up on ${plural(activeDays, 'day')} in total.`)
  ]);
}

/**
 * Every personality, with the user's own highlighted.
 * @param {{ title: string }} persona
 */
function personaList (persona) {
  const list = el('ul', 'list-unstyled small mt-2 mb-0');
  for (const { title, icon, requirement } of Object.values(PERSONAS)) {
    const item = el('li', `d-flex align-items-center gap-2 px-2 py-1 rounded-2 ${title === persona.title ? 'bg-white bg-opacity-25 fw-semibold' : 'opacity-75'}`);
    const symbol = el('i', `bi ${icon}`);
    symbol.setAttribute('aria-hidden', 'true');
    item.append(symbol, el('span', '', title), el('span', 'ms-auto text-end', requirement));
    list.append(item);
  }
  return list;
}

function personaSlide ({ persona }) {
  const icon = el('i', `bi ${persona.icon} display-2 lh-1`);
  icon.setAttribute('aria-hidden', 'true');
  return createSlide('persona', 'indigo-blue', [
    eyebrow('Your quizbowl personality'),
    icon,
    el('div', 'wrapped-title display-6 fw-bold text-break', persona.title),
    sub(persona.blurb),
    personaList(persona)
  ]);
}

/**
 * @param {ReturnType<import('./compute-wrapped.js').computeWrapped>} wrapped
 * @returns {Array<[string, string]>} label and value pairs
 */
export function summaryRows ({ tossups, bonuses, topCategories, persona }) {
  const rows = [['Personality', persona.title]];
  if (tossups.count > 0) {
    rows.push(['Tossups', formatNumber(tossups.count)], ['Points', formatNumber(tossups.points)], ['PPTU', formatNumber(tossups.pptu, 2)]);
  }
  if (bonuses.count > 0) {
    rows.push(['Bonuses', formatNumber(bonuses.count)], ['PPB', formatNumber(bonuses.ppb, 2)]);
  }
  if (topCategories.length > 0) {
    rows.push(['Top category', topCategories[0].name]);
  }
  return rows;
}

/**
 * @param {{ allTime: boolean, year: number }} wrapped
 */
export function summaryHeadline ({ allTime, year }) {
  return allTime ? 'Your career in review' : `Your ${year} in review`;
}

/**
 * @param {ReturnType<import('./compute-wrapped.js').computeWrapped>} wrapped
 * @param {{ onCopy: (button: HTMLButtonElement) => void, onReplay: () => void }} actions
 */
function summarySlide (wrapped, { onCopy, onReplay }) {
  const list = el('dl', 'row mb-0');
  for (const [label, value] of summaryRows(wrapped)) {
    list.append(
      el('dt', 'col-6 py-1 fw-normal opacity-75 border-bottom border-light border-opacity-25', label),
      el('dd', 'col-6 py-1 mb-0 fw-bold text-end border-bottom border-light border-opacity-25', value)
    );
  }

  const copyButton = el('button', 'btn btn-light', 'Copy summary');
  copyButton.type = 'button';
  copyButton.addEventListener('click', () => onCopy(copyButton));

  const replayButton = el('button', 'btn btn-outline-light', 'Replay');
  replayButton.type = 'button';
  replayButton.addEventListener('click', onReplay);

  const statsLink = el('a', 'btn btn-outline-light', 'Full stats');
  statsLink.href = '/user/stats/tossup/';

  const actionRow = el('div', 'd-flex flex-wrap gap-2 pe-auto');
  actionRow.append(copyButton, replayButton, statsLink);

  return createSlide('summary', 'night', [
    eyebrow('QBReader Wrapped'),
    headline(summaryHeadline(wrapped)),
    list,
    actionRow
  ]);
}

/**
 * Builds the slides for a user. Slides about data the user does not have (for example, no bonuses) are left out.
 * @param {ReturnType<import('./compute-wrapped.js').computeWrapped>} wrapped
 * @param {{ onCopy: (button: HTMLButtonElement) => void, onReplay: () => void }} actions
 * @returns {Array<{ id: string, theme: string, node: HTMLElement }>}
 */
export function buildSlides (wrapped, actions) {
  const hasTossups = wrapped.tossups.count > 0;
  const slides = [introSlide(wrapped), questionsSlide(wrapped)];

  if (hasTossups) {
    slides.push(pointsSlide(wrapped), buzzesSlide(wrapped));
  }
  if (wrapped.topCategories.length > 0) {
    slides.push(categoriesSlide(wrapped));
  }
  if (wrapped.strongestCategory) {
    slides.push(strengthsSlide(wrapped));
  }
  if (wrapped.topSubcategory || wrapped.topSet) {
    slides.push(favoritesSlide(wrapped));
  }
  if (wrapped.bestBuzz?.tossup) {
    slides.push(bestBuzzSlide(wrapped));
  }
  if (wrapped.bonuses.count > 0) {
    slides.push(bonusesSlide(wrapped));
  }
  if (wrapped.activity.busiestDay) {
    slides.push(activitySlide(wrapped));
  }

  slides.push(personaSlide(wrapped), summarySlide(wrapped, actions));
  return slides;
}
