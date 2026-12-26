/* ChatGPT RTL Support v2.0.0 — Popup Controller (Rava CRM Design System). */
(() => {
  'use strict';

  const CHATGPT_URL_RE = /^https:\/\/(chatgpt\.com|chat\.openai\.com)(\/|$)/i;

  // Common Persian & Arabic fonts prioritized in a dedicated optgroup when installed locally.
  const RTL_FONT_PATTERNS = [
    /vazir/i, /iransans/i, /iranyekan/i, /yekan/i, /shabnam/i, /sahel/i,
    /samim/i, /estedad/i, /peyda/i, /dana/i, /kalameh/i, /lalezar/i,
    /nazanin/i, /mitra/i, /roya/i, /zar/i, /lotus/i, /titr/i, /koodak/i,
    /tahoma/i, /geeza/i, /noto.*arabic/i, /noto.*naskh/i, /cairo/i,
    /tajawal/i, /amiri/i, /rubik/i, /ibm plex.*arabic/i, /readex/i, /almarai/i
  ];

  const I18N = {
    fa: {
      dir: 'rtl',
      lang: 'fa',
      langBtn: 'EN',
      subtitle: 'پشتیبانی هوشمند راست‌به‌چپ',
      statusChecking: 'در حال بررسی تب فعال…',
      statusConnected: 'متصل به ChatGPT',
      statusOffTab: 'تب فعال ChatGPT نیست',
      openChatGPT: 'باز کردن ChatGPT',
      blocksActive: (n) => `${n} بلوک فعال`,
      toggleTitle: 'راست‌چین هوشمند گفتگوها',
      toggleDesc: 'تشخیص خودکار فارسی و عربی؛ حفظ بلوک‌های کد و فرمول‌ها به شکل چپ‌چین',
      statusOn: 'فعال',
      statusOff: 'غیرفعال',
      ariaEnable: 'فعال‌سازی راست‌چین',
      ariaDisable: 'غیرفعال‌سازی راست‌چین',
      settingsTitle: 'تنظیمات تایپوگرافی و چیدمان',
      resetAll: 'بازنشانی',
      fontLabel: 'فونت سراسر سایت',
      sourceDefault: 'وزیرمتن (داخلی)',
      sourceNative: 'فونت اصلی ChatGPT',
      sourceSystem: 'فونت سیستم',
      fontDefaultOption: 'وزیرمتن — Vazirmatn (پیش‌فرض)',
      fontNativeOption: 'فونت اصلی ChatGPT (بدون تغییر)',
      fontHint: 'در سراسر سایت (چت، سایدبار و تنظیمات) اعمال می‌شود؛ کدها و فرمول‌ها بدون تغییر می‌مانند.',
      groupDefault: 'پیش‌فرض افزونه و ChatGPT',
      groupRtl: 'فونت‌های پیشنهادی فارسی / عربی',
      groupSystem: 'همه فونت‌های نصب‌شده سیستم',
      sizeLabel: 'اندازه فونت متن',
      sizeDefault: 'پیش‌فرض',
      sizeReset: 'پیش‌فرض',
      sidebarLabel: 'تراز عنوان گفتگوهای سایدبار',
      sidebarAuto: 'خودکار',
      sidebarRtl: 'راست‌چین',
      sidebarLtr: 'چپ‌چین',
      sidebarHint: 'فقط جهت عنوان‌های سایدبار تغییر می‌کند؛ فونت و اندازه اصلی دست‌نخورده می‌ماند.',
      linkAbout: 'درباره',
      linkPrivacy: 'حریم خصوصی',
      linkSource: 'کد منبع',
      linkIssues: 'گزارش خطا',
      alertOffTab: 'تب فعال ChatGPT نیست. تغییرات شما ذخیره می‌شود و روی تب‌های ChatGPT به‌صورت خودکار اعمال خواهد شد.',
      alertReload: 'برای اعمال تغییرات روی این تب، صفحه ChatGPT را یک‌بار بازخوانی (Reload) کنید.',
      alertFontsError: 'لیست فونت‌های سیستم در دسترس نیست؛ تنظیم فعلی شما حفظ شد.',
      alertInitError: 'خطا در بارگذاری تنظیمات افزونه.',
      alertResetDone: 'تنظیمات نمایش به حالت پیش‌فرض بازگشت.'
    },
    en: {
      dir: 'ltr',
      lang: 'en',
      langBtn: 'فا',
      subtitle: 'Smart Persian & Arabic RTL',
      statusChecking: 'Checking active tab…',
      statusConnected: 'Connected to ChatGPT',
      statusOffTab: 'Not on a ChatGPT tab',
      openChatGPT: 'Open ChatGPT',
      blocksActive: (n) => `${n} active blocks`,
      toggleTitle: 'Smart RTL Conversations',
      toggleDesc: 'Auto-detects Persian & Arabic; keeps code blocks and formulas LTR',
      statusOn: 'Active',
      statusOff: 'Off',
      ariaEnable: 'Enable RTL',
      ariaDisable: 'Disable RTL',
      settingsTitle: 'Typography & Layout',
      resetAll: 'Reset',
      fontLabel: 'Site-wide Font',
      sourceDefault: 'Vazirmatn (Built-in)',
      sourceNative: 'ChatGPT Native',
      sourceSystem: 'System Font',
      fontDefaultOption: 'Vazirmatn (Default)',
      fontNativeOption: 'ChatGPT Native (Unchanged)',
      fontHint: 'Applies across the entire site (chat, sidebar, and settings); code and math stay intact.',
      groupDefault: 'Built-in & ChatGPT',
      groupRtl: 'Recommended Persian / Arabic Fonts',
      groupSystem: 'All Installed System Fonts',
      sizeLabel: 'Conversation Font Size',
      sizeDefault: 'Default',
      sizeReset: 'Default',
      sidebarLabel: 'Sidebar Title Alignment',
      sidebarAuto: 'Auto',
      sidebarRtl: 'Right',
      sidebarLtr: 'Left',
      sidebarHint: 'Adjusts title alignment only; original sidebar font and size remain unchanged.',
      linkAbout: 'About',
      linkPrivacy: 'Privacy',
      linkSource: 'Source',
      linkIssues: 'Issues',
      alertOffTab: 'Open chatgpt.com to preview live. Changes are saved and synced to all ChatGPT tabs automatically.',
      alertReload: 'Reload the ChatGPT tab to apply changes.',
      alertFontsError: 'Cannot read installed system fonts; your saved font preference was preserved.',
      alertInitError: 'Extension initialization failed.',
      alertResetDone: 'Display settings restored to defaults.'
    }
  };

  function normalizeSize(value) {
    const num = Number(value);
    return Number.isInteger(num) && num >= 12 && num <= 28 ? num : 0;
  }

  function normalizeSidebar(value) {
    return value === 'rtl' || value === 'ltr' || value === 'auto' ? value : 'auto';
  }

  function normalizeTheme(value) {
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
  }

  function normalizeLang(value) {
    return value === 'en' ? 'en' : 'fa';
  }

  function isRtlFriendlyFont(name) {
    return RTL_FONT_PATTERNS.some((re) => re.test(name));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const root = document.documentElement;
    const button = document.querySelector('.button');
    const toggleBadge = document.getElementById('toggle-badge');
    const notice = document.querySelector('.messageAlert');
    const versionBadge = document.getElementById('version-badge');
    const connectionPill = document.getElementById('connection-pill');
    const connectionText = document.getElementById('connection-text');
    const openChatLink = document.getElementById('open-chatgpt-link');
    const liveCounter = document.getElementById('live-counter');

    const langToggle = document.getElementById('lang-toggle');
    const themeToggle = document.getElementById('theme-toggle');
    const resetAllBtn = document.getElementById('reset-all');

    const fonts = document.getElementById('font-choice');
    const defaultFontGroup = document.getElementById('default-font-group');
    const rtlFontGroup = document.getElementById('rtl-font-group');
    const systemFonts = document.getElementById('system-font-group');
    const fontSourceChip = document.getElementById('font-source-chip');
    const fontPreview = document.getElementById('font-preview');

    const sizeInput = document.getElementById('font-size');
    const sizeLabel = document.getElementById('font-size-value');
    const sizeReset = document.getElementById('font-size-reset');

    const sidebarSelect = document.getElementById('sidebar-direction');
    const segmentedBtns = Array.from(document.querySelectorAll('#sidebar-segmented .seg-btn'));

    let activeTabId = null;
    let currentLang = 'fa';
    let currentTheme = 'system';
    let currentEnabled = false;
    let currentSize = 0;
    let lastLiveCount = null;
    let sliderRaf = null;
    let alertTimeout = null;

    const t = (key) => I18N[currentLang][key];

    if (versionBadge) {
      try {
        const ver = chrome.runtime?.getManifest?.()?.version;
        if (ver) versionBadge.textContent = `v${ver}`;
      } catch {
        // Keep static fallback version.
      }
    }

    function applyTheme(theme) {
      currentTheme = normalizeTheme(theme);
      const prefersDark = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = currentTheme === 'dark' || (currentTheme === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
    }

    function showAlert(text, tone = 'info', autoHideMs = 0) {
      if (alertTimeout) {
        clearTimeout(alertTimeout);
        alertTimeout = null;
      }
      if (!text) {
        notice.textContent = '';
        notice.hidden = true;
        return;
      }
      notice.dataset.tone = tone;
      notice.textContent = text;
      notice.hidden = false;
      if (autoHideMs > 0) {
        alertTimeout = setTimeout(() => {
          notice.textContent = '';
          notice.hidden = true;
        }, autoHideMs);
      }
    }

    function renderConnection() {
      if (activeTabId) {
        connectionPill.dataset.state = 'connected';
        connectionText.textContent = t('statusConnected');
        openChatLink.hidden = true;
        if (currentEnabled && typeof lastLiveCount === 'number') {
          liveCounter.textContent = t('blocksActive')(lastLiveCount);
          liveCounter.hidden = false;
        } else {
          liveCounter.hidden = true;
        }
      } else {
        connectionPill.dataset.state = 'idle';
        connectionText.textContent = t('statusOffTab');
        openChatLink.hidden = false;
        liveCounter.hidden = true;
      }
    }

    function renderFontSource() {
      const val = fonts.value;
      const source = val === 'default' ? 'default' : (val === 'native' ? 'native' : 'system');
      fonts.dataset.source = source;
      if (fontSourceChip) {
        fontSourceChip.dataset.source = source;
        fontSourceChip.textContent = source === 'default'
          ? t('sourceDefault')
          : (source === 'native' ? t('sourceNative') : t('sourceSystem'));
      }
      if (fontPreview) {
        if (source === 'default') {
          fontPreview.style.fontFamily = '"Vazirmatn", system-ui, sans-serif';
        } else if (source === 'native') {
          fontPreview.style.fontFamily = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        } else {
          fontPreview.style.fontFamily = `${JSON.stringify(val)}, "Vazirmatn", system-ui, sans-serif`;
        }
      }
    }

    function renderToggle(enabled) {
      currentEnabled = enabled === true;
      button.dataset.enabled = String(currentEnabled);
      button.setAttribute('aria-checked', String(currentEnabled));
      button.setAttribute('aria-label', currentEnabled ? t('ariaDisable') : t('ariaEnable'));
      if (toggleBadge) {
        toggleBadge.dataset.on = String(currentEnabled);
        toggleBadge.textContent = currentEnabled ? t('statusOn') : t('statusOff');
      }
      renderConnection();
    }

    function renderSize(size) {
      currentSize = normalizeSize(size);
      sizeInput.value = String(currentSize || 16);
      sizeLabel.textContent = currentSize ? `${currentSize} px` : t('sizeDefault');
      sizeLabel.dataset.value = String(currentSize);
      if (fontPreview) {
        fontPreview.style.fontSize = currentSize ? `${Math.min(currentSize, 20)}px` : '13px';
      }
    }

    function renderSidebar(direction) {
      const safe = normalizeSidebar(direction);
      sidebarSelect.value = safe;
      for (const btn of segmentedBtns) {
        btn.setAttribute('aria-checked', String(btn.dataset.value === safe));
      }
    }

    function applyLanguage(lang) {
      currentLang = normalizeLang(lang);
      const dict = I18N[currentLang];
      root.lang = dict.lang;
      root.dir = dict.dir;
      if (langToggle) langToggle.textContent = dict.langBtn;

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (typeof dict[key] === 'string') el.textContent = dict[key];
      });

      if (defaultFontGroup) defaultFontGroup.label = dict.groupDefault;
      if (rtlFontGroup) rtlFontGroup.label = dict.groupRtl;
      if (systemFonts) systemFonts.label = dict.groupSystem;

      renderToggle(currentEnabled);
      renderSize(currentSize);
      renderFontSource();
      renderConnection();
    }

    async function sendSync(payload) {
      if (!activeTabId) return;
      try {
        let pingOk = false;
        try {
          const pingRes = await chrome.tabs.sendMessage(activeTabId, { type: 'chatgpt-rtl-ping' });
          pingOk = Boolean(pingRes?.ok);
        } catch {
          pingOk = false;
        }
        if (!pingOk) {
          await chrome.scripting.executeScript({ target: { tabId: activeTabId }, files: ['content.js'] });
        }
        const res = await chrome.tabs.sendMessage(activeTabId, {
          type: 'chatgpt-rtl-sync',
          enabled: payload.enabled,
          font: payload.font,
          fontSize: normalizeSize(payload.fontSize),
          sidebarDirection: normalizeSidebar(payload.sidebarDirection)
        });
        if (typeof res?.mainMarked === 'number') {
          lastLiveCount = res.mainMarked;
        } else if (typeof res?.marked === 'number') {
          lastLiveCount = res.marked;
        }
        renderConnection();
        if (notice.dataset.tone === 'danger' || notice.dataset.tone === 'warning') {
          showAlert('');
        }
      } catch (error) {
        showAlert(t('alertReload'), 'warning');
        console.warn('[ChatGPT RTL] Sync warning:', error);
      }
    }

    function currentPayload() {
      return {
        enabled: currentEnabled,
        font: fonts.value,
        fontSize: currentSize,
        sidebarDirection: normalizeSidebar(sidebarSelect.value)
      };
    }

    async function probeActiveTab() {
      if (!activeTabId) return;
      try {
        const res = await chrome.tabs.sendMessage(activeTabId, { type: 'chatgpt-rtl-ping' });
        if (res?.ok) {
          lastLiveCount = typeof res.mainMarked === 'number' ? res.mainMarked : res.marked;
          renderConnection();
          return;
        }
      } catch {
        // Content script not injected yet on an already-open tab; inject and sync once.
      }
      await sendSync(currentPayload());
    }

    // Initialization (strictly read-only on open unless migrating legacy font)
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && CHATGPT_URL_RE.test(tab.url || '')) {
        activeTabId = tab.id;
      }

      const state = await chrome.storage.local.get({
        buttonOn: false,
        fontChoice: 'default',
        fontSize: 0,
        sidebarDirection: 'auto',
        uiTheme: 'system',
        uiLang: 'fa'
      });

      applyTheme(state.uiTheme);
      currentLang = normalizeLang(state.uiLang);
      renderToggle(state.buttonOn === true);
      renderSize(state.fontSize);
      renderSidebar(state.sidebarDirection);

      // Load locally installed fonts safely without overwriting saved preference on API failure.
      let installed = [];
      let fontsLoaded = false;
      try {
        if (chrome.fontSettings?.getFontList) {
          installed = await chrome.fontSettings.getFontList();
          fontsLoaded = true;
        }
      } catch (error) {
        showAlert(t('alertFontsError'), 'warning');
        console.warn('[ChatGPT RTL] Font list error:', error);
      }

      if (fontsLoaded) {
        const names = [...new Set(installed.map((f) => f.fontId).filter(Boolean))]
          .sort((a, b) => a.localeCompare(b));

        const rtlNames = [];
        const otherNames = [];
        for (const name of names) {
          if (isRtlFriendlyFont(name)) rtlNames.push(name);
          else otherNames.push(name);
        }

        if (rtlNames.length > 0 && rtlFontGroup) {
          rtlFontGroup.hidden = false;
          for (const name of rtlNames) rtlFontGroup.appendChild(new Option(name, name));
        }
        for (const name of otherNames) {
          systemFonts.appendChild(new Option(name, name));
        }

        const previous = state.fontChoice === 'b-nazanin'
          ? names.find((n) => /^(b ?nazanin)$/i.test(n))
          : state.fontChoice;
        fonts.value = previous === 'native' || names.includes(previous) ? previous : 'default';

        if (fonts.value !== state.fontChoice) {
          await chrome.storage.local.set({ fontChoice: fonts.value });
        }
      } else {
        fonts.value = state.fontChoice === 'native' ? 'native' : 'default';
      }

      applyLanguage(currentLang);

      if (activeTabId) {
        await probeActiveTab();
      } else {
        showAlert(t('alertOffTab'), 'info');
      }
    } catch (error) {
      showAlert(t('alertInitError'), 'danger');
      console.error('[ChatGPT RTL] Initialization error:', error);
    }

    button.classList.add('initialized');

    // Event bindings
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      const next = !currentEnabled;
      renderToggle(next);
      await chrome.storage.local.set({ buttonOn: next });
      await sendSync(currentPayload());
    });

    fonts.addEventListener('change', async () => {
      renderFontSource();
      await chrome.storage.local.set({ fontChoice: fonts.value });
      await sendSync(currentPayload());
    });

    sizeInput.addEventListener('input', () => {
      const nextSize = normalizeSize(sizeInput.value);
      renderSize(nextSize);
      if (!activeTabId) return;
      if (sliderRaf !== null) return;
      sliderRaf = requestAnimationFrame(() => {
        sliderRaf = null;
        chrome.tabs.sendMessage(activeTabId, {
          type: 'chatgpt-rtl-sync',
          ...currentPayload()
        }).catch(() => {});
      });
    });

    sizeInput.addEventListener('change', async () => {
      const nextSize = normalizeSize(sizeInput.value);
      renderSize(nextSize);
      await chrome.storage.local.set({ fontSize: nextSize });
      await sendSync(currentPayload());
    });

    sizeReset.addEventListener('click', async () => {
      renderSize(0);
      await chrome.storage.local.set({ fontSize: 0 });
      await sendSync(currentPayload());
    });

    sidebarSelect.addEventListener('change', async () => {
      const safe = normalizeSidebar(sidebarSelect.value);
      renderSidebar(safe);
      await chrome.storage.local.set({ sidebarDirection: safe });
      await sendSync(currentPayload());
    });

    for (const segBtn of segmentedBtns) {
      segBtn.addEventListener('click', async () => {
        const safe = normalizeSidebar(segBtn.dataset.value);
        if (sidebarSelect.value === safe) return;
        renderSidebar(safe);
        await chrome.storage.local.set({ sidebarDirection: safe });
        await sendSync(currentPayload());
      });
    }

    resetAllBtn?.addEventListener('click', async () => {
      fonts.value = 'default';
      renderFontSource();
      renderSize(0);
      renderSidebar('auto');
      await chrome.storage.local.set({
        fontChoice: 'default',
        fontSize: 0,
        sidebarDirection: 'auto'
      });
      await sendSync(currentPayload());
      showAlert(t('alertResetDone'), 'success', 2400);
    });

    themeToggle?.addEventListener('click', async () => {
      const nextTheme = root.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(nextTheme);
      await chrome.storage.local.set({ uiTheme: nextTheme });
    });

    langToggle?.addEventListener('click', async () => {
      const nextLang = currentLang === 'fa' ? 'en' : 'fa';
      applyLanguage(nextLang);
      if (!activeTabId) showAlert(t('alertOffTab'), 'info');
      await chrome.storage.local.set({ uiLang: nextLang });
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !changes) return;
      if (changes.buttonOn) renderToggle(changes.buttonOn.newValue === true);
      if (changes.fontSize) renderSize(changes.fontSize.newValue);
      if (changes.sidebarDirection) renderSidebar(changes.sidebarDirection.newValue);
      if (changes.uiTheme) applyTheme(changes.uiTheme.newValue);
      if (changes.uiLang) applyLanguage(changes.uiLang.newValue);
      if (changes.fontChoice && [...fonts.options].some((o) => o.value === changes.fontChoice.newValue)) {
        fonts.value = changes.fontChoice.newValue;
        renderFontSource();
      }
    });
  });
})();
