/**
 * @param {string} title
 * @param {Node[]} content - card sections hidden while the card is collapsed
 * @returns {HTMLDivElement} a grid column holding a card that collapses when its header is clicked
 */
export default function createCollapsibleCard (title, content) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'btn p-0 border-0 fs-5 text-start';
  toggle.setAttribute('aria-expanded', 'true');
  toggle.textContent = title;

  const header = document.createElement('div');
  header.className = 'card-header';
  header.style.cursor = 'pointer';
  header.appendChild(toggle);

  const body = document.createElement('div');
  body.append(...content);

  const card = document.createElement('div');
  card.className = 'card h-100';
  card.append(header, body);

  header.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', expanded);
    header.classList.toggle('border-bottom-0', !expanded);
    body.classList.toggle('d-none', !expanded);
    card.classList.toggle('h-100', expanded);
  });

  const col = document.createElement('div');
  col.className = 'col';
  col.appendChild(card);
  return col;
}
