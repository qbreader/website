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
  body.className = 'collapse show';
  body.append(...content);

  const card = document.createElement('div');
  card.className = 'card h-100';
  card.append(header, body);

  header.addEventListener('click', () => bootstrap.Collapse.getOrCreateInstance(body).toggle());

  body.addEventListener('show.bs.collapse', () => {
    toggle.setAttribute('aria-expanded', 'true');
    header.classList.remove('border-bottom-0');
    card.classList.add('h-100');
  });

  body.addEventListener('hide.bs.collapse', () => {
    toggle.setAttribute('aria-expanded', 'false');
    card.classList.remove('h-100');
  });

  body.addEventListener('hidden.bs.collapse', () => header.classList.add('border-bottom-0'));

  const col = document.createElement('div');
  col.className = 'col';
  col.appendChild(card);
  return col;
}
