(() => {
  const home = document.getElementById('home-page');
  const scroll = document.getElementById('painting-scroll');
  const art = document.getElementById('painting-art');
  const toggle = document.getElementById('painting-index-toggle');
  const pinsToggle = document.getElementById('painting-pins-toggle');
  const panel = document.getElementById('painting-panel');
  const modes = document.querySelectorAll('.painting-guide [data-framing]');
  let selectedSpot, touchTarget, drag;
  let dragged = false;

  function clearSpot() {
    selectedSpot?.classList.remove('is-selected');
    selectedSpot = null;
  }
  function setPanel(open, restoreFocus = false) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (restoreFocus) toggle.focus({preventScroll:true});
  }
  function setFraming(mode) {
    clearSpot();
    scroll.dataset.framing = mode;
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.framing === mode));
    scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2;
    scroll.scrollTop = (scroll.scrollHeight - scroll.clientHeight) / 2;
  }
  window.showPaintingHome = () => {
    if (art.hasAttribute('src')) return;
    art.addEventListener('load', () => {
      if (home.hidden || !home.classList.contains('pins-hidden') ||
          !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
      const key = 'yunnan-painting-hint-v1';
      try {
        if (localStorage.getItem(key)) return;
        localStorage.setItem(key, '1');
      } catch { /* Storage is optional. */ }
      home.classList.add('hinting');
      setTimeout(() => home.classList.remove('hinting'), 3400);
    }, {once:true});
    art.src = art.dataset.src;
    setFraming('fit');
  };

  toggle.addEventListener('click', () => setPanel(panel.hidden));
  pinsToggle?.addEventListener('click', () => {
    home.classList.remove('hinting');
    const show = home.classList.toggle('pins-hidden');
    pinsToggle.setAttribute('aria-pressed', String(!show));
    pinsToggle.textContent=show?'显示景点':'隐藏景点';
  });
  document.getElementById('painting-dismiss').addEventListener('click', () => setPanel(false, true));
  for (const button of modes) button.addEventListener('click', () => {
    setFraming(button.dataset.framing);
    setPanel(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setPanel(false, true);
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !event.target.closest('.painting-guide')) setPanel(false);
    touchTarget = event.pointerType === 'touch' && event.target.closest('.painting-spot');
    if (selectedSpot && touchTarget !== selectedSpot) clearSpot();
  });
  // Touch uses native scrolling. A mouse can drag the painting even over a link.
  scroll.addEventListener('dragstart', event => event.preventDefault());
  scroll.addEventListener('pointerdown', event => {
    dragged = false;
    if (event.pointerType === 'mouse' && event.button === 0) {
      drag = {x:event.clientX, y:event.clientY, left:scroll.scrollLeft, top:scroll.scrollTop};
    }
  });
  scroll.addEventListener('pointermove', event => {
    if (!drag || event.buttons !== 1) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!dragged && Math.hypot(dx,dy) < 6) return;
    if (!dragged) {
      dragged = true;
      scroll.setPointerCapture(event.pointerId);
      scroll.classList.add('is-dragging');
    }
    scroll.scrollTo(drag.left - dx, drag.top - dy);
  });
  function endDrag() {
    drag = null;
    scroll.classList.remove('is-dragging');
  }
  window.addEventListener('pointerup', endDrag);
  scroll.addEventListener('pointercancel', endDrag);
  scroll.addEventListener('click', event => {
    const spot = event.target.closest('.painting-spot');
    if (dragged && event.detail) event.preventDefault();
    else if (event.detail && spot && spot === touchTarget && spot !== selectedSpot) {
      event.preventDefault();
      spot.classList.add('is-selected');
      selectedSpot = spot;
    }
    touchTarget = null;
  });
  window.addEventListener('hashchange', () => {
    clearSpot();
    setPanel(false);
  });

  // Two-way highlight between the right-side folio list and painting hotspots.
  const folioLinks = home.querySelectorAll('[data-folio-href]');
  const paintingSpots = home.querySelectorAll('.painting-spot');
  function linkHighlight(href) {
    folioLinks.forEach(a => a.classList.toggle('is-linked', !!href && a.dataset.folioHref === href));
    paintingSpots.forEach(a => a.classList.toggle('is-linked', !!href && a.getAttribute('href') === href));
  }
  folioLinks.forEach(a => {
    a.addEventListener('pointerenter', () => linkHighlight(a.dataset.folioHref));
    a.addEventListener('pointerleave', () => linkHighlight(null));
    a.addEventListener('focus', () => linkHighlight(a.dataset.folioHref));
    a.addEventListener('blur', () => linkHighlight(null));
  });
  paintingSpots.forEach(a => {
    a.addEventListener('pointerenter', () => linkHighlight(a.getAttribute('href')));
    a.addEventListener('pointerleave', () => linkHighlight(null));
  });
})();
