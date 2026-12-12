(() => {
  const controls = document.querySelector('.project-filter');
  const grid = document.getElementById('project-grid');
  if (!controls || !grid) return;

  const filters = [...controls.querySelectorAll('[data-project-filter]')];
  const cards = [...grid.querySelectorAll('[data-project-kind]')];
  const status = controls.querySelector('.project-filter-status');
  const defaultFilter = filters.find((filter) => filter.dataset.projectFilter === 'todos');
  if (!status || !defaultFilter || !cards.length) return;

  function showProjects(selected) {
    const category = selected.dataset.projectFilter;
    const showAll = category === 'todos';
    let visibleCount = 0;

    for (const card of cards) {
      const visible = showAll || card.dataset.projectKind.split(/\s+/).includes(category);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter === selected));
    }

    const count = visibleCount === 1 ? '1 projeto' : `${visibleCount} projetos`;
    status.textContent = showAll ? count : `${count} · ${selected.textContent.trim()}`;
  }

  for (const filter of filters) {
    filter.addEventListener('click', () => showProjects(filter));
  }

  showProjects(defaultFilter);
  controls.hidden = false;
})();
