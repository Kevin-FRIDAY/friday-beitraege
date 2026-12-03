/**
 * Opt-in local face-profile matcher.
 * The local vision adapter supplies feature descriptors; this module never receives/stores frames.
 * Descriptors are biometric templates and are persisted only through an encrypted vault.
 */
function validateDescriptor(value) {
  if (!Array.isArray(value) || value.length < 16 || value.length > 4096
      || !value.every(item => Number.isFinite(Number(item)))) {
    throw new TypeError("Vision-Modell muss einen gültigen lokalen Merkmalsvektor liefern.");
  }
  const vector = value.map(Number);
  const norm = Math.sqrt(vector.reduce((sum, item) => sum + item * item, 0));
  if (!Number.isFinite(norm) || norm === 0) throw new TypeError("Leerer Merkmalsvektor.");
  return vector.map(item => item / norm);
}

function cosineSimilarity(a, b) {
  if (a.length !== b.length) return -1;
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

export function createLocalProfileMatcher({ vision, vault, threshold = 0.82, ambiguityMargin = 0.06 } = {}) {
  if (!vision || vision.localOnly !== true || typeof vision.describeFace !== "function") {
    throw new TypeError("Lokales Vision-Modell mit describeFace() erforderlich.");
  }
  if (!vault || typeof vault.save !== "function" || typeof vault.load !== "function") {
    throw new TypeError("Verschlüsselter Tresor erforderlich.");
  }
  if (!(threshold > 0 && threshold <= 1) || !(ambiguityMargin >= 0 && ambiguityMargin < 1)) {
    throw new RangeError("Ungültige Matching-Schwellenwerte.");
  }
  let templates = new Map();

  async function persist(passphrase) {
    await vault.save({ schema: 1, templates: [...templates.entries()] }, passphrase);
  }

  return {
    async unlock(passphrase) {
      const snapshot = await vault.load(passphrase);
      templates = new Map((snapshot?.schema === 1 && Array.isArray(snapshot.templates))
        ? snapshot.templates.filter(([id, descriptor]) => typeof id === "string" && Array.isArray(descriptor))
          .map(([id, descriptor]) => [id, validateDescriptor(descriptor)])
        : []);
      return { unlocked: true, enrolledCount: templates.size };
    },

    async enroll({ profileId, frame, consentConfirmed = false, passphrase }) {
      if (!consentConfirmed) throw new Error("Biometrische Registrierung benötigt ausdrückliche Einwilligung.");
      const id = String(profileId || "").trim();
      if (!id) throw new TypeError("Profil-ID fehlt.");
      if (!frame) throw new TypeError("Kameraframe fehlt.");
      const raw = await vision.describeFace(frame, { localOnly: true });
      const descriptor = validateDescriptor(raw);
      templates.set(id, descriptor);
      try { await persist(passphrase); }
      catch (error) { templates.delete(id); throw error; }
      return { profileId: id, enrolled: true, encrypted: true };
    },

    async match(frame, { activeProfileIds = [] } = {}) {
      if (!frame) throw new TypeError("Kameraframe fehlt.");
      const allowed = new Set(activeProfileIds.map(String));
      const raw = await vision.describeFace(frame, { localOnly: true });
      const probe = validateDescriptor(raw);
      const scores = [...templates.entries()]
        .filter(([id]) => allowed.has(id))
        .map(([id, descriptor]) => ({ profileId: id, score: cosineSimilarity(probe, descriptor) }))
        .sort((a, b) => b.score - a.score);
      const best = scores[0];
      const second = scores[1];
      if (!best || best.score < threshold || (second && best.score - second.score < ambiguityMargin)) {
        return { matched: false, reason: best && second && best.score - second.score < ambiguityMargin
          ? "ambiguous" : "no_confident_match" };
      }
      return { matched: true, profileId: best.profileId, confidence: Number(best.score.toFixed(4)) };
    },

    async revoke(profileId, passphrase) {
      const id = String(profileId);
      const existed = templates.delete(id);
      if (existed) await persist(passphrase);
      return existed;
    },

    async clear(passphrase) {
      templates.clear();
      await persist(passphrase);
      return { cleared: true };
    },

    get enrolledCount() { return templates.size; }
  };
}
