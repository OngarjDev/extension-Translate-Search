// i18n.js - Localization dictionary for Translate & AI Agent Search (Thai & English only)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TS_I18N = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const translations = {
    th: {
      // --- Popup Strings ---
      brandTitle: 'Translate & AI Agent',
      statusActive: 'เปิดใช้งาน',
      statusPaused: 'ปิดการทำงาน',
      switchTitle: 'เปิดการทำงานส่วนขยาย',
      switchDesc: 'คุมคำเพื่อแปล & กด Enter ให้ AI สำรวจ',
      quickConfigTitle: 'ปรับแต่งการทำงานด่วน',
      promptModeLabel: 'โหมดการวิเคราะห์',
      modeLearner: '🎓 ผู้เรียนภาษา',
      modeResearcher: '🔬 นักวิจัย',
      modeCustom: '⚙️ กำหนดเอง',
      modelLabel: 'โมเดล AI (Gemini)',
      siteLabel: 'เว็บไซต์ปัจจุบัน:',
      siteLoading: 'กำลังโหลด...',
      siteChecking: 'กำลังตรวจสอบ...',
      siteAllowed: '✅ เปิดใช้งานอยู่',
      siteBlocked: '🚫 ปิดใช้งานเฉพาะเว็บนี้',
      siteInternal: 'หน้าภายใน Chrome',
      siteUnspecified: 'ไม่ระบุ',
      btnBlockSite: 'ปิดใช้งานเฉพาะ {host}',
      btnUnblockSite: 'เปิดใช้งานเฉพาะ {host}',
      btnCannotBlock: 'ไม่สามารถบล็อกหน้านี้ได้',
      quotaTitle: 'หลอดพลัง Token & โควต้า (Gemini)',
      requestQuotaLabel: '📊 โควต้าคำขอ (1,500 ครั้ง/วัน)',
      requestsUsedDetail: 'ใช้ไป: {n} คำขอ',
      requestsRemainDetail: 'เหลือ: {n} คำขอ',
      tokenQuotaLabel: '🔋 หลอดพลัง Tokens วันนี้ (1,000,000)',
      tokensUsedDetail: 'ใช้ไป: {n} Tokens',
      tokensRemainDetail: 'เหลือ: {n} Tokens',
      lastTokenLabel: 'คำขอล่าสุด:',
      noKeyWarning: '⚠️ ยังไม่ได้ตั้งค่า Gemini API Key — โปรดใส่คีย์ในหน้าตั้งค่า',
      btnSettings: '⚙️ ตั้งค่าการใช้งานเพิ่มเติม (Settings)',
      btnDonate: '❤️ สนับสนุนผลงาน',

      // --- Options Page Strings ---
      optionsPageTitle: 'ตั้งค่า Translate & AI Agent Search',
      optionsHeaderTitle: 'Translate & AI Agent Search',
      optionsHeaderSubtitle: 'การตั้งค่าส่วนขยาย Google Chrome',
      sectionAiTitle: 'ตั้งค่า AI Agent (Google Gemini)',
      sectionAiDesc: 'ใช้สำหรับฟีเจอร์สำรวจความหมายเชิงลึกเมื่อคุมคำศัพท์แล้วกดปุ่ม <kbd>Enter</kbd>',
      apiKeyLabel: 'Google Gemini API Key',
      apiKeyPlaceholder: 'วาง API Key ที่นี่ (ขึ้นต้นด้วย AIzaSy...)',
      apiKeyPlaceholderEmpty: 'วาง API Key ที่นี่ (ขึ้นต้นด้วย AIzaSy...)',
      apiKeyPlaceholderConfigured: '•••••••••••••••••••••••••••••••• (API Key ถูกเข้ารหัสและซ่อนไว้เพื่อความปลอดภัย)',
      keyConfiguredBadge: '🔒 มีคีย์ที่เข้ารหัสและบันทึกแล้ว',
      keyConfiguredHint: 'คีย์ถูกเข้ารหัสและซ่อนไว้ในระบบเพื่อความปลอดภัย (ไม่แสดงค่าในช่องกรอก)',
      btnChangeKey: '✏️ เปลี่ยนคีย์',
      btnClearKey: '🗑️ ลบคีย์',
      keyClearedSuccess: 'ลบคีย์เดิมเรียบร้อยแล้ว สามารถกรอกคีย์ใหม่ได้ทันที',
      btnToggleKeyTitle: 'แสดง/ซ่อนคีย์',
      btnTestKey: '⚡ ทดสอบเชื่อมต่อ',
      apiKeyHelperPrefix: 'ยังไม่มี API Key? สามารถขอรับฟรีได้ที่ ',
      apiKeyHelperLink: 'Google AI Studio ↗',
      modelLabelOptions: 'โมเดล AI (Gemini Model)',
      modelOptFlash: 'Gemini 1.5 Flash (แนะนำ - รวดเร็ว ตอบสนองไว)',
      modelOptFlash2: 'Gemini 2.0 Flash (โมเดลเวอร์ชันใหม่ล่าสุด)',
      modelOptPro: 'Gemini 1.5 Pro (วิเคราะห์ลึก เหมาะกับการอ่านบทความยากๆ)',
      modelsInfoHelper: 'กดปุ่ม <strong>"⚡ ทดสอบเชื่อมต่อ"</strong> ด้านบนเพื่อดึงรายชื่อโมเดลทั้งหมดที่ API Key ของคุณใช้งานได้',
      modelsDiscoveredInfo: 'ตรวจพบ <strong>{count} โมเดล</strong> ที่พร้อมใช้งาน (คลิกที่ชื่อโมเดลเพื่อเลือกได้ทันที):',
      sectionPromptTitle: 'โหมดการวิเคราะห์ของ AI (Context Structure Mode)',
      sectionPromptDesc: 'เลือกรูปแบบที่ต้องการให้ Gemini ตอบเมื่อกด Enter เพื่อสำรวจคำศัพท์',
      promptModeSelectLabel: 'เลือกโหมดการทำงาน',
      promptModeLearner: '🎓 สำหรับผู้เรียนภาษา (วิเคราะห์รูปประโยค, หน้าที่ของคำ, คำศัพท์สำคัญ)',
      promptModeResearcher: '🔬 สำหรับนักวิจัย (เจาะลึกนิยามเชิงลึก, หลักการทำงาน, ขั้นตอน, สาขาที่พบบ่อย)',
      promptModeCustom: '⚙️ กำหนดโครงสร้าง Prompt เอง (Custom Prompt)',
      customPromptLabel: 'เทมเพลต Prompt ที่กำหนดเอง',
      btnLoadLearnerTemplate: '📋 ใช้แบบผู้เรียนภาษา',
      btnLoadResearcherTemplate: '📋 ใช้แบบนักวิจัย',
      customPromptPlaceholder: 'พิมพ์ Prompt ที่คุณต้องการ...',
      customPromptHelperTitle: '💡 ตัวแปรที่ระบบจะแทนที่ให้อัตโนมัติ:',
      customPromptVarText: '• <code>{text}</code> แทนคำหรือข้อความที่ผู้ใช้เลือก',
      customPromptVarContext: '• <code>{context}</code> แทนประโยคหรือข้อความแวดล้อมรอบข้างที่ตรวจพบบนหน้าเว็บ',
      customPromptVarTargetLang: '• <code>{targetLang}</code> แทนภาษาเป้าหมาย',
      customPromptVarHighlight: '• ใส่ <code>[[คำศัพท์]]</code> ในคำแนะนำเพื่อให้ AI ไฮไลต์คำศัพท์เป็นปุ่มสีน้ำเงินที่สามารถคลิกสำรวจต่อได้ทันที',
      sectionTransTitle: 'การแปลภาษา (Google Translate)',
      sectionTransDesc: 'แปลภาษาทันทีโดยอัตโนมัติเมื่อคุมคำศัพท์',
      targetLangLabel: 'ภาษาเป้าหมาย (Target Language)',
      targetLangTh: 'ภาษาไทย (Thai)',
      targetLangEn: 'English (อังกฤษ)',
      sectionBlocklistTitle: 'ปิดการทำงานบนบางเว็บไซต์ (Blocklist)',
      sectionBlocklistDesc: 'ระบุชื่อโดเมนเว็บไซต์ที่ไม่ต้องการให้ Extension แสดง Pop-up (พิมพ์บรรทัดละ 1 เว็บไซต์)',
      blocklistLabel: 'รายชื่อเว็บไซต์ที่ไม่ต้องการให้ทำงาน',
      blocklistPlaceholder: 'ตัวอย่าง:\nmail.google.com\ndocs.google.com\nyoutube.com',
      blocklistHelper: 'ระบบจะปิดการทำงานครอบคลุมทั้งโดเมนและ subdomain ของเว็บไซต์นั้นๆ',
      btnSave: '💾 บันทึกการตั้งค่า',
      saveSuccess: '✅ บันทึกการตั้งค่าเรียบร้อยแล้ว!',
      testKeyRequired: 'กรุณากรอก API Key ก่อนกดทดสอบ',
      testConnecting: 'กำลังเชื่อมต่อและดึงรายชื่อโมเดล...',
      testSuccess: '✅ {message} พบทั้งหมด {count} โมเดลที่พร้อมใช้งาน (อัปเดตตัวเลือกในดรอปดาวน์แล้ว)',
      testFailed: '❌ การทดสอบล้มเหลว: {error}',
      sectionDonateTitle: 'สนับสนุนผู้พัฒนา (Support Developer)',
      donateDesc: 'หากส่วนขยายนี้มีประโยชน์กับการเรียนรู้หรือการวิจัยของคุณ สามารถเลี้ยงกาแฟเป็นกำลังใจในการพัฒนาฟีเจอร์ใหม่ๆ ได้ที่ Ko-fi ครับ',
      btnDonateKofi: '❤️ เลี้ยงกาแฟผ่าน Ko-fi',

      // --- In-page Floating Popup Strings ---
      inpageGoogleTranslate: '🌐 Google Translate',
      inpageListen: 'ฟังการออกเสียง',
      inpageDeepExplore: 'สำรวจเชิงลึกด้วย AI',
      inpagePressEnter: 'กด Enter ↵',
      inpagePressEsc: 'กด Esc เพื่อปิด',
      inpageAiAnalyzing: 'AI กำลังวิเคราะห์บริบทและความหมาย...',
      inpageAiExploring: 'กำลังสำรวจความหมาย...',
      inpageMissingKeyTitle: '🔑 ยังไม่ได้ตั้งค่า Gemini API Key',
      inpageMissingKeyDesc: 'กรุณาใส่ API Key ในหน้าตั้งค่าเพื่อเปิดใช้งานฟีเจอร์ AI Agent',
      inpageOpenOptions: 'คลิกที่นี่เพื่อเปิดหน้า Options',
      inpageSideBadge: '💡 อธิบายในบริบทเดิม',
      inpageSideClose: 'ปิดหน้าต่างนี้ (Esc)',
      inpageSideAnalyzing: 'AI กำลังวิเคราะห์บทบาทในประโยค...',
      inpageTermTooltip: 'คลิกเพื่อแปลและสำรวจคำนี้',
      inpageTransPrefix: 'แปล: ',
      inpageNoTrans: 'ไม่พบคำแปล',
      inpageTransError: 'เกิดข้อผิดพลาดในการแปล: ',
      inpageAiError: 'เกิดข้อผิดพลาดในการเรียก AI: '
    },

    en: {
      // --- Popup Strings ---
      brandTitle: 'Translate & AI Agent',
      statusActive: 'Active',
      statusPaused: 'Disabled',
      switchTitle: 'Enable Extension',
      switchDesc: 'Select text to translate & press Enter for AI',
      quickConfigTitle: 'Quick Settings',
      promptModeLabel: 'Analysis Mode',
      modeLearner: '🎓 Language Learner',
      modeResearcher: '🔬 Researcher',
      modeCustom: '⚙️ Custom',
      modelLabel: 'AI Model (Gemini)',
      siteLabel: 'Current Site:',
      siteLoading: 'Loading...',
      siteChecking: 'Checking...',
      siteAllowed: '✅ Active',
      siteBlocked: '🚫 Disabled for this site',
      siteInternal: 'Chrome Internal Page',
      siteUnspecified: 'Unspecified',
      btnBlockSite: 'Disable for {host}',
      btnUnblockSite: 'Enable for {host}',
      btnCannotBlock: 'Cannot disable on this page',
      quotaTitle: 'Token & Quota Energy Bars (Gemini)',
      requestQuotaLabel: '📊 Daily Requests (1,500 / day)',
      requestsUsedDetail: 'Used: {n} requests',
      requestsRemainDetail: 'Left: {n} requests',
      tokenQuotaLabel: '🔋 Daily Tokens (1,000,000)',
      tokensUsedDetail: 'Used: {n} Tokens',
      tokensRemainDetail: 'Left: {n} Tokens',
      lastTokenLabel: 'Last Request:',
      noKeyWarning: '⚠️ Gemini API Key not set — please configure in settings',
      btnSettings: '⚙️ More Settings',
      btnDonate: '❤️ Support Project',

      // --- Options Page Strings ---
      optionsPageTitle: 'Settings - Translate & AI Agent Search',
      optionsHeaderTitle: 'Translate & AI Agent Search',
      optionsHeaderSubtitle: 'Google Chrome Extension Settings',
      sectionAiTitle: 'AI Agent Settings (Google Gemini)',
      sectionAiDesc: 'Used for in-depth exploration when selecting text and pressing <kbd>Enter</kbd>',
      apiKeyLabel: 'Google Gemini API Key',
      apiKeyPlaceholder: 'Paste API Key here (starts with AIzaSy...)',
      apiKeyPlaceholderEmpty: 'Paste API Key here (starts with AIzaSy...)',
      apiKeyPlaceholderConfigured: '•••••••••••••••••••••••••••••••• (API Key is encrypted and hidden for security)',
      keyConfiguredBadge: '🔒 Encrypted & Saved',
      keyConfiguredHint: 'Key is encrypted and securely stored (never shown in the input box)',
      btnChangeKey: '✏️ Change Key',
      btnClearKey: '🗑️ Clear Key',
      keyClearedSuccess: 'Saved key cleared. You can now enter a new key.',
      btnToggleKeyTitle: 'Show/hide key',
      btnTestKey: '⚡ Test Connection',
      apiKeyHelperPrefix: "Don't have an API Key? Get one for free at ",
      apiKeyHelperLink: 'Google AI Studio ↗',
      modelLabelOptions: 'AI Model (Gemini Model)',
      modelOptFlash: 'Gemini 1.5 Flash (Recommended - fast & responsive)',
      modelOptFlash2: 'Gemini 2.0 Flash (Latest version model)',
      modelOptPro: 'Gemini 1.5 Pro (Deep analysis, best for complex texts)',
      modelsInfoHelper: 'Click <strong>"⚡ Test Connection"</strong> above to discover all available models for your API Key',
      modelsDiscoveredInfo: 'Found <strong>{count} models</strong> available (click a model name to select):',
      sectionPromptTitle: 'AI Analysis Mode (Context Structure Mode)',
      sectionPromptDesc: 'Choose the response format for Gemini when pressing Enter to explore terms',
      promptModeSelectLabel: 'Select Analysis Mode',
      promptModeLearner: '🎓 Language Learner (Sentence structure, part of speech, key vocabulary)',
      promptModeResearcher: '🔬 Researcher (Deep definitions, working principles, workflows, domain fields)',
      promptModeCustom: '⚙️ Custom Prompt Structure',
      customPromptLabel: 'Custom Prompt Template',
      btnLoadLearnerTemplate: '📋 Use Learner Template',
      btnLoadResearcherTemplate: '📋 Use Researcher Template',
      customPromptPlaceholder: 'Type your custom prompt here...',
      customPromptHelperTitle: '💡 Variables automatically replaced by the system:',
      customPromptVarText: '• <code>{text}</code> The selected word or phrase',
      customPromptVarContext: '• <code>{context}</code> Surrounding sentence or context found on the page',
      customPromptVarTargetLang: '• <code>{targetLang}</code> Target language',
      customPromptVarHighlight: '• Wrap with <code>[[word]]</code> to let AI highlight vocabulary as clickable buttons',
      sectionTransTitle: 'Translation (Google Translate)',
      sectionTransDesc: 'Instantly translate text when selected',
      targetLangLabel: 'Target Language',
      targetLangTh: 'Thai (ภาษาไทย)',
      targetLangEn: 'English',
      sectionBlocklistTitle: 'Disable on Specific Websites (Blocklist)',
      sectionBlocklistDesc: 'Specify domain names where the extension popup should not appear (one per line)',
      blocklistLabel: 'Websites Blocklist',
      blocklistPlaceholder: 'Example:\nmail.google.com\ndocs.google.com\nyoutube.com',
      blocklistHelper: 'The extension will be disabled for both the domain and all its subdomains',
      btnSave: '💾 Save Settings',
      saveSuccess: '✅ Settings saved successfully!',
      testKeyRequired: 'Please enter an API Key before testing',
      testConnecting: 'Connecting and discovering models...',
      testSuccess: '✅ {message} Found {count} available models (dropdown updated)',
      testFailed: '❌ Test failed: {error}',
      sectionDonateTitle: 'Support Developer',
      donateDesc: 'If this extension helps your learning or research, feel free to buy me a coffee on Ko-fi to support future developments!',
      btnDonateKofi: '❤️ Buy me a coffee on Ko-fi',

      // --- In-page Floating Popup Strings ---
      inpageGoogleTranslate: '🌐 Google Translate',
      inpageListen: 'Listen pronunciation',
      inpageDeepExplore: 'Deep explore with AI',
      inpagePressEnter: 'Press Enter ↵',
      inpagePressEsc: 'Press Esc to close',
      inpageAiAnalyzing: 'AI is analyzing context & meaning...',
      inpageAiExploring: 'Analyzing meaning...',
      inpageMissingKeyTitle: '🔑 Gemini API Key Not Set',
      inpageMissingKeyDesc: 'Please enter your API Key in Settings to enable AI Agent features.',
      inpageOpenOptions: 'Click here to open Settings',
      inpageSideBadge: '💡 In-Context Explanation',
      inpageSideClose: 'Close (Esc)',
      inpageSideAnalyzing: 'AI analyzing role in sentence...',
      inpageTermTooltip: 'Click to translate and explore this term',
      inpageTransPrefix: 'Trans: ',
      inpageNoTrans: 'No translation found',
      inpageTransError: 'Translation error: ',
      inpageAiError: 'AI request error: '
    }
  };

  /**
   * Translate a key into target language ('th' or 'en')
   */
  function t(key, lang = 'th', params = {}) {
    const safeLang = (lang === 'en') ? 'en' : 'th';
    let text = (translations[safeLang] && translations[safeLang][key]) ||
               (translations.th && translations.th[key]) ||
               key;

    if (params && typeof params === 'object') {
      Object.keys(params).forEach((k) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), params[k]);
      });
    }
    return text;
  }

  /**
   * Automatically apply translations to DOM elements with data-i18n attributes
   */
  function applyI18n(lang = 'th', container = document) {
    const safeLang = (lang === 'en') ? 'en' : 'th';

    if (container === document && document.documentElement) {
      document.documentElement.lang = safeLang;
    }

    // Text / HTML content
    const elements = container.querySelectorAll('[data-i18n]');
    elements.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      const text = t(key, safeLang);
      if (text.includes('<') && text.includes('>')) {
        el.innerHTML = text;
      } else {
        el.textContent = text;
      }
    });

    // Placeholders
    const inputs = container.querySelectorAll('[data-i18n-placeholder]');
    inputs.forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.placeholder = t(key, safeLang);
      }
    });

    // Titles
    const titled = container.querySelectorAll('[data-i18n-title]');
    titled.forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) {
        el.title = t(key, safeLang);
      }
    });
  }

  return {
    translations,
    DEFAULT_LANG: 'th',
    t,
    applyI18n
  };
});
