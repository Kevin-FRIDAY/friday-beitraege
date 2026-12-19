// Kleine lokale Raster für die Werkstatt. Die Höhen stammen aus Copernicus DEM über Open-Meteo.
(() => {
  "use strict";
  const R = 6371008.8;
  function grid(center, width, n = 9) {
    if (!center || !Number.isFinite(center.lat) || !Number.isFinite(center.lng) ||
        Math.abs(center.lat) > 80 || Math.abs(center.lng) > 180 ||
        !Number.isFinite(width) || width < 500 || width > 5000 || !Number.isInteger(n) || n < 2 || n > 10) {
      throw new Error("Raster nur zwischen 80° S und 80° N, mit 500–5000 m Breite verfügbar.");
    }
    const result = [], rad = Math.PI / 180, lat = center.lat * rad;
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
      const x = (col / (n-1) - 0.5) * width, z = (row / (n-1) - 0.5) * width;
      const longitude = center.lng + x / (R * Math.cos(lat)) / rad;
      result.push({lat:center.lat - z / R / rad, lng:((longitude + 180) % 360 + 360) % 360 - 180, x, z});
    }
    return result;
  }
  function geometry(points, heights, n = 9) {
    if (!Array.isArray(heights) || heights.length !== points.length || points.length !== n*n ||
        heights.some(h => !Number.isFinite(h))) throw new Error("Höhendaten fehlen oder sind ungültig.");
    const min = Math.min(...heights), max = Math.max(...heights), vertices = [], indices = [];
    points.forEach((p,i) => vertices.push(p.x, heights[i] - min, p.z));
    for (let r=0;r<n-1;r++) for (let c=0;c<n-1;c++) {
      const a=r*n+c, b=a+1, d=a+n, e=d+1;
      indices.push(a,d,b,b,d,e);
    }
    return {vertices, indices, min, max};
  }
  window.FridayTerrainGrid = Object.freeze({grid, geometry});
})();
