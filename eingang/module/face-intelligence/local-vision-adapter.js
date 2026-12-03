/**
 * Local vision runtime bridge. The actual model/runtime is supplied by the host app
 * after its model license, provenance, and local-only execution have been verified.
 */
import { validateLocalVisionAdapter } from "./face-intelligence-core.js";

const RESULT_TYPES = new Set(["person", "face"]);
export function createVisionPipeline(adapter, { minConfidence = 0.65, maxDetections = 50 } = {}) {
  const local = validateLocalVisionAdapter(adapter);
  return {
    async analyze(frame, { allowProfileMatching = false, enrolledProfileIds = [] } = {}) {
      if (!frame) throw new TypeError("Kameraframe fehlt.");
      const result = await local.detect(frame, {
        localOnly: true, allowProfileMatching: Boolean(allowProfileMatching),
        enrolledProfileIds: allowProfileMatching ? [...enrolledProfileIds] : []
      });
      const detections = Array.isArray(result?.detections) ? result.detections : [];
      return {
        engine: String(result?.engine || "local-adapter"),
        detections: detections.filter(item => RESULT_TYPES.has(item.type)
          && Number(item.confidence) >= minConfidence)
          .slice(0, maxDetections).map(item => ({
            type: item.type, confidence: Number(item.confidence),
            // Coordinates only; never return/copy raw image, crop, embedding or template.
            box: normalizeBox(item.box),
            profileId: allowProfileMatching && item.profileId && enrolledProfileIds.includes(item.profileId)
              ? String(item.profileId) : null
          }))
      };
    }
  };
}
function normalizeBox(box) {
  if (!box || !["x", "y", "width", "height"].every(key => Number.isFinite(Number(box[key])))) return null;
  return Object.fromEntries(["x", "y", "width", "height"].map(key => [key, Math.max(0, Math.min(1, Number(box[key])))]));
}
