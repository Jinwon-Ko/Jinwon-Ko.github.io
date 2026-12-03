(() => {
  'use strict';
  const root = document.documentElement;
  const languageButton = document.getElementById('language-toggle');
  const themeButton = document.getElementById('theme-toggle');
  const menuButton = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const translatable = [...document.querySelectorAll('[data-ko]')].map(element => ({element, english: element.innerHTML}));
  let language = 'en';
  let filter = 'all';
  const readPreference = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const savePreference = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Private browsing can disable storage. */ } };

  function updatePublicationStatus() {
    const count = document.querySelectorAll('.publication:not([hidden])').length;
    document.getElementById('publication-status').textContent = language === 'ko' ? `논문 ${count}편 표시 중` : `Showing ${count} publications`;
  }
  function updateThemeLabel() {
    const dark = root.dataset.theme === 'dark';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', language === 'ko' ? (dark ? '밝은 테마로 전환' : '어두운 테마로 전환') : (dark ? 'Switch to light theme' : 'Switch to dark theme'));
    themeButton.innerHTML = dark ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.7 14.1A8.7 8.7 0 0 1 9.9 3.3 8.8 8.8 0 1 0 20.7 14.1Z"/></svg>';
  }
  function setLanguage(next) {
    language = next === 'ko' ? 'ko' : 'en';
    root.lang = language;
    translatable.forEach(({element, english}) => {
      if (language === 'ko') element.textContent = element.dataset.ko;
      else element.innerHTML = english;
    });
    languageButton.textContent = language === 'ko' ? 'English' : '한국어';
    languageButton.setAttribute('aria-label', language === 'ko' ? 'Switch to English' : '한국어로 전환');
    menuButton.setAttribute('aria-label', language === 'ko' ? '탐색 메뉴 열기 또는 닫기' : 'Toggle navigation');
    updateThemeLabel();
    updatePublicationStatus();
  }
  root.dataset.theme = readPreference('jinwon-theme') === 'dark' ? 'dark' : 'light';
  setLanguage(readPreference('jinwon-language') || 'en');
  languageButton.addEventListener('click', () => { setLanguage(language === 'en' ? 'ko' : 'en'); savePreference('jinwon-language', language); });
  themeButton.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; savePreference('jinwon-theme', root.dataset.theme); updateThemeLabel(); });
  function closeMenu() { nav.dataset.open = 'false'; menuButton.setAttribute('aria-expanded', 'false'); }
  menuButton.addEventListener('click', () => { const open = nav.dataset.open !== 'true'; nav.dataset.open = String(open); menuButton.setAttribute('aria-expanded', String(open)); });
  nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === filter)));
    document.querySelectorAll('.publication').forEach(item => { item.hidden = filter === 'first' && item.dataset.author !== 'first'; });
    updatePublicationStatus();
  }));
  const dialog = document.getElementById('figure-dialog');
  document.querySelectorAll('[data-lightbox]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    const figure = document.getElementById('figure-image');
    figure.src = link.getAttribute('href');
    figure.alt = link.querySelector('img').alt;
    document.getElementById('figure-caption').textContent = link.dataset.caption;
    dialog.showModal();
  }));
  document.getElementById('close-figure').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
})();
