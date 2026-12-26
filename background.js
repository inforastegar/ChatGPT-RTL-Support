/* ChatGPT RTL Support — Manifest V3 service worker (privacy-first, no unsolicited tabs). */
(() => {
  'use strict';

  const DEFAULTS = Object.freeze({
    buttonOn: true,
    fontChoice: 'default',
    fontSize: 0,
    sidebarDirection: 'auto',
    uiTheme: 'system',
    uiLang: 'fa'
  });

  function normalizeFontSize(value) {
    const num = Number(value);
    return Number.isInteger(num) && num >= 12 && num <= 28 ? num : 0;
  }

  function normalizeSidebarDirection(value) {
    return value === 'rtl' || value === 'ltr' || value === 'auto' ? value : 'auto';
  }

  function normalizeTheme(value) {
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
  }

  function normalizeLang(value) {
    return value === 'fa' || value === 'en' ? value : 'fa';
  }

  chrome.runtime.onInstalled.addListener(async (details) => {
    try {
      const existing = await chrome.storage.local.get(null);
      const patch = {};

      if (details.reason === 'install') {
        for (const [key, value] of Object.entries(DEFAULTS)) {
          if (existing[key] === undefined) patch[key] = value;
        }
      } else if (details.reason === 'update') {
        if (existing.buttonOn === undefined) patch.buttonOn = true;
        if (typeof existing.fontChoice !== 'string' || existing.fontChoice.length > 120) {
          patch.fontChoice = 'default';
        }
        const safeSize = normalizeFontSize(existing.fontSize);
        if (existing.fontSize !== safeSize) patch.fontSize = safeSize;

        const safeSidebar = normalizeSidebarDirection(existing.sidebarDirection);
        if (existing.sidebarDirection !== safeSidebar) patch.sidebarDirection = safeSidebar;

        const safeTheme = normalizeTheme(existing.uiTheme);
        if (existing.uiTheme !== safeTheme) patch.uiTheme = safeTheme;

        const safeLang = normalizeLang(existing.uiLang);
        if (existing.uiLang !== safeLang) patch.uiLang = safeLang;
      }

      if (Object.keys(patch).length > 0) {
        await chrome.storage.local.set(patch);
      }
    } catch (error) {
      console.warn('[ChatGPT RTL] Lifecycle initialization warning:', error);
    }
  });
})();
