(() => {
  'use strict';
  document.querySelectorAll('[data-tabs]').forEach(group => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const activate = tab => tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        const vertical = group.getAttribute('aria-orientation') === 'vertical';
        const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
        const next = vertical ? 'ArrowDown' : 'ArrowRight';
        let target;
        if (event.key === previous) target = (index - 1 + tabs.length) % tabs.length;
        if (event.key === next) target = (index + 1) % tabs.length;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = tabs.length - 1;
        if (target !== undefined) {
          event.preventDefault(); activate(tabs[target]); tabs[target].focus();
        }
      });
    });
  });
  const progress = document.querySelector('.reading-progress');
  const bar = progress.querySelector('span');
  const sections = [...document.querySelectorAll('main > section[id]')];
  const links = [...document.querySelectorAll('.site-header nav a')];
  let scheduled = false;
  function updateReadingState() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    const fraction = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 1;
    bar.style.transform = `scaleX(${fraction})`;
    progress.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
    let current = '';
    for (const section of sections) if (section.getBoundingClientRect().top <= 170) current = section.id;
    links.forEach(link => {
      if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  }
  function scheduleUpdate() { if (!scheduled) { scheduled = true; requestAnimationFrame(updateReadingState); } }
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(document.body);
  scheduleUpdate();
  const status = document.getElementById('copy-status');
  let toastTimer;
  function notify(message) {
    clearTimeout(toastTimer); status.textContent = message; status.classList.add('visible');
    toastTimer = setTimeout(() => status.classList.remove('visible'), 2800);
  }
  document.querySelector('.copy-link').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.origin + location.pathname); notify('Page link copied.'); }
    catch { notify('Copy the page address from your browser to share.'); }
  });
  let printState = [];
  addEventListener('beforeprint', () => {
    printState = [...document.querySelectorAll('.competitor')].map(details => [details, details.open]);
    printState.forEach(([details]) => { details.open = true; });
  });
  addEventListener('afterprint', () => {
    printState.forEach(([details, open]) => { details.open = open; }); printState = [];
  });
  document.getElementById('print-page').addEventListener('click', () => print());
})();
