import test from "node:test";
import assert from "node:assert/strict";
import { encryptVault, decryptVault, createEncryptedVault } from "./encrypted-vault.js";
import { validateCameraTransport, CameraTransportManager } from "./camera-adapters.js";
import { createVisionPipeline } from "./local-vision-adapter.js";

test("encrypted vault round-trips data and rejects wrong passphrase", async () => {
  const data = { profiles: [{ id: "p1", label: "Owner" }], rules: [] };
  const envelope = await encryptVault(data, "a-long-local-passphrase");
  assert.notEqual(envelope.ciphertext, btoa(JSON.stringify(data)));
  assert.deepEqual(await decryptVault(envelope, "a-long-local-passphrase"), data);
  await assert.rejects(() => decryptVault(envelope, "wrong-passphrase"), /nicht geöffnet/);
});

test("vault storage adapter persists only encrypted envelope", async () => {
  const map = new Map();
  const storage = { getItem: key => map.get(key) || null, setItem: (key, value) => map.set(key, value),
    removeItem: key => map.delete(key) };
  const vault = createEncryptedVault(storage);
  await vault.save({ rules: [1] }, "another-long-passphrase");
  assert.match(map.get("friday.face-intelligence.vault"), /AES-256-GCM/);
  assert.deepEqual(await vault.load("another-long-passphrase"), { rules: [1] });
});

test("camera transport requires list/connect/disconnect contract", () => {
  assert.throws(() => validateCameraTransport({ kind: "rtsp", list() {} }, "rtsp"), /Ungültiger/);
});

test("camera manager connects and disconnects injected host adapter", async () => {
  let stopped = false;
  const manager = new CameraTransportManager();
  manager.register({ kind: "avfoundation", list: async () => [{ id: "cam", name: "Mac Camera" }],
    connect: async () => ({ stop: async () => { stopped = true; } }), disconnect: async () => {} });
  assert.equal((await manager.list("avfoundation"))[0].label, "Mac Camera");
  await manager.connect("avfoundation", "cam");
  await manager.disconnect("cam");
  assert.equal(stopped, true);
});

test("vision pipeline exposes normalized detections but no image/template fields", async () => {
  const pipeline = createVisionPipeline({ localOnly: true, async detect() {
    return { engine: "local-test", detections: [{ type: "person", confidence: 0.9,
      box: { x: 0.1, y: 0.2, width: 0.3, height: 0.4 }, embedding: [1, 2] }] };
  } });
  const result = await pipeline.analyze({ frame: true });
  assert.equal(result.detections.length, 1);
  assert.equal("embedding" in result.detections[0], false);
});
