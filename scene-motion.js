const scene = document.querySelector('.scene');
const motionButton = document.querySelector('.motion-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let pausedByVisitor = false;
try {
  pausedByVisitor = localStorage.getItem('archive-motion-paused') === 'true';
} catch {}

function updateMotion() {
  const paused = reducedMotion.matches || pausedByVisitor;
  scene.classList.toggle('motion-paused', paused);
  document.body.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.textContent = paused ? 'Motion paused' : 'Pause motion';
  motionButton.disabled = reducedMotion.matches;
  motionButton.title = reducedMotion.matches ? 'Reduced motion follows your device setting' : '';
  scene.style.removeProperty('--camera-x');
  scene.style.removeProperty('--camera-y');
}

if (scene && motionButton) {
  motionButton.hidden = false;
  updateMotion();
  reducedMotion.addEventListener('change', updateMotion);
  motionButton.addEventListener('click', () => {
    pausedByVisitor = !pausedByVisitor;
    try {
      localStorage.setItem('archive-motion-paused', String(pausedByVisitor));
    } catch {}
    updateMotion();
  });

}

const lamp = document.querySelector('.lamp-shade');
if (scene && lamp) {
  lamp.addEventListener('click', () => {
    const dimmed = scene.classList.toggle('is-dim');
    lamp.setAttribute('aria-pressed', String(!dimmed));
  });
}

const dock = document.querySelector('.desk-dock');
const penToggle = document.querySelector('.ink-menu-toggle');
if (dock && penToggle) {
  let compact = false;
  let menuOpen = false;

  function renderDock() {
    dock.classList.toggle('is-compact', compact);
    document.body.classList.toggle('compact-menu-open', compact && menuOpen);
    dock.hidden = compact && !menuOpen;
    penToggle.hidden = !compact;
    penToggle.setAttribute('aria-expanded', String(menuOpen));
    penToggle.setAttribute('aria-label', menuOpen ? 'Close navigation' : 'Open navigation');
  }

  let closeTimer;

  function showMenu() {
    clearTimeout(closeTimer);
    if (compact) {
      menuOpen = true;
      renderDock();
    }
  }

  function scheduleClose() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (dock.contains(document.activeElement) || penToggle === document.activeElement) return;
      menuOpen = false;
      renderDock();
    }, 250);
  }

  for (const surface of [penToggle, dock]) {
    surface.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') showMenu();
    });
    surface.addEventListener('pointerleave', scheduleClose);
    surface.addEventListener('focusout', scheduleClose);
  }

  dock.addEventListener('focusin', showMenu);

  penToggle.addEventListener('click', () => {
    menuOpen = !menuOpen;
    renderDock();
  });
  dock.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact) {
      menuOpen = false;
      renderDock();
      penToggle.focus();
    }
  });
  dock.addEventListener('click', event => {
    if (event.target.closest('a')) {
      menuOpen = false;
      renderDock();
    }
  });
  function updateDockForScroll() {
    const nextCompact = window.scrollY > 4;
    if (nextCompact === compact) return;
    clearTimeout(closeTimer);
    compact = nextCompact;
    menuOpen = false;
    renderDock();
  }

  window.addEventListener('scroll', updateDockForScroll, { passive: true });
  window.addEventListener('pageshow', updateDockForScroll);
  updateDockForScroll();
}

const copyEmail = document.querySelector('.copy-email');
if (copyEmail) {
  const copyStatus = document.querySelector('.copy-email-status');
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyEmail.textContent.trim());
      copyStatus.textContent = 'Email copied.';
    } catch {
      copyStatus.textContent = 'Could not copy. Select the address to copy it manually.';
    }
  });
}

// Align the expanded navigation with the folder as its content reflows.
const caseFolder = document.querySelector('.case-folder');
if (dock && caseFolder) {
  function alignDockWithFolder() {
    const bounds = caseFolder.getBoundingClientRect();
    dock.style.setProperty('--case-file-center', (bounds.top + window.scrollY + bounds.height / 2) + 'px');
  }
  alignDockWithFolder();
  window.addEventListener('resize', alignDockWithFolder);
  if ('ResizeObserver' in window) {
    new ResizeObserver(alignDockWithFolder).observe(caseFolder);
  }
}


