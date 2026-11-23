// background.js - Service Worker for Translate & AI Agent Search
importScripts('crypto.js');

// Target language display names for Thai & English
const TARGET_LANG_MAP = {
  th: 'ภาษาไทย (Thai)',
  en: 'English'
};

// Preset Prompts for different Context Structures
const PROMPTS = {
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
4. 📝 **ตัวอย่างการนำไปใช้ในงานวิจัย**: ตัวอย่างประโยคหรือกรณีศึกษาเชิงวิชาการ พร้อมคำแปลไทย`,

  custom: `คุณคือ AI ผู้ช่วยเชี่ยวชาญด้านภาษา
กรุณาวิเคราะห์ข้อความต่อไปนี้:

คำ/ข้อความที่เลือก: "{text}"
{context}
ภาษาที่ใช้ตอบ: ภาษาไทย

ข้อกำหนด:
- ห้ามมีคำทักทายหรือเกริ่นนำ ให้เริ่มเนื้อหาทันที
- ไม่เว้นบรรทัดเยอะ ใช้ "---" แบ่งข้อ
- คำสำคัญที่น่าสนใจให้ครอบด้วย [[คำศัพท์]] เพื่อให้คลิกได้

1. 📌 **ความหมายหลัก**: [อธิบายความหมาย]
---
2. 🔍 **วิเคราะห์รูปประโยค**: [วิเคราะห์ประโยคแวดล้อม]
---
3. 📝 **ตัวอย่างประโยค**: [ตัวอย่างประโยค]`
};

// Default settings
const DEFAULT_SETTINGS = {
  geminiApiKey: '',
  targetLang: 'th',
  uiLang: 'th',
  geminiModel: 'gemini-1.5-flash',
  blocklist: '',
  promptMode: 'learner', // 'learner' | 'researcher' | 'custom'
  customPrompt: '',
  extensionEnabled: true
};

// Listen for messages from content scripts or options page
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'TRANSLATE') {
    handleTranslation(request.text, request.targetLang)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // Keep message channel open for async response
  }

  if (request.action === 'EXPLORE_AI') {
    handleGeminiExplore(request.text, request.contextSentence, request.targetLang)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (request.action === 'EXPLORE_SUB_TERM') {
    handleGeminiSubTermExplore(request.term, request.parentWord, request.contextSentence, request.targetLang)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (request.action === 'TEST_API_KEY') {
    testGeminiApiKey(request.apiKey, request.model)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (request.action === 'OPEN_OPTIONS') {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage(() => {
        if (chrome.runtime.lastError) {
          chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
        }
      });
    } else {
      chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
    }
    sendResponse({ success: true });
    return true;
  }
});

/**
 * Quick translation using Google Translate endpoint
 */
async function handleTranslation(text, targetLang = 'th') {
  if (!text || !text.trim()) {
    throw new Error('No text provided');
  }

  const cleanText = text.trim();
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&dt=bd&q=${encodeURIComponent(cleanText)}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Google Translate error: HTTP ${response.status}`);
  }

  const data = await response.json();
  let translatedText = '';
  let detectedLang = 'auto';

  // data[0] contains translated segments
  if (Array.isArray(data[0])) {
    translatedText = data[0].map(item => item[0]).filter(Boolean).join('');
  }

  if (data[2]) {
    detectedLang = data[2];
  }

  // Dictionary / Part of speech alternatives if available (data[1])
  const dictDetails = [];
  if (Array.isArray(data[1])) {
    data[1].forEach(dictItem => {
      const pos = dictItem[0]; // noun, verb, adjective etc.
      const terms = dictItem[1]; // array of words
      if (pos && Array.isArray(terms)) {
        dictDetails.push({
          pos: pos,
          terms: terms.slice(0, 4)
        });
      }
    });
  }

  return {
    original: cleanText,
    translation: translatedText,
    detectedLang: detectedLang,
    dictionary: dictDetails
  };
}

/**
 * AI Deep Search & Exploration using Gemini API
 */
