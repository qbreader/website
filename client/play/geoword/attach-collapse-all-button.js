/**
 * Makes the button collapse every card in the container, or expand them all if none are expanded.
 * @param {object} params
 * @param {HTMLButtonElement} params.button
 * @param {HTMLElement} params.container - holds cards made by createCollapsibleCard
 */
export default function attachCollapseAllButton ({ button, container }) {
  const anyExpanded = () => container.querySelector('.collapse.show') !== null;
  const render = () => { button.textContent = anyExpanded() ? 'Collapse all' : 'Expand all'; };

  button.addEventListener('click', () => {
    const collapse = anyExpanded();
    for (const body of container.querySelectorAll('.collapse')) {
      const instance = bootstrap.Collapse.getOrCreateInstance(body, { toggle: false });
      if (collapse) { instance.hide(); } else { instance.show(); }
    }
  });

  container.addEventListener('shown.bs.collapse', render);
  container.addEventListener('hidden.bs.collapse', render);
}
