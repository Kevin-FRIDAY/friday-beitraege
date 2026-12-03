/**
 * Encrypted local vault using WebCrypto AES-256-GCM + PBKDF2.
 * Passphrase is never stored. Production macOS/iOS hosts should prefer Keychain-backed keys.
 * Store only metadata/rules; do not persist face images, frames, or biometric templates here.
 */
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const ITERATIONS = 310000;

function cryptoApi() {
  if (!globalThis.crypto?.subtle) throw new Error("WebCrypto ist nicht verfügbar; sichere Speicherung nicht möglich.");
  return globalThis.crypto;
}
async function deriveKey(passphrase, salt) {
  if (typeof passphrase !== "string" || passphrase.length < 12) {
    throw new TypeError("Tresor-Passwort muss mindestens 12 Zeichen lang sein.");
  }
  const crypto = cryptoApi();
  const material = await crypto.subtle.importKey("raw", encoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const toBase64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64 = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));

export async function encryptVault(value, passphrase) {
  const crypto = cryptoApi();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const plaintext = encoder.encode(JSON.stringify(value));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
  return { schema: 1, algorithm: "AES-256-GCM", kdf: "PBKDF2-SHA-256", iterations: ITERATIONS,
    salt: toBase64(salt), iv: toBase64(iv), ciphertext: toBase64(ciphertext) };
}

export async function decryptVault(envelope, passphrase) {
  if (envelope?.schema !== 1 || envelope.algorithm !== "AES-256-GCM" || envelope.kdf !== "PBKDF2-SHA-256") {
    throw new TypeError("Unbekanntes Tresorformat.");
  }
  if (envelope.iterations !== ITERATIONS) throw new TypeError("Nicht unterstützte Schlüsselableitung.");
  const key = await deriveKey(passphrase, fromBase64(envelope.salt));
  try {
    const plaintext = await cryptoApi().subtle.decrypt({ name: "AES-GCM", iv: fromBase64(envelope.iv) },
      key, fromBase64(envelope.ciphertext));
    return JSON.parse(decoder.decode(plaintext));
  } catch {
    throw new Error("Tresor konnte nicht geöffnet werden: Passwort falsch oder Daten beschädigt.");
  }
}

export function createEncryptedVault(storage, key = "friday.face-intelligence.vault") {
  if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") {
    throw new TypeError("Storage-Adapter benötigt getItem/setItem.");
  }
  return {
    async save(value, passphrase) {
      const envelope = await encryptVault(value, passphrase);
      storage.setItem(key, JSON.stringify(envelope));
      return { saved: true, encrypted: true };
    },
    async load(passphrase) {
      const raw = storage.getItem(key);
      if (!raw) return null;
      return decryptVault(JSON.parse(raw), passphrase);
    },
    remove() { storage.removeItem(key); }
  };
}