async function handleGeminiExplore(text, contextSentence = '', targetLang = 'th') {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  let apiKey = settings.geminiApiKey ? settings.geminiApiKey.trim() : '';
  if (apiKey && typeof TS_CRYPTO !== 'undefined') {
    apiKey = await TS_CRYPTO.decrypt(apiKey);
  }

  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }

  const rawModel = settings.geminiModel || 'gemini-1.5-flash';
  const cleanModel = rawModel.replace(/^models\//, '');
  const cleanText = text.trim();
  const effectiveLang = targetLang || settings.targetLang || 'th';
  const promptMode = settings.promptMode || 'learner';

  let prompt = '';

  if (effectiveLang === 'th') {
    // 100% UNTOUCHED Thai Baseline Prompt Structure
    let template = PROMPTS[promptMode] || PROMPTS.learner;
    if (promptMode === 'custom' && settings.customPrompt && settings.customPrompt.trim()) {
      template = settings.customPrompt.trim();
    }
    const contextPart = contextSentence && contextSentence.trim()
      ? `บริบทประโยคที่พบ: "${contextSentence.trim()}"`
      : 'บริบทประโยคที่พบ: (ไม่พบบริบทแวดล้อมรอบข้าง)';

    prompt = template
      .replace(/\{text\}/g, cleanText)
      .replace(/\{context\}/g, contextPart)
      .replace(/\{targetLang\}/g, 'th');
  } else {
    // Multi-Language Target Prompt Generation (Pure target language output, zero Thai leak)
    const langName = TARGET_LANG_MAP[effectiveLang] || effectiveLang;

    if (promptMode === 'researcher') {
      const contextPart = contextSentence && contextSentence.trim()
        ? `Academic Sentence Context: "${contextSentence.trim()}"`
        : 'Academic Sentence Context: (No surrounding sentence context)';

      prompt = `You are an expert Academic Research Assistant.
Analyze and explain the following term, phrase, or concept in depth for a Researcher:

Selected term/concept: "${cleanText}"
${contextPart}
Target Output Language: ${langName}

CRITICAL RULES:
- The entire output MUST be written strictly in ${langName}.
- DO NOT use any Thai language or Thai characters anywhere in the response.
- DO NOT output any greetings, introductory remarks, or concluding filler. Start directly with item 1.
- Do not leave empty lines; use "---" dividers to separate sections.
- Use normal/regular font weight for standard descriptions.
- When you mention specialized technical terms or advanced academic concepts in the explanation, wrap each in double brackets [[term]], e.g. [[methodology]], [[heterogeneity]], so the reader can click to explore it.

ANALYSIS STRUCTURE (Translate all section titles naturally into ${langName}):
1. 🔬 **In-Depth Definition & Mechanics**: Academic definition, underlying theory, and operational mechanisms or processes.
---
2. 🔍 **Academic Context Analysis**: Analyze the sentence structure and relationship between the selected term and its surrounding academic context.
---
3. 📚 **Common Research Fields**: Strictly list only 2-3 primary research fields (e.g. AI, Biomedical) with brief operational context.
---
4. 📝 **Research Application Example**: 1 academic sentence or case study example, followed by its natural translation in ${langName}.`;

    } else if (promptMode === 'custom' && settings.customPrompt && settings.customPrompt.trim()) {
      const contextPart = contextSentence && contextSentence.trim()
        ? `Context: "${contextSentence.trim()}"`
        : 'Context: (No surrounding context)';

      prompt = settings.customPrompt.trim()
        .replace(/\{text\}/g, cleanText)
        .replace(/\{context\}/g, contextPart)
        .replace(/\{targetLang\}/g, effectiveLang);

      prompt += `\n\n[CRITICAL TARGET LANGUAGE DIRECTIVE]:
Generate the entire response strictly in ${langName}. DO NOT use Thai. Translate all titles and explanations into ${langName}. Keep '---' dividers and [[term]] brackets.`;

    } else {
      // Default: learner mode
      const contextPart = contextSentence && contextSentence.trim()
        ? `Surrounding Sentence Context: "${contextSentence.trim()}"`
        : 'Surrounding Sentence Context: (No surrounding sentence context)';

      prompt = `You are an expert AI Language Learning Assistant.
Analyze the following selected word or phrase in depth for a language learner:

Selected word/phrase: "${cleanText}"
${contextPart}
Target Output Language: ${langName}

CRITICAL RULES:
- The entire output MUST be written strictly in ${langName}.
- DO NOT use any Thai language or Thai characters anywhere in the response.
- DO NOT output any greetings, introductory pleasantries, or concluding remarks. Start directly with item 1.
- Do not leave empty lines; use "---" dividers to separate sections.
- Use normal/regular font weight for standard descriptions.
- When you mention advanced, uncommon, or academic vocabulary in the explanation, wrap each term in double brackets [[term]], e.g. [[ubiquitous]], [[consequence]], so the reader can click to explore it.

ANALYSIS STRUCTURE (Translate all section titles naturally into ${langName}):
1. 📌 **Part of Speech & Contextual Meaning**: State the part of speech and primary meaning fitting this specific context.
---
2. 🔍 **Sentence & Context Analysis**: Analyze how the surrounding sentence connects to and clarifies the meaning of the selected word.
---
3. 💡 **Nuances & Key Vocabulary**: Explain nuances, collocations, or common idioms (remember to wrap key/advanced vocabulary in [[...]]).
---
4. 📝 **Real Example Sentence**: 1 practical everyday example sentence, followed by its natural translation in ${langName}.`;
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 800
    }
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson.error && errJson.error.message) {
        errorDetail = errJson.error.message;
      }
    } catch (_) {}
    throw new Error(`Gemini API Error: ${errorDetail}`);
  }

  const resultData = await response.json();
  if (resultData.usageMetadata) {
    recordTokenUsage(resultData.usageMetadata).catch(() => {});
  }
  const candidate = resultData.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!candidate) {
    throw new Error('Gemini API ไม่ได้ส่งเนื้อหากลับมา');
  }

  return {
    rawMarkdown: candidate
  };
}

