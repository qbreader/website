import { buildShareText, computeWrapped } from './compute-wrapped.js';
import { renderSummaryImage } from './summary-image.js';
import { buildSlides, formatNumber, usesTouch } from './slides.js';
import { markWrappedViewed } from '../../scripts/wrapped-viewed.js';
import { getStatsYear } from '../../../shared/stats-time.js';

const YEARS_OFFERED = 5;
const COUNT_UP_DURATION_MS = 900;
const COPIED_LABEL_DURATION_MS = 2000;

const currentYear = getStatsYear();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const yearSelect = document.getElementById('wrapped-year');
const messageBox = document.getElementById('wrapped-message');
const stage = document.getElementById('wrapped-stage');
const progress = document.getElementById('wrapped-progress');
const slidesContainer = document.getElementById('wrapped-slides');
const previousButton = document.getElementById('wrapped-prev');
const nextButton = document.getElementById('wrapped-next');
const hint = document.getElementById('wrapped-hint');
const announcer = document.getElementById('wrapped-announcer');

let slides = [];
let currentIndex = 0;
let currentWrapped = null;
// incremented on every load, so that a slow response for an old year cannot overwrite a newer one
let latestLoad = 0;

function getRequestedYear () {
  const requested = new URLSearchParams(window.location.search).get('year');
  if (requested === 'all') { return 'all'; }

  const year = parseInt(requested);
  return year > currentYear - YEARS_OFFERED && year <= currentYear ? String(year) : String(currentYear);
}

function createOption (value, label) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  return option;
}

function fillYearOptions (selectedYear) {
  for (let year = currentYear; year > currentYear - YEARS_OFFERED; year--) {
    yearSelect.append(createOption(String(year), String(year)));
  }
  yearSelect.append(createOption('all', 'All time'));
  yearSelect.value = selectedYear;
}

/**
 * @param {'info' | 'warning' | 'danger'} variant
 * @param {string} text
 * @param {Array<{ text: string, href: string }>} links
 */
function showMessage (variant, text, links = []) {
  slides = [];
  stage.classList.add('d-none');
  hint.classList.add('d-none');

  const alert = document.createElement('div');
  alert.className = `alert alert-${variant}`;
  alert.append(text);
  for (const { text, href } of links) {
    const link = document.createElement('a');
    link.className = 'alert-link';
    link.href = href;
    link.textContent = text;
    alert.append(' ', link);
  }
  messageBox.replaceChildren(alert);
}

function startCountUps (slideNode) {
  if (reducedMotion.matches) { return; }

  for (const node of slideNode.querySelectorAll('[data-count-to]')) {
    const target = Number(node.dataset.countTo);
    const decimals = Number(node.dataset.decimals);
    const suffix = node.dataset.suffix;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = Math.min((now - startTime) / COUNT_UP_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const stillRunning = elapsed < 1 && slideNode.classList.contains('is-active');
      node.textContent = formatNumber(stillRunning ? target * eased : target, decimals) + suffix;
      if (stillRunning) { window.requestAnimationFrame(tick); }
    };
    window.requestAnimationFrame(tick);
  }
}

function goTo (index) {
  currentIndex = Math.min(Math.max(index, 0), slides.length - 1);

  slides.forEach(({ node }, i) => node.classList.toggle('is-active', i === currentIndex));
  [...progress.children].forEach((segment, i) => {
    segment.classList.toggle('is-done', i <= currentIndex);
  });
  previousButton.disabled = currentIndex === 0;
  nextButton.disabled = currentIndex === slides.length - 1;

  const { node } = slides[currentIndex];
  // a button on the slide that was just hidden (like Replay) would otherwise drop keyboard focus
  if (slidesContainer.contains(document.activeElement) && !node.contains(document.activeElement)) {
    (nextButton.disabled ? previousButton : nextButton).focus();
  }
  // read before the count-up starts, so that screen readers hear final numbers
  announcer.textContent = node.textContent;
  startCountUps(node);
}

