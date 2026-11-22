// options.js - Settings logic with dynamic Gemini models discovery & prompt templates

document.addEventListener('DOMContentLoaded', () => {
  const geminiApiKeyInput = document.getElementById('geminiApiKey');
  const toggleKeyBtn = document.getElementById('toggleKeyBtn');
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

  const TEMPLATES = {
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
  };

  let currentCachedModels = [];

  // Toggle custom prompt visibility
  function updatePromptModeUI(mode) {
    if (mode === 'custom') {
      customPromptContainer.style.display = 'block';
      if (!customPromptTextarea.value.trim()) {
        customPromptTextarea.value = TEMPLATES.learner;
      }
    } else {
      customPromptContainer.style.display = 'none';
    }
  }

  promptModeSelect.addEventListener('change', () => {
    updatePromptModeUI(promptModeSelect.value);
  });

  loadLearnerTemplateBtn.addEventListener('click', () => {
    customPromptTextarea.value = TEMPLATES.learner;
  });

  loadResearcherTemplateBtn.addEventListener('click', () => {
    customPromptTextarea.value = TEMPLATES.researcher;
  });

  // Load saved options
  chrome.storage.sync.get(
    {
      geminiApiKey: '',
      geminiModel: 'gemini-1.5-flash',
      targetLang: 'th',
      blocklist: '',
      promptMode: 'learner',
      customPrompt: '',
      cachedModels: []
    },
    (items) => {
      geminiApiKeyInput.value = items.geminiApiKey || '';
      targetLangSelect.value = items.targetLang || 'th';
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

  // Toggle API key visibility
  toggleKeyBtn.addEventListener('click', () => {
    if (geminiApiKeyInput.type === 'password') {
      geminiApiKeyInput.type = 'text';
      toggleKeyBtn.textContent = '🔒';
    } else {
      geminiApiKeyInput.type = 'password';
      toggleKeyBtn.textContent = '👁️';
    }
  });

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

    // Determine which model to select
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
      modelsInfoText.innerHTML = `ตรวจพบ <strong>${models.length} โมเดล</strong> ที่พร้อมใช้งาน (คลิกที่ชื่อโมเดลเพื่อเลือกได้ทันที):`;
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
    const key = geminiApiKeyInput.value.trim();

    if (!key) {
      showTestResult('กรุณากรอก API Key ก่อนกดทดสอบ', 'error');
      return;
    }

    testKeyBtn.disabled = true;
    showTestResult('กำลังเชื่อมต่อและดึงรายชื่อโมเดล...', '');

    chrome.runtime.sendMessage(
      { action: 'TEST_API_KEY', apiKey: key },
      (response) => {
        testKeyBtn.disabled = false;
        if (response && response.success && response.data) {
          const { message, models } = response.data;
          currentCachedModels = models || [];

          populateModelsDropdown(currentCachedModels, geminiModelSelect.value);
          renderModelBadges(currentCachedModels, geminiModelSelect.value);

          showTestResult(`✅ ${message} พบทั้งหมด ${currentCachedModels.length} โมเดลที่พร้อมใช้งาน (อัปเดตตัวเลือกในดรอปดาวน์แล้ว)`, 'success');

          chrome.storage.sync.set({ cachedModels: currentCachedModels });
        } else {
          showTestResult(`❌ การทดสอบล้มเหลว: ${response?.error || 'เชื่อมต่อไม่ได้'}`, 'error');
        }
      }
    );
  });

  function showTestResult(msg, type) {
    testResult.textContent = msg;
    testResult.className = `test-result ${type}`;
  }

  // Save options
  saveBtn.addEventListener('click', () => {
    const geminiApiKey = geminiApiKeyInput.value.trim();
    const geminiModel = geminiModelSelect.value;
    const targetLang = targetLangSelect.value;
    const blocklist = blocklistTextarea.value.trim();
    const promptMode = promptModeSelect.value;
    const customPrompt = customPromptTextarea.value;

    saveBtn.disabled = true;

    chrome.storage.sync.set(
      {
        geminiApiKey,
        geminiModel,
        targetLang,
        blocklist,
        promptMode,
        customPrompt,
        cachedModels: currentCachedModels
      },
      () => {
        saveBtn.disabled = false;
        saveStatus.textContent = '✅ บันทึกการตั้งค่าเรียบร้อยแล้ว!';
        setTimeout(() => {
          saveStatus.textContent = '';
        }, 3000);
      }
    );
  });
});