/**
 * Record token usage stats into storage
 */
async function recordTokenUsage(usageMetadata) {
  if (!usageMetadata) return;
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const data = await chrome.storage.local.get({
    tokenStats: {
      todayDate: todayStr,
      tokensToday: 0,
      promptTokensToday: 0,
      candidatesTokensToday: 0,
      lastRequestTokens: 0,
      totalAllTimeTokens: 0,
      requestsToday: 0
    }
  });

  const stats = data.tokenStats;
  if (stats.todayDate !== todayStr) {
    stats.todayDate = todayStr;
    stats.tokensToday = 0;
    stats.promptTokensToday = 0;
    stats.candidatesTokensToday = 0;
    stats.requestsToday = 0;
  }

  const promptTokens = usageMetadata.promptTokenCount || 0;
  const candTokens = usageMetadata.candidatesTokenCount || 0;
  const totalTokens = usageMetadata.totalTokenCount || (promptTokens + candTokens);

  stats.tokensToday += totalTokens;
  stats.promptTokensToday += promptTokens;
  stats.candidatesTokensToday += candTokens;
  stats.lastRequestTokens = totalTokens;
  stats.totalAllTimeTokens = (stats.totalAllTimeTokens || 0) + totalTokens;
  stats.requestsToday = (stats.requestsToday || 0) + 1;

  await chrome.storage.local.set({ tokenStats: stats });
}

/**
 * In-Context Side Popup: Ultra-concise exploration for clicked uncommon terms
 */
