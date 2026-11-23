// crypto.js - AES-GCM 256-bit encryption for sensitive credentials (API Key)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TS_CRYPTO = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PREFIX = 'enc_v1:';
  // Fixed derivation salt
  const SALT = new Uint8Array([71, 101, 109, 105, 110, 105, 84, 114, 97, 110, 115, 65, 103, 101, 110, 116]);

  async function getDerivedKey() {
    const extensionId = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id)
      ? chrome.runtime.id
      : 'ts-translate-deep-context-key';
    const baseSecret = `ts-extension-secure-vault-${extensionId}`;
    const enc = new TextEncoder();

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(baseSecret),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: SALT,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encrypt(plainText) {
    if (!plainText || typeof plainText !== 'string') return '';
    const trimmed = plainText.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith(PREFIX)) return trimmed; // already encrypted

    try {
      const key = await getDerivedKey();
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const enc = new TextEncoder();
      const cipherBuffer = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        enc.encode(trimmed)
      );

      const combined = new Uint8Array(iv.length + cipherBuffer.byteLength);
      combined.set(iv, 0);
      combined.set(new Uint8Array(cipherBuffer), iv.length);

      let binary = '';
      for (let i = 0; i < combined.length; i++) {
        binary += String.fromCharCode(combined[i]);
      }
      return PREFIX + btoa(binary);
    } catch (err) {
      console.error('TS_CRYPTO: Encryption failed:', err);
      return trimmed;
    }
  }

  async function decrypt(cipherText) {
    if (!cipherText || typeof cipherText !== 'string') return '';
    const trimmed = cipherText.trim();
    if (!trimmed) return '';
    if (!trimmed.startsWith(PREFIX)) return trimmed; // not encrypted (legacy plain text)

    try {
      const b64 = trimmed.slice(PREFIX.length);
      const binary = atob(b64);
      const combined = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        combined[i] = binary.charCodeAt(i);
      }

      if (combined.length < 13) return '';
      const iv = combined.slice(0, 12);
      const data = combined.slice(12);

      const key = await getDerivedKey();
      const decryptedBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        data
      );

      const dec = new TextDecoder();
      return dec.decode(decryptedBuffer);
    } catch (err) {
      console.error('TS_CRYPTO: Decryption failed:', err);
      return '';
    }
  }

  function isEncrypted(text) {
    return typeof text === 'string' && text.startsWith(PREFIX);
  }

  return {
    encrypt,
    decrypt,
    isEncrypted,
    PREFIX
  };
});
