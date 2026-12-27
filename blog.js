(function initBlogFilters() {
  const tabs = document.querySelectorAll('.blog-tabs button');
  const search = document.querySelector('.blog-search input');
  const heading = document.getElementById('blog-heading');
  const empty = document.querySelector('.blog-empty');
  if (!search || !heading || !empty) return;
  const entries = document.querySelectorAll('.blog-entry');
  const labels = { articles: 'Articles', series: 'Series', thoughts: 'Loose Thoughts' };
  const requestedKind = new URLSearchParams(location.search).get('view');
  let kind = Object.hasOwn(labels, requestedKind) ? requestedKind : 'articles';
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
  document.querySelectorAll('.blog-preview-trigger').forEach(trigger => {
    const entry = trigger.closest('.blog-entry');
    const title = entry && entry.querySelector('.blog-title-link');
    const image = trigger.querySelector('.blog-preview-image');
    const canvas = trigger.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const buffer = document.createElement('canvas');
    canvas.width = buffer.width = 80;
    canvas.height = buffer.height = 54;
    let progress = 0, target = 0, frame = 0, last = 0, pinned = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function prepare() {
      if (!image.naturalWidth) return false;
      const b = buffer.getContext('2d');
      b.fillStyle = '#101011';
      b.fillRect(0, 0, 80, 54);
      const scale = Math.min(80 / image.naturalWidth, 54 / image.naturalHeight);
      const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
      b.drawImage(image, (80 - w) / 2, (54 - h) / 2, w, h);
      return true;
    }
    function paint() {
      ctx.clearRect(0, 0, 80, 54);
      for (let y = 0; y < 54; y += 4) {
        for (let x = 0; x < 80; x += 4) {
          const rank = ((x * 73 + y * 137 + x * y * 3) % 101) / 101;
          if (rank < progress) ctx.drawImage(buffer, x, y, 4, 4, x, y, 4, 4);
        }
      }
    }
    function step(now) {
      const delta = reduced.matches ? 1 : Math.min(0.1, (now - last) / 350);
      last = now;
      progress = target ? Math.min(1, progress + delta) : Math.max(0, progress - delta);
      paint();
      if (progress === target) {
        if (target) trigger.classList.add('is-ready');
      } else frame = requestAnimationFrame(step);
    }
    function animate(value) {
      if (!ctx || !prepare()) return;
      target = value;
      cancelAnimationFrame(frame);
      trigger.classList.remove('is-ready');
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
    entry.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') animate(1); });
    entry.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !pinned) animate(0); });
    trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) animate(1); });
    trigger.addEventListener('blur', () => { pinned = false; if (!entry.matches(':hover')) animate(0); });
    if (title) {
      title.addEventListener('focus', () => animate(1));
      title.addEventListener('blur', () => { if (!entry.matches(':hover')) animate(0); });
    }
    trigger.addEventListener('click', e => {
      if (e.pointerType === 'touch' || !matchMedia('(hover: hover)').matches) {
        pinned = !pinned;
        animate(pinned ? 1 : 0);
      }
    });
    image.addEventListener('load', () => {
      if (entry.matches(':hover') || trigger.matches(':focus-visible') || (title && title.matches(':focus-visible')) || pinned) animate(1);
    });
  });
  document.querySelectorAll('.blog-share').forEach(button => {
    button.addEventListener('click', async () => {
      const entry = button.closest('.blog-entry');
      const link = entry.querySelector('.blog-title-link');
      const url = new URL(link ? link.href : location.href);
      if (!link) url.hash = entry.id;
      try {
        if (navigator.share) await navigator.share({ title: button.closest('.blog-entry').querySelector('h2').textContent, url: url.href });
        else {
          await navigator.clipboard.writeText(url.href);
          button.setAttribute('aria-label', 'Link copied');
        }
      } catch (error) {
        if (error.name !== 'AbortError') window.prompt('Copy this link', url.href);
      }
    });
  });
  update();
})();
