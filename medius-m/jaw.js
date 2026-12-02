
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const q=s=>document.querySelector(s), canvas=q('#implant-canvas'), stage=q('#stage');
try{
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(),pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();
const camera=new THREE.PerspectiveCamera(37,1,.1,100);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=false;controls.minDistance=6.5;controls.maxDistance=26;controls.maxPolarAngle=Math.PI*.78;controls.minPolarAngle=.2;controls.autoRotateSpeed=.85;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function home(){const aspect=stage.clientWidth/Math.max(1,stage.clientHeight);const dist=Math.max(12.8,14.2/Math.max(.85,aspect));camera.position.set(dist*.29,dist*.27,dist*.95);controls.target.set(0,.15,0);controls.update()}
home();controls.autoRotate=!reduce;scene.add(new THREE.HemisphereLight(0xfff4e2,0x514133,2.05));
function light(c,p,x,y,z){let l=new THREE.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}light(0xffeed7,3.3,-4,8,5);light(0xffc996,2.5,6,2,-3);light(0xffffff,1.6,0,5,-7);
const model=new THREE.Group();scene.add(model);
const enamel=new THREE.MeshPhysicalMaterial({color:0xffeed6,roughness:.15,metalness:0,clearcoat:1,clearcoatRoughness:.07,ior:1.48,sheen:.23,sheenColor:0xffe4c0,envMapIntensity:1.2});
const rootMat=new THREE.MeshPhysicalMaterial({color:0xddc29e,roughness:.37,clearcoat:.4,clearcoatRoughness:.3});
const gumMat=new THREE.MeshPhysicalMaterial({color:0xc8877b,roughness:.29,clearcoat:.94,clearcoatRoughness:.15,side:THREE.DoubleSide});
const cortex=new THREE.MeshPhysicalMaterial({color:0xe4c6a2,roughness:.34,clearcoat:.43,side:THREE.DoubleSide});
const titanium=new THREE.MeshStandardMaterial({color:0xa7a49e,metalness:.96,roughness:.23,envMapIntensity:1.6});
const gold=new THREE.MeshStandardMaterial({color:0xd5a459,metalness:.92,roughness:.16,envMapIntensity:1.35});
function add(g,m,x=0,y=0,z=0,p=model){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
let seed=713;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
// Textured cancellous bone: a dense, irregular honeycomb, generated locally.
const tex=document.createElement('canvas');tex.width=1024;tex.height=512;const ctx=tex.getContext('2d');
ctx.fillStyle='#ddbd96';ctx.fillRect(0,0,1024,512);
for(let i=0;i<620;i++){let x=rand()*1024,y=rand()*512,rx=3+rand()*10,ry=3+rand()*13;ctx.save();ctx.translate(x,y);ctx.rotate((rand()-.5)*1.7);const gr=ctx.createRadialGradient(-rx*.16,-ry*.15,0,0,0,Math.max(rx,ry));gr.addColorStop(0,'#77583c');gr.addColorStop(.65,'#a7815e');gr.addColorStop(1,'#d5b38b');ctx.fillStyle=gr;ctx.strokeStyle='#f2d9b5';ctx.lineWidth=1.5+rand()*1.6;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()}
const poreTexture=new THREE.CanvasTexture(tex);poreTexture.colorSpace=THREE.SRGBColorSpace;poreTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const cancellous=new THREE.MeshStandardMaterial({map:poreTexture,bumpMap:poreTexture,bumpScale:.085,color:0xf0d8b4,roughness:.62,side:THREE.DoubleSide});
const xs=[-3.05,-1.85,-.53,.81,1.83,2.71,3.47];const ix=xs[2];
function axis(x){return -.095*x*x+.10*x+.25}
function top(x){let ridge=.34+.14*Math.sin(x*.58);let scallop=0;for(const t of xs)scallop=Math.max(scallop,Math.exp(-Math.pow((x-t)/.42,2)));return ridge-.11*scallop}
function bottom(x){return -1.65+.075*Math.pow(Math.abs(x)/3.8,2)+.12*Math.exp(-Math.pow((x+3.7)/.7,2))}
function width(x){return .75+.12*Math.cos(x*.63)+.11*Math.exp(-Math.pow((x+2.5)/1.7,2))}
function recess(x,t){return .82*Math.exp(-Math.pow((x-ix)/.52,4))*Math.sin(Math.PI*t)*1.05}
function jawMesh(kind){const positions=[],uv=[],indices=[],U=116,V=34;
for(let i=0;i<=U;i++){let u=i/U,x=-3.8+7.68*u;for(let j=0;j<=V;j++){let t=j/V,y,z,w=width(x),c=axis(x),b=bottom(x),T=top(x);
if(kind==='front'){y=b+(T-b)*t;z=c+w-.15*Math.pow(2*t-1,4)-recess(x,t)}
else if(kind==='back'){y=b+(T-b)*t;z=c-w+.16*Math.pow(2*t-1,4)}
else if(kind==='base'){y=b-.09*Math.sin(Math.PI*t);z=c+w*(2*t-1)}
else if(kind==='ridge'){y=T-.12*Math.sin(Math.PI*t);z=c+w*(2*t-1)}
else if(kind==='gumfront'){y=T-.16+t*.38;z=c+w+.045+.06*Math.sin(Math.PI*t)-.10*Math.pow(t,3)}
else {y=T+.22-.09*Math.sin(Math.PI*t);z=c+(w-.05)*(2*t-1)}
positions.push(x,y,z);uv.push(u,t);
if(i<U&&j<V){let a=i*(V+1)+j,d=a+V+1;indices.push(a,d,a+1,d,d+1,a+1)}}}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g}
add(jawMesh('front'),cancellous);for(const k of ['back','base','ridge'])add(jawMesh(k),cortex);for(const k of ['gumfront','gumtop'])add(jawMesh(k),gumMat);
// Smooth ivory cortical rim follows the curved cutaway perimeter.
function tube(points,r,m){return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),100,r,10,false),m)}
for(const level of ['bottom','top']){let points=[];for(let i=0;i<=80;i++){let x=-3.8+7.68*i/80;points.push(new THREE.Vector3(x,level==='bottom'?bottom(x)+.025:top(x)-.06,axis(x)+width(x)-.12))}tube(points,level==='bottom'?.105:.052,cortex)}
// Round end caps close the exposed cross-section.
for(const x of [-3.8,3.88]){let height=top(x)-bottom(x);let cap=add(new THREE.SphereGeometry(1,48,28),cortex,x,(top(x)+bottom(x))/2,axis(x));cap.scale.set(.16,height*.51,width(x)*.97)}
// Anatomically distinct crowns, broad molars and narrower anterior teeth.
function crownGeometry(type,w,d,height){let p=[],ind=[],N=84,R=52;for(let j=0;j<=R;j++){let t=j/R,profile;
if(t<.20)profile=.55+.36*Math.sin(t/.20*Math.PI/2);
else if(t<.72)profile=.91+.09*Math.sin((t-.2)/.52*Math.PI);
else profile=.91*Math.cos((t-.72)/.28*Math.PI/2);
if(j===R)profile=.004;
for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,k=type==='molar'?4:type==='premolar'?2:1,shape=1+(type==='molar'?.075:.035)*Math.cos(k*a+.15);let cusp=t>.70?Math.sin(Math.PI*(t-.70)/.30)*(type==='molar'?.16*Math.cos(4*a+.3):type==='premolar'?.12*Math.cos(2*a):.065*Math.cos(a)):0;let y=(t-.50)*height+cusp;let x=Math.cos(a)*w*.5*profile*shape,z=Math.sin(a)*d*.5*profile*shape;p.push(x,y,z)}
}for(let j=0;j<R;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;ind.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ind);g.computeVertexNormals();return g}
function rootGeometry(len,r){let pts=[];for(let i=0;i<=25;i++){let t=i/25;pts.push(new THREE.Vector2(r*(.035+.965*Math.pow(t,.62)), -len+len*t))}return new THREE.LatheGeometry(pts,40)}
function tooth(x,i){let type=i<3?'molar':i===3?'premolar':'incisor';let w=[1.29,1.34,1.31,1.13,.94,.85,.77][i],d=i<3?1.45:i===3?1.12:.83,hh=i<3?1.55:i===3?1.65:1.63;let g=new THREE.Group();g.position.set(x,top(x)+.13+hh*.43,axis(x)+.04);g.rotation.y=Math.atan(-.19*x+.1)*-.7;model.add(g);add(crownGeometry(type,w,d,hh),enamel,0,0,0,g);for(let n of (i<2?[-1,1]:[0])){let root=add(rootGeometry(1.23,i<2?.20:.27),rootMat,n*w*.20,-hh*.45,.42,g);root.rotation.z=-n*.10}return g}
xs.forEach((x,i)=>{if(i!==2)tooth(x,i)});
const implant=new THREE.Group(),abutment=new THREE.Group(),crown=new THREE.Group();model.add(implant,abutment,crown);
const z=axis(ix)+.56,homeImplant=-.62,homeAbut=.39,homeCrown=1.20;
implant.position.set(ix,homeImplant,z);abutment.position.set(ix,homeAbut,z);crown.position.set(ix,homeCrown,z);
const profile=[new THREE.Vector2(.055,-.91),new THREE.Vector2(.19,-.83),new THREE.Vector2(.30,-.67),new THREE.Vector2(.33,-.45),new THREE.Vector2(.36,.45),new THREE.Vector2(.35,.65),new THREE.Vector2(.27,.70)];
add(new THREE.LatheGeometry(profile,96),titanium,0,0,0,implant);
class Thread extends THREE.Curve{getPoint(t,target=new THREE.Vector3()){let a=t*Math.PI*2*9.5;return target.set((.23+.15*t)*Math.cos(a),-.79+1.40*t,(.23+.15*t)*Math.sin(a))}}
add(new THREE.TubeGeometry(new Thread(),440,.058,12,false),titanium,0,0,0,implant);
add(new THREE.CylinderGeometry(.36,.36,.18,80),titanium,0,.60,0,implant);
add(new THREE.CylinderGeometry(.39,.36,.26,80),gold,0,0,0,abutment);add(new THREE.CylinderGeometry(.24,.29,.24,60),titanium,0,.22,0,abutment);add(new THREE.TorusGeometry(.37,.016,12,80),gold,0,.12,0,abutment).rotation.x=Math.PI/2;
add(crownGeometry('molar',1.40,1.5,1.52),enamel,0,0,0,crown);
// Dark stone pedestal, polished champagne edge and contact shadow.
const standMat=new THREE.MeshStandardMaterial({color:0xe9d5bd,metalness:.18,roughness:.24});let pedestal=add(new THREE.CylinderGeometry(4.3,4.42,.23,128),standMat,0,-1.92,0);pedestal.scale.z=.67;
let rim=add(new THREE.TorusGeometry(4.3,.024,12,160),gold,0,-1.80,0);rim.rotation.x=Math.PI/2;rim.scale.y=.67;
let lower=add(new THREE.TorusGeometry(4.40,.015,12,160),gold,0,-2.02,0);lower.rotation.x=Math.PI/2;lower.scale.y=.67;
const shadow=document.createElement('canvas');shadow.width=256;shadow.height=128;const sc=shadow.getContext('2d'),grad=sc.createRadialGradient(128,64,3,128,64,105);grad.addColorStop(0,'rgba(74,44,25,.35)');grad.addColorStop(1,'rgba(12,8,5,0)');sc.fillStyle=grad;sc.fillRect(0,0,256,128);let shadowPlane=add(new THREE.PlaneGeometry(7.9,3.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadow),transparent:true,depthWrite:false}),0,-1.792,0);shadowPlane.rotation.x=-Math.PI/2;
let exploded=false,spin=controls.autoRotate;function state(){q('#explode').setAttribute('aria-pressed',exploded);q('#assemble').setAttribute('aria-pressed',!exploded);q('#rotate').setAttribute('aria-pressed',spin);q('#model-status').textContent=exploded?'Разобранная модель · коронка / абатмент / титановый имплант':'Керамические зубы · десна · костная ткань · имплант'}
q('#explode').onclick=()=>{exploded=true;state()};q('#assemble').onclick=()=>{exploded=false;state()};q('#rotate').onclick=()=>{spin=!spin;controls.autoRotate=spin;state()};
function zoom(k){const v=camera.position.clone().sub(controls.target);v.setLength(THREE.MathUtils.clamp(v.length()*k,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(v);controls.update()}
q('#zoom-in').onclick=()=>zoom(.85);q('#zoom-out').onclick=()=>zoom(1.18);q('#reset').onclick=()=>{exploded=false;home();state()};state();
canvas.hidden=false;function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}new ResizeObserver(resize).observe(stage);resize();renderer.render(scene,camera);q('#fallback').hidden=true;window.modelFallback=false;
let visible=true;new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{rootMargin:'100px'}).observe(stage);const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);if(document.hidden||!visible){clock.getDelta();return;}const dt=Math.min(clock.getDelta(),.05),a=reduce?1:1-Math.exp(-dt*5);implant.position.y=THREE.MathUtils.lerp(implant.position.y,exploded?.48:homeImplant,a);abutment.position.y=THREE.MathUtils.lerp(abutment.position.y,exploded?1.72:homeAbut,a);crown.position.y=THREE.MathUtils.lerp(crown.position.y,exploded?3.05:homeCrown,a);controls.target.y=THREE.MathUtils.lerp(controls.target.y,exploded?.65:-.05,a);controls.update();renderer.render(scene,camera)}animate();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.hidden=true;q('#fallback').hidden=false;q('#model-status').textContent='3D временно недоступна. Обновите страницу.';window.modelFallback=true;document.querySelectorAll('.model-bar button').forEach(b=>b.disabled=true)});
}catch(e){console.warn('3D unavailable:',e);canvas.hidden=true;q('#fallback').hidden=false;window.modelFallback=true;q('#model-status').textContent='Иллюстрация челюсти · 3D недоступна в этом браузере';}
