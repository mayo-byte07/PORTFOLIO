// --- 1. Web Audio API Sound Effects (Controlled by Misc. -> Sound Effects) ---
let soundEnabled = true;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playClickSound(freq = 620) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.045);
  } catch (e) {}
}

// Play subtle tick when hovering nav or scroll items
document.querySelectorAll('.nav-item, .scroll-item, .dropdown-row').forEach(el => {
  el.addEventListener('mouseenter', () => playClickSound(520));
});

// Sliding hover pill behind nav items
(function initNavHoverPill() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const pill = document.createElement('span');
  pill.className = 'nav-hover-pill';
  navbar.prepend(pill);

  const items = navbar.querySelectorAll(':scope > .nav-item, .nav-dropdown-wrapper > .nav-item');
  items.forEach(item => {
    item.addEventListener('mouseenter', () => {
      let left = 0;
      let top = 0;
      let node = item;
      while (node && node !== navbar) {
        left += node.offsetLeft;
        top += node.offsetTop;
        node = node.offsetParent;
      }
      const wasHidden = !pill.classList.contains('visible');

      pill.classList.toggle('no-slide', wasHidden);
      pill.style.transform = `translate(${left - navbar.clientLeft}px, ${top - navbar.clientTop}px)`;
      pill.style.width = `${item.offsetWidth}px`;
      pill.style.height = `${item.offsetHeight}px`;

      if (wasHidden) pill.getBoundingClientRect();
      pill.classList.remove('no-slide');
      pill.classList.add('visible');
    });
  });

  navbar.addEventListener('mouseleave', () => pill.classList.remove('visible'));
})();

// Magnetic movement on nav buttons
(function initMagneticNav() {
  const items = document.querySelectorAll('.navbar .nav-item');
  items.forEach(item => {
    item.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = item.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      item.style.setProperty('--magnetic-x', `${x.toFixed(1)}px`);
      item.style.setProperty('--magnetic-y', `${y.toFixed(1)}px`);
      item.classList.add('magnetic-active');
    });

    item.addEventListener('pointerleave', () => {
      item.classList.remove('magnetic-active');
      item.style.setProperty('--magnetic-x', '0px');
      item.style.setProperty('--magnetic-y', '0px');
    });
  });
})();

// Expand earlier experience rows
(function initExperienceExpansion() {
  const rows = document.getElementById('experience-earlier');
  const expandButton = document.getElementById('expand-experience');
  const showButton = document.getElementById('show-earlier-roles');
  if (!rows || !expandButton || !showButton) return;

  const setExpanded = expanded => {
    rows.hidden = !expanded;
    expandButton.setAttribute('aria-expanded', String(expanded));
    expandButton.textContent = expanded ? 'Collapse' : 'Expand all';
    showButton.textContent = expanded ? 'Hide earlier roles' : 'Show 3 more earlier roles';
  };
  expandButton.addEventListener('click', () => setExpanded(rows.hidden));
  showButton.addEventListener('click', () => setExpanded(rows.hidden));
})();

// --- Peeking Resume Sheet on Hover over Résumé Nav Item ---
(function initResumePeek() {
  const resumeNav = document.getElementById('resume-nav-item');
  const resumeSheet = document.getElementById('resume-peek-sheet');
  if (!resumeNav || !resumeSheet) return;

  resumeNav.addEventListener('mouseenter', () => {
    if (document.body.classList.contains('hover-open-enabled')) {
      resumeSheet.classList.add('visible');
    }
  });

  resumeNav.addEventListener('mouseleave', () => {
    resumeSheet.classList.remove('visible');
  });
})();

// --- 2. Misc. Dropdown Toggle Switches ---
function toggleFeature(element, feature) {
  element.classList.toggle('off');
  const isOff = element.classList.contains('off');
  element.previousElementSibling.textContent = isOff ? 'Off' : 'On';
  playClickSound(isOff ? 380 : 740);

  if (feature === 'hover') {
    document.body.classList.toggle('hover-open-enabled', !isOff);
    if (isOff) {
      const resumeSheet = document.getElementById('resume-peek-sheet');
      if (resumeSheet) resumeSheet.classList.remove('visible');
    }
  } else if (feature === 'sound') {
    soundEnabled = !isOff;
  }
}

// Handle clicking Socials/Misc when "Open on Hover" is turned Off
function handleDropdownClick(event, wrapperId) {
  if (!document.body.classList.contains('hover-open-enabled')) {
    event.preventDefault();
    const wrapper = document.getElementById(wrapperId);
    wrapper.classList.toggle('open');
  }
}

