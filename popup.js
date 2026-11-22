// popup.js - Extension Toolbar Popup Logic with Quota Progress Bars and Quick Block/Unblock

document.addEventListener('DOMContentLoaded', async () => {
  const extensionToggle = document.getElementById('extensionToggle');
  const statusBadge = document.getElementById('statusBadge');
  const currentDomainEl = document.getElementById('currentDomain');
  const siteStateBadge = document.getElementById('siteStateBadge');
  const toggleBlockBtn = document.getElementById('toggleBlockBtn');
  const toggleBlockIcon = document.getElementById('toggleBlockIcon');
  const toggleBlockText = document.getElementById('toggleBlockText');

  const activeModelName = document.getElementById('activeModelName');
  const activePromptMode = document.getElementById('activePromptMode');
  const requestsTodayEl = document.getElementById('requestsToday');

  // Token progress bar elements
  const tokenPercentText = document.getElementById('tokenPercentText');
  const tokenProgressBar = document.getElementById('tokenProgressBar');
  const tokensUsedDetail = document.getElementById('tokensUsedDetail');
  const tokensRemainDetail = document.getElementById('tokensRemainDetail');

  // Request progress bar elements
  const requestPercentText = document.getElementById('requestPercentText');
  const requestProgressBar = document.getElementById('requestProgressBar');
  const requestsUsedDetail = document.getElementById('requestsUsedDetail');
  const requestsRemainDetail = document.getElementById('requestsRemainDetail');

  const lastTokensEl = document.getElementById('lastTokens');
  const noKeyWarning = document.getElementById('noKeyWarning');
  const openSettingsBtn = document.getElementById('openSettingsBtn');

  const DAILY_TOKEN_LIMIT = 1000000; // 1,000,000 Tokens (Gemini Free Tier reference)
  const DAILY_REQUEST_LIMIT = 1500;  // 1,500 Requests per day

  let currentHost = '';
  let currentBlocklist = '';
  let isCurrentHostBlocked = false;

  // 1. Load sync settings
  chrome.storage.sync.get(
    {
      extensionEnabled: true,
      geminiApiKey: '',
      geminiModel: 'gemini-1.5-flash',
      promptMode: 'learner',
      blocklist: ''
    },
    (settings) => {
      currentBlocklist = settings.blocklist || '';

      // Master toggle
      extensionToggle.checked = settings.extensionEnabled !== false;
      updateStatusBadge(extensionToggle.checked);

      // Meta info
      activeModelName.textContent = settings.geminiModel || 'gemini-1.5-flash';

      const modeNames = {
        learner: 'ผู้เรียนภาษา',
        researcher: 'นักวิจัย',
        custom: 'กำหนดเอง'
      };
      activePromptMode.textContent = modeNames[settings.promptMode] || 'ผู้เรียนภาษา';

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

  // 2. Load token usage stats from local storage & render progress bars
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
      const tokensToday = isToday ? (stats.tokensToday || 0) : 0;
      const requestsToday = isToday ? (stats.requestsToday || 0) : 0;
      const lastTokens = stats.lastRequestTokens || 0;

      // Update Meta
      requestsTodayEl.textContent = `${requestsToday.toLocaleString()} / ${DAILY_REQUEST_LIMIT.toLocaleString()}`;

      // Update Token Progress Bar (หลอดพลัง Tokens)
      const tokenPct = Math.min(100, Math.round((tokensToday / DAILY_TOKEN_LIMIT) * 100));
      tokenPercentText.textContent = `${tokenPct}%`;
      tokenProgressBar.style.width = `${tokenPct}%`;
      tokensUsedDetail.textContent = `ใช้ไป: ${tokensToday.toLocaleString()} Tokens`;
      const remainTokens = Math.max(0, DAILY_TOKEN_LIMIT - tokensToday);
      tokensRemainDetail.textContent = `เหลือ: ${remainTokens.toLocaleString()} Tokens`;

      if (tokenPct >= 90) {
        tokenProgressBar.className = 'progress-bar-fill danger';
      } else if (tokenPct >= 75) {
        tokenProgressBar.className = 'progress-bar-fill warning';
      } else {
        tokenProgressBar.className = 'progress-bar-fill';
      }

      // Update Requests Progress Bar (หลอดพลัง คำขอ)
      const reqPct = Math.min(100, Math.round((requestsToday / DAILY_REQUEST_LIMIT) * 100));
      requestPercentText.textContent = `${reqPct}%`;
      requestProgressBar.style.width = `${reqPct}%`;
      requestsUsedDetail.textContent = `ใช้ไป: ${requestsToday.toLocaleString()} คำขอ`;
      const remainReqs = Math.max(0, DAILY_REQUEST_LIMIT - requestsToday);
      requestsRemainDetail.textContent = `เหลือ: ${remainReqs.toLocaleString()} คำขอ`;

      if (reqPct >= 90) {
        requestProgressBar.className = 'progress-bar-fill progress-bar-requests danger';
      } else if (reqPct >= 75) {
        requestProgressBar.className = 'progress-bar-fill progress-bar-requests warning';
      } else {
        requestProgressBar.className = 'progress-bar-fill progress-bar-requests';
      }

      lastTokensEl.textContent = `${lastTokens.toLocaleString()} Tokens`;
    }
  );

  // 3. Handle master toggle change
  extensionToggle.addEventListener('change', () => {
    const isEnabled = extensionToggle.checked;
    chrome.storage.sync.set({ extensionEnabled: isEnabled }, () => {
      updateStatusBadge(isEnabled);
    });
  });

  function updateStatusBadge(isEnabled) {
    if (isEnabled) {
      statusBadge.textContent = 'เปิดใช้งาน';
      statusBadge.className = 'badge badge-active';
    } else {
      statusBadge.textContent = 'ปิดการทำงาน';
      statusBadge.className = 'badge badge-paused';
    }
  }

  // 4. Check current tab domain & setup block/unblock button
  function checkCurrentTab(blocklistStr) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0] || !tabs[0].url) {
        currentDomainEl.textContent = '-';
        siteStateBadge.textContent = 'ไม่ระบุ';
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
          siteStateBadge.textContent = 'หน้าภายใน Chrome';
          siteStateBadge.className = 'site-state';
          toggleBlockBtn.disabled = true;
          toggleBlockText.textContent = 'ไม่สามารถบล็อกหน้านี้ได้';
          return;
        }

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
      siteStateBadge.textContent = '🚫 ปิดในเว็บนี้ (Blocklist)';
      siteStateBadge.className = 'site-state blocked';

      toggleBlockIcon.textContent = '✅';
      toggleBlockText.textContent = `ปลดบล็อก ${currentHost}`;
      toggleBlockBtn.className = 'btn btn-site-action btn-unblock';
    } else {
      siteStateBadge.textContent = '✅ ทำงานปกติ';
      siteStateBadge.className = 'site-state allowed';

      toggleBlockIcon.textContent = '🚫';
      toggleBlockText.textContent = `บล็อกเว็บไซต์นี้ (${currentHost})`;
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
      // Unblock: remove currentHost from blocklist
      lines = lines.filter(d => d !== currentHost && !currentHost.endsWith('.' + d));
    } else {
      // Block: add currentHost to blocklist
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

  // 5. Open Settings Page
  openSettingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
});
