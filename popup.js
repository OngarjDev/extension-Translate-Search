// popup.js - Extension Toolbar Popup Logic with Quota Progress Bar, Quick Block/Unblock, Mode/Model Select & i18n Language Switch

document.addEventListener('DOMContentLoaded', async () => {
  const uiLangSelect = document.getElementById('uiLangSelect');
  const extensionToggle = document.getElementById('extensionToggle');
  const statusBadge = document.getElementById('statusBadge');
  const popupPromptMode = document.getElementById('popupPromptMode');
  const popupGeminiModel = document.getElementById('popupGeminiModel');

  const currentDomainEl = document.getElementById('currentDomain');
  const siteStateBadge = document.getElementById('siteStateBadge');
  const toggleBlockBtn = document.getElementById('toggleBlockBtn');
  const toggleBlockIcon = document.getElementById('toggleBlockIcon');
  const toggleBlockText = document.getElementById('toggleBlockText');

  // Request progress bar elements
  const requestPercentText = document.getElementById('requestPercentText');
  const requestProgressBar = document.getElementById('requestProgressBar');
  const requestsUsedDetail = document.getElementById('requestsUsedDetail');
  const requestsRemainDetail = document.getElementById('requestsRemainDetail');

  // Token progress bar elements
  const tokenPercentText = document.getElementById('tokenPercentText');
  const tokenProgressBar = document.getElementById('tokenProgressBar');
  const tokensUsedDetail = document.getElementById('tokensUsedDetail');
  const tokensRemainDetail = document.getElementById('tokensRemainDetail');
  const lastTokensEl = document.getElementById('lastTokens');

  const noKeyWarning = document.getElementById('noKeyWarning');
  const openSettingsBtn = document.getElementById('openSettingsBtn');

  const DAILY_TOKEN_LIMIT = 1000000; // 1,000,000 Tokens (Gemini Free Tier reference)
  const DAILY_REQUEST_LIMIT = 1500;  // 1,500 Requests per day

  let currentLang = 'th';
  let currentHost = '';
  let currentBlocklist = '';
  let isCurrentHostBlocked = false;
  let isInternalPage = false;
  let currentRequestsToday = 0;
  let currentTokensToday = 0;
  let currentLastTokens = 0;

  // 1. Language switcher & application
  function applyLanguage(lang) {
    currentLang = (lang === 'en') ? 'en' : 'th';
    if (uiLangSelect) {
      uiLangSelect.value = currentLang;
    }
    if (window.TS_I18N && typeof window.TS_I18N.applyI18n === 'function') {
      window.TS_I18N.applyI18n(currentLang);
    }

    updateStatusBadge(extensionToggle.checked);

    if (isInternalPage) {
      siteStateBadge.textContent = t('siteInternal');
      toggleBlockText.textContent = t('btnCannotBlock');
    } else if (currentHost) {
      updateBlockButtonState(currentBlocklist);
    } else {
      siteStateBadge.textContent = t('siteUnspecified');
    }

    renderProgressBars(currentRequestsToday, currentTokensToday, currentLastTokens);
  }

  function t(key, params) {
    if (window.TS_I18N && typeof window.TS_I18N.t === 'function') {
      return window.TS_I18N.t(key, currentLang, params);
    }
    return key;
  }

  if (uiLangSelect) {
    uiLangSelect.addEventListener('change', () => {
      const selectedLang = uiLangSelect.value;
      chrome.storage.sync.set({ uiLang: selectedLang }, () => {
        applyLanguage(selectedLang);
      });
    });
  }

  // 2. Load sync settings
  chrome.storage.sync.get(
    {
      uiLang: 'th',
      extensionEnabled: true,
      geminiApiKey: '',
      geminiModel: 'gemini-1.5-flash',
      promptMode: 'learner',
      blocklist: '',
      cachedModels: []
    },
    (settings) => {
      currentLang = settings.uiLang || 'th';
      currentBlocklist = settings.blocklist || '';

      // Apply initial language
      applyLanguage(currentLang);

      // Master toggle
      extensionToggle.checked = settings.extensionEnabled !== false;
      updateStatusBadge(extensionToggle.checked);

      // Populate models in popup dropdown if cachedModels exists
      if (Array.isArray(settings.cachedModels) && settings.cachedModels.length > 0) {
        popupGeminiModel.innerHTML = '';
        settings.cachedModels.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = m.displayName ? `${m.displayName} (${m.id})` : m.id;
          popupGeminiModel.appendChild(opt);
        });
      }

      // Set current values
      popupPromptMode.value = settings.promptMode || 'learner';
      popupGeminiModel.value = settings.geminiModel || 'gemini-1.5-flash';

      // Check API Key
      if (!settings.geminiApiKey || !settings.geminiApiKey.trim()) {
        noKeyWarning.style.display = 'block';
      } else {
        noKeyWarning.style.display = 'none';
      }

      // Check current tab
      checkCurrentTab(currentBlocklist);
    }
  );

  // Handle Mode & Model dropdown changes
  popupPromptMode.addEventListener('change', () => {
    chrome.storage.sync.set({ promptMode: popupPromptMode.value });
  });

  popupGeminiModel.addEventListener('change', () => {
    chrome.storage.sync.set({ geminiModel: popupGeminiModel.value });
  });

  // 3. Load token usage stats from local storage & render progress bars
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  chrome.storage.local.get(
    {
      tokenStats: {
        todayDate: todayStr,
        tokensToday: 0,
        lastRequestTokens: 0,
        requestsToday: 0
      }
    },
    (res) => {
      const stats = res.tokenStats || {};
      const isToday = stats.todayDate === todayStr;
      currentTokensToday = isToday ? (stats.tokensToday || 0) : 0;
      currentRequestsToday = isToday ? (stats.requestsToday || 0) : 0;
      currentLastTokens = stats.lastRequestTokens || 0;

      renderProgressBars(currentRequestsToday, currentTokensToday, currentLastTokens);
    }
  );

  function renderProgressBars(requestsToday, tokensToday, lastTokens) {
    // Update Requests Progress Bar
    const reqPct = Math.min(100, Math.round((requestsToday / DAILY_REQUEST_LIMIT) * 100));
    requestPercentText.textContent = `${reqPct}%`;
    requestProgressBar.style.width = `${reqPct}%`;
    requestsUsedDetail.textContent = t('requestsUsedDetail', { n: requestsToday.toLocaleString() });
    const remainReqs = Math.max(0, DAILY_REQUEST_LIMIT - requestsToday);
    requestsRemainDetail.textContent = t('requestsRemainDetail', { n: remainReqs.toLocaleString() });

    if (reqPct >= 90) {
      requestProgressBar.className = 'progress-bar-fill danger';
    } else if (reqPct >= 75) {
      requestProgressBar.className = 'progress-bar-fill warning';
    } else {
      requestProgressBar.className = 'progress-bar-fill';
    }

    // Update Token Progress Bar
    const tokenPct = Math.min(100, Math.round((tokensToday / DAILY_TOKEN_LIMIT) * 100));
    tokenPercentText.textContent = `${tokenPct}%`;
    tokenProgressBar.style.width = `${tokenPct}%`;
    tokensUsedDetail.textContent = t('tokensUsedDetail', { n: tokensToday.toLocaleString() });
    const remainTokens = Math.max(0, DAILY_TOKEN_LIMIT - tokensToday);
    tokensRemainDetail.textContent = t('tokensRemainDetail', { n: remainTokens.toLocaleString() });

    if (tokenPct >= 90) {
      tokenProgressBar.className = 'progress-bar-fill danger';
    } else if (tokenPct >= 75) {
      tokenProgressBar.className = 'progress-bar-fill warning';
    } else {
      tokenProgressBar.className = 'progress-bar-fill';
    }

    lastTokensEl.textContent = `${lastTokens.toLocaleString()} Tokens`;
  }

  // 4. Handle master toggle change
  extensionToggle.addEventListener('change', () => {
    const isEnabled = extensionToggle.checked;
    chrome.storage.sync.set({ extensionEnabled: isEnabled }, () => {
      updateStatusBadge(isEnabled);
    });
  });

  function updateStatusBadge(isEnabled) {
    if (isEnabled) {
      statusBadge.textContent = t('statusActive');
      statusBadge.className = 'badge badge-active';
    } else {
      statusBadge.textContent = t('statusPaused');
      statusBadge.className = 'badge badge-paused';
    }
  }

  // 5. Check current tab domain & setup block/unblock button
  function checkCurrentTab(blocklistStr) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0] || !tabs[0].url) {
        currentDomainEl.textContent = '-';
        siteStateBadge.textContent = t('siteUnspecified');
        siteStateBadge.className = 'site-state allowed';
        toggleBlockBtn.disabled = true;
        return;
      }

      try {
        const url = new URL(tabs[0].url);
        currentHost = url.hostname.toLowerCase();
        currentDomainEl.textContent = currentHost || tabs[0].url;

        // Check if browser internal page
        if (!currentHost || url.protocol === 'chrome:' || url.protocol === 'chrome-extension:' || url.protocol === 'about:') {
          isInternalPage = true;
          siteStateBadge.textContent = t('siteInternal');
          siteStateBadge.className = 'site-state';
          toggleBlockBtn.disabled = true;
          toggleBlockText.textContent = t('btnCannotBlock');
          return;
        }

        isInternalPage = false;
        updateBlockButtonState(blocklistStr);
      } catch (_) {
        currentDomainEl.textContent = '-';
        toggleBlockBtn.disabled = true;
      }
    });
  }

  function updateBlockButtonState(blocklistStr) {
    if (!currentHost) return;

    const lines = (blocklistStr || '')
      .split('\n')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    isCurrentHostBlocked = lines.some(domain => currentHost === domain || currentHost.endsWith('.' + domain));

    toggleBlockBtn.disabled = false;
    if (isCurrentHostBlocked) {
      siteStateBadge.textContent = t('siteBlocked');
      siteStateBadge.className = 'site-state blocked';

      toggleBlockIcon.textContent = '✅';
      toggleBlockText.textContent = t('btnUnblockSite', { host: currentHost });
      toggleBlockBtn.className = 'btn btn-site-action btn-unblock';
    } else {
      siteStateBadge.textContent = t('siteAllowed');
      siteStateBadge.className = 'site-state allowed';

      toggleBlockIcon.textContent = '🚫';
      toggleBlockText.textContent = t('btnBlockSite', { host: currentHost });
      toggleBlockBtn.className = 'btn btn-site-action btn-block';
    }
  }

  // Handle click on Block/Unblock Button
  toggleBlockBtn.addEventListener('click', () => {
    if (!currentHost) return;

    let lines = (currentBlocklist || '')
      .split('\n')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    if (isCurrentHostBlocked) {
      lines = lines.filter(d => d !== currentHost && !currentHost.endsWith('.' + d));
    } else {
      if (!lines.includes(currentHost)) {
        lines.push(currentHost);
      }
    }

    currentBlocklist = lines.join('\n');
    toggleBlockBtn.disabled = true;

    chrome.storage.sync.set({ blocklist: currentBlocklist }, () => {
      updateBlockButtonState(currentBlocklist);
    });
  });

  // 6. Open Settings Page
  openSettingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // 7. Listen for sync changes (e.g. if language changed in options page)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync') {
      if (changes.uiLang && changes.uiLang.newValue !== currentLang) {
        applyLanguage(changes.uiLang.newValue);
      }
      if (changes.blocklist) {
        currentBlocklist = changes.blocklist.newValue || '';
        if (!isInternalPage) {
          updateBlockButtonState(currentBlocklist);
        }
      }
    }
  });
});
