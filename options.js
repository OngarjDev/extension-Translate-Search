// options.js - Settings logic with dynamic Gemini models discovery, prompt templates, AES-GCM encryption & i18n support

document.addEventListener('DOMContentLoaded', () => {
  const uiLangSelect = document.getElementById('uiLangSelect');
  const geminiApiKeyInput = document.getElementById('geminiApiKey');
  const keyStatusBadgeContainer = document.getElementById('keyStatusBadgeContainer');
  const changeKeyBtn = document.getElementById('changeKeyBtn');
  const clearKeyBtn = document.getElementById('clearKeyBtn');
  const keyConfiguredHint = document.getElementById('keyConfiguredHint');
  const testKeyBtn = document.getElementById('testKeyBtn');
  const testResult = document.getElementById('testResult');
  const geminiModelSelect = document.getElementById('geminiModel');
  const modelsInfoText = document.getElementById('modelsInfoText');
  const modelsBadgesContainer = document.getElementById('modelsBadgesContainer');
  
  // Prompt mode elements
  const promptModeSelect = document.getElementById('promptMode');
  const customPromptContainer = document.getElementById('customPromptContainer');
  const customPromptTextarea = document.getElementById('customPrompt');
  const loadLearnerTemplateBtn = document.getElementById('loadLearnerTemplateBtn');
  const loadResearcherTemplateBtn = document.getElementById('loadResearcherTemplateBtn');

  // Other settings
  const targetLangSelect = document.getElementById('targetLang');
  const blocklistTextarea = document.getElementById('blocklist');
  const saveBtn = document.getElementById('saveBtn');
  const saveStatus = document.getElementById('saveStatus');

  let currentLang = 'th';
  let currentCachedModels = [];
  let storedEncryptedKey = '';
  let hasStoredKey = false;

  const TEMPLATES = {
    th: {
      learner: `คุณคือ AI ผู้ช่วยเชี่ยวชาญด้านภาษาสำหรับผู้เรียน (Language Learning Assistant)
กรุณาวิเคราะห์คำหรือข้อความต่อไปนี้:

คำ/ข้อความที่เลือก: "{text}"
{context}
ภาษาที่ใช้ตอบ: ภาษาไทย

ข้อกำหนดสำคัญ:
- ห้ามมีคำเกริ่นนำหรือคำลงท้ายใดๆ (ห้ามพิมพ์ "นี่คือสรุป...", "สวัสดี...", ฯลฯ) ให้เริ่มที่ข้อ 1 ทันที
- ไม่เว้นบรรทัดว่างเยอะ ให้ใช้เครื่องหมาย "---" เพื่อคั่นแบ่งระหว่างข้อ
- ใช้ตัวหนังสือปกติ (ตัวบาง) สำหรับคำอธิบายเนื้อหา
- หากพบคำศัพท์ภาษาอังกฤษขั้นสูงหรือคำที่พบได้ไม่บ่อย (Uncommon / Advanced Vocabulary) ให้ใส่เครื่องหมาย [[คำศัพท์]] ครอบไว้เสมอ เช่น [[ubiquitous]], [[consequence]] เพื่อให้ผู้ใช้สามารถคลิกสำรวจต่อได้ทันที

โครงสร้างการวิเคราะห์:
1. 📌 **หน้าที่และความหมาย**: ระบุ Part of Speech และความหมายหลักที่ตรงกับบริบทนี้
---
2. 🔍 **วิเคราะห์รูปประโยคและบริบท**: วิเคราะห์ว่าประโยครอบๆ มีความเกี่ยวข้องและบ่งชี้ความหมายของคำที่เลือกอย่างไร
---
3. 💡 **ข้อสังเกตและคำสำคัญ**: อธิบาย Nuance / สำนวน / คำที่มีความหมายใกล้เคียง (อย่าลืมใส่ [[...]] ครอบคำศัพท์สำคัญ)
---
4. 📝 **ตัวอย่างประโยคจริง**: 1 ประโยคตัวอย่างที่พบได้บ่อยในชีวิตประจำวัน พร้อมคำแปลไทย`,

      researcher: `คุณคือ AI ผู้ช่วยวิจัยทางวิชาการ (Academic Research Assistant)
กรุณาวิเคราะห์และอธิบายคำ ข้อความ หรือแนวคิดต่อไปนี้ในเชิงลึกสำหรับนักวิจัย (Researcher):

คำ/แนวคิดที่เลือก: "{text}"
{context}
ภาษาที่ใช้ตอบ: ภาษาไทย

ข้อกำหนดสำคัญ:
- ห้ามมีคำเกริ่นนำหรือคำลงท้ายใดๆ (ห้ามพิมพ์ "นี่คือสรุป...", "สวัสดี...", ฯลฯ) ให้เริ่มที่ข้อ 1 ทันที
- ไม่เว้นบรรทัดว่างเยอะ ให้ใช้เครื่องหมาย "---" เพื่อคั่นแบ่งระหว่างข้อ
- ใช้ตัวหนังสือปกติ (ตัวบาง) สำหรับคำอธิบายเนื้อหา
- หากพบศัพท์เทคนิคเฉพาะทางหรือคำวิชาการขั้นสูง (Technical / Domain Terms) ให้ใส่เครื่องหมาย [[คำศัพท์]] ครอบไว้เสมอ เช่น [[methodology]], [[heterogeneity]] เพื่อให้ผู้ใช้สามารถคลิกสำรวจต่อได้ทันที

โครงสร้างการวิเคราะห์:
1. 🔬 **นิยามเชิงลึกและหลักการทำงาน**: นิยามทางวิชาการ ทฤษฎี และกลไกหรือกระบวนการทำงานของแนวคิดนี้
---
2. 🔍 **วิเคราะห์บริบทในงานวิจัย**: วิเคราะห์รูปประโยคและความสัมพันธ์ระหว่างคำที่เลือกกับบริบทแวดล้อมที่พบในเชิงวิชาการ
---
3. 📚 **ขอบเขตและสาขาที่พบบ่อย**: ระบุเพียง 2-3 สาขาวิจัยหลักเท่านั้น (เช่น AI, Biomedical) พร้อมขั้นตอนหรือบริบทสั้นๆ
---
4. 📝 **ตัวอย่างการนำไปใช้ในงานวิจัย**: ตัวอย่างประโยคหรือกรณีศึกษาเชิงวิชาการ พร้อมคำแปลไทย`
    },

    en: {
      learner: `You are an expert AI Language Learning Assistant.
Analyze the following selected word or phrase in depth for a language learner:

Selected word/phrase: "{text}"
{context}
Target Output Language: English

CRITICAL RULES:
- The entire output MUST be written strictly in English.
- DO NOT use any Thai language or Thai characters anywhere in the response.
- DO NOT output any greetings, introductory pleasantries, or concluding remarks. Start directly with item 1.
- Do not leave empty lines; use "---" dividers to separate sections.
- Use normal/regular font weight for standard descriptions.
- When you mention advanced, uncommon, or academic vocabulary in the explanation, wrap each term in double brackets [[term]], e.g. [[ubiquitous]], [[consequence]], so the reader can click to explore it.

ANALYSIS STRUCTURE:
1. 📌 **Part of Speech & Contextual Meaning**: State the part of speech and primary meaning fitting this specific context.
---
2. 🔍 **Sentence & Context Analysis**: Analyze how the surrounding sentence connects to and clarifies the meaning of the selected word.
---
3. 💡 **Nuances & Key Vocabulary**: Explain nuances, collocations, or common idioms (remember to wrap key/advanced vocabulary in [[...]]).
---
4. 📝 **Real Example Sentence**: 1 practical everyday example sentence.`,

      researcher: `You are an expert Academic Research Assistant.
Analyze and explain the following term, phrase, or concept in depth for a Researcher:

Selected term/concept: "{text}"
{context}
Target Output Language: English

CRITICAL RULES:
- The entire output MUST be written strictly in English.
- DO NOT use any Thai language or Thai characters anywhere in the response.
- DO NOT output any greetings, introductory remarks, or concluding filler. Start directly with item 1.
- Do not leave empty lines; use "---" dividers to separate sections.
- Use normal/regular font weight for standard descriptions.
- When you mention specialized technical terms or advanced academic concepts in the explanation, wrap each in double brackets [[term]], e.g. [[methodology]], [[heterogeneity]], so the reader can click to explore it.

ANALYSIS STRUCTURE:
1. 🔬 **In-Depth Definition & Mechanics**: Academic definition, underlying theory, and operational mechanisms or processes.
---
2. 🔍 **Academic Context Analysis**: Analyze the sentence structure and relationship between the selected term and its surrounding academic context.
---
3. 📚 **Common Research Fields**: Strictly list only 2-3 primary research fields (e.g. AI, Biomedical) with brief operational context.
---
4. 📝 **Research Application Example**: 1 academic sentence or case study example.`
    }
  };

  function t(key, params) {
    if (window.TS_I18N && typeof window.TS_I18N.t === 'function') {
      return window.TS_I18N.t(key, currentLang, params);
    }
    return key;
  }

  function applyLanguage(lang) {
    currentLang = (lang === 'en') ? 'en' : 'th';
    if (uiLangSelect) {
      uiLangSelect.value = currentLang;
    }
    if (window.TS_I18N && typeof window.TS_I18N.applyI18n === 'function') {
      window.TS_I18N.applyI18n(currentLang);
    }

    if (currentCachedModels.length > 0 && modelsInfoText) {
      modelsInfoText.innerHTML = t('modelsDiscoveredInfo', { count: currentCachedModels.length });
    }

    updateKeyStatusUI();
  }

  function updateKeyStatusUI() {
    if (hasStoredKey) {
      geminiApiKeyInput.value = '';
      geminiApiKeyInput.placeholder = t('apiKeyPlaceholderConfigured');
      geminiApiKeyInput.disabled = true;
      if (keyStatusBadgeContainer) keyStatusBadgeContainer.style.display = 'inline-flex';
      if (changeKeyBtn) changeKeyBtn.style.display = 'inline-block';
      if (clearKeyBtn) clearKeyBtn.style.display = 'inline-block';
      if (keyConfiguredHint) keyConfiguredHint.style.display = 'block';
    } else {
      geminiApiKeyInput.placeholder = t('apiKeyPlaceholderEmpty');
      geminiApiKeyInput.disabled = false;
      if (keyStatusBadgeContainer) keyStatusBadgeContainer.style.display = 'none';
      if (changeKeyBtn) changeKeyBtn.style.display = 'none';
      if (clearKeyBtn) clearKeyBtn.style.display = 'none';
      if (keyConfiguredHint) keyConfiguredHint.style.display = 'none';
    }
  }

  if (uiLangSelect) {
    uiLangSelect.addEventListener('change', () => {
      const selectedLang = uiLangSelect.value;
      chrome.storage.sync.set({ uiLang: selectedLang }, () => {
        applyLanguage(selectedLang);
      });
    });
  }

  // Change key button: unlocks input to enter a new key
  if (changeKeyBtn) {
    changeKeyBtn.addEventListener('click', () => {
      geminiApiKeyInput.disabled = false;
      geminiApiKeyInput.placeholder = t('apiKeyPlaceholderEmpty');
      geminiApiKeyInput.value = '';
      geminiApiKeyInput.focus();
      changeKeyBtn.style.display = 'none';
      if (keyConfiguredHint) keyConfiguredHint.style.display = 'none';
    });
  }

  // Clear key button: removes saved key from storage
  if (clearKeyBtn) {
    clearKeyBtn.addEventListener('click', () => {
      storedEncryptedKey = '';
      hasStoredKey = false;
      geminiApiKeyInput.value = '';
      chrome.storage.sync.set({ geminiApiKey: '' }, () => {
        updateKeyStatusUI();
        showTestResult(t('keyClearedSuccess'), 'success');
      });
    });
  }

  // Toggle custom prompt visibility
  function updatePromptModeUI(mode) {
    if (mode === 'custom') {
      customPromptContainer.style.display = 'block';
      if (!customPromptTextarea.value.trim()) {
        const langTemplates = TEMPLATES[currentLang] || TEMPLATES.th;
        customPromptTextarea.value = langTemplates.learner;
      }
    } else {
      customPromptContainer.style.display = 'none';
    }
  }

  promptModeSelect.addEventListener('change', () => {
    updatePromptModeUI(promptModeSelect.value);
  });

  loadLearnerTemplateBtn.addEventListener('click', () => {
    const langTemplates = TEMPLATES[currentLang] || TEMPLATES.th;
    customPromptTextarea.value = langTemplates.learner;
  });

  loadResearcherTemplateBtn.addEventListener('click', () => {
    const langTemplates = TEMPLATES[currentLang] || TEMPLATES.th;
    customPromptTextarea.value = langTemplates.researcher;
  });

  // Load saved options
  chrome.storage.sync.get(
    {
      uiLang: 'th',
      geminiApiKey: '',
      geminiModel: 'gemini-1.5-flash',
      targetLang: 'th',
      blocklist: '',
      promptMode: 'learner',
      customPrompt: '',
      cachedModels: []
    },
    async (items) => {
      currentLang = items.uiLang || 'th';
      applyLanguage(currentLang);

      // Secure API Key Handling
      if (items.geminiApiKey && items.geminiApiKey.trim()) {
        // Automatically encrypt plain text keys if legacy unencrypted
        if (typeof TS_CRYPTO !== 'undefined' && !TS_CRYPTO.isEncrypted(items.geminiApiKey)) {
          storedEncryptedKey = await TS_CRYPTO.encrypt(items.geminiApiKey);
          chrome.storage.sync.set({ geminiApiKey: storedEncryptedKey });
        } else {
          storedEncryptedKey = items.geminiApiKey.trim();
        }
        hasStoredKey = true;
      } else {
        storedEncryptedKey = '';
        hasStoredKey = false;
      }

      updateKeyStatusUI();

      targetLangSelect.value = (items.targetLang === 'en') ? 'en' : 'th';
      blocklistTextarea.value = items.blocklist || '';
      promptModeSelect.value = items.promptMode || 'learner';
      customPromptTextarea.value = items.customPrompt || '';

      updatePromptModeUI(promptModeSelect.value);

      if (Array.isArray(items.cachedModels) && items.cachedModels.length > 0) {
        currentCachedModels = items.cachedModels;
        populateModelsDropdown(currentCachedModels, items.geminiModel);
        renderModelBadges(currentCachedModels, items.geminiModel);
      } else {
        geminiModelSelect.value = items.geminiModel || 'gemini-1.5-flash';
      }
    }
  );

  // Populate models dropdown
  function populateModelsDropdown(models, selectedId) {
    if (!models || models.length === 0) return;

    geminiModelSelect.innerHTML = '';
    models.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.displayName || m.id} (${m.id})`;
      geminiModelSelect.appendChild(opt);
    });

    const match = models.find(m => m.id === selectedId);
    if (match) {
      geminiModelSelect.value = selectedId;
    } else {
      geminiModelSelect.value = models[0].id;
    }
  }

  // Render clickable badges for available models
  function renderModelBadges(models, activeId) {
    if (!models || models.length === 0) {
      modelsBadgesContainer.innerHTML = '';
      return;
    }

    modelsBadgesContainer.innerHTML = '';
    models.forEach((m) => {
      const badge = document.createElement('span');
      badge.className = `model-badge ${m.id === activeId ? 'active' : ''}`;
      badge.textContent = m.id;
      badge.title = m.description || m.displayName || m.id;

      badge.addEventListener('click', () => {
        geminiModelSelect.value = m.id;
        updateActiveBadge(m.id);
      });

      modelsBadgesContainer.appendChild(badge);
    });

    if (modelsInfoText) {
      modelsInfoText.innerHTML = t('modelsDiscoveredInfo', { count: models.length });
    }
  }

  function updateActiveBadge(activeId) {
    const badges = modelsBadgesContainer.querySelectorAll('.model-badge');
    badges.forEach((b) => {
      if (b.textContent === activeId) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
  }

  geminiModelSelect.addEventListener('change', () => {
    updateActiveBadge(geminiModelSelect.value);
  });

  // Test API Key and discover available models
  testKeyBtn.addEventListener('click', () => {
    const rawInputKey = geminiApiKeyInput.value.trim();

    // If input is empty and we don't have a stored key
    if (!rawInputKey && !hasStoredKey) {
      showTestResult(t('testKeyRequired'), 'error');
      return;
    }

    testKeyBtn.disabled = true;
    showTestResult(t('testConnecting'), '');

    // Pass input key if user typed one; otherwise pass empty string so background tests stored decrypted key
    chrome.runtime.sendMessage(
      { action: 'TEST_API_KEY', apiKey: rawInputKey || '' },
      (response) => {
        testKeyBtn.disabled = false;
        if (response && response.success && response.data) {
          const { message, models } = response.data;
          currentCachedModels = models || [];

          populateModelsDropdown(currentCachedModels, geminiModelSelect.value);
          renderModelBadges(currentCachedModels, geminiModelSelect.value);

          showTestResult(t('testSuccess', { message: message || '', count: currentCachedModels.length }), 'success');

          chrome.storage.sync.set({ cachedModels: currentCachedModels });
        } else {
          showTestResult(t('testFailed', { error: response?.error || 'Cannot connect' }), 'error');
        }
      }
    );
  });

  function showTestResult(msg, type) {
    testResult.textContent = msg;
    testResult.className = `test-result ${type}`;
  }

  // Save options with AES-GCM encryption for API Key
  saveBtn.addEventListener('click', async () => {
    const rawInputKey = geminiApiKeyInput.value.trim();
    const geminiModel = geminiModelSelect.value;
    const targetLang = targetLangSelect.value;
    const blocklist = blocklistTextarea.value.trim();
    const promptMode = promptModeSelect.value;
    const customPrompt = customPromptTextarea.value;

    saveBtn.disabled = true;

    let finalApiKey = storedEncryptedKey;

    // If user provided a new key in the input field, encrypt it
    if (rawInputKey) {
      if (typeof TS_CRYPTO !== 'undefined') {
        finalApiKey = await TS_CRYPTO.encrypt(rawInputKey);
      } else {
        finalApiKey = rawInputKey;
      }
      storedEncryptedKey = finalApiKey;
      hasStoredKey = true;
    }

    chrome.storage.sync.set(
      {
        geminiApiKey: finalApiKey,
        geminiModel,
        targetLang,
        blocklist,
        promptMode,
        customPrompt,
        cachedModels: currentCachedModels
      },
      () => {
        saveBtn.disabled = false;
        // WIPE input value immediately so it never stays in the DOM
        geminiApiKeyInput.value = '';
        updateKeyStatusUI();

        saveStatus.textContent = t('saveSuccess');
        setTimeout(() => {
          saveStatus.textContent = '';
        }, 3000);
      }
    );
  });

  // Listen for storage changes from other pages (e.g. popup)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.uiLang && changes.uiLang.newValue !== currentLang) {
      applyLanguage(changes.uiLang.newValue);
    }
  });
});
