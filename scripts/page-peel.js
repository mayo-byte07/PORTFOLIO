(function initPagePeel() {
  const source = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  const peel = document.createElement('div');
  peel.className = 'page-peel';
  peel.innerHTML = '<div class="peel-source" aria-hidden="true"><pre></pre></div><div class="peel-fold" aria-hidden="true"></div><button type="button" class="peel-handle" aria-label="Peel page corner" aria-expanded="false"><span>Peel</span></button>';
  const code = peel.querySelector('pre');
  source.split(/(<[^>]*>)/g).forEach(part => {
    const span = document.createElement('span');
    if (part.startsWith('<')) span.className = 'peel-tag';
    span.textContent = part;
    code.appendChild(span);
  });
  const handle = peel.querySelector('button');
  document.body.appendChild(peel);
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let currentW = 0;
  let currentH = 0;
  let targetW = 0;
  let targetH = 0;
  let frame = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function paint(w, h) {
    peel.style.setProperty('--peel-w', `${w}px`);
    peel.style.setProperty('--peel-h', `${h}px`);
    peel.style.setProperty('--fold-w', `${w ? w * 1.12 : 0}px`);
    peel.style.setProperty('--fold-h', `${h ? h * 1.12 : 0}px`);
    peel.classList.toggle('is-open', w > 0);
    handle.setAttribute('aria-expanded', String(w > 0));
  }

  function animatePeel() {
    frame = 0;
    currentW += (targetW - currentW) * .25;
    currentH += (targetH - currentH) * .25;
    if (Math.abs(targetW - currentW) < .4 && Math.abs(targetH - currentH) < .4) {
      currentW = targetW;
      currentH = targetH;
    } else {
      frame = requestAnimationFrame(animatePeel);
    }
    paint(currentW, currentH);
  }

  function reveal(w, h) {
    targetW = Math.max(0, Math.min(w, window.innerWidth * .6));
    targetH = Math.max(0, Math.min(h, window.innerHeight * .85));
    if (reducedMotion.matches) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      currentW = targetW;
      currentH = targetH;
      paint(currentW, currentH);
    } else if (!frame) {
      frame = requestAnimationFrame(animatePeel);
    }
  }

  function returnToCorner() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    targetW = 0;
    targetH = 0;
    if (reducedMotion.matches) {
      currentW = currentH = 0;
      paint(0, 0);
      return;
    }
    const fromW = currentW;
    const fromH = currentH;
    let start;
    function foldBack(time) {
      if (start === undefined) start = time;
      const progress = Math.min(1, (time - start) / 3200);
      const eased = (1 - Math.cos(Math.PI * progress)) / 2;
      const remaining = 1 - eased;
      peel.style.setProperty('--fold-shade', `${140 + eased * 40}deg`);
      currentW = fromW * remaining;
      currentH = fromH * remaining;
      paint(currentW, currentH);
      frame = progress < 1 ? requestAnimationFrame(foldBack) : 0;
    }
    frame = requestAnimationFrame(foldBack);
  }

  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    peel.style.removeProperty('--fold-shade');
    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    handle.setPointerCapture(event.pointerId);
    peel.classList.add('is-dragging');
    event.preventDefault();
  });
  handle.addEventListener('pointermove', event => {
    if (!dragging) return;
    const dx = Math.max(0, event.clientX - startX);
    const dy = Math.max(0, event.clientY - startY);
    if (dx + dy > 5) moved = true;
    reveal(36 + dx * 1.2 + dy * .85, 38 + dy * 1.2 + dx * .4);
  });
  function release() {
    if (!dragging) return;
    dragging = false;
    peel.classList.remove('is-dragging');
    returnToCorner();
  }
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  handle.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      peel.classList.contains('is-open') ? returnToCorner() : reveal(240, 300);
    }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') returnToCorner(); });
  window.addEventListener('scroll', () => { if (window.scrollY > 5 && !dragging) reveal(0, 0); }, { passive: true });
})();