// Connect the investigator's note to the five real archive tabs, including on small screens.
{
  const arrows = document.querySelector('.evidence-tab-arrows');
  const note = document.querySelector('.ink-investigator .annotation');
  const tabLinks = Array.from(document.querySelectorAll('.archive-tabs a'));
  if (arrows && note && tabLinks.length === 5) {
    const strokes = Array.from(arrows.querySelectorAll('path'));
    const paper = arrows.parentElement;
    const curves = [];
    const inkDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    inkDot.setAttribute('class', 'evidence-ink-dot');
    inkDot.setAttribute('r', '3');
    arrows.appendChild(inkDot);
    let hovered = -1, focused = -1, active = -1, traceFrame = 0;
    const motionAllowed = () => !reducedMotion.matches && !scene.classList.contains('motion-paused');
    function stopTrace() {
      cancelAnimationFrame(traceFrame);
      inkDot.classList.remove('is-tracing');
    }
    function traceArrow(index) {
      stopTrace();
      if (!motionAllowed() || !curves[index]) return;
      const [a, c1, c2, b] = curves[index];
      let started;
      const step = (now) => {
        if (active !== index || !motionAllowed()) { stopTrace(); return; }
        if (started === undefined) started = now;
        const t = Math.min((now - started) / 600, 1);
        const u = 1-t;
        const point = axis => u*u*u*a[axis] + 3*u*u*t*c1[axis] + 3*u*t*t*c2[axis] + t*t*t*b[axis];
        inkDot.setAttribute('cx', point('x'));
        inkDot.setAttribute('cy', point('y'));
        inkDot.classList.add('is-tracing');
        if (t < 1) traceFrame = requestAnimationFrame(step);
        else inkDot.classList.remove('is-tracing');
      };
      traceFrame = requestAnimationFrame(step);
    }
    function highlightArrow() {
      const next = hovered !== -1 ? hovered : focused;
      if (next === active) return;
      active = next;
      arrows.classList.toggle('has-active', active !== -1);
      strokes.forEach((stroke, i) => stroke.classList.toggle('is-active', i === active));
      tabLinks.forEach((link, i) => link.classList.toggle('is-evidence-active', i === active));
      if (active !== -1) traceArrow(active); else stopTrace();
    }
    tabLinks.forEach((link, index) => {
      link.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { hovered = index; highlightArrow(); } });
      link.addEventListener('pointerleave', () => { hovered = -1; highlightArrow(); });
      link.addEventListener('focus', () => { focused = index; highlightArrow(); });
      link.addEventListener('blur', () => { focused = -1; highlightArrow(); });
    });
    note.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || !motionAllowed()) return;
      stopTrace();
      arrows.classList.remove('is-ready');
      requestAnimationFrame(() => requestAnimationFrame(() => arrows.classList.add('is-ready')));
    });
    function positionEvidenceArrows() {
      const noteRect = note.getBoundingClientRect();
      if (!noteRect.width || !paper.clientWidth || !paper.clientHeight) return;
      arrows.setAttribute('viewBox', '0 0 ' + paper.clientWidth + ' ' + paper.clientHeight);
      const matrix = arrows.getScreenCTM();
      if (!matrix) return;
      const inv = matrix.inverse();
      const local = (x, y) => new DOMPoint(x, y).matrixTransform(inv);
      const firstTab = tabLinks[0].getBoundingClientRect();
      const startX = Math.min(noteRect.right + 6, firstTab.left - 28);
      const startY = noteRect.top + noteRect.height * .55;
      strokes.forEach((path, index) => {
        const tab = tabLinks[index].getBoundingClientRect();
        const a = local(startX, startY + (index - 2) * 5);
        const b = local(tab.left - 5, tab.top + tab.height * .5);
        const width = Math.max(12, b.x - a.x);
        const wing = 6;
        const wiggle = index % 2 ? 2 : -2;
        const c1 = {x:a.x + width * .52, y:a.y + (b.y-a.y)*.1 + wiggle};
        const c2 = {x:b.x - width * .42, y:b.y + wiggle};
        curves[index] = [a,c1,c2,b];
        path.setAttribute('d', [
          'M', a.x, a.y,
          'C', c1.x, c1.y,
          c2.x, c2.y, b.x, b.y,
          'M', b.x - wing - 1, b.y - wing,
          'Q', b.x - 2, b.y - 2, b.x, b.y,
          'Q', b.x - 4, b.y + 2, b.x - wing, b.y + wing
        ].join(' '));
      });
      arrows.classList.add('is-ready');
    }
    const refresh = () => requestAnimationFrame(positionEvidenceArrows);
    refresh();
    window.addEventListener('resize', refresh, {passive:true});
    window.addEventListener('pageshow', refresh);
    if (document.fonts) document.fonts.ready.then(refresh);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(refresh);
      observer.observe(paper);
      observer.observe(document.querySelector('.archive-tabs'));
    }
  }
}
