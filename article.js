(function initArticleMetadata() {
  const article = document.querySelector('.article-page article');
  if (!article) return;
  const published = article.dataset.published;
  if (published) {
    const date = new Date(published + 'T00:00:00');
    if (!Number.isNaN(date.getTime())) {
      article.querySelector('.article-date').textContent = date.toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
    }
  }
  const rate = (article.dataset.fullReadRate || '').trim();
  const baseline = (article.dataset.baselineRate || '').trim();
  const validRate = value => value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 100;
  if (validRate(rate)) {
    article.querySelector('.article-full-read').textContent = Number(rate) + '%';
  }
  if (validRate(rate) && validRate(baseline)) {
    const difference = Math.round((Number(rate) - Number(baseline)) * 10) / 10;
    const label = article.querySelector('.article-rate-difference');
    label.textContent = (difference < 0 ? '↓ −' : difference > 0 ? '↑ +' : '') + Math.abs(difference) + ' pts';
    label.classList.toggle('is-below', difference < 0);
    label.classList.toggle('is-above', difference > 0);
  }
  const body = article.querySelector('.article-body');
  if (!body) return;
  const content = body.cloneNode(true);
  content.querySelectorAll('.article-placeholder, a[href="blog.html"]').forEach(element => element.remove());
  const words = content.textContent.trim().split(/\s+/).filter(Boolean).length;
  if (words) {
    article.querySelector('.article-word-count').textContent = words.toLocaleString('en-US');
    article.querySelector('.article-read-time').textContent = Math.max(1, Math.ceil(words / 200));
  }
})();

(function () {
  const button = document.querySelector('.article-share');
  if (!button) return;
  button.addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        button.setAttribute('aria-label', 'Link copied');
        button.title = 'Link copied';
      }
    } catch (error) {
      if (error.name !== 'AbortError') window.prompt('Copy this link', location.href);
    }
  });
})();

(function initArticleImageEffects() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.article-page article img').forEach(image => {
    if (image.closest('a, button')) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'article-image-effect';
    trigger.setAttribute('aria-label', 'Play pixel animation: ' + (image.alt || 'article image'));
    image.before(trigger);
    trigger.append(image);
    let played = false;

    trigger.addEventListener('click', () => {
      if (played || !image.complete || !image.naturalWidth) return;
      played = true;
      trigger.classList.add('has-played');
      trigger.setAttribute('aria-disabled', 'true');
      if (reducedMotion.matches) return;

      const rect = image.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const canvas = document.createElement('canvas');
      const scale = Math.min(devicePixelRatio || 1, 2, 1800 / rect.width);
      canvas.width = Math.round(rect.width * scale);
      canvas.height = Math.round(rect.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const pixel = document.createElement('canvas');
      const dot = Math.max(2, Math.round(3 * scale));
      pixel.width = Math.ceil(canvas.width / dot);
      pixel.height = Math.ceil(canvas.height / dot);
      const small = pixel.getContext('2d');
      small.drawImage(image, 0, 0, pixel.width, pixel.height);
      const tiles = [];
      const tile = Math.max(16, Math.round(28 * scale));
      for (let y = 0; y < canvas.height; y += tile) {
        for (let x = 0; x < canvas.width; x += tile) {
          const noise = ((x * 73 + y * 137 + x * y * 3) % 101) / 101;
          tiles.push({ x, y, rank: noise * .7 + (x / canvas.width) * .3 });
        }
      }
      canvas.setAttribute('aria-hidden', 'true');
      trigger.append(canvas);
      const start = performance.now();
      function draw(now) {
        const t = Math.min(1, (now - start) / 1100);
        const progress = 1 - Math.pow(1 - t, 2);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pixel, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(20, 20, 20, .26)';
        for (let x = 0; x < canvas.width; x += dot) ctx.fillRect(x, 0, 1, canvas.height);
        for (let y = 0; y < canvas.height; y += dot) ctx.fillRect(0, y, canvas.width, 1);
        ctx.save();
        ctx.beginPath();
        for (const part of tiles) {
          if (part.rank <= progress) ctx.rect(part.x, part.y, tile, tile);
        }
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        if (t < 1) requestAnimationFrame(draw);
        else canvas.remove();
      }
      requestAnimationFrame(draw);
    });
  });
})();
