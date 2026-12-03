import test from "node:test";
import assert from "node:assert/strict";
import { createLocalProfileMatcher } from "./local-profile-matcher.js";
import { createFFmpegRTSPSession, getONVIFStreamUri } from "./network-camera-host.js";

function fakeVault() {
  let stored = null;
  return {
    async save(value, passphrase) { assert.equal(passphrase, "correct horse battery"); stored = structuredClone(value); },
    async load(passphrase) { assert.equal(passphrase, "correct horse battery"); return structuredClone(stored); }
  };
}
const vector = seed => Array.from({length: 32}, (_, i) => Math.sin(seed + i));

test("profile enrollment requires explicit consent and local vision", async () => {
  const matcher = createLocalProfileMatcher({ vision: { localOnly: true, async describeFace() { return vector(1); } }, vault: fakeVault() });
  await assert.rejects(matcher.enroll({ profileId:"owner", frame:{}, passphrase:"correct horse battery" }), /Einwilligung/);
  const result = await matcher.enroll({ profileId:"owner", frame:{}, consentConfirmed:true, passphrase:"correct horse battery" });
  assert.equal(result.encrypted, true);
});

test("matching is restricted to active, enrolled profile IDs", async () => {
  const matcher = createLocalProfileMatcher({ vision: { localOnly: true, async describeFace() { return vector(1); } }, vault: fakeVault(), threshold:0.8 });
  await matcher.enroll({ profileId:"owner", frame:{}, consentConfirmed:true, passphrase:"correct horse battery" });
  assert.equal((await matcher.match({}, { activeProfileIds:[] })).matched, false);
  assert.equal((await matcher.match({}, { activeProfileIds:["owner"] })).profileId, "owner");
});

test("revocation immediately removes profile from matching", async () => {
  const matcher = createLocalProfileMatcher({ vision: { localOnly: true, async describeFace() { return vector(1); } }, vault: fakeVault() });
  await matcher.enroll({ profileId:"owner", frame:{}, consentConfirmed:true, passphrase:"correct horse battery" });
  await matcher.revoke("owner", "correct horse battery");
  assert.equal((await matcher.match({}, { activeProfileIds:["owner"] })).matched, false);
});

test("non-local vision adapters are rejected", () => {
  assert.throws(() => createLocalProfileMatcher({ vision:{ localOnly:false, describeFace(){} }, vault:fakeVault() }), /lokales Vision-Modell/);
});

test("RTSP session rejects non-private or non-RTSP endpoints before spawn", () => {
  assert.throws(() => createFFmpegRTSPSession({ uri:"rtsp://example.com/live", onFrame(){} }), /privaten IPv4-Netzen/);
});

test("ONVIF stream lookup rejects public endpoints before network access", async () => {
  await assert.rejects(getONVIFStreamUri({ serviceUrl:"http://example.com/onvif/device_service", username:"u", password:"p" }), /privaten IPv4-Netzen/);
});
