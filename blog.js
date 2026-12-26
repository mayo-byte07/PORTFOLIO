(function initBlogFilters() {
  const tabs = document.querySelectorAll('.blog-tabs button');
  const search = document.querySelector('.blog-search input');
  const heading = document.getElementById('blog-heading');
  const empty = document.querySelector('.blog-empty');
  if (!search || !heading || !empty) return;
  const entries = document.querySelectorAll('.blog-entry');
  const labels = { articles: 'Articles', series: 'Series', thoughts: 'Loose Thoughts' };
  let kind = 'articles';
  function update() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    entries.forEach(entry => {
      const visible = entry.dataset.kind === kind && entry.textContent.toLowerCase().includes(query);
      entry.hidden = !visible;
      if (visible) count++;
    });
    heading.textContent = labels[kind];
    empty.hidden = count > 0;
    empty.textContent = query ? 'No matching posts.' : 'No ' + labels[kind].toLowerCase() + ' yet.';
    tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.kind === kind)));
  }
  tabs.forEach(tab => tab.addEventListener('click', () => { kind = tab.dataset.kind; update(); }));
  search.addEventListener('input', update);
  update();
})();
