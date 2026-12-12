import { summaryHeadline, summaryRows } from './slides.js';

const WIDTH = 1080;
const HEIGHT = 1350;
const PADDING = 90;
const ROW_HEIGHT = 96;
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const BACKGROUND = ['#161d29', '#0a3d7a'];

/**
 * Shrinks the font until the text fits.
 * @param {CanvasRenderingContext2D} context
 * @param {string} text
 * @param {number} maxWidth
 * @param {number} size - the preferred font size in pixels
 * @param {number} weight
 */
function fitFont (context, text, maxWidth, size, weight) {
  do {
    context.font = `${weight} ${size}px ${FONT}`;
    size -= 2;
  } while (context.measureText(text).width > maxWidth && size > 16);
}

/**
 * Draws the summary slide as a shareable picture.
 * @param {ReturnType<import('./compute-wrapped.js').computeWrapped>} wrapped
 * @returns {Promise<Blob>} a PNG
 */
export function renderSummaryImage (wrapped) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');

  const gradient = context.createLinearGradient(0, 0, WIDTH * 0.4, HEIGHT);
  gradient.addColorStop(0, BACKGROUND[0]);
  gradient.addColorStop(1, BACKGROUND[1]);
  context.fillStyle = gradient;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = '#fff';
  context.textBaseline = 'alphabetic';

  context.globalAlpha = 0.85;
  context.font = `600 32px ${FONT}`;
  context.letterSpacing = '4px';
  context.fillText('QBREADER WRAPPED', PADDING, 150);
  context.letterSpacing = '0px';
  context.globalAlpha = 1;

  fitFont(context, summaryHeadline(wrapped), WIDTH - 2 * PADDING, 76, 800);
  context.fillText(summaryHeadline(wrapped), PADDING, 250);

  const rows = summaryRows(wrapped);
  rows.forEach(([label, value], i) => {
    const baseline = 400 + i * ROW_HEIGHT;

    context.globalAlpha = 0.8;
    context.font = `400 38px ${FONT}`;
    context.textAlign = 'left';
    context.fillText(label, PADDING, baseline);

    context.globalAlpha = 1;
    fitFont(context, value, WIDTH - 2 * PADDING - 260, 42, 700);
    context.textAlign = 'right';
    context.fillText(value, WIDTH - PADDING, baseline);

    context.globalAlpha = 0.2;
    context.fillRect(PADDING, baseline + 28, WIDTH - 2 * PADDING, 2);
    context.globalAlpha = 1;
  });

  context.textAlign = 'left';
  context.globalAlpha = 0.8;
  context.font = `600 34px ${FONT}`;
  context.fillText('qbreader.org', PADDING, HEIGHT - 90);
  context.globalAlpha = 1;

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not render the summary image')), 'image/png');
  });
}
