// content.js - In-page selection handler and floating Pop-up UI

(function () {
  'use strict';

  // Prevent multiple injections
  if (window.__TS_EXTENSION_LOADED__) return;
  window.__TS_EXTENSION_LOADED__ = true;

  // Configuration state
  let config = {
    geminiApiKey: '',
    targetLang: 'th',
    uiLang: 'th',
    geminiModel: 'gemini-1.5-flash',
    blocklist: '',
    extensionEnabled: true
  };

  function t(key, params) {
    if (window.TS_I18N && typeof window.TS_I18N.t === 'function') {
      return window.TS_I18N.t(key, config.uiLang || 'th', params);
    }
    return key;
  }

  let isPageBlocked = false;
  let activeSelectionText = '';
  let activeContextSentence = '';
  let currentSelectionRect = null;
  let currentPopup = null;
  let currentSidePopup = null;
  let activeParentWord = '';
  let isAiExploring = false;

  // Load and watch settings
  function refreshSettings() {
    chrome.storage.sync.get(config, (items) => {
      if (chrome.runtime.lastError) return;
      config = Object.assign(config, items);
      checkIfCurrentDomainBlocked();
    });
  }

  function checkIfCurrentDomainBlocked() {
    const currentHost = window.location.hostname.toLowerCase();
    if (!config.blocklist || !config.blocklist.trim()) {
      isPageBlocked = false;
      return;
    }
    const lines = config.blocklist
      .split('\n')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    isPageBlocked = lines.some(domain => {
      return currentHost === domain || currentHost.endsWith('.' + domain);
    });
  }

  refreshSettings();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync') refreshSettings();
  });

  // Create or retrieve Shadow DOM root container
  let hostElement = document.getElementById('ts-extension-root');
  if (!hostElement) {
    hostElement = document.createElement('div');
    hostElement.id = 'ts-extension-root';
    document.documentElement.appendChild(hostElement);
  }
  const shadowRoot = hostElement.attachShadow({ mode: 'open' });

  // Inject Shadow DOM styles
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }

    .ts-popup {
      position: absolute;
      pointer-events: auto;
      width: 320px;
      max-width: 90vw;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
      border: 1px solid #e2e8f0;
      color: #1e293b;
      font-size: 13.5px;
      line-height: 1.5;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: tsFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
      transition: width 0.2s ease, max-height 0.2s ease;
    }

    .ts-popup.ts-expanded {
      width: 440px;
    }

    @keyframes tsFadeIn {
      from {
        opacity: 0;
        transform: translateY(6px) scale(0.97);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .ts-header {
      display: flex;
      align-items: center;
      padding: 6px 12px;
      background: #f8fafc;
      border-bottom: 1px solid #f1f5f9;
    }

    .ts-header-left {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .ts-brand-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      color: #3b82f6;
      background: #eff6ff;
      padding: 2px 7px;
      border-radius: 6px;
      letter-spacing: 0.2px;
    }

    .ts-body {
      padding: 12px 14px;
      max-height: 380px;
      overflow-y: auto;
      scrollbar-width: thin;
    }

    .ts-original-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .ts-original-text {
      font-weight: 700;
      font-size: 15px;
      color: #0f172a;
      word-break: break-word;
    }

    .ts-audio-btn {
      background: #f1f5f9;
      border: none;
      color: #475569;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 12px;
      margin-left: 6px;
      flex-shrink: 0;
      transition: background 0.15s;
    }
    .ts-audio-btn:hover {
      background: #e2e8f0;
      color: #1e293b;
    }

    .ts-translation {
      font-size: 15px;
      font-weight: 600;
      color: #2563eb;
      margin-top: 4px;
      margin-bottom: 6px;
      word-break: break-word;
    }

    .ts-dict-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 6px;
    }

    .ts-dict-tag {
      font-size: 11px;
      background: #f1f5f9;
      color: #475569;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .ts-dict-tag .ts-pos {
      font-weight: 600;
      color: #0284c7;
      margin-right: 3px;
    }

    /* AI Section */
    .ts-ai-divider {
      height: 1px;
      background: #e2e8f0;
      margin: 8px 0;
    }

    .ts-ai-content {
      font-size: 13px;
      font-weight: 400; /* ตัวบางในข้อความปกติ */
      color: #334155;
      line-height: 1.5;
    }

    .ts-ai-content h1, .ts-ai-content h2, .ts-ai-content h3 {
      font-size: 13px;
      font-weight: 600;
      color: #0f172a;
      margin: 6px 0 2px 0;
    }

    .ts-ai-content p {
      margin-bottom: 4px;
    }

    .ts-ai-content strong {
      color: #0f172a;
      font-weight: 600;
    }

    .ts-ai-content ul {
      margin-left: 16px;
      margin-bottom: 4px;
    }

    .ts-ai-content li {
      margin-bottom: 2px;
    }

    /* Subtle divider line */
    .ts-hr {
      border: 0;
      border-top: 1px solid #e2e8f0;
      margin: 8px 0;
    }

    /* Clickable Uncommon / Advanced Term (ตัวหนา สีน้ำเงิน คลิกได้) */
    .ts-clickable-term {
      color: #1d4ed8;
      font-weight: 600;
      cursor: pointer;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      padding: 1px 5px;
      border-radius: 4px;
      display: inline-block;
      margin: 1px 2px;
      transition: all 0.15s ease;
      font-family: inherit;
    }

    .ts-clickable-term:hover {
      background: #dbeafe;
      color: #1e40af;
      border-color: #3b82f6;
      transform: translateY(-1px);
      box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18);
    }

    /* Footer Hint */
    .ts-footer-hint {
      background: #f8fafc;
      border-top: 1px solid #f1f5f9;
      padding: 7px 12px;
      font-size: 11.5px;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .ts-enter-key {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      padding: 1px 6px;
      border-radius: 4px;
      font-weight: 600;
      color: #334155;
      font-size: 10.5px;
      box-shadow: 0 1px 1px rgba(0,0,0,0.05);
    }

    /* Loading skeleton & spinner */
    .ts-skeleton {
      height: 14px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 200% 100%;
      animation: tsShimmer 1.5s infinite;
      border-radius: 4px;
      margin: 6px 0;
    }

    @keyframes tsShimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .ts-spinner-row {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #6366f1;
      font-size: 12.5px;
      font-weight: 500;
      padding: 8px 0;
    }

    .ts-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid #e0e7ff;
      border-top: 2px solid #6366f1;
      border-radius: 50%;
      animation: tsSpin 0.7s linear infinite;
    }

    @keyframes tsSpin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Error / Warning Alert */
    .ts-alert {
      background: #fffbeb;
      border: 1px solid #fef3c7;
      color: #92400e;
      padding: 8px 10px;
      border-radius: 6px;
      font-size: 12px;
      margin-top: 6px;
    }

    .ts-alert-link {
      color: #2563eb;
      text-decoration: underline;
      cursor: pointer;
      font-weight: 600;
    }

    /* Side Popup (Popup ข้างๆ สำหรับอธิบายคำศัพท์ในบริบทเดิม) */
    .ts-side-popup {
      position: absolute;
      pointer-events: auto;
      width: 290px;
      max-width: 90vw;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 12px 28px -4px rgba(0, 0, 0, 0.18), 0 8px 12px -6px rgba(0, 0, 0, 0.1);
      border: 1px solid #bfdbfe;
      color: #1e293b;
      font-size: 13px;
      line-height: 1.5;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: tsFadeInSide 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes tsFadeInSide {
      from {
        opacity: 0;
        transform: scale(0.96) translateX(4px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateX(0);
      }
    }

    .ts-side-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      background: #eff6ff;
      border-bottom: 1px solid #dbeafe;
    }

    .ts-side-badge {
      font-size: 11px;
      font-weight: 600;
      color: #1d4ed8;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .ts-side-close {
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      font-size: 12px;
      transition: all 0.15s;
    }
    .ts-side-close:hover {
      background: #dbeafe;
      color: #1e293b;
    }

    .ts-side-body {
      padding: 10px 12px;
      max-height: 320px;
      overflow-y: auto;
      scrollbar-width: thin;
    }

    .ts-side-term-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .ts-side-term-name {
      font-weight: 700;
      font-size: 14px;
      color: #1d4ed8;
    }

    .ts-side-translation {
      font-size: 13px;
      color: #2563eb;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .ts-side-ai-content {
      font-size: 12.5px;
      font-weight: 400;
      color: #334155;
      line-height: 1.55;
    }

    .ts-side-ai-content strong {
      color: #0f172a;
      font-weight: 600;
    }

    .ts-side-ai-content hr {
      border: 0;
      border-top: 1px solid #f1f5f9;
      margin: 6px 0;
    }
  `;
  shadowRoot.appendChild(styleEl);

  // Helper to extract surrounding sentence for context
  function getSurroundingSentence(selection) {
    try {
      const anchorNode = selection.anchorNode;
      if (anchorNode && anchorNode.textContent) {
        return anchorNode.textContent.slice(0, 300);
      }
    } catch (_) {}
    return '';
  }

  function removeSidePopup() {
    if (currentSidePopup) {
      currentSidePopup.remove();
      currentSidePopup = null;
    }
  }

  // Dismiss current popup
  function removePopup() {
    removeSidePopup();
    if (currentPopup) {
      currentPopup.remove();
      currentPopup = null;
    }
    isAiExploring = false;
  }

  // Listen for selection changes on mouseup
  document.addEventListener('mouseup', (event) => {
    // If extension disabled or page is in blocklist, ignore
    if (!config.extensionEnabled || isPageBlocked) return;

    // Small delay to allow browser to finalize selection
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;

      const text = selection.toString().trim();
      // Only proceed if text length is between 1 and 250 characters and not purely punctuation/whitespace
      if (!text || text.length < 1 || text.length > 300 || !/[a-zA-Z0-9\u0E00-\u0E7F]/.test(text)) {
        return;
      }

      // Check if target is inside an input/textarea
      const target = event.target;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (isInput) return;

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      activeSelectionText = text;
      activeContextSentence = getSurroundingSentence(selection);

      showTranslationPopup(rect, text);
    }, 10);
  });

  // Listen for Enter key to trigger AI Exploration
  document.addEventListener('keydown', (event) => {
    if (!currentPopup) return;

    // Close on Escape
    if (event.key === 'Escape') {
      if (currentSidePopup) {
        removeSidePopup();
        return;
      }
      removePopup();
      return;
    }

    // Trigger AI Exploration on Enter
    if (event.key === 'Enter') {
      // Avoid intercepting Enter if user is typing in form field
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      if (!isAiExploring) {
        triggerAiExploration();
      }
    }
  }, true);

  // Close popup when clicking outside
  document.addEventListener('mousedown', (event) => {
    if (!currentPopup) return;
    // Check if clicked element is host element or its shadow root
    if (event.composedPath().includes(hostElement)) return;
    removePopup();
  });

  /**
   * Dynamically position popup with comfortable clearance above selection
   */
  function positionPopup(popup, rect) {
    if (!popup || !rect) return;

    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    const popupWidth = popup.offsetWidth || 320;
    const popupHeight = popup.offsetHeight || 100;

    let left = rect.left + scrollX + (rect.width / 2) - (popupWidth / 2);
    // Boundary check for horizontal edges
    if (left < 12) left = 12;
    if (left + popupWidth > window.innerWidth + scrollX - 12) {
      left = window.innerWidth + scrollX - popupWidth - 12;
    }

    const gap = 12; // Gap above selected text so line above remains easy to select
    let top;

    // Check if there is enough space above the selection in the viewport
    if (rect.top >= popupHeight + gap + 10) {
      // Position cleanly ABOVE selection
      top = rect.top + scrollY - popupHeight - gap;
    } else {
      // Fallback: position BELOW selection if text is right at the top of the screen
      top = rect.bottom + scrollY + gap;
    }

    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${Math.round(top)}px`;
  }

  /**
   * Render initial floating popup with Google Translate
   */
  function showTranslationPopup(rect, text) {
    removePopup();

    currentSelectionRect = rect;
    activeParentWord = text;

    const popup = document.createElement('div');
    popup.className = 'ts-popup';

    popup.innerHTML = `
      <div class="ts-header">
        <div class="ts-header-left">
          <span class="ts-brand-badge">${escapeHtml(t('inpageGoogleTranslate'))}</span>
        </div>
      </div>
      <div class="ts-body">
        <div class="ts-original-row">
          <span class="ts-original-text">${escapeHtml(text)}</span>
          <button class="ts-audio-btn" title="${escapeHtml(t('inpageListen'))}">🔊</button>
        </div>
        <div class="ts-translation-container">
          <div class="ts-skeleton" style="width: 75%"></div>
          <div class="ts-skeleton" style="width: 50%"></div>
        </div>
        <div class="ts-ai-container"></div>
      </div>
      <div class="ts-footer-hint">
        <span>${escapeHtml(t('inpageDeepExplore'))}</span>
        <span class="ts-enter-key">${escapeHtml(t('inpagePressEnter'))}</span>
      </div>
    `;

    // Event listener for audio
    popup.querySelector('.ts-audio-btn').addEventListener('click', () => {
      speakText(text);
    });

    // Dismiss side popup when clicking inside the main popup (unless clicking a term)
    popup.addEventListener('click', (e) => {
      if (!e.target.closest('.ts-clickable-term')) {
        removeSidePopup();
      }
    });

    shadowRoot.appendChild(popup);
    currentPopup = popup;

    // Position popup based on measured height
    positionPopup(popup, rect);

    // Trigger translation via background
    chrome.runtime.sendMessage(
      { action: 'TRANSLATE', text: text, targetLang: config.targetLang || 'th' },
      (response) => {
        if (!currentPopup || currentPopup !== popup) return;

        const transContainer = popup.querySelector('.ts-translation-container');
        if (!transContainer) return;

        if (response && response.success && response.data) {
          const res = response.data;
          let dictHtml = '';
          if (res.dictionary && res.dictionary.length > 0) {
            dictHtml = `<div class="ts-dict-tags">` +
              res.dictionary.map(d => `<span class="ts-dict-tag"><span class="ts-pos">${escapeHtml(d.pos)}:</span>${escapeHtml(d.terms.join(', '))}</span>`).join('') +
              `</div>`;
          }

          transContainer.innerHTML = `
            <div class="ts-translation">${escapeHtml(res.translation || t('inpageNoTrans'))}</div>
            ${dictHtml}
          `;
        } else {
          transContainer.innerHTML = `
            <div style="color: #ef4444; font-size: 13px; margin-top: 4px;">
              ${escapeHtml(t('inpageTransError'))}${escapeHtml(response?.error || '')}
            </div>
          `;
        }

        // Readjust position after translation content loads
        positionPopup(popup, currentSelectionRect);
      }
    );
  }

  /**
   * Trigger AI Exploration with Gemini
   */
  function triggerAiExploration() {
    if (!currentPopup || !activeSelectionText) return;
    isAiExploring = true;

    currentPopup.classList.add('ts-expanded');
    const aiContainer = currentPopup.querySelector('.ts-ai-container');
    const footerHint = currentPopup.querySelector('.ts-footer-hint');

    if (footerHint) {
      footerHint.innerHTML = `
        <span style="color: #4f46e5; font-weight: 600;">✨ Gemini AI Agent</span>
        <span style="font-size: 11px;">${escapeHtml(t('inpageAiExploring'))}</span>
      `;
    }

    aiContainer.innerHTML = `
      <div class="ts-ai-divider"></div>
      <div class="ts-spinner-row">
        <div class="ts-spinner"></div>
        <span>${escapeHtml(t('inpageAiAnalyzing'))}</span>
      </div>
      <div class="ts-skeleton" style="width: 90%;"></div>
      <div class="ts-skeleton" style="width: 80%;"></div>
      <div class="ts-skeleton" style="width: 60%;"></div>
    `;

    positionPopup(currentPopup, currentSelectionRect);

    chrome.runtime.sendMessage(
      {
        action: 'EXPLORE_AI',
        text: activeSelectionText,
        contextSentence: activeContextSentence,
        targetLang: config.targetLang || 'th'
      },
      (response) => {
        if (!currentPopup) return;
        isAiExploring = false;

        if (response && response.success && response.data) {
          const markdown = response.data.rawMarkdown;
          const parsedHtml = parseSimpleMarkdown(markdown);

          aiContainer.innerHTML = `
            <div class="ts-ai-divider"></div>
            <div class="ts-ai-content">${parsedHtml}</div>
          `;

          if (footerHint) {
            footerHint.innerHTML = `
              <span style="color: #4f46e5; font-weight: 600;">✨ Gemini AI</span>
              <span style="color: #94a3b8; font-size: 11px;">${escapeHtml(t('inpagePressEsc'))}</span>
            `;
          }
        } else {
          const errMsg = response?.error || 'เกิดข้อผิดพลาดในการเรียก AI';
          if (errMsg === 'MISSING_API_KEY') {
            aiContainer.innerHTML = `
              <div class="ts-ai-divider"></div>
              <div class="ts-alert">
                🔑 <strong>${escapeHtml(t('inpageMissingKeyTitle'))}</strong><br>
                ${escapeHtml(t('inpageMissingKeyDesc'))}<br>
                <span class="ts-alert-link" id="ts-open-options">${escapeHtml(t('inpageOpenOptions'))}</span>
              </div>
            `;
            const optBtn = aiContainer.querySelector('#ts-open-options');
            if (optBtn) {
              optBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                // Safely ask background to open options page (no ERR_BLOCKED_BY_CLIENT)
                chrome.runtime.sendMessage({ action: 'OPEN_OPTIONS' });
              });
            }
          } else {
            aiContainer.innerHTML = `
              <div class="ts-ai-divider"></div>
              <div style="color: #ef4444; font-size: 12.5px; padding: 4px 0;">
                ⚠️ AI Error: ${escapeHtml(errMsg)}
              </div>
            `;
          }

          if (footerHint) {
            footerHint.innerHTML = `
              <span style="color: #ef4444;">เกิดข้อผิดพลาด</span>
              <span style="color: #94a3b8; font-size: 11px;">กด Esc เพื่อปิด</span>
            `;
          }
        }

        // Readjust position after AI content loads
        positionPopup(currentPopup, currentSelectionRect);
      }
    );
  }

  // Text-to-speech
  function speakText(text) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  }

  // Escape HTML utility
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Lightweight markdown parser for AI response
  function parseSimpleMarkdown(md) {
    if (!md) return '';
    let html = escapeHtml(md);

    // Clickable advanced / uncommon terms: [[word]]
    html = html.replace(/\[\[(.*?)\]\]/g, '<span class="ts-clickable-term" data-term="$1" title="คลิกเพื่อแปลและสำรวจคำนี้">$1</span>');

    // Horizontal divider ---
    html = html.replace(/^---$/gim, '<hr class="ts-hr">');

    // Headers: ### Title
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Bold: **text**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic: *text*
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Bullet list: * or -
    html = html.replace(/^\s*[\-\*]\s+(.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/gims, '<ul>$1</ul>');

    // Clean up multiple line breaks (compact)
    html = html.replace(/\n\n+/g, '<br>');
    html = html.replace(/\n/g, '<br>');

    // Clean up <br> before or after block elements
    html = html.replace(/<br>\s*<hr class="ts-hr">/gi, '<hr class="ts-hr">');
    html = html.replace(/<hr class="ts-hr">\s*<br>/gi, '<hr class="ts-hr">');
    html = html.replace(/<\/h[1-3]><br>/gi, '</h$1>');
    html = html.replace(/<\/ul><br>/gi, '</ul>');

    return html;
  }

  /**
   * Side Popup: Displays alongside the main popup to explain clicked uncommon terms in context
   */
  function showSidePopup(term, termElement) {
    if (!currentPopup || !term || !term.trim()) return;

    removeSidePopup();

    const sidePopup = document.createElement('div');
    sidePopup.className = 'ts-side-popup';

    // Position alongside the main popup
    const mainRect = currentPopup.getBoundingClientRect();
    const termRect = termElement.getBoundingClientRect();
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    const sideWidth = 290;
    const gap = 12;

    // Prefer placing to the right of the main popup
    let left = mainRect.right + scrollX + gap;
    // If not enough space on right, place to the left of the main popup
    if (mainRect.right + sideWidth + gap > window.innerWidth - 10) {
      left = mainRect.left + scrollX - sideWidth - gap;
      // If still overflowing left edge, clamp within viewport
      if (left < 10) {
        left = Math.max(10, Math.min(termRect.left + scrollX, window.innerWidth + scrollX - sideWidth - 10));
      }
    }

    // Vertical alignment: exactly at the same top level as the main popup
    let top = mainRect.top + scrollY;
    if (top < scrollY + 10) top = scrollY + 10;

    sidePopup.style.left = `${Math.round(left)}px`;
    sidePopup.style.top = `${Math.round(top)}px`;

    const cleanWord = term.trim();

    sidePopup.innerHTML = `
      <div class="ts-side-header">
        <div class="ts-side-badge">${escapeHtml(t('inpageSideBadge'))}</div>
        <button class="ts-side-close" title="${escapeHtml(t('inpageSideClose'))}">✕</button>
      </div>
      <div class="ts-side-body">
        <div class="ts-side-term-row">
          <span class="ts-side-term-name">${escapeHtml(cleanWord)}</span>
          <button class="ts-audio-btn ts-side-audio" title="${escapeHtml(t('inpageListen'))}">🔊</button>
        </div>
        <div class="ts-side-translation">
          <div class="ts-skeleton" style="width: 50%; height: 12px;"></div>
        </div>
        <div class="ts-side-ai-container">
          <div class="ts-spinner-row" style="font-size: 11.5px; padding: 4px 0;">
            <div class="ts-spinner" style="width: 13px; height: 13px;"></div>
            <span>${escapeHtml(t('inpageSideAnalyzing'))}</span>
          </div>
          <div class="ts-skeleton" style="width: 90%;"></div>
          <div class="ts-skeleton" style="width: 75%;"></div>
        </div>
      </div>
    `;

    // Event listeners
    sidePopup.querySelector('.ts-side-close').addEventListener('click', (e) => {
      e.stopPropagation();
      removeSidePopup();
    });

    sidePopup.querySelector('.ts-side-audio').addEventListener('click', (e) => {
      e.stopPropagation();
      speakText(cleanWord);
    });

    shadowRoot.appendChild(sidePopup);
    currentSidePopup = sidePopup;

    // 1. Fetch Quick Google Translation for clicked word
    chrome.runtime.sendMessage(
      { action: 'TRANSLATE', text: cleanWord, targetLang: config.targetLang || 'th' },
      (response) => {
        if (!currentSidePopup || currentSidePopup !== sidePopup) return;
        const transEl = sidePopup.querySelector('.ts-side-translation');
        if (transEl) {
          if (response && response.success && response.data) {
            transEl.textContent = `${t('inpageTransPrefix')}${response.data.translation || cleanWord}`;
          } else {
            transEl.textContent = '';
          }
        }
      }
    );

    // 2. Fetch Gemini Sub-Term Exploration in context of original sentence
    chrome.runtime.sendMessage(
      {
        action: 'EXPLORE_SUB_TERM',
        term: cleanWord,
        parentWord: activeParentWord,
        contextSentence: activeContextSentence,
        targetLang: config.targetLang || 'th'
      },
      (response) => {
        if (!currentSidePopup || currentSidePopup !== sidePopup) return;
        const aiContainer = sidePopup.querySelector('.ts-side-ai-container');
        if (!aiContainer) return;

        if (response && response.success && response.data) {
          const parsed = parseSimpleMarkdown(response.data.rawMarkdown);
          aiContainer.innerHTML = `<div class="ts-side-ai-content">${parsed}</div>`;
        } else {
          aiContainer.innerHTML = `
            <div style="color: #ef4444; font-size: 11.5px; padding: 4px 0;">
              ⚠️ ${escapeHtml(response?.error || 'ไม่สามารถดึงข้อมูลได้')}
            </div>
          `;
        }
      }
    );
  }

  // Click delegation for clickable terms in shadow DOM
  shadowRoot.addEventListener('click', (event) => {
    const termEl = event.target.closest('.ts-clickable-term');
    if (termEl) {
      event.preventDefault();
      event.stopPropagation();
      const word = termEl.getAttribute('data-term') || termEl.textContent.trim();
      if (word) {
        showSidePopup(word, termEl);
      }
    }
  });
})();
