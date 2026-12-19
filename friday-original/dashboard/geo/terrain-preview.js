// Interaktive Vorschau eines unabhängig bezogenen Höhenrasters in der Werkstatt.
(() => {
  "use strict";
  function show(host, data, width) {
    const T = window.THREE;
    if (!T) throw new Error("Three.js ist nicht verfügbar.");
    const renderer = new T.WebGLRenderer({antialias:true});
    const scene = new T.Scene(); scene.background = new T.Color(0x0b141e);
    const camera = new T.PerspectiveCamera(45, 1, width/1000, width*20);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(data.vertices, 3));
    geometry.setIndex(data.indices); geometry.computeVertexNormals();
    const material = new T.MeshStandardMaterial({color:0x64bba3, side:T.DoubleSide});
    const mesh = new T.Mesh(geometry, material); scene.add(mesh);
    scene.add(new T.HemisphereLight(0xdfeaff, 0x384353, 1.5));
    const light = new T.DirectionalLight(0xffffff, 1.8); light.position.set(width, width*2, width); scene.add(light);
    const canvas = renderer.domElement; canvas.style.cssText = "width:100%;height:280px;display:block;touch-action:none;cursor:grab";
    host.replaceChildren(canvas);
    let yaw=0.8, pitch=0.65, distance=width*1.9, drag=null;
    const target = new T.Vector3(0,(data.max-data.min)/2,0);
    function draw() {
      const w=Math.max(1,host.clientWidth), h=280;
      renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
      camera.position.set(target.x+distance*Math.cos(pitch)*Math.cos(yaw),target.y+distance*Math.sin(pitch),target.z+distance*Math.cos(pitch)*Math.sin(yaw));
      camera.lookAt(target); renderer.render(scene,camera);
    }
    function down(e) { drag={x:e.clientX,y:e.clientY,yaw,pitch}; canvas.setPointerCapture(e.pointerId); }
    function move(e) { if(!drag)return; yaw=drag.yaw-(e.clientX-drag.x)*0.008; pitch=Math.max(0.08,Math.min(1.5,drag.pitch+(e.clientY-drag.y)*0.008)); draw(); }
    function up() { drag=null; }
    function wheel(e) { e.preventDefault(); distance=Math.max(width*0.4,Math.min(width*8,distance*(e.deltaY>0?1.1:0.9))); draw(); }
    canvas.addEventListener("pointerdown",down); canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerup",up); canvas.addEventListener("pointercancel",up);
    canvas.addEventListener("wheel",wheel,{passive:false});
    const observer = new ResizeObserver(draw); observer.observe(host); draw();
    return {destroy() { observer.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); canvas.remove(); }};
  }
  window.FridayTerrainPreview = Object.freeze({show});
})();
