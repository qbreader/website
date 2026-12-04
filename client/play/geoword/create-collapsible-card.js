/**
 * @param {object} params
 * @param {string} params.title
 * @param {Node[]} [params.headerContent] - shown beside the title; clicking these does not collapse the card
 * @param {Node[]} params.content - card sections hidden while the card is collapsed
 * @returns {HTMLDivElement} a grid column holding a card that collapses when its header is clicked
 */
export default function createCollapsibleCard ({ title, headerContent = [], content }) {
  const icon = document.createElement('i');
  icon.className = 'bi bi-chevron-down';
  icon.setAttribute('aria-hidden', 'true');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'btn p-0 border-0 fs-5 text-start me-auto';
  toggle.setAttribute('aria-expanded', 'true');
  toggle.append(icon, ' ', title);

  const header = document.createElement('div');
  header.className = 'card-header d-flex align-items-center gap-2';
  header.style.cursor = 'pointer';
  header.append(toggle, ...headerContent);

  const body = document.createElement('div');
  body.append(...content);

  header.addEventListener('click', event => {
    if (event.target.closest('a, button') && !toggle.contains(event.target)) { return; }

    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', expanded);
    icon.className = expanded ? 'bi bi-chevron-down' : 'bi bi-chevron-right';
    header.classList.toggle('border-bottom-0', !expanded);
    body.classList.toggle('d-none', !expanded);
  });

  const card = document.createElement('div');
  card.className = 'card';
  card.append(header, body);

  const col = document.createElement('div');
  col.className = 'col';
  col.appendChild(card);
  return col;
}