async function handleGeminiSubTermExplore(term, parentWord = '', contextSentence = '', targetLang = 'th') {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  let apiKey = settings.geminiApiKey ? settings.geminiApiKey.trim() : '';
  if (apiKey && typeof TS_CRYPTO !== 'undefined') {
    apiKey = await TS_CRYPTO.decrypt(apiKey);
  }

  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }

  const rawModel = settings.geminiModel || 'gemini-1.5-flash';
  const cleanModel = rawModel.replace(/^models\//, '');
  const cleanTerm = term.trim();

  const effectiveLang = targetLang || settings.targetLang || 'th';

  let prompt = '';

  if (effectiveLang === 'th') {
    // 100% UNTOUCHED Thai Baseline Prompt
    prompt = `คุณคือ AI ผู้ช่วยอธิบายคำศัพท์ในบริบท (In-Context Word Clarifier)
กรุณาอธิบายคำศัพท์ต่อไปนี้ให้ "กระชับ สั้น ตรงประเด็น และเข้าใจง่ายที่สุด" เพื่อให้ผู้อ่านเข้าใจความหมายของคำนี้ในประโยคเดิมที่กำลังอ่าน:

คำศัพท์ที่ต้องการให้อธิบาย: "${cleanTerm}"
${parentWord ? `คำหลักเดิมที่วิเคราะห์: "${parentWord.trim()}"` : ''}
${contextSentence ? `ประโยคเดิมที่พบ: "${contextSentence.trim()}"` : ''}
ภาษาที่ตอบ: ภาษาไทย

ข้อกำหนด:
- ห้ามมีคำทักทายหรือคำเกริ่นใดๆ ให้ตอบเนื้อหาทันที
- สั้นกระชับ ไม่เกิน 3-4 บรรทัด
- ใช้ตัวหนังสือปกติ (ตัวบาง) แบ่งข้อด้วย ---
- อธิบายความหมายของคำนี้ตามบทบาทในประโยคเดิม เพื่อให้เข้าใจความหมายของประโยคเดิมได้ชัดเจนที่สุด

โครงสร้างการตอบ:
• **ความหมายในบริบทนี้**: [คำอธิบายสั้นๆ เข้าใจง่าย]
• **บทบาทในประโยคเดิม**: [อธิบายสั้นๆ ว่าคำนี้สัมพันธ์กับประโยคเดิมอย่างไร]
• **คำเทียบเคียงที่เข้าใจง่าย (Synonym)**: [คำง่ายๆ 1-2 คำ]`;
  } else {
    // Pure Target Language Prompt (Zero Thai leak)
    const langName = TARGET_LANG_MAP[effectiveLang] || effectiveLang;
    prompt = `You are an AI In-Context Word Clarifier.
Explain the following term concisely, directly, and clearly so the reader understands its meaning within the original sentence:

Term to explain: "${cleanTerm}"
${parentWord ? `Original Main Word Analyzed: "${parentWord.trim()}"` : ''}
${contextSentence ? `Original Sentence Context: "${contextSentence.trim()}"` : ''}
Target Output Language: ${langName}

CRITICAL REQUIREMENTS:
- Output strictly in ${langName}. DO NOT use any Thai language or Thai characters.
- No greetings or introductory filler. Start directly with the bullet points.
- Ultra-concise, within 3-4 lines total.
- Use normal/regular font weight.

RESPONSE STRUCTURE (Translate all headings into ${langName}):
• **Meaning in this context**: [Short, clear explanation in ${langName}]
• **Role in original sentence**: [Briefly explain how this word connects to the original sentence context in ${langName}]
• **Easy Synonyms**: [1-2 simple equivalent words in ${langName}]`;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 350
    }
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson.error && errJson.error.message) {
        errorDetail = errJson.error.message;
      }
    } catch (_) {}
    throw new Error(`Gemini API Error: ${errorDetail}`);
  }

  const resultData = await response.json();
  if (resultData.usageMetadata) {
    recordTokenUsage(resultData.usageMetadata).catch(() => {});
  }
  const candidate = resultData.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!candidate) {
    throw new Error('Gemini API ไม่ได้ส่งเนื้อหากลับมา');
  }

  return {
    rawMarkdown: candidate
  };
}

/**
 * Test Gemini API Key connectivity and fetch available models
 */
async function testGeminiApiKey(apiKey) {
  let keyToTest = apiKey ? apiKey.trim() : '';

  if (!keyToTest) {
    const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
    keyToTest = settings.geminiApiKey ? settings.geminiApiKey.trim() : '';
    if (keyToTest && typeof TS_CRYPTO !== 'undefined') {
      keyToTest = await TS_CRYPTO.decrypt(keyToTest);
    }
  } else if (typeof TS_CRYPTO !== 'undefined' && TS_CRYPTO.isEncrypted(keyToTest)) {
    keyToTest = await TS_CRYPTO.decrypt(keyToTest);
  }

  if (!keyToTest) {
    throw new Error('กรุณากรอก API Key ก่อนทดสอบ');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(keyToTest)}`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    let errorMsg = `HTTP ${response.status}`;
    try {
      const err = await response.json();
      if (err.error && err.error.message) errorMsg = err.error.message;
    } catch (_) {}
    throw new Error(errorMsg);
  }

  const data = await response.json();
  const allModels = data.models || [];

  // Filter models supporting generateContent
  const supported = allModels.filter(m =>
    Array.isArray(m.supportedGenerationMethods) &&
    m.supportedGenerationMethods.includes('generateContent')
  );

  if (supported.length === 0) {
    throw new Error('ไม่พบโมเดลที่รองรับ generateContent ใน API Key นี้');
  }

  // Format and sort: Flash models first, then Pro
  const formatted = supported.map(m => {
    const id = m.name.replace(/^models\//, '');
    return {
      id: id,
      displayName: m.displayName || id,
      description: m.description || ''
    };
  }).sort((a, b) => {
    const getScore = (name) => {
      const n = name.toLowerCase();
      if (n.includes('2.0-flash')) return 100;
      if (n.includes('1.5-flash')) return 90;
      if (n.includes('2.5-flash')) return 85;
      if (n.includes('flash')) return 80;
      if (n.includes('2.0-pro')) return 70;
      if (n.includes('1.5-pro')) return 60;
      if (n.includes('pro')) return 50;
      return 10;
    };
    return getScore(b.id) - getScore(a.id);
  });

  return {
    message: 'เชื่อมต่อกับ Gemini API สำเร็จ!',
    models: formatted
  };
}
