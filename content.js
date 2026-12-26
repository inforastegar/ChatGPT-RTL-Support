/* ChatGPT RTL Support v2.0.0 — High-performance, local-only RTL engine. */
(() => {
  'use strict';

  const INSTANCE_KEY = '__chatgptRtlSupportV2';
  if (globalThis[INSTANCE_KEY]) return;
  globalThis[INSTANCE_KEY] = true;

  const EXTENSION_VERSION = (() => {
    try {
      return chrome.runtime?.getManifest?.()?.version || '2.0.1';
    } catch {
      return '2.0.1';
    }
  })();

  const STYLE_ID = 'chatgpt-rtl-support-style';
  const DIR_ATTR = 'data-chatgpt-rtl-dir';
  const ROOT_ATTR = 'data-chatgpt-rtl-active';
  const FONT_ATTR = 'data-chatgpt-rtl-font';
  const SIZE_ATTR = 'data-chatgpt-rtl-size';
  const SIDEBAR_ATTR = 'data-chatgpt-sidebar-align';

  const SIDEBAR_TITLE = 'nav a[href*="/c/"], aside a[href*="/c/"]';

  const MESSAGE = [
    '[data-message-author-role]',
    '[data-testid^="conversation-turn"]',
    'article[data-turn-id]',
    '[data-testid="user-message"]'
  ].join(',');

  const BLOCKS = [
    '.markdown', '.prose', '.whitespace-pre-wrap',
    'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'li', 'blockquote', 'th', 'td', 'dt', 'dd', 'figcaption',
    '[data-testid="user-message"]'
  ].join(',');

  const FALLBACK_BLOCKS = [
    'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote',
    'dd', 'dt', 'figcaption', 'th', 'td', '.whitespace-pre-wrap'
  ].join(',');

  const TECHNICAL_EXCLUSION = 'pre, code, math, .katex, .katex-display, .MathJax, svg, script, style';

  const EXCLUDED_CONTENT = [
    'nav', 'aside', 'header', 'footer', 'form', 'button',
    '[role="button"]', '[role="dialog"]', '[role="menu"]', '[role="tablist"]',
    '[contenteditable]', 'textarea', 'input',
    'pre', 'code', 'math', '.katex', '.katex-display', '.MathJax'
  ].join(',');

  const COMPOSERS = [
    '[contenteditable="true"][data-placeholder]',
    '.ProseMirror[contenteditable="true"]',
    '#prompt-textarea',
    'textarea'
  ].join(',');

  const IGNORED_TAGS = new Set([
    'SCRIPT', 'STYLE', 'LINK', 'META', 'NOSCRIPT', 'HEAD',
    'TITLE', 'TEMPLATE', 'CANVAS', 'VIDEO', 'AUDIO', 'IMG',
    'SVG', 'PATH', 'G', 'CIRCLE', 'RECT', 'LINE', 'POLYGON', 'POLYLINE', 'USE', 'DEFS'
  ]);

  const RECONCILE_INTERVAL_MS = 3000;
  const FLUSH_DEBOUNCE_MS = 45;
  const MAX_SCAN_CHARS = 4096;

  let selectedFont = 'default';
  let selectedSize = 0; // 0 preserves ChatGPT original size.
  let sidebarDirection = 'auto';
  let enabled = false;

  let observer = null;
  let observedRoot = null;
  let reconcileActive = false;
  let reconcileTimer = null;
  let reconcileRuns = 0;
  let mutationBatches = 0;

  let flushTimer = null;
  let flushRaf = null;
  const pending = new Set();

  /** Fast O(1)-best-case character-code direction detector (zero regex overhead). */
  function directionFor(text) {
    if (!text) return null;
    const len = text.length < MAX_SCAN_CHARS ? text.length : MAX_SCAN_CHARS;
    let hasLtr = false;
    for (let i = 0; i < len; i++) {
      const code = text.charCodeAt(i);
      if (
        (code >= 0x0590 && code <= 0x05FF) || // Hebrew
        (code >= 0x0600 && code <= 0x06FF) || // Arabic / Persian
        (code >= 0x0750 && code <= 0x077F) || // Arabic Supplement
        (code >= 0x08A0 && code <= 0x08FF) || // Arabic Extended-A
        (code >= 0xFB50 && code <= 0xFDFF) || // Arabic Presentation Forms-A
        (code >= 0xFE70 && code <= 0xFEFF)    // Arabic Presentation Forms-B
      ) {
        return 'rtl';
      }
      if (!hasLtr && ((code >= 65 && code <= 90) || (code >= 97 && code <= 122))) {
        hasLtr = true;
      }
    }
    return hasLtr ? 'ltr' : null;
  }

  /** Extract direction-relevant text while ignoring inline code & math formulas. */
  function extractReadableText(el) {
    if (el.childElementCount === 0) return el.textContent || '';
    if (!el.querySelector('code, pre, math, .katex, .MathJax')) {
      return el.textContent || '';
    }
    let out = '';
    const stack = [el];
    while (stack.length > 0 && out.length < MAX_SCAN_CHARS) {
      const current = stack.pop();
      for (let i = current.childNodes.length - 1; i >= 0; i--) {
        const child = current.childNodes[i];
        if (child.nodeType === Node.TEXT_NODE) {
          out += child.nodeValue || '';
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          if (!child.matches(TECHNICAL_EXCLUSION)) {
            stack.push(child);
          }
        }
      }
    }
    return out;
  }

  function isIgnoredNode(node) {
    if (!(node instanceof Element)) return true;
    if (node instanceof SVGElement) return true;
    return IGNORED_TAGS.has(node.tagName);
  }

  /** Strict CSS font-family sanitization (prevents malformed/injected CSS values). */
  function sanitizeFontName(value) {
    if (typeof value !== 'string') return 'default';
    const trimmed = value.trim();
    if (!trimmed || trimmed === 'default' || trimmed.length > 120) return 'default';
    if (trimmed === 'native') return 'native';
    // Reject ASCII control characters and CSS syntax delimiters.
    if (/[\u0000-\u001F\u007F;{}\\]/.test(trimmed)) return 'default';
    return trimmed;
  }

  function buildFontStack(choice) {
    if (choice === 'native') return '';
    const baseStack = '"ChatGPT-RTL-Vazirmatn", "Vazirmatn", ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    if (choice === 'default') return baseStack;
    return `${JSON.stringify(choice)}, ${baseStack}`;
  }

  function buildBundledFontFaces() {
    if (typeof chrome === 'undefined' || typeof chrome.runtime?.getURL !== 'function') return '';
    try {
      const med = chrome.runtime.getURL('assets/fonts/Vazirmatn-Medium.woff2');
      const bold = chrome.runtime.getURL('assets/fonts/Vazirmatn-Bold.woff2');
      const black = chrome.runtime.getURL('assets/fonts/Vazirmatn-Black.woff2');
      if (!med || !bold || !black) return '';
      return `
        @font-face {
          font-family: 'ChatGPT-RTL-Vazirmatn';
          src: url(${JSON.stringify(med)}) format('woff2');
          font-weight: 100 500;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'ChatGPT-RTL-Vazirmatn';
          src: url(${JSON.stringify(bold)}) format('woff2');
          font-weight: 600 700;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'ChatGPT-RTL-Vazirmatn';
          src: url(${JSON.stringify(black)}) format('woff2');
          font-weight: 800 900;
          font-style: normal;
          font-display: swap;
        }
      `;
    } catch {
      return '';
    }
  }

  function normalizeSize(value) {
    const number = Number(value);
    return Number.isInteger(number) && number >= 12 && number <= 28 ? number : 0;
  }

  function normalizeSidebar(value) {
    return value === 'rtl' || value === 'ltr' || value === 'auto' ? value : 'auto';
  }

  function mark(el, visited) {
    if (!(el instanceof Element) || !el.isConnected) return;
    if (visited) {
      if (visited.has(el)) return;
      visited.add(el);
    }
    if (el.closest(TECHNICAL_EXCLUSION)) return;
    const isComposer = el.matches(COMPOSERS);
    if (!isComposer && el.closest('button, [role="button"], [role="menu"]')) return;

    const text = isComposer && 'value' in el && typeof el.value === 'string'
      ? el.value
      : extractReadableText(el);
    const dir = directionFor(text);
    if (dir) {
      if (el.getAttribute(DIR_ATTR) !== dir) el.setAttribute(DIR_ATTR, dir);
    } else if (el.hasAttribute(DIR_ATTR)) {
      el.removeAttribute(DIR_ATTR);
    }
  }

  function isContentBlock(el) {
    return el instanceof Element && el.isConnected &&
      Boolean(el.closest('main')) && !el.closest(EXCLUDED_CONTENT);
  }

  function markMainBlock(el, visited) {
    if (el && isContentBlock(el) && el.matches(FALLBACK_BLOCKS)) {
      mark(el, visited);
    }
  }

  function scanMain(node, visited) {
    if (!(node instanceof Element) || !node.isConnected || isIgnoredNode(node)) return;
    if (node.closest('main')) {
      markMainBlock(node.closest(FALLBACK_BLOCKS), visited);
      markMainBlock(node, visited);
      if (node.childElementCount > 0) {
        const blocks = node.querySelectorAll(FALLBACK_BLOCKS);
        for (let i = 0; i < blocks.length; i++) markMainBlock(blocks[i], visited);
      }
    } else if (node.matches('main')) {
      const blocks = node.querySelectorAll(FALLBACK_BLOCKS);
      for (let i = 0; i < blocks.length; i++) markMainBlock(blocks[i], visited);
    } else if (node.childElementCount > 0) {
      const mains = node.querySelectorAll('main');
      for (let m = 0; m < mains.length; m++) {
        const blocks = mains[m].querySelectorAll(FALLBACK_BLOCKS);
        for (let i = 0; i < blocks.length; i++) markMainBlock(blocks[i], visited);
      }
    }
  }

  function processMessage(message, visited) {
    if (!(message instanceof Element) || !message.isConnected) return;
    mark(message, visited);
    if (message.childElementCount > 0) {
      const blocks = message.querySelectorAll(BLOCKS);
      for (let i = 0; i < blocks.length; i++) mark(blocks[i], visited);
    }
  }

  function applySidebarDirection(link) {
    if (!(link instanceof Element) || !link.isConnected) return;
    if (!enabled || sidebarDirection === 'auto') {
      if (link.hasAttribute(SIDEBAR_ATTR)) link.removeAttribute(SIDEBAR_ATTR);
      return;
    }
    const direction = sidebarDirection === 'rtl' ? 'rtl' : 'ltr';
    if (link.getAttribute(SIDEBAR_ATTR) !== direction) {
      link.setAttribute(SIDEBAR_ATTR, direction);
    }
  }

  function processNode(node, visited) {
    if (!(node instanceof Element) || !node.isConnected || isIgnoredNode(node)) return;

    // Fast path for streaming updates inside a single text block (avoids rescanning whole conversation).
    const nearestBlock = node.closest(FALLBACK_BLOCKS);
    if (nearestBlock && nearestBlock.closest('main') && !nearestBlock.closest(EXCLUDED_CONTENT)) {
      mark(nearestBlock, visited);
      if (node.childElementCount > 0) {
        const nested = node.querySelectorAll(FALLBACK_BLOCKS);
        for (let i = 0; i < nested.length; i++) markMainBlock(nested[i], visited);
      }
      return;
    }

    const message = node.closest(MESSAGE);
    if (message) {
      processMessage(message, visited);
      scanMain(message, visited);
    } else {
      if (node.matches(MESSAGE)) processMessage(node, visited);
      if (node.childElementCount > 0) {
        const messages = node.querySelectorAll(MESSAGE);
        for (let i = 0; i < messages.length; i++) processMessage(messages[i], visited);
      }
      scanMain(node, visited);
    }

    if (node.matches(COMPOSERS)) mark(node, visited);
    if (node.childElementCount > 0) {
      const composers = node.querySelectorAll(COMPOSERS);
      for (let i = 0; i < composers.length; i++) mark(composers[i], visited);
    }

    if (node.matches(SIDEBAR_TITLE)) applySidebarDirection(node);
    if (node.childElementCount > 0) {
      const links = node.querySelectorAll(SIDEBAR_TITLE);
      for (let i = 0; i < links.length; i++) applySidebarDirection(links[i]);
    }
  }

  /** Drop queued descendants when an ancestor is already queued. */
  function prunePending(nodes) {
    if (nodes.length <= 1) return nodes;
    const set = new Set(nodes);
    const roots = [];
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (!el.isConnected) continue;
      let parent = el.parentElement;
      let covered = false;
      while (parent) {
        if (set.has(parent)) {
          covered = true;
          break;
        }
        parent = parent.parentElement;
      }
      if (!covered) roots.push(el);
    }
    return roots;
  }

  function flushNow() {
    flushTimer = null;
    flushRaf = null;
    if (!enabled || pending.size === 0) {
      pending.clear();
      return;
    }
    const elements = prunePending(Array.from(pending));
    pending.clear();
    const visited = new Set();
    for (let i = 0; i < elements.length; i++) {
      processNode(elements[i], visited);
    }
  }

  function scheduleFlush() {
    if (flushTimer !== null || flushRaf !== null) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      if (!enabled) {
        pending.clear();
        return;
      }
      if (document.visibilityState === 'visible' && typeof requestAnimationFrame === 'function') {
        flushRaf = requestAnimationFrame(flushNow);
      } else {
        flushNow();
      }
    }, FLUSH_DEBOUNCE_MS);
  }

  function enqueue(node) {
    if (!enabled || isIgnoredNode(node) || !node.isConnected) return;
    pending.add(node);
    scheduleFlush();
  }

  function syncRootAppearance() {
    const root = document.documentElement;
    if (!root) return;
    if (enabled) {
      if (root.getAttribute(ROOT_ATTR) !== 'true') root.setAttribute(ROOT_ATTR, 'true');
      const fontMode = selectedFont === 'native'
        ? 'native'
        : (selectedFont === 'default' ? 'vazirmatn' : 'custom');
      if (root.getAttribute(FONT_ATTR) !== fontMode) root.setAttribute(FONT_ATTR, fontMode);
      const stack = buildFontStack(selectedFont);
      if (!stack) {
        root.style.removeProperty('--chatgpt-rtl-selected-font');
        root.style.removeProperty('--chatgpt-rtl-font-stack');
      } else {
        if (root.style.getPropertyValue('--chatgpt-rtl-font-stack') !== stack) {
          root.style.setProperty('--chatgpt-rtl-font-stack', stack);
        }
        const selectedVal = selectedFont === 'default' ? '"ChatGPT-RTL-Vazirmatn"' : JSON.stringify(selectedFont);
        if (root.style.getPropertyValue('--chatgpt-rtl-selected-font') !== selectedVal) {
          root.style.setProperty('--chatgpt-rtl-selected-font', selectedVal);
        }
      }
      const sizeStr = String(selectedSize);
      if (root.getAttribute(SIZE_ATTR) !== sizeStr) root.setAttribute(SIZE_ATTR, sizeStr);
      if (selectedSize) {
        const px = `${selectedSize}px`;
        if (root.style.getPropertyValue('--chatgpt-rtl-font-size') !== px) {
          root.style.setProperty('--chatgpt-rtl-font-size', px);
        }
      } else {
        root.style.removeProperty('--chatgpt-rtl-font-size');
      }
    } else {
      root.removeAttribute(ROOT_ATTR);
      root.removeAttribute(FONT_ATTR);
      root.removeAttribute(SIZE_ATTR);
      root.style.removeProperty('--chatgpt-rtl-selected-font');
      root.style.removeProperty('--chatgpt-rtl-font-stack');
      root.style.removeProperty('--chatgpt-rtl-font-size');
    }
  }

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const sheet = document.createElement('style');
    sheet.id = STYLE_ID;
    const fontFaces = buildBundledFontFaces();
    sheet.textContent = `
      ${fontFaces}
      /* Site-wide font application (Vazirmatn by default, or user-selected system font):
         overrides ChatGPT CSS font tokens and applies across chat, sidebar, settings dialogs,
         menus, header, and composer while preserving monospace code blocks and math formulas. */
      html[${ROOT_ATTR}="true"]:not([${FONT_ATTR}="native"]),
      html[${ROOT_ATTR}="true"]:not([${FONT_ATTR}="native"]) body,
      html[${ROOT_ATTR}="true"]:not([${FONT_ATTR}="native"]) :is(aside, nav, header, main, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], [data-radix-portal]) {
        --font-sans-default: var(--chatgpt-rtl-font-stack) !important;
        --font-ui-family: var(--chatgpt-rtl-font-stack) !important;
        --font-sans: var(--chatgpt-rtl-font-stack) !important;
        --default-font-family: var(--chatgpt-rtl-font-stack) !important;
        --font-content: var(--chatgpt-rtl-font-stack) !important;
        --codex-content-font-family: var(--chatgpt-rtl-font-stack) !important;
        --font-openai-sans: var(--chatgpt-rtl-font-stack) !important;
        --composer-font-family: var(--chatgpt-rtl-font-stack) !important;
        --rich-text-table-font-family: var(--chatgpt-rtl-font-stack) !important;
        --diffs-header-font-family: var(--chatgpt-rtl-font-stack) !important;
        --oai-wb-font-sans: var(--chatgpt-rtl-font-stack) !important;
        font-family: var(--chatgpt-rtl-font-stack) !important;
      }
      html[${ROOT_ATTR}="true"]:not([${FONT_ATTR}="native"]) :where(
        body, main, aside, nav, header, footer, section, article,
        p, h1, h2, h3, h4, h5, h6, li, ul, ol, blockquote, dd, dt, figcaption, th, td,
        a, button, input, textarea, select, option, label, summary,
        [role="dialog"], [role="menu"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"],
        [role="option"], [role="listbox"], [role="tab"], [role="tabpanel"], [role="tooltip"],
        .ProseMirror, .markdown, .prose, .markdown-prose-text,
        .font-sans, .font-content, .font-openai-sans,
        .Inq3WuTc, .NbxhOLVS, .RT35wFHW, .pAxv7i3a, .T1BOBZ05
      ):not(pre):not(code):not(kbd):not(samp):not(.font-mono):not(.font-code):not(.inline-markdown):not([data-code-block-source]):not(.katex):not(.katex-display):not(.MathJax):not(math) {
        font-family: var(--chatgpt-rtl-font-stack) !important;
      }
      html[${ROOT_ATTR}="true"] [${DIR_ATTR}="rtl"] {
        direction: rtl !important;
        text-align: right !important;
      }
      html[${ROOT_ATTR}="true"] [${DIR_ATTR}="ltr"] {
        direction: ltr !important;
        text-align: left !important;
      }
      html[${ROOT_ATTR}="true"] :is([data-message-author-role], [data-testid^="conversation-turn"], article[data-turn-id]) :is(h1,h2,h3,h4,h5,h6)[${DIR_ATTR}="rtl"] {
        text-align: right !important;
      }
      html[${ROOT_ATTR}="true"] main :is(ul, ol):has(> li[${DIR_ATTR}="rtl"]) {
        direction: rtl !important;
        text-align: right !important;
      }
      html[${ROOT_ATTR}="true"] main blockquote[${DIR_ATTR}="rtl"] {
        border-inline-start-width: 3px;
        border-left-width: 0;
        padding-inline-start: 1em;
        padding-left: 0;
      }
      html[${ROOT_ATTR}="true"] main table:has([${DIR_ATTR}="rtl"]) {
        direction: rtl;
      }
      html[${ROOT_ATTR}="true"] :is(${COMPOSERS})[${DIR_ATTR}="rtl"] {
        direction: rtl !important;
        text-align: right !important;
        unicode-bidi: plaintext;
      }
      html[${ROOT_ATTR}="true"][${SIZE_ATTR}]:not([${SIZE_ATTR}="0"]) main [${DIR_ATTR}="rtl"]:is(p,li,blockquote,dd,dt,figcaption,th,td,.whitespace-pre-wrap,[data-testid="user-message"]) {
        font-size: var(--chatgpt-rtl-font-size) !important;
      }
      /* Sidebar title alignment only; preserve native spacing and icons. */
      html[${ROOT_ATTR}="true"] :is(nav, aside) a[href*="/c/"][${SIDEBAR_ATTR}="rtl"] {
        text-align: right !important;
        direction: rtl !important;
      }
      html[${ROOT_ATTR}="true"] :is(nav, aside) a[href*="/c/"][${SIDEBAR_ATTR}="ltr"] {
        text-align: left !important;
        direction: ltr !important;
      }
      html[${ROOT_ATTR}="true"] :is(pre, code, kbd, samp, .font-mono, .font-code, .inline-markdown, [data-code-block-source]) {
        font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace) !important;
      }
      html[${ROOT_ATTR}="true"] main pre,
      html[${ROOT_ATTR}="true"] main pre code {
        direction: ltr !important;
        text-align: left !important;
      }
      html[${ROOT_ATTR}="true"] main :is(code, kbd, samp, .katex, .katex-display, .MathJax, math) {
        direction: ltr !important;
        unicode-bidi: isolate;
      }
    `;
    (document.head || document.documentElement).appendChild(sheet);
  }

  function refreshAll() {
    const visited = new Set();
    const messages = document.querySelectorAll(MESSAGE);
    for (let i = 0; i < messages.length; i++) processMessage(messages[i], visited);

    const mains = document.querySelectorAll('main');
    for (let i = 0; i < mains.length; i++) scanMain(mains[i], visited);

    const composers = document.querySelectorAll(COMPOSERS);
    for (let i = 0; i < composers.length; i++) mark(composers[i], visited);

    const links = document.querySelectorAll(SIDEBAR_TITLE);
    for (let i = 0; i < links.length; i++) applySidebarDirection(links[i]);
  }

  function startObserving() {
    if (observer && observedRoot === document.documentElement && observedRoot.isConnected) return;
    observer?.disconnect();
    const root = document.documentElement;
    if (!root) return;
    observer = new MutationObserver((records) => {
      mutationBatches++;
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        if (record.type === 'characterData') {
          enqueue(record.target.parentElement);
        } else {
          const target = record.target;
          if (target instanceof Element && !isIgnoredNode(target) && target.closest('main')) {
            // If new child nodes were added directly to a text block, enqueue the block.
            if (target.matches(FALLBACK_BLOCKS)) enqueue(target);
          }
          const added = record.addedNodes;
          for (let j = 0; j < added.length; j++) {
            const node = added[j];
            if (node.nodeType === Node.ELEMENT_NODE) {
              enqueue(node);
            } else if (node.nodeType === Node.TEXT_NODE) {
              enqueue(node.parentElement);
            }
          }
        }
      }
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    observedRoot = root;
  }

  function startHeartbeatTimer() {
    if (reconcileTimer !== null || !reconcileActive || document.visibilityState === 'hidden') return;
    reconcileTimer = window.setInterval(reconcile, RECONCILE_INTERVAL_MS);
  }

  function stopHeartbeatTimer() {
    if (reconcileTimer !== null) {
      window.clearInterval(reconcileTimer);
      reconcileTimer = null;
    }
  }

  function reconcile() {
    if (!enabled || document.visibilityState === 'hidden') return;
    startObserving();
    syncRootAppearance();
    addStyles();
    refreshAll();
    reconcileRuns++;
  }

  function onPageReturn() {
    reconcile();
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') {
      startHeartbeatTimer();
      reconcile();
    } else {
      stopHeartbeatTimer();
    }
  }

  function startAutoReconcile() {
    if (reconcileActive) return;
    reconcileActive = true;
    window.addEventListener('focus', onPageReturn);
    window.addEventListener('pageshow', onPageReturn);
    window.addEventListener('popstate', onPageReturn);
    document.addEventListener('visibilitychange', onVisibilityChange);
    startHeartbeatTimer();
  }

  function stopAutoReconcile() {
    reconcileActive = false;
    stopHeartbeatTimer();
    window.removeEventListener('focus', onPageReturn);
    window.removeEventListener('pageshow', onPageReturn);
    window.removeEventListener('popstate', onPageReturn);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  }

  function onInput(event) {
    const el = event.target instanceof Element ? event.target.closest(COMPOSERS) : null;
    if (el) enqueue(el);
  }

  function setFont(value) {
    selectedFont = sanitizeFontName(value);
    syncRootAppearance();
  }

  function setSize(value) {
    selectedSize = normalizeSize(value);
    syncRootAppearance();
  }

  function setSidebarDirection(value) {
    sidebarDirection = normalizeSidebar(value);
    const links = document.querySelectorAll(SIDEBAR_TITLE);
    for (let i = 0; i < links.length; i++) applySidebarDirection(links[i]);
  }

  function setEnabled(next) {
    const nextBool = next === true;
    if (nextBool === enabled) {
      if (enabled) {
        syncRootAppearance();
        addStyles();
        refreshAll();
      }
      return;
    }
    enabled = nextBool;
    if (enabled) {
      syncRootAppearance();
      addStyles();
      refreshAll();
      startObserving();
      document.addEventListener('input', onInput, true);
      startAutoReconcile();
    } else {
      stopAutoReconcile();
      observer?.disconnect();
      observer = null;
      observedRoot = null;
      document.removeEventListener('input', onInput, true);
      if (flushTimer !== null) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      if (flushRaf !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(flushRaf);
        flushRaf = null;
      }
      pending.clear();
      document.getElementById(STYLE_ID)?.remove();
      syncRootAppearance();
      const markedNodes = document.querySelectorAll(`[${DIR_ATTR}]`);
      for (let i = 0; i < markedNodes.length; i++) markedNodes[i].removeAttribute(DIR_ATTR);
      const sidebarNodes = document.querySelectorAll(`[${SIDEBAR_ATTR}]`);
      for (let i = 0; i < sidebarNodes.length; i++) sidebarNodes[i].removeAttribute(SIDEBAR_ATTR);
    }
  }

  function status() {
    return {
      ok: true,
      enabled,
      messages: document.querySelectorAll(MESSAGE).length,
      mainBlocks: document.querySelectorAll('main p,main h1,main h2,main h3,main h4,main h5,main h6').length,
      mainMarked: document.querySelectorAll(`main [${DIR_ATTR}]`).length,
      marked: document.querySelectorAll(`[${DIR_ATTR}]`).length,
      reconcileRuns,
      mutationBatches,
      autoReconcileActive: reconcileActive,
      font: selectedFont,
      fontSize: selectedSize,
      sidebarDirection,
      version: EXTENSION_VERSION
    };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || typeof message !== 'object') return;
    // Reject messages from foreign extensions if runtime ID is available.
    if (chrome.runtime?.id && sender?.id && sender.id !== chrome.runtime.id) return;

    if (message.type === 'chatgpt-rtl-ping') {
      sendResponse(status());
    } else if (message.type === 'chatgpt-rtl-sync') {
      if (message.font !== undefined) setFont(message.font);
      if (message.fontSize !== undefined) setSize(message.fontSize);
      if (message.sidebarDirection !== undefined) setSidebarDirection(message.sidebarDirection);
      if (message.enabled !== undefined) setEnabled(message.enabled === true);
      sendResponse(status());
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes) return;
    if (changes.fontChoice) setFont(changes.fontChoice.newValue);
    if (changes.fontSize) setSize(changes.fontSize.newValue);
    if (changes.sidebarDirection) setSidebarDirection(changes.sidebarDirection.newValue);
    if (changes.buttonOn) setEnabled(changes.buttonOn.newValue === true);
  });

  chrome.storage.local.get(
    { buttonOn: false, fontChoice: 'default', fontSize: 0, sidebarDirection: 'auto' },
    (data) => {
      if (!chrome.runtime.lastError && data) {
        setFont(data.fontChoice);
        setSize(data.fontSize);
        setSidebarDirection(data.sidebarDirection);
        setEnabled(data.buttonOn === true);
      } else if (chrome.runtime.lastError) {
        console.warn('[ChatGPT RTL] Storage error:', chrome.runtime.lastError.message);
      }
    }
  );
})();
