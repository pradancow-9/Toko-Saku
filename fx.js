(async()=>{const c=document.getElementById('fx');if(!c)return;
if(matchMedia('(prefers-reduced-motion:reduce)').matches){c.remove();return}
try{const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
const r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true});const s=new T.Scene();
const cam=new T.PerspectiveCamera(50,1,.1,50);cam.position.z=9;
s.add(new T.AmbientLight(0xffffff,1.2));const l=new T.DirectionalLight(0xffffff,1.5);l.position.set(3,4,5);s.add(l);
const cols=[0xD87355,0x8B865C,0x0F1B36],m=[];
for(let i=0;i<7;i++){const o=new T.Mesh(new T.IcosahedronGeometry(.5+Math.random()*.6,1),new T.MeshStandardMaterial({color:cols[i%3],flatShading:true}));o.position.set((Math.random()-.5)*14,(Math.random()-.5)*6,-Math.random()*3);s.add(o);m.push(o)}
const fit=()=>{const w=c.clientWidth,h=c.clientHeight;r.setSize(w,h,false);r.setPixelRatio(Math.min(devicePixelRatio,1.5));cam.aspect=w/h;cam.updateProjectionMatrix()};
fit();addEventListener('resize',fit);let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(c);
(function a(){requestAnimationFrame(a);if(!vis)return;const y=scrollY*.002;m.forEach((o,i)=>{o.rotation.x+=.003;o.rotation.y+=.004;o.position.y+=Math.sin(Date.now()*.0005+i)*.003-y*.01});r.render(s,cam)})();
}catch(e){c.remove()}})();
