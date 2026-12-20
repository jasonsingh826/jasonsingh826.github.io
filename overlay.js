// showAlbum({title, images: [{src, alt, caption?}]}, zeroBasedIndex, returnFocusTo)
(() => {
  'use strict';
  let openViewer;

  function buildViewer() {
    // Keep the controls and styles independent of the page hosting the album.
    const host = document.createElement('div');
    const root = host.attachShadow({mode: 'open'});
    const control = (name, label, path) => `
      <button type="button" class="${name}" aria-label="${label}">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
             stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">
          <path d="${path}"/>
        </svg>
      </button>`;

    root.innerHTML = `
      <style>
        :host { display: contents }
        * { box-sizing: border-box }
        dialog {
          --edge: clamp(12px, 2vw, 38px);
          position: fixed; inset: 0; margin: 0; border: 0;
          width: 100%; height: 100%; height: 100dvh; max-width: none; max-height: none;
          padding: max(10px, env(safe-area-inset-top)) max(var(--edge), env(safe-area-inset-right))
                   max(10px, env(safe-area-inset-bottom)) max(var(--edge), env(safe-area-inset-left));
          background: #0d0e0f; color: #f8f8f8; color-scheme: dark; text-align: left;
          font: 400 1rem/1.45 system-ui, sans-serif; overscroll-behavior: contain; overflow: hidden;
          grid-template-columns: 48px minmax(0,1fr) 48px;
          grid-template-rows: auto minmax(0,1fr) auto; gap: 10px;
          grid-template-areas: "top top top" "prev photo next" "note note note";
        }
        dialog::backdrop { background: #0d0e0f }
        dialog[open] { display: grid }
        header { grid-area: top; display: flex; align-items: center; gap: 16px; padding-left: 10px }
        strong { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 500 }
        .position { color: #c1c3c6; font-size: .875rem; font-variant-numeric: tabular-nums }
        button { background: transparent; border: 0; padding: 0; border-radius: 50%;
          color: inherit; min-width: 48px; height: 48px; cursor: pointer; touch-action: manipulation;
          align-self: center; -webkit-tap-highlight-color: transparent }
        button:focus-visible { outline: 2px solid white; outline-offset: 1px }
        button:active { background: #343538 }
        @media (hover:hover) { button:hover { background: #ffffff1c } }
        svg { width: 25px; height: 25px; display: block; margin: auto }
        .prev { grid-area: prev } .next { grid-area: next }
        .photo { grid-area: photo; min-height: 0; position: relative; touch-action: pan-y pinch-zoom;
          display: grid; place-items: center; text-align: center; overflow: hidden }
        .photo[aria-busy=true]::before { content: ''; width: 68px; height: 1px; background: #a6a7aa;
          animation: wait 1s ease-in-out infinite alternate }
        @keyframes wait { from { transform: scaleX(.3); opacity: .25 } to { transform: scaleX(1); opacity: .95 } }
        img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain;
          user-select: none; animation: show .18s ease-out }
        @keyframes show { from { opacity: 0 } }
        @media (prefers-reduced-motion: reduce) { img, .photo[aria-busy=true]::before { animation: none } }
        .retry { color: #fff; font: inherit; border-radius: 3px; padding: 0 14px; text-decoration: underline; text-underline-offset: 4px }
        .note { grid-area: note; align-self: center; color: #dadadc; text-align: center;
          max-height: 18vh; overflow-y: auto; overflow-wrap: anywhere; font-size: .9375rem; padding: 12px 0 }
        .note:empty { min-height: 48px }
        @media (max-width: 680px) {
          dialog { grid-template-areas: "top top top" "photo photo photo" "prev note next"; gap: 6px }
          .note { font-size: .875rem }
        }
        @media (max-height: 440px) {
          dialog { row-gap: 2px }
          .note { padding: 4px 0 } .note:empty { min-height: 4px }
        }
      </style>
      <dialog aria-labelledby="album-title">
        <header><strong id="album-title"></strong><span class="position" aria-live="polite"></span>
          ${control('close', 'Close album', 'M5 5l14 14M19 5L5 19')}
        </header>
        ${control('prev', 'Previous image', 'M15 4l-8 8 8 8')}
        <div class="photo"></div>
        ${control('next', 'Next image', 'M9 4l8 8-8 8')}
        <div class="note" aria-live="polite"></div>
      </dialog>`;
    document.body.append(host);
    const get = selector => root.querySelector(selector);
    const modal = get('dialog'), photo = get('.photo'), close = get('.close');
    const prev = get('.prev'), next = get('.next'), position = get('.position');
    let images = [], current = 0, generation = 0, opener, oldOverflow, touch;
    const cache = new Map();
    const wrap = i => (i % images.length + images.length) % images.length;

    function warmNeighbours() {
      const network = navigator.connection;
      if (images.length < 2 || network?.saveData || /2g/.test(network?.effectiveType)) return;
      const neighbours = new Set([images[wrap(current - 1)].src, images[wrap(current + 1)].src]);
      for (const url of cache.keys()) if (!neighbours.has(url)) cache.delete(url);
      for (const url of neighbours) {
        if (!url || cache.has(url) || url === images[current].src) continue;
        const image = new Image();
        image.fetchPriority = 'low';
        image.src = url;
        cache.set(url, image);
      }
    }

    function render(index) {
      const id = ++generation;
      current = wrap(index);
      const item = images[current];
      if (photo.contains(root.activeElement)) close.focus({preventScroll: true});
      photo.replaceChildren();
      photo.setAttribute('aria-busy', 'true');
      get('.note').textContent = item.caption || '';
      position.textContent = images.length > 1 ? `${current + 1} / ${images.length}` : '';
      const image = new Image();
      image.alt = item.alt || item.caption || `Image ${current + 1}`;
      image.draggable = false;
      image.decoding = 'async';
      image.onload = () => {
        if (id !== generation || !modal.open) return;
        photo.setAttribute('aria-busy', 'false');
        photo.replaceChildren(image);
        warmNeighbours();
      };
      image.onerror = () => {
        if (id !== generation || !modal.open) return;
        photo.setAttribute('aria-busy', 'false');
        const error = document.createElement('div');
        error.setAttribute('role', 'alert');
        error.textContent = 'This image couldn’t load.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'retry';
        retry.textContent = 'Try again';
        retry.onclick = () => render(current);
        error.append(document.createElement('br'), retry);
        photo.replaceChildren(error);
      };
      if (item.src) image.src = item.src;
      else image.onerror();
    }

    prev.onclick = () => render(current - 1);
    next.onclick = () => render(current + 1);
    close.onclick = () => modal.close();
    modal.addEventListener('keydown', e => {
      e.stopPropagation();
      if (images.length < 2 || e.metaKey || e.ctrlKey || e.altKey) return;
      const destinations = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: images.length - 1};
      if (Object.hasOwn(destinations, e.key)) {
        e.preventDefault();
        render(destinations[e.key]);
      }
      // Native dialog handling closes on Escape.
    });
    photo.addEventListener('touchstart', e => {
      touch = e.touches.length === 1 && !(window.visualViewport?.scale > 1.05) ? e.touches[0] : null;
    }, {passive: true});
    photo.addEventListener('touchcancel', () => { touch = null; });
    photo.addEventListener('touchend', e => {
      const start = touch;
      touch = null;
      if (!start || images.length < 2 || e.touches.length || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(42, 1.5 * Math.abs(dy))) render(current + (dx < 0 ? 1 : -1));
    }, {passive: true});

    modal.addEventListener('close', () => {
      if (modal.open) return;
      generation++;
      images = [];
      cache.clear();
      touch = null;
      photo.replaceChildren();
      document.documentElement.style.overflow = oldOverflow;
      oldOverflow = undefined;
      if (opener?.isConnected) opener.focus({preventScroll: true});
      opener = null;
    });

    return (album, index, trigger) => {
      images = album.images;
      cache.clear();
      get('strong').textContent = album.title || 'Photo album';
      prev.hidden = next.hidden = images.length === 1;
      if (!modal.open) {
        opener = trigger || document.activeElement;
        oldOverflow ??= document.documentElement.style.overflow;
        modal.showModal();
        document.documentElement.style.overflow = 'hidden';
      }
      close.focus({preventScroll: true});
      render(Number.isInteger(index) ? index : 0);
      return true;
    };
  }

  window.showAlbum = (album, index = 0, trigger) => {
    if (!Array.isArray(album?.images) || !album.images.length) return false;
    openViewer ??= buildViewer();
    return openViewer(album, index, trigger);
  };
})();
