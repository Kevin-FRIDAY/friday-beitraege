import test from "node:test";
import assert from "node:assert/strict";
import { createRegistry, createEvent, evaluateRules, validateLocalVisionAdapter } from "./face-intelligence-core.js";

test("requires explicit authorization before adding a camera", () => {
  const registry = createRegistry();
  assert.throws(() => registry.addCamera({ id: "c1", name: "Wohnzimmer" }), /autorisierten/);
  assert.equal(registry.addCamera({ id: "c1", name: "Wohnzimmer", authorized: true }).status, "offline");
});

test("profile registration requires consent and stores metadata only", () => {
  const registry = createRegistry();
  assert.throws(() => registry.registerProfile({ id: "p1", label: "Eigentümer" }), /Einwilligung/);
  const profile = registry.registerProfile({ id: "p1", label: "Eigentümer", faceImage: "must-not-store" }, { consentConfirmed: true });
  assert.equal(profile.label, "Eigentümer");
  assert.equal("faceImage" in profile, false);
});

test("records events and matches camera rules", () => {
  const registry = createRegistry();
  registry.addCamera({ id: "c1", name: "Eingang", authorized: true });
  registry.addRule({ id: "r1", title: "Bewegung", types: ["motion"], severity: "warning", action: "notify" });
  const result = registry.recordEvent({ cameraId: "c1", type: "motion", details: { zone: "Eingang", embedding: [1, 2, 3] } });
  assert.equal(result.alerts.length, 1);
  assert.equal(result.alerts[0].severity, "warning");
  assert.equal("embedding" in result.event.details, false);
});

test("event confidence is range checked", () => {
  assert.throws(() => createEvent({ cameraId: "c1", type: "motion", confidence: 1.5 }), /Konfidenz/);
});

test("rules honor camera and confidence filters", () => {
  const event = createEvent({ cameraId: "c1", type: "person_detected", confidence: 0.8 });
  assert.equal(evaluateRules(event, [{ id: "a", title: "A", cameraId: "c2" }]).length, 0);
  assert.equal(evaluateRules(event, [{ id: "b", title: "B", minConfidence: 0.9 }]).length, 0);
});

test("vision adapter must explicitly be local", () => {
  assert.throws(() => validateLocalVisionAdapter({ detect() {} }), /localOnly/);
  assert.equal(validateLocalVisionAdapter({ localOnly: true, detect() {} }).localOnly, true);
});
