# Privacy Policy for Translate & Deep Context (Chrome Extension)

**Last Updated:** November 23, 2026

## 1. Introduction
"Translate & Deep Context" (referred to as "we", "our", or "the extension") is committed to protecting your privacy. This extension is designed as a client-side productivity tool for translating words and phrases and exploring linguistic context using Google Translate and Google Gemini AI.

## 2. Information We Collect and Process
We do **NOT** collect, transmit, sell, or store any personal information on external developer servers.

- **User Selected Text:** When you highlight text on a webpage and choose to translate or explore it, the selected text and its immediate sentence context are sent directly from your browser to:
  - **Google Translate API** (to provide instant translations and part-of-speech definitions).
  - **Google Gemini API** (to perform in-depth contextual analysis using your own API key).
- **Google Gemini API Key:** If you provide your personal Gemini API key, it is encrypted using **AES-GCM (256-bit)** and stored strictly within your browser via `chrome.storage.sync`. It is never transmitted to us or any third-party server other than Google's official Gemini endpoint (`generativelanguage.googleapis.com`).
- **User Preferences:** Settings such as analysis mode (Learner/Researcher), interface language (Thai/English), target translation language, and custom blocklist are stored locally in your browser.
- **Usage Statistics:** Request and token counters are stored locally in `chrome.storage.local` on your device to help you track your daily API quotas. No analytics or tracking data is sent to external servers.

## 3. Permissions Used and Justification
- **`storage`**: Used to save user preferences, UI language, blocklists, and your encrypted Gemini API key locally and securely across your signed-in Chrome browsers.
- **`activeTab`**: Used strictly when you open the extension popup toolbar to read the current website's domain so you can easily toggle the extension on or off for that specific website.
- **`host_permissions`**:
  - `https://translate.googleapis.com/*`: Required to request translations from Google Translate without opening a separate tab.
  - `https://generativelanguage.googleapis.com/*`: Required to communicate directly with Google Gemini AI to analyze linguistic context and sentence mechanics.

## 4. Third-Party Services
When using the extension's translation and AI exploration features, data is transmitted directly to Google APIs in accordance with Google's Privacy Policy:
- [Google Privacy & Terms](https://policies.google.com/privacy)
- [Google AI Studio & Gemini API Terms of Service](https://ai.google.dev/terms)

## 5. Security of Your Information
We implement industry-standard cryptographic techniques (AES-GCM encryption with PBKDF2 key derivation) to safeguard your API credentials within your local browser storage. The extension uses a "write-only" interface so that saved credentials are never rendered back into plain text in the settings page DOM.

## 6. Single Purpose Statement
The single purpose of Translate & Deep Context is to provide inline word translation and AI-powered context exploration for user-selected text on web pages.

## 7. Contact
If you have any questions or concerns regarding this privacy policy, please contact:
- Developer: RadomIdeas
- GitHub / Support: https://github.com/
