# Privacy Policy & Terms of Data Use — Translate & Deep Context

**Last Updated:** December 20, 2026  
**Effective Date:** Upon installation or use of the extension

---

## 1. Overview & Privacy Commitment

**Translate & Deep Context** ("the Extension", "we", "our") is a client-side Chrome extension built by **RadomIdeas** (`OngarjDev`) to provide instant inline text translation and AI-powered contextual analysis using Google Translate and Google Gemini AI.

We operate on a **zero-server, privacy-first architecture**: we do **not** own or operate any backend server that collects, logs, stores, sells, or shares your personal information, browsing history, or API credentials.

---

## 2. Information Processed & Where It Goes

To deliver its core functionality, the Extension processes only the minimum data required—strictly when triggered by your explicit actions:

### A. User-Selected Website Content (Transmitted Only on Action)
- **Instant Translation:** When you highlight text on a webpage, only the selected text is sent directly from your browser to the **Google Translate API** (`https://translate.googleapis.com/*`) to retrieve translations and part-of-speech dictionary details.
- **Deep AI Contextual Analysis:** Only when you explicitly press `Enter` (or click a highlighted term chip inside an existing AI response) are the selected text and up to 300 characters of its immediate surrounding sentence context sent directly from your browser to the **Google Gemini API** (`https://generativelanguage.googleapis.com/*`).
- **Exclusion of Sensitive Input Fields:** The Extension intentionally ignores selections made inside `<input>`, `<textarea>`, and `contentEditable` fields, and never runs on websites listed in your blocklist.
- **Text-to-Speech Pronunciation:** Audio pronunciation uses your browser's built-in `speechSynthesis` API locally on your device.

### B. Google Gemini API Key (Authentication Information)
- **Client-Side Encryption:** Your personal Gemini API key is encrypted locally in your browser using **AES-GCM (256-bit)** with **PBKDF2 (SHA-256)** key derivation before being saved to `chrome.storage.sync`.
- **Write-Only Interface:** Once saved, the API key is never rendered back into plain text in the Settings page DOM.
- **Direct Transmission Only:** Your decrypted key is transmitted solely from your browser to Google's official endpoint (`https://generativelanguage.googleapis.com/*`) to authenticate your own API requests. We never have access to your API key.

### C. Preferences & Local Usage Statistics (Stored Locally in Your Browser)
- **Synced Preferences (`chrome.storage.sync`):** Interface language (`th`/`en`), target translation language, selected Gemini model, cached model list, analysis mode (`learner`/`researcher`/`custom`), custom prompt templates, master toggle state, and your domain blocklist.
- **Local Quota Counters (`chrome.storage.local`):** Daily request counts and token usage counts returned by Gemini's response metadata are stored strictly on your local device so you can monitor your daily usage. No analytics or telemetry are transmitted to us or any third party.

---

## 3. Chrome Permissions Justification

- **`storage`:** Stores your preferences, blocklist, local token counters, and AES-GCM encrypted Gemini API key in your Chrome browser storage.
- **`activeTab`:** Accessed **only** when you click the Extension icon in the Chrome toolbar to inspect the current tab's hostname so you can toggle the Extension on or off for that specific site. It does not track or record your browsing history.
- **`content_scripts` (`<all_urls>`):** Required so the floating translation popup can appear on webpages where you highlight text. The script remains idle until you select text on a non-blocklisted site.
- **`host_permissions`:**
  - `https://translate.googleapis.com/*`: Fetches quick translations and dictionary tags.
  - `https://generativelanguage.googleapis.com/*`: Sends user-initiated contextual analysis prompts to Google Gemini AI.

---

## 4. Chrome Web Store Limited Use Disclosure

The use of information received from Google APIs and webpage interactions adheres strictly to the **Chrome Web Store User Data Policy**, including the **Limited Use** requirements:
- Data is used solely to provide and improve the single-purpose user-facing features of **Translate & Deep Context**.
- We do **not** sell, rent, or transfer user data to third parties, data brokers, or advertising platforms.
- We do **not** use user data for personalized advertising, profiling, or creditworthiness/lending determinations.
- No human reads your selected text or API requests (there is no developer server receiving them).

---

## 5. Third-Party Services & User Responsibility

The Extension acts strictly as a client-side bridge between your browser and Google's APIs. Any text or credentials transmitted to Google are governed by Google's own terms and policies:
- [Google Privacy Policy](https://policies.google.com/privacy)
- [Google Gemini API / AI Studio Terms of Service](https://ai.google.dev/terms)

### Bring Your Own Key (BYOK), Billing & Quotas
- You are solely responsible for securing your Google Gemini API key, managing your own API usage limits, and covering any charges or billing incurred on your Google Cloud / Google AI Studio account.
- The request and token progress bars displayed in the Extension popup are **local estimates** based on API response metadata for your convenience only; they do not represent official billing or real-time quota guarantees from Google.

---

## 6. Disclaimers & Limitation of Liability

- **"AS IS" Service:** The Extension is provided on an **"AS IS"** and **"AS AVAILABLE"** basis without warranties of any kind, express or implied, including uninterrupted availability or compatibility with all websites.
- **Accuracy of Translations & AI Output:** Machine translations and AI-generated explanations may contain inaccuracies, omissions, or hallucinations. They are provided solely for educational and informational assistance and must **not** be relied upon as professional legal, medical, financial, or certified translation advice.
- **Third-Party Availability:** We are not responsible for downtime, rate limits, pricing changes, policy changes, or data handling practices of Google Translate, Google Gemini API, or external websites you visit.
- **Limitation of Liability:** To the fullest extent permitted by applicable law, the developer shall not be liable for any indirect, incidental, consequential, or financial damages (including unexpected API charges or loss of data) arising from your use or inability to use the Extension.

---

## 7. Data Retention & Your Control

Because we do not store your data on external servers, **you retain 100% control** over your data at all times:
- **Delete Your API Key:** Click **"Clear Key"** in the Extension's Settings page at any time to immediately wipe your stored key.
- **Control Where It Runs:** Add domains to the **Blocklist** or toggle the Extension off from the toolbar popup.
- **Remove All Data:** Uninstalling the Extension from Chrome immediately deletes all locally stored settings and usage statistics (`chrome.storage.local`), and Chrome removes synced extension data (`chrome.storage.sync`).

---

## 8. Children's Privacy

This Extension is a general-purpose productivity and language-learning tool and does not knowingly collect personal information from children under 13 (or the applicable age of digital consent in your jurisdiction).

---

## 9. Changes to This Policy

We may update this Privacy Policy from time to time to reflect feature updates or regulatory changes. Any updates will be posted to this page with a revised **"Last Updated"** date. Continued use of the Extension after changes are posted constitutes acceptance of the updated policy.

---

## 10. Contact & Support

If you have questions, bug reports, or privacy concerns regarding **Translate & Deep Context**, please contact the developer via GitHub:

- **Developer:** RadomIdeas (`OngarjDev`)
- **Repository & Support:** [https://github.com/OngarjDev/extension-Translate-Search](https://github.com/OngarjDev/extension-Translate-Search)
- **Issues / Privacy Inquiries:** [https://github.com/OngarjDev/extension-Translate-Search/issues](https://github.com/OngarjDev/extension-Translate-Search/issues)
