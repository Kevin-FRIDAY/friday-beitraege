/**
 * Local Node.js ONVIF discovery + RTSP frame transport.
 * Run only inside the trusted FRIDAY host on a private LAN.
 * Requires FFmpeg installed on the host. Never expose this module directly to the internet.
 */
import dgram from "node:dgram";
import { spawn } from "node:child_process";
import { randomUUID, createHash } from "node:crypto";

const DISCOVERY_ADDRESS = "239.255.255.250";
const DISCOVERY_PORT = 3702;
const PRIVATE_IPV4 = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

function assertPrivateIPv4(value) {
  const host = String(value || "").replace(/^\[|\]$/g, "");
  if (!PRIVATE_IPV4.test(host) || host.startsWith("127.") || host.startsWith("169.254.")) {
    throw new Error("Nur ausdrücklich autorisierte Kameras in privaten IPv4-Netzen sind erlaubt.");
  }
  return host;
}

function xmlValue(xml, tag) {
  const match = xml.match(new RegExp("<(?:[\\w.-]+:)?" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.-]+:)?" + tag + ">", "i"));
  return match?.[1]?.replace(/&amp;/g, "&").trim() || null;
}

function wsseHeader(username, password) {
  const created = new Date().toISOString();
  const nonce = randomUUID().replace(/-/g, "");
  const digest = createHash("sha1").update(Buffer.concat([
    Buffer.from(nonce, "hex"), Buffer.from(created), Buffer.from(password)
  ])).digest("base64");
  return `<wsse:Security s:mustUnderstand="1" xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd" xmlns:wsu="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-utility-1.0.xsd"><wsse:UsernameToken><wsse:Username>${escapeXml(username)}</wsse:Username><wsse:Password Type="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-username-token-profile-1.0#PasswordDigest">${digest}</wsse:Password><wsse:Nonce EncodingType="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-soap-message-security-1.0#Base64Binary">${Buffer.from(nonce,"hex").toString("base64")}</wsse:Nonce><wsu:Created>${created}</wsu:Created></wsse:UsernameToken></wsse:Security>`;
}
function escapeXml(value) { return String(value).replace(/[<>&'"]/g, c => ({"<":"&lt;",">":"&gt;","&":"&amp;","'":"&apos;",'"':"&quot;"}[c])); }

async function soap(url, action, body, credentials) {
  const security = credentials ? wsseHeader(credentials.username, credentials.password) : "";
  const envelope = `<?xml version="1.0" encoding="UTF-8"?><s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Header>${security}</s:Header><s:Body>${body}</s:Body></s:Envelope>`;
  const response = await fetch(url, { method: "POST", headers: {
    "Content-Type": "application/soap+xml; charset=utf-8",
    "SOAPAction": action
  }, body: envelope, signal: AbortSignal.timeout(8000) });
  const text = await response.text();
  if (!response.ok) throw new Error(`ONVIF SOAP fehlgeschlagen (HTTP ${response.status}); Zugangsdaten oder Geräteservice prüfen.`);
  return text;
}

export async function discoverONVIF({ timeoutMs = 3500 } = {}) {
  const socket = dgram.createSocket({ type: "udp4", reuseAddr: true });
  const message = `<?xml version="1.0" encoding="UTF-8"?><e:Envelope xmlns:e="http://www.w3.org/2003/05/soap-envelope" xmlns:w="http://schemas.xmlsoap.org/ws/2004/08/addressing" xmlns:d="http://schemas.xmlsoap.org/ws/2005/04/discovery" xmlns:dn="http://www.onvif.org/ver10/network/wsdl"><e:Header><w:MessageID>urn:uuid:${randomUUID()}</w:MessageID><w:To>urn:schemas-xmlsoap-org:ws:2005:04:discovery</w:To><w:Action>http://schemas.xmlsoap.org/ws/2005/04/discovery/Probe</w:Action></e:Header><e:Body><d:Probe><d:Types>dn:NetworkVideoTransmitter</d:Types></d:Probe></e:Body></e:Envelope>`;
  const found = new Map();
  await new Promise((resolve, reject) => {
    const finish = () => { try { socket.close(); } catch {} resolve(); };
    socket.on("error", reject);
    socket.on("message", packet => {
      const xml = packet.toString();
      const xaddrs = xmlValue(xml, "XAddrs");
      if (!xaddrs) return;
      for (const address of xaddrs.split(/\s+/)) {
        try {
          const url = new URL(address);
          const host = assertPrivateIPv4(url.hostname);
          found.set(host, { id: host, host, serviceUrl: address, name: xmlValue(xml, "Scopes") || host });
        } catch { /* Ignore non-private or malformed advertisements. */ }
      }
    });
    socket.bind(() => {
      try {
        socket.setMulticastTTL(2);
        socket.send(Buffer.from(message), DISCOVERY_PORT, DISCOVERY_ADDRESS, error => {
          if (error) { finish(); reject(error); }
        });
        setTimeout(finish, Math.max(500, Math.min(timeoutMs, 10000)));
      } catch (error) { finish(); reject(error); }
    });
  });
  return [...found.values()];
}

export async function getONVIFStreamUri({ serviceUrl, username, password }) {
  const endpoint = new URL(serviceUrl);
  assertPrivateIPv4(endpoint.hostname);
  const credentials = { username: String(username || ""), password: String(password || "") };
  const deviceNs = "http://www.onvif.org/ver10/device/wsdl";
  const mediaNs = "http://www.onvif.org/ver10/media/wsdl";
  const caps = await soap(serviceUrl, deviceNs + "/GetCapabilities",
    '<tds:GetCapabilities xmlns:tds="' + deviceNs + '"><tds:Category>Media</tds:Category></tds:GetCapabilities>', credentials);
  const mediaUrl = xmlValue(caps, "XAddr");
  if (!mediaUrl) throw new Error("ONVIF-Gerät meldet keinen Media-Service-Endpunkt.");
  const mediaEndpoint = new URL(mediaUrl);
  assertPrivateIPv4(mediaEndpoint.hostname);
  const profilesXml = await soap(mediaUrl, mediaNs + "/GetProfiles",
    '<trt:GetProfiles xmlns:trt="' + mediaNs + '"/>', credentials);
  const tokenMatch = profilesXml.match(/<(?:\w+:)?Profiles\b[^>]*token="([^"]+)"/i);
  if (!tokenMatch) throw new Error("ONVIF-Kamera liefert kein Medienprofil.");
  const token = tokenMatch[1];
  const streamXml = await soap(mediaUrl, mediaNs + "/GetStreamUri",
    '<trt:GetStreamUri xmlns:trt="' + mediaNs + '"><trt:StreamSetup><tt:Stream xmlns:tt="http://www.onvif.org/ver10/schema">RTP-Unicast</tt:Stream><tt:Transport xmlns:tt="http://www.onvif.org/ver10/schema"><tt:Protocol>RTSP</tt:Protocol></tt:Transport></trt:StreamSetup><trt:ProfileToken>' + escapeXml(token) + '</trt:ProfileToken></trt:GetStreamUri>', credentials);
  const uri = xmlValue(streamXml, "Uri");
  if (!uri || !/^rtsps?:\/\//i.test(uri)) throw new Error("Kamera lieferte keine gültige RTSP-Adresse.");
  const parsed = new URL(uri);
  assertPrivateIPv4(parsed.hostname);
  return { uri, profileToken: token, transport: parsed.protocol.slice(0, -1) };
}

/** Starts a local FFmpeg RTSP reader and emits JPEG frame buffers. */
export function createFFmpegRTSPSession({ uri, ffmpegPath = "ffmpeg", onFrame, onError = () => {} }) {
  if (typeof onFrame !== "function") throw new TypeError("onFrame callback fehlt.");
  const parsed = new URL(uri);
  if (!/^rtsps?:$/.test(parsed.protocol)) throw new TypeError("RTSP-URL erforderlich.");
  assertPrivateIPv4(parsed.hostname);
  const child = spawn(ffmpegPath, ["-nostdin", "-hide_banner", "-loglevel", "error",
    "-rtsp_transport", "tcp", "-i", uri, "-an", "-f", "image2pipe", "-vcodec", "mjpeg", "pipe:1"],
    { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  let buffer = Buffer.alloc(0);
  child.stdout.on("data", chunk => {
    buffer = Buffer.concat([buffer, chunk]);
    while (true) {
      const start = buffer.indexOf(Buffer.from([0xff, 0xd8]));
      const end = start >= 0 ? buffer.indexOf(Buffer.from([0xff, 0xd9]), start + 2) : -1;
      if (start < 0 || end < 0) {
        if (buffer.length > 8 * 1024 * 1024) buffer = buffer.subarray(-2 * 1024 * 1024);
        break;
      }
      onFrame(Buffer.from(buffer.subarray(start, end + 2)));
      buffer = buffer.subarray(end + 2);
    }
  });
  child.stderr.on("data", data => onError(String(data).slice(0, 1000)));
  child.on("error", onError);
  return {
    stop() { if (!child.killed) child.kill("SIGTERM"); },
    get running() { return !child.killed && child.exitCode == null; }
  };
}