/**
 * Copies a picture of the summary together with its text, so that apps that take images get the picture
 * and the rest get the text. Without clipboard image support, only the text is copied.
 */
async function copyImageAndText () {
  const text = buildShareText(currentWrapped);
  if (window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({
        'image/png': renderSummaryImage(currentWrapped),
        'text/plain': new window.Blob([text], { type: 'text/plain' })
      })]);
      return;
    } catch (error) {
      console.error(error);
    }
  }
  await navigator.clipboard.writeText(text);
}

async function copySummary (button) {
  try {
    await copyImageAndText();
    button.textContent = 'Copied!';
  } catch {
    button.textContent = 'Could not copy';
  }
  setTimeout(() => { button.textContent = 'Copy summary'; }, COPIED_LABEL_DURATION_MS);
}

function render (wrapped) {
  currentWrapped = wrapped;
  if (!wrapped.allTime && wrapped.year === currentYear) { markWrappedViewed(); }
  slides = buildSlides(wrapped, { onCopy: copySummary, onReplay: () => goTo(0) });

  slidesContainer.replaceChildren(...slides.map(({ node }) => node));
  progress.replaceChildren(...slides.map(() => document.createElement('div')));

  messageBox.replaceChildren();
  hint.textContent = usesTouch()
    ? 'Tap the right side of the card to continue, or the left side to go back.'
    : 'Click the card or press the right arrow key to continue. Click the left edge or press the left arrow key to go back.';

  stage.classList.remove('d-none');
  hint.classList.remove('d-none');
  goTo(0);
}

async function loadYear (year) {
  const load = ++latestLoad;
  showMessage('info', 'Loading your stats...');

  try {
    const response = await fetch('/auth/user-stats/wrapped?' + new URLSearchParams(year === 'all' ? { allTime: 'true' } : { year }));
    if (load !== latestLoad) { return; }

    if (response.status === 401) {
      window.location.href = '/user/login?' + encodeURIComponent(window.location.pathname + window.location.search);
      return;
    }

    if (response.status === 403) {
      showMessage('warning', 'Your stats are only tracked once your email is verified.', [{ text: 'Verify your email', href: '/user/' }]);
      return;
    }

    if (!response.ok) { throw new Error(`Unexpected status ${response.status}`); }

    const wrapped = computeWrapped(await response.json());
    if (load !== latestLoad) { return; }

    if (!wrapped.hasData) {
      const period = year === 'all' ? 'yet' : `in ${year}`;
      showMessage('info', `No stats ${period}. Play some questions while logged in, then come back!`, [
        { text: 'Play tossups', href: '/play/tossups/' },
        ...(year === 'all' ? [] : [{ text: 'Try all time', href: '?year=all' }])
      ]);
      return;
    }

    render(wrapped);
  } catch (error) {
    console.error(error);
    if (load === latestLoad) { showMessage('danger', 'Something went wrong while loading your stats. Please try again later.'); }
  }
}

previousButton.addEventListener('click', () => goTo(currentIndex - 1));
nextButton.addEventListener('click', () => goTo(currentIndex + 1));

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || slides.length === 0) { return; }
  // arrow keys change the selected year inside of the dropdown
  if (event.target.closest('select, input, textarea')) { return; }

  if (event.key === 'ArrowRight') {
    goTo(currentIndex + 1);
  } else if (event.key === 'ArrowLeft') {
    goTo(currentIndex - 1);
  } else if (event.key === ' ' && !event.target.closest('button, a')) {
    event.preventDefault();
    goTo(currentIndex + 1);
  }
});

yearSelect.addEventListener('change', () => {
  const url = new URL(window.location.href);
  url.searchParams.set('year', yearSelect.value);
  window.history.replaceState(null, '', url);
  loadYear(yearSelect.value);
});

const initialYear = getRequestedYear();
fillYearOptions(initialYear);
loadYear(initialYear);
