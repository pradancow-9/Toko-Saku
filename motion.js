const hero = document.querySelector('.hero-visual');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const cdn = 'https://cdn.jsdelivr.net/npm/three@0.179.1/build/';
let initialized = false;

async function setup() {
  if (!hero || initialized || motion.matches || !('IntersectionObserver' in window)) return;
  initialized = true;
  let renderer;
  let api;

  if (navigator.gpu && window.isSecureContext) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        api = await import(cdn+'three.webgpu.min.js');
        renderer = new api.WebGPURenderer({alpha:true,antialias:true});
        await renderer.init();
      }
    } catch {
      renderer?.dispose();
      renderer = undefined;
    }
  }
  if (!renderer) {
    try {
      api = await import(cdn+'three.module.min.js');
      renderer = new api.WebGLRenderer({alpha:true,antialias:true});
    } catch { return; }
  }

  const scene = new api.Scene();
  const camera = new api.PerspectiveCamera(40,1,.1,30);
  camera.position.z = 7;
  const rings = new api.Group();
  [1.18,1.46,1.76].forEach((radius,index)=>{
    const ring = new api.Mesh(new api.TorusGeometry(radius,.012,6,64),
      new api.MeshBasicMaterial({color:index===1?0x94594a:0xfff3df,transparent:true,opacity:.55}));
    ring.rotation.x = .33+index*.24;
    rings.add(ring);
  });
  scene.add(rings);
  renderer.domElement.className = 'motion-canvas';
  renderer.domElement.setAttribute('aria-hidden','true');
  hero.append(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  let visible = false;
  let frame = 0;
  function active() { return visible && !document.hidden && !motion.matches; }
  function draw() {
    frame = 0;
    if (!active()) return;
    const progress = Math.min(1,Math.max(0,scrollY/(innerHeight||1)));
    rings.rotation.y = -.23+progress*1.1;
    rings.rotation.z = .2+progress*.75;
    rings.position.set(.65,-.05+progress*.5,0);
    try { renderer.render(scene,camera); }
    catch {
      renderer.domElement.remove();
      visible = false;
    }
  }
  function schedule() {
    renderer.domElement.hidden = motion.matches;
    if (active() && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const {clientWidth:width,clientHeight:height} = hero;
    if (!width || !height) return;
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    schedule();
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; schedule();}).observe(hero);
  new ResizeObserver(resize).observe(hero);
  addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',schedule);
  resize();
}
motion.addEventListener('change',setup);
setup().catch(()=>{ /* The CSS background remains available. */ });
