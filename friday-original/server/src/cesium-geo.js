import { envWert } from "./config.js";

// Der Ion-Zugriff wird nur an die angemeldete Oberfläche ausgeliefert.
export function cesiumKonfiguration(wert = envWert("CESIUM_ION_ACCESS_TOKEN")) {
  const token = String(wert || "").trim();
  return token ? { verfuegbar: true, token } : { verfuegbar: false };
}