// --- 3. Scroll-Spy & Smooth Section Navigation ---
const sections = document.querySelectorAll('.scroll-target');
const scrollIndicator = document.getElementById('scroll-indicator') || document.createElement('div');
if (!scrollIndicator.isConnected) {
  scrollIndicator.id = 'scroll-indicator';
  scrollIndicator.className = 'scroll-indicator';
  document.body.appendChild(scrollIndicator);
}
let scrollLines = [];

function scrollRange() {
  const root = document.scrollingElement || document.documentElement;
  return Math.max(0, root.scrollHeight - root.clientHeight);
}

function buildScrollSticks() {
  const pageCount = Math.min(28, Math.max(4, Math.ceil(scrollRange() / Math.max(1, window.innerHeight)) + 1));
  if (scrollLines.length === pageCount) {
    updateScrollSticks();
    return;
  }
  scrollIndicator.innerHTML = '';
  scrollLines = [];
  for (let idx = 0; idx < pageCount; idx++) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'scroll-item';
    item.setAttribute('aria-label', `Scroll to page ${idx + 1}`);
    item.innerHTML = `<div class="scroll-line"></div><span class="scroll-label">Page ${idx + 1}</span>`;
    item.addEventListener('click', () => window.scrollTo({
      top: (idx / (pageCount - 1)) * scrollRange(),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    }));
    scrollIndicator.appendChild(item);
    scrollLines.push(item.firstElementChild);
  }
  updateScrollSticks();
}

function updateScrollSticks() {
  const range = scrollRange();
  const fraction = range ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
  const filled = fraction * scrollLines.length;
  scrollLines.forEach((line, idx) => {
    const amount = Math.min(1, Math.max(0, filled - idx));
    line.classList.toggle('active', amount === 1);
    line.style.background = `linear-gradient(to right, var(--accent-red) ${amount * 100}%, #c8c8c8 ${amount * 100}%)`;
  });
}

buildScrollSticks();
window.addEventListener('resize', buildScrollSticks);
window.addEventListener('load', buildScrollSticks);
if ('ResizeObserver' in window) {
  const scrollSizeObserver = new ResizeObserver(buildScrollSticks);
  scrollSizeObserver.observe(document.body);
}

// Move the radio out of view near the final contact section.
(function initRadioVisibility() {
  const radio = document.querySelector('.radio-pill');
  const contact = document.querySelector('.contact-section');
  if (!radio || !contact) return;
  const update = () => {
    const hidden = contact.getBoundingClientRect().top < window.innerHeight * 0.75;
    radio.classList.toggle('is-hidden', hidden);
    radio.inert = hidden;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

function scrollToSection(index) {
  playClickSound(680);
  if (sections[index]) {
    sections[index].scrollIntoView({ behavior: 'smooth' });
  }
}

window.addEventListener('scroll', () => {
  updateScrollSticks();
});

// --- 4. Keyboard Shortcuts (h, b, r, s, m, g) ---
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  const key = e.key.toLowerCase();
  const targetNav = document.querySelector(`.nav-item[data-key="${key}"]`);
  if (targetNav) {
    playClickSound(700);
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    targetNav.classList.add('active');

    const resumeSheet = document.getElementById('resume-peek-sheet');

    if (key === 's') {
      document.getElementById('socials-dropdown').classList.toggle('open');
      document.getElementById('misc-dropdown').classList.remove('open');
      if (resumeSheet) resumeSheet.classList.remove('visible');
    } else if (key === 'm') {
      document.getElementById('misc-dropdown').classList.toggle('open');
      document.getElementById('socials-dropdown').classList.remove('open');
      if (resumeSheet) resumeSheet.classList.remove('visible');
    } else if (key === 'r') {
      document.getElementById('socials-dropdown').classList.remove('open');
      document.getElementById('misc-dropdown').classList.remove('open');
      if (resumeSheet) resumeSheet.classList.toggle('visible');
    } else {
      if (resumeSheet) resumeSheet.classList.remove('visible');
      targetNav.click();
    }
  }
});

// --- 5. Copy Email & Radio Controls ---
function copyEmail() {
  navigator.clipboard.writeText('piyushsinghdhanwal@gmail.com');
  const label = document.getElementById('email-text');
  if (label) {
    label.textContent = 'Copied!';
    setTimeout(() => { label.textContent = 'Email'; }, 1500);
  }
  playClickSound(820);
}

let radioPlaying = false;
function toggleRadio() {
  radioPlaying = !radioPlaying;
  document.getElementById('radio-label').textContent = radioPlaying ? 'Radio ❚❚' : 'Radio ▶';
  playClickSound(radioPlaying ? 760 : 440);
}
