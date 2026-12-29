// ---- GLB helpers: models are loaded by js/loader.js before this file runs ----
const GLBS=window.GLBS||{};
const GUNK=['pistol','assault-rifle','assault-rifle','sniper-rifle','shotgun',null,'submachine-gun','pistol','revolver','assault-rifle','assault-rifle'];
function glbFit(key,len,byH){const src=GLBS[key];if(!src)return null;const m=(THREE.SkeletonUtils?THREE.SkeletonUtils.clone(src):src.clone(true));m.traverse(x=>{if(x.isMesh){x.castShadow=false;x.receiveShadow=false}});let b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3());
 if(!byH&&sz.x>sz.z){m.rotation.y=Math.PI/2;m.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(m);sz=b.getSize(new THREE.Vector3())}
 const s=byH?len/Math.max(sz.y,.001):len/Math.max(sz.z,.001);m.scale.setScalar(s);m.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(m);const c=b.getCenter(new THREE.Vector3());
 m.position.set(-c.x,-b.min.y,-c.z);const g=new THREE.Group();g.add(m);return g}
function glbVeh(key,len,hp){if(!key)return null;const g=glbFit(key,len*1.5);if(!g)return null;g.children[0].rotation.y=Math.PI;g.isCar=1;g.hp=hp;g.traverse(x=>{if(x.isMesh)x.userData.o=g});S.add(g);return g}
function glbTree(key,h){return glbFit(key,h,true)}
function gunGLB(i){const k=GUNK[i];if(!k)return false;const g=glbFit('weapons/'+k,.55);if(!g)return false;g.updateMatrixWorld(true);const c=new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());g.position.set(-c.x,-c.y,-c.z);const w=new THREE.Group();w.add(g);gun.add(w);return true}

const $=i=>document.getElementById(i),T=THREE,M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(window.devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.8;document.body.prepend(R.domElement);
window.WEAK=((navigator.hardwareConcurrency||4)<=4)||((navigator.deviceMemory||4)<=4);
if(window.WEAK){R.shadowMap.enabled=false;R.setPixelRatio(1)}
const S=new T.Scene(),C=new T.PerspectiveCamera(70,innerWidth/innerHeight,.1,500);
S.background=new T.Color(0x8ec5ff);S.fog=new T.Fog(0x8ec5ff,80,320);C.rotation.order='YXZ';S.add(C);C.position.set(200,1.7,58);
S.add(new T.HemisphereLight(0xdfe8ff,0x4a4438,.4));
const sun=new T.DirectionalLight(0xfff0d8,1.05);sun.position.set(50,90,40);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:260});sun.shadow.camera.updateProjectionMatrix();S.add(sun);
const tex=(w,f)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t},
rp=(t,x,y)=>{t=t.clone();t.needsUpdate=true;t.repeat.set(x,y);return t};
const TM=tex(512,(g,w)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#ebe6dc':'#cdc6b8';g.fillRect(i*64,j*64,64,64)}g.strokeStyle='#7a7a8a55';for(let k=0;k<50;k++){g.beginPath();g.moveTo(Math.random()*w,Math.random()*w);g.lineTo(Math.random()*w,Math.random()*w);g.stroke()}}),
TW=tex(256,(g,w)=>{g.fillStyle='#46505c';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=Math.random()<.3?'#ffe6a0':'#8fc4f0';g.fillRect(i*64+9,j*64+9,46,46)}}),
TR=tex(256,(g,w)=>{g.fillStyle='#34373b';g.fillRect(0,0,w,w);g.fillStyle='#e8d34a';g.fillRect(0,w/2-3,w/2,6)});
const cols=[],solids=[];
const part=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
function box(x,y,z,w,h,d,m,c=1){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;S.add(o);if(c){o.c={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y-h/2,y1:y+h/2};cols.push(o.c);solids.push(o)}return o}
function kill(m){m.c.dead=1;S.remove(m);const i=solids.indexOf(m);if(i>=0)solids.splice(i,1)}
let WIN=[];const GLS=M(0x86b6d8,{metalness:.6,roughness:.08,transparent:true,opacity:.35}),MUL=M(0x3a2c20);
function FW(cx,w,zc,h,t,mat){let a=cx-w/2;const b=cx+w/2,ws=WIN.filter(q=>q-1.2>a&&q+1.2<b).sort((p,q)=>p-q),sg2=(u,v)=>{if(v-u>.01)box((u+v)/2,h/2,zc,v-u,h,t,mat(v-u,h))};for(const q of ws){sg2(a,q-1.2);a=q+1.2;box(q,1,zc,2.4,2,t,mat(2.4,2));box(q,(7+h)/2,zc,2.4,h-7,t,mat(2.4,h-7));cols.push({x0:q-1.2,x1:q+1.2,z0:zc-t/2,z1:zc+t/2,y0:2,y1:7});box(q,4.5,zc,2.4,5,.05,GLS,0).castShadow=false;box(q,4.5,zc,.06,5,.08,MUL,0);box(q,4.5,zc,2.4,.06,.08,MUL,0)}sg2(a,b)}
function shell(x,z,w,d,h,mat,dw,s){const t=.6,a=d/2-t/2,sw=(w-dw)/2;
 box(x,h/2,z-s*a,w,h,t,mat(w,h));box(x-w/2+t/2,h/2,z,t,h,d,mat(d,h));box(x+w/2-t/2,h/2,z,t,h,d,mat(d,h));
 FW(x-dw/2-sw/2,sw,z+s*a,h,t,mat);FW(x+dw/2+sw/2,sw,z+s*a,h,t,mat);
 box(x,(h+3)/2,z+s*a,dw,h-3,t,mat(dw,h-3),0);box(x,h+.25,z,w,.5,d,M(0x3a3f46),0)}
// ground, roads
const gnd=new T.Mesh(new T.PlaneGeometry(900,900),M(0x6f8f5a));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;S.add(gnd);
const road=(rot,x)=>{const m=new T.Mesh(new T.PlaneGeometry(900,14),M(0xffffff,{map:rp(TR,112,1)}));m.rotation.set(-Math.PI/2,0,rot);m.position.set(x,.03,0);m.receiveShadow=true;S.add(m)};
road(0,0);road(Math.PI/2,-70);road(Math.PI/2,70);
[-10,10].forEach(z=>box(0,.04,z,126,.08,6,M(0xa9a9a9),0));
// skyscrapers (hollow lobbies, walkable doors)
function crown(b,i){const x=b[0],z=b[1],w=b[2],d=b[3],h=b[4],k=i%3,m=M([0x8a97a6,0x6b7f95,0xa89f91,0x56616e,0x7d8c8a][i%5],{map:rp(TW,2,Math.max(1,h/20)),metalness:.2,roughness:.35}),dk=M(0x2b3038);
 let y=h+.5,ww=w*.72,dd=d*.72,th=h*.18;box(x,y+th/2,z,ww,th,dd,m,0);y+=th;
 if(k!=1){ww*=.7;dd*=.7;th=h*.14;box(x,y+th/2,z,ww,th,dd,m,0);y+=th}
 if(k==0){const sp=new T.Mesh(new T.CylinderGeometry(.15,.5,h*.2,6),M(0xcccccc));sp.position.set(x,y+h*.1,z);S.add(sp)}
 else if(k==2){const py=new T.Mesh(new T.ConeGeometry(ww*.6,h*.12,4),M(0x9ad0ff,{metalness:.3,roughness:.15}));py.rotation.y=Math.PI/4;py.position.set(x,y+h*.06,z);S.add(py)}
 else box(x+ww*.25,y+1,z,2.5,2,2.5,M(0x999999),0);
 for(let f=1;f<h/12;f++)box(x,f*12,z,w+.3,.35,d+.3,dk,0);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>box(x+a[0]*w/2,h/2,z+a[1]*d/2,.8,h+.2,.8,dk,0));
 box(x,3.6,z+b[5]*(d/2+1.3),7,.25,2.8,dk,0)}
const wm=(w,h)=>M(0xa0a0a0,{map:rp(TW,Math.max(1,w/5),Math.max(1,h/5))});
const SKYB=[];[].forEach((b,i)=>{const t=[0xffffff,0xbfd8ff,0xffe9c8,0xd0d0d8,0xaee0e8][i%5];shellV(b[0],b[1],b[2],b[3],b[4],(w,h)=>M(t,{map:rp(TW,Math.max(1,w/5),Math.max(1,h/5)),metalness:.15,roughness:.35}),5,b[5]);crownV(b,i);SKYB.push(b)});
// bank
const TS=tex(256,(g,w)=>{g.fillStyle='#bfb29a';g.fillRect(0,0,w,w);g.strokeStyle='#8f836c';g.lineWidth=2;for(let y=0;y<w;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/32%2)*32;x<w;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}});WIN=[-16.2,-10.8,-6.2,6.2,10.8,16.2];shell(0,-25,40,24,10,(w,h)=>M(0xcfc2a8,{map:rp(TS,w/5,h/5)}),5,1);WIN=[];
box(0,.06,-25,39,.12,23,M(0xffffff,{map:rp(TM,6.5,3.8),roughness:.25,metalness:.1}),0);
const sg=new T.Mesh(new T.PlaneGeometry(10,2.2),new T.MeshBasicMaterial({map:tex(256,(g,w)=>{g.fillStyle='#14213d';g.fillRect(0,0,w,w);g.fillStyle='#ffb020';g.font='bold 90px sans-serif';g.textAlign='center';g.fillText('BANK',w/2,160)})}));sg.position.set(0,9.8,-9.57);sg.scale.y=.36;S.add(sg);
box(-4,.6,-22,22,1.2,1.5,M(0x5a3a22));[-12,12].forEach(x=>box(x,5,-16,1.2,10,1.2,M(0xc8c0b0)));
[[0,8,-20],[0,3,-33],[-14,8,-33],[-12,8,-15],[12,8,-15]].forEach(p=>{const l=new T.PointLight(0xffe2b8,.55,30,1.5);l.position.set(...p);S.add(l)});
const gm=M(0x8a8f96);const sm=M(0xcfc6b6,{roughness:.45}),wd2=M(0x5a3a22,{roughness:.5}),gl=M(0x9fd0ff,{transparent:true,opacity:.25,roughness:.1});for(let k=1;k<=20;k++){box(16,k*.125,-15-(k-.5)*.6,4,k*.25,.6,sm,0);box(16,k*.25+.015,-15-(k-1)*.6-.04,4.04,.03,.1,wd2,0)}[14.1,17.9].forEach(x=>{const h=box(x,3.45,-21,.08,.08,13,wd2,0);h.rotation.x=.395;for(let k=1;k<=20;k+=2)box(x,k*.25+.5,-15-(k-.5)*.6,.05,1,.05,wd2,0)});box(-2.8,7.5,-27.1,33.2,5,.2,M(0xd8cdb4));box(18.9,7.5,-27.1,1,5,.2,M(0xd8cdb4));
cols.push({x0:13.6,x1:14,z0:-27,z1:-15,y0:0,y1:6},{x0:18,x1:18.4,z0:-27,z1:-15,y0:0,y1:6});[14,18].forEach(x=>{const sb=box(x,2.35,-21,.12,.5,13,wd2,0);sb.rotation.x=.395});[[14.1,-15.2],[17.9,-15.2],[14.1,-26.8],[17.9,-26.8]].forEach((a,i)=>{box(a[0],i<2?.6:5.6,a[1],.16,1.2,.16,wd2,0);box(a[0],i<2?1.25:6.25,a[1],.24,.24,.24,M(0xb08d3a,{metalness:.9,roughness:.3}),0)});const rg=M(0x8b1a1a);for(let k=1;k<=20;k++)box(16,k*.25+.012,-15-(k-.5)*.6,1.9,.024,.56,rg,0);
solids.push(box(0,4.9,-32,38.8,.2,10,M(0xb9b2a4),0));
const vm=M(0x6e747c,{metalness:.5});box(-18,7.5,-30,4,5,.5,vm);box(-10,7.5,-30,4,5,.5,vm);box(-8,7.5,-33.5,.5,5,7,vm);
const door=box(-14,7.5,-30,4,5,.5,M(0x9aa0a8,{metalness:.8,roughness:.3}));
const BT=tex(128,(g,w)=>{g.fillStyle='#4f9a52';g.fillRect(0,0,w,w);g.strokeStyle='#cfe8c8';g.lineWidth=5;g.strokeRect(6,6,w-12,w-12);g.beginPath();g.arc(w/2,w/2,32,0,6.3);g.stroke();g.fillStyle='#e8f5e0';g.font='bold 40px serif';g.textAlign='center';g.fillText('100',w/2,w/2+14)});
const piles=[];for(let i=0;i<10;i++){const g=new T.Group(),pm=M(0xffffff,{map:BT,roughness:.8}),bd=M(0xf2efe0,{roughness:.9});part(g,new T.BoxGeometry(1.3,.12,.9),M(0x8a6a3a),0,0,0);for(let r=0;r<3;r++)for(let c=-1;c<=1;c+=2){part(g,new T.BoxGeometry(.6,.14,.8),pm,c*.31,.13+r*.15,0);part(g,new T.BoxGeometry(.1,.145,.81),bd,c*.31,.13+r*.15,0)}g.position.set(-18+(i%5)*2.2,5.06,i<5?-35:-32);S.add(g);piles.push(g)}
const bx=(w,h,d)=>new T.BoxGeometry(w,h,d),cy=(r,h,s)=>new T.CylinderGeometry(r,r,h,s||10),sp=r=>new T.SphereGeometry(r,10,8),wd=M(0x5a3a22,{roughness:.5}),mtl=M(0x2b2f36,{metalness:.6,roughness:.4}),gr=M(0x2f7d32),FM=[0xe74c3c,0xf1c40f,0xff69b4,0xffffff,0x9b59b6].map(c=>M(c));
const blk=(x,z,w,d,h,y)=>{const c={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y||0,y1:(y||0)+h};cols.push(c);return c},pt=(g,m,x,y,z)=>part(S,g,m,x,y,z);
function bench(x,z,y=0){if(GLBS['street/bench']){const bb=glbFit('street/bench',1.8,false);if(bb){bb.position.set(x,y,z);S.add(bb);return}}pt(bx(2,.1,.5),wd,x,y+.45,z);pt(bx(2,.45,.07),wd,x,y+.75,z-.22);[-.85,.85].forEach(a=>pt(bx(.08,.45,.5),mtl,x+a,y+.22,z));blk(x,z,2,.6,.9,y)}
function atm(x,z,f,y=0){pt(bx(.9,2,.6),mtl,x,y+1,z);pt(bx(.6,.4,.02),M(0x66b3ff,{emissive:0x2a7fd4}),x,y+1.45,z+f*.31);pt(bx(.5,.15,.1),M(0x111111),x,y+1.1,z+f*.33);pt(bx(.3,.03,.02),M(0x33ff66,{emissive:0x33ff66}),x,y+.85,z+f*.31);blk(x,z,.9,.6,2,y)}
function plant(x,z,y=0,s=1){pt(cy(.28*s,.5*s),M(0x8a5a3a),x,y+.25*s,z);[[0,.9,0,.4],[.2,.7,.1,.3],[-.2,.75,-.1,.3],[0,1.25,0,.28]].forEach(a=>pt(sp(a[3]*s),gr,x+a[0]*s,y+a[1]*s,z+a[2]*s));blk(x,z,.6*s,.6*s,1,y)}
function flowers(x,z,w,d){pt(bx(w,.3,d),M(0x4a3426),x,.15,z);pt(bx(w,.12,d),gr,x,.36,z);for(let i=0;i<Math.round(w*d*1.5);i++)pt(sp(.09),FM[i%5],x+(Math.random()-.5)*(w-.3),.42,z+(Math.random()-.5)*(d-.3)).castShadow=false}
function tree(x,z){const gt=glbTree('props/tree',6);if(gt){gt.position.set(x,0,z);gt.rotation.y=Math.random()*6.28;S.add(gt);cols.push({x0:x-.45,x1:x+.45,z0:z-.45,z1:z+.45,y0:0,y1:2.4});return}pt(cy(.25,3,8),M(0x5a3a22),x,1.5,z);[[0,3.6,0,1.6],[.8,3,.4,1.1],[-.7,3.2,-.4,1.2]].forEach(a=>pt(new T.IcosahedronGeometry(a[3],1),gr,x+a[0],a[1],z+a[2]));blk(x,z,.6,.6,3)}
function lamp(x,z,r){pt(cy(.08,6,6),mtl,x,3,z);pt(bx(.08,.08,1.2),mtl,x,6,z+r*.6);pt(sp(.18),M(0xfff2b0,{emissive:0xffe08a}),x,5.9,z+r*1.1);blk(x,z,.3,.3,6)}
function desk(x,z,y=0){pt(bx(2.2,.08,1),wd,x,y+.75,z);pt(bx(2,.7,.9),M(0x3d2b1f),x,y+.37,z);pt(bx(.5,.35,.04),mtl,x,y+1,z-.2);pt(bx(.5,.04,.2),mtl,x,y+.8,z+.05);pt(bx(.5,.5,.5),M(0x222222),x,y+.35,z+.95);blk(x,z,2.2,1,1,y)}
[[-15,-17.5],[-11,-17.5],[6,-17.5],[9.5,-17.5]].forEach(a=>bench(a[0],a[1]));bench(0,-28.5,5);
[-8.5,-6,6,8.5].forEach(x=>atm(x,-13.95,-1));[-12,-9,9,12].forEach(x=>atm(x,-12.7,1));
[[-18.5,-14.5],[18.5,-14.5],[-18.5,-20],[-18.5,-26],[-4.5,-14.8],[4.5,-14.8],[-18.5,-31],[18.5,-31]].forEach(a=>plant(a[0],a[1]));plant(18.5,-35,5);plant(18.5,-29,5);
[-12,-5,2,9].forEach(x=>desk(x,-33.5));[-3,3,9].forEach(x=>desk(x,-34.5,5));
[[-8,-20],[8,-20],[0,-30]].forEach(a=>{pt(cy(.9,.2),M(0xfff2d0,{emissive:0xffe0a0}),a[0],9.2,a[1]);pt(cy(.03,1.5,4),mtl,a[0],9.9,a[1])});
[[-19.34,-18],[-19.34,-22],[19.34,-18],[19.34,-22]].forEach((a,i)=>{pt(bx(.08,1.7,2.4),wd,a[0],3.2,a[1]);pt(bx(.1,1.4,2.1),M([0x2e5e8c,0x8c4a2e,0x3b7a57,0x7a3b6e][i]),a[0]+(a[0]<0?.02:-.02),3.2,a[1])});
box(0,.09,-17,10,.04,6,M(0x8b1a1a),0);
[-60,-52,-44,-36,-28,28,36,44,52,60].forEach(x=>{tree(x,-8);tree(x,8.5)});
[-58,-40,-22,22,40,58].forEach(x=>{lamp(x,-7.6,1);lamp(x,7.6,-1)});
[-48,-38,-30,30,38,48].forEach(x=>{bench(x,-11.5);bench(x,11.5)});
[[-45,-16],[-33,-16],[33,-16],[45,-16],[-45,16],[-33,16],[33,16],[45,16],[-14,-10],[14,-10]].forEach(a=>flowers(a[0],a[1],5,1.4));
bench(-6,-9.2);bench(6,-9.2);tree(-21,-9);tree(21,-9);
{const st2=M(0xe6dfd0,{roughness:.55}),stf=M(0xeae4d6,{roughness:.5,flatShading:true}),dk2=M(0x8a8478,{roughness:.8}),cr=M(0xe9e0cc,{roughness:.7}),gd=M(0xb08d3a,{metalness:.9,roughness:.3}),mc=M(0xb8bec6,{metalness:.9,roughness:.25});
[-10.9,-7.4,-3.9,3.9,7.4,10.9].forEach(x=>{pt(cy(.72,.35,16),st2,x,.18,-10.5);pt(new T.CylinderGeometry(.5,.58,8.05,16),stf,x,4.37,-10.5);pt(new T.CylinderGeometry(.72,.52,.4,16),st2,x,8.6,-10.5);pt(bx(1.5,.2,1.5),st2,x,8.9,-10.5);blk(x,-10.5,1.2,1.2,9)});
pt(bx(25,.6,3.45),st2,0,9.1,-11.275);pt(bx(25,.8,3.4),dk2,0,9.8,-11.3);pt(bx(26,.4,3.9),st2,0,10.4,-11.05);
const ps=new T.Shape();ps.moveTo(-12.9,0);ps.lineTo(12.9,0);ps.lineTo(0,2.6);ps.closePath();pt(new T.ExtrudeGeometry(ps,{depth:.5,bevelEnabled:false}),st2,0,10.6,-10.05);const ps2=new T.Shape();ps2.moveTo(-11.3,.25);ps2.lineTo(11.3,.25);ps2.lineTo(0,2.2);ps2.closePath();pt(new T.ExtrudeGeometry(ps2,{depth:.06,bevelEnabled:false}),M(0x9a8d78),0,10.6,-9.55);
[-19.4,-13.5,13.5,19.4].forEach(x=>pt(bx(1.2,10,.4),st2,x,5,-12.8));
[-16.2,-10.8,-6.2,6.2,10.8,16.2].forEach(q=>{pt(bx(2.9,.2,.45),st2,q,1.95,-12.8);pt(bx(2.9,.3,.35),st2,q,7.15,-12.85)});
[[-11.25,-12.75,18.5,.5],[11.25,-12.75,18.5,.5],[-20.25,-25,.5,25],[20.25,-25,.5,25],[0,-37.25,41,.5]].forEach(a=>pt(bx(a[2],.5,a[3]),dk2,a[0],.25,a[1]));
[[-16.3,-12.75,7.4,.7],[16.3,-12.75,7.4,.7],[-20.35,-25,.7,25.4],[20.35,-25,.7,25.4],[0,-37.35,41,.7]].forEach(a=>pt(bx(a[2],.4,a[3]),st2,a[0],10.2,a[1]));
pt(bx(38.8,.05,22.8),cr,0,9.97,-25);[-16,-20,-24,-28,-32,-36].forEach(z=>pt(bx(38.8,.3,.5),cr,0,9.85,z));[-16,-8,0,8,16].forEach(x=>pt(bx(.5,.3,22.8),cr,x,9.85,-25));
[-19.3,19.3].forEach(x=>pt(bx(.2,1.6,22.8),wd,x,.8,-25));pt(bx(38.8,1.6,.2),wd,0,.8,-36.3);
[[3.9,0xc9a34a],[3.4,0x1d2f5a],[2.7,0xc9a34a],[2.1,0xe8e4dc]].forEach((a,i)=>pt(cy(a[0],.01,48),M(a[1],{roughness:.3}),0,.12+i*.004,-17.6));
pt(bx(22,1.7,.04),GLS,-4,2.05,-22.3).castShadow=false;[-14,-9,-4,1].forEach(x=>pt(cy(.03,1.7,6),gd,x,2.05,-22.3));
for(let r=0;r<3;r++)for(let c=0;c<7;c++)pt(bx(1.2,.55,.1),M((r+c)%2?0x7a8088:0x8c929a,{metalness:.8,roughness:.4}),-18.6+c*1.5,5.5+r*.65,-36.3);
part(door,new T.TorusGeometry(1.3,.12,8,24),mc,0,0,.3);part(door,new T.CylinderGeometry(.3,.3,.2,16).rotateX(Math.PI/2),mc,0,0,.32);[0,1,2,3].forEach(k=>{part(door,new T.BoxGeometry(2.6,.1,.1),mc,0,0,.32).rotation.z=k*Math.PI/4})}
const HOUSES=[],SHOP={x:-8,z:78};
function house(x,z,open,h=4,w=10,d=8,wall=0xd9cbb0){const wm=M(wall,{roughness:.8}),fm=M(0x8a6a4a),rm=M(0x8b3a2e),t=.4,zf=z-d/2+t/2,hw=w/2;
 box(x,h/2,z+d/2-t/2,w,h,t,wm);box(x-(hw+1.2)/2,h/2,zf,hw-1.2,h,t,wm);box(x+(hw+1.2)/2,h/2,zf,hw-1.2,h,t,wm);box(x,(2.8+h)/2,zf,2.4,h-2.8,t,wm,0);
 box(x-hw+t/2,h/2,z,t,h,d,wm);box(x+hw-t/2,h/2,z,t,h,d,wm);box(x,h+.15,z,w+.4,.3,d+.4,rm,0);box(x,.08,z,w-.4,.16,d-.4,fm,0);
 for(let f=4;f<h;f+=4)box(x,f,z,w-.4,.2,d-.4,fm,0);
 const bx0=x+hw-t-.9,bz0=z+d/2-1.7;box(bx0,.45,bz0,1.8,.9,2.8,M(0xd9d0c0));box(bx0,.95,bz0+1.1,1.1,.2,.5,M(0xffffff));box(x-hw+.9,.35,z-1,1,.7,2.2,M(0x2f5d8a));box(x,.4,z+.5,1.6,.8,1.1,fm);box(x-hw+.6,.95,z+d/2-.7,.9,1.9,.9,M(0xeeeeee));
 const door=box(x,1.4,zf,2.4,2.8,.25,M(0x6b4a2a));winMake(x,z,h,w,d,hw,zf);HOUSES.push({x,z,dx:x,dz:zf,door,lock:!open});return door}
let _wt=null;function winTex(){if(_wt)return _wt;return _wt=tex(128,(g,w)=>{g.fillStyle='#0b1f4a';g.fillRect(0,0,w,w);const gr=g.createLinearGradient(0,0,w,w);gr.addColorStop(0,'rgba(140,180,255,.45)');gr.addColorStop(.5,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,w);g.fillStyle='#dfe8ff';g.fillRect(0,w/2-3,w,6);g.fillRect(w/2-3,0,6,w);g.fillRect(0,0,w,4);g.fillRect(0,w-4,w,4);g.fillRect(0,0,4,w);g.fillRect(w-4,0,4,w)})}
function winMake(x,z,h,w,d,hw,zf){const wm=new T.MeshBasicMaterial({map:winTex()}),F=h<=7?1:h<=11?2:3;const fw=new T.Mesh(new T.PlaneGeometry(2.2,h-3.4),wm);fw.position.set(x,(3.2+h)/2,zf-.23);fw.rotation.y=Math.PI;S.add(fw);for(let i=0;i<F;i++){const sd=i%2?-1:1,m=new T.Mesh(new T.PlaneGeometry(1.4,1.3),wm);m.position.set(x+sd*(hw+.02),2.1+4*i,z);m.rotation.y=sd*Math.PI/2;S.add(m)}}
const SELLER={x:SHOP.x,z:SHOP.z+2.2};
houseS(SHOP.x,SHOP.z,1,4,10,8,0xf2e2b0);

for(let i=0;i<6;i++)box(SHOP.x-5+.8+i*(10/6),4.3,73.9,10/6,.35,.8,M(i%2?0xffffff:0xd62828),0);
box(SHOP.x,.55,78.6,4.2,1.1,.8,M(0x7a4a22));box(SHOP.x-2.5,1.2,81,3,2.4,.8,M(0x6b4a2a));box(SHOP.x+2.5,1.2,81,3,2.4,.8,M(0x6b4a2a));
for(let i=0;i<8;i++)box(SHOP.x-4.2+(i%4)*2.8,1.9+(i>3?.9:0),81.05,.5,.4,.4,M([0xe74c3c,0xf1c40f,0x3498db,0x2ecc71][i%4]),0);
const SG=person(SELLER.x,SELLER.z,0x2e8b57,0);
const SHOPS=[{n:'Оружейный магазин',x:SELLER.x,z:SELLER.z,cash:480000,full:480000,gun:1,dead:0,t:0,sel:SG},{n:'Продуктовый',x:-40,z:112.2,cash:160000,full:160000,gun:0,dead:0,t:0},{n:'Минимаркет',x:40,z:112.2,cash:200000,full:200000,gun:0,dead:0,t:0},{n:'Оружейный №2',x:-100,z:122.2,cash:320000,full:320000,gun:1,dead:0,t:0},{n:'Оружейный №3',x:100,z:122.2,cash:320000,full:320000,gun:1,dead:0,t:0},{n:'Продуктовый №2',x:-130,z:82.2,cash:160000,full:160000,gun:0,dead:0,t:0},{n:'Минимаркет №2',x:130,z:82.2,cash:200000,full:200000,gun:0,dead:0,t:0}];
SG.shop=SHOPS[0];houseS(-40,110,1,4,10,8,0xc6f0d0);houseS(40,110,1,4,10,8,0xffd6a5);houseS(-100,120,1,4,10,8,0xc6f0d0);houseS(100,120,1,4,10,8,0xffd6a5);houseS(-130,80,1,4,10,8,0xc6f0d0);houseS(130,80,1,4,10,8,0xffd6a5);
for(const sh of SHOPS.slice(1)){sh.sel=person(sh.x,sh.z,0xd35400,0);sh.sel.shop=sh;box(sh.x,.55,sh.z-1.6,4.2,1.1,.8,M(0x7a4a22))}
const shSign=new T.Mesh(new T.PlaneGeometry(3.6,.9),new T.MeshBasicMaterial({map:tex(256,(g,w)=>{g.fillStyle='#1b7f3b';g.fillRect(0,0,w,w);g.fillStyle='#fff';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText('МАГАЗИН',w/2,w/2+18)})}));shSign.position.set(SHOP.x,3.3,73.9);shSign.rotation.y=Math.PI;S.add(shSign);
// vehicles & people
const wg=new T.CylinderGeometry(.4,.4,.3,10).rotateZ(Math.PI/2);
function car(col,L){const gv=glbVeh(col==0x1a2a6a?'vehicles/police':['vehicles/car','vehicles/sports','vehicles/suv'][(Math.random()*3)|0],L,300);if(gv)return gv;const g=new T.Group(),m=M(col,{metalness:.6,roughness:.3});
 part(g,new T.BoxGeometry(2.1,.9,L),m,0,.8,0);part(g,new T.BoxGeometry(1.9,.8,L*.45),M(0x223344,{metalness:.9,roughness:.1}),0,1.6,L*.1);
 part(g,new T.SphereGeometry(.22,8,8),M(0xe0b090),-.45,1.6,L*.1);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>part(g,wg,M(0x111),a[0]*1.05,.4,a[1]*L*.33));g.hp=250;g.isCar=1;g.traverse(m=>{if(m.isMesh)m.userData.o=g});S.add(g);return g}
function person(x,z,c,gn){const g=new T.Group(),sw=c==0x111111,rn=a=>a[Math.random()*a.length|0],sk=rn([0xf1c9a5,0xd9a37c,0x8d5a3b,0x5c3a24]),hr=rn([0x1a1a1a,0x4a3020,0xb08040,0x777777]),pa=gn?(sw?0x1a1a1a:0x2a2f3a):rn([0x2c3e50,0x4a4a4a,0x1f3a5f,0x5d4a36]),sM=M(sk),cM=M(c),pM=M(pa),dk=M(0x111111),B=(w,h,d,m,px,py,pz,pr=g)=>part(pr,new T.BoxGeometry(w,h,d),m,px,py,pz),Cy=(r1,r2,h,m,px,py,pz,pr=g)=>part(pr,new T.CylinderGeometry(r1,r2,h,10),m,px,py,pz);
const t=Cy(.22,.18,.62,cM,0,1.3,0);t.scale.z=.65;Cy(.18,.18,.22,pM,0,.95,0).scale.z=.7;Cy(.06,.07,.1,sM,0,1.65,0);
const hd=part(g,new T.SphereGeometry(1,14,12),sM,0,1.78,0);hd.scale.set(.15,.19,.17);hd.userData.hd=1;
B(.025,.04,.03,sM,0,1.75,-.17);[-1,1].forEach(s=>part(g,new T.SphereGeometry(.018,6,6),dk,s*.055,1.79,-.15));
const hh=part(g,new T.SphereGeometry(1,14,8,0,6.3,0,sw?1.9:1.6),sw?dk:M(hr),0,1.81,.01);hh.scale.set(.17,.2,.19);
if(sw)B(.28,.06,.05,M(0x000000,{metalness:.9,roughness:.1}),0,1.78,-.17);else if(gn){Cy(.17,.17,.07,cM,0,1.93,0);B(.2,.02,.12,cM,0,1.9,-.19)}
if(gn){B(.46,.42,.32,sw?M(0x222a22):dk,0,1.38,0);B(.4,.06,.28,dk,0,1.02,0)}
const lg=s=>{const p=new T.Group();p.position.set(s*.1,.92,0);g.add(p);Cy(.085,.065,.85,pM,0,-.43,0,p);B(.11,.07,.26,dk,0,-.88,-.04,p);return p};g.lL=lg(-1);g.lR=lg(1);
const ar=s=>{const p=new T.Group();p.position.set(s*.28,1.52,0);g.add(p);Cy(.055,.045,.56,cM,0,-.28,0,p);part(p,new T.SphereGeometry(.05,8,8),sM,0,-.6,0);return p};g.aL=ar(-1);g.aR=ar(1);
if(gn){g.aR.rotation.x=1.35;g.aL.rotation.x=1.25;g.aL.rotation.z=.2;B(.07,.09,.7,dk,.05,1.3,-.5)}
g.traverse(m=>{if(m.isMesh)m.userData.o=g});g.position.set(x,0,z);g.hp=100;S.add(g);return g}
function personOld(x,z,c,gn){const g=new T.Group(),b=part(g,new T.CylinderGeometry(.3,.32,.9,8),M(c),0,1,0),h=part(g,new T.SphereGeometry(.2,8,8),M(0xe0b090),0,1.65,0),l=part(g,new T.CylinderGeometry(.26,.26,.55,8),M(0x222233),0,.28,0);
 b.userData.o=h.userData.o=l.userData.o=g;h.userData.hd=1;if(gn)part(g,new T.BoxGeometry(.08,.1,.6),M(0x111),.3,1.2,-.35);g.position.set(x,0,z);g.hp=100;S.add(g);return g}
const CARS=[],tr=[];for(let i=0;i<8;i++){const d=i%2?1:-1,c=car([0xc0392b,0x2980b9,0xf1c40f,0xecf0f1,0x27ae60][i%5],4.3);c.position.set(-140+i*38,0,d*3.6);c.rotation.y=-d*Math.PI/2;tr.push({c,d,v:8+Math.random()*6});c.ai=1;CARS.push(c)}
const LOOPS=[{pts:[[-58,-11],[58,-11],[58,11],[-58,11]]},{pts:[[180,80],[290,80],[290,120],[180,120]]}];
LOOPS.forEach(L=>{L.seg=[];L.len=0;for(let i=0;i<L.pts.length;i++){const a=L.pts[i],b=L.pts[(i+1)%L.pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);L.seg.push(l);L.len+=l}});
function loopAt(L,s){s=((s%L.len)+L.len)%L.len;for(let i=0;i<L.pts.length;i++){const l=L.seg[i];if(s<=l){const a=L.pts[i],b=L.pts[(i+1)%L.pts.length],t=s/l;return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l}}s-=l}return {x:L.pts[0][0],z:L.pts[0][1],dx:1,dz:0}}
const peds=[];for(let i=0;i<230;i++){const li=i<190?0:1,L=LOOPS[li],s0=Math.random()*L.len,q=loopAt(L,s0);peds.push({p:glbPed(person(q.x,q.z,[0xc0392b,0x16a085,0x8e44ad,0xd35400,0xf1c40f,0x2980b9][i%6]),i),L,li,s:s0,d:Math.random()<.5?1:-1,v:1+Math.random(),st:0,tt:0})}
let pk=car(0x0b0b0d,5.2),CAR={x:8,y:0,z:3,th:Math.PI/2,v:0};pk.position.set(8,0,3);pk.rotation.y=CAR.th;CARS.push(pk);[[-40,5.8],[-30,5.8],[-24,-5.8],[26,-5.8],[36,5.8],[46,-5.8],[-9,-5.8],[9,-5.8]].forEach((a,i)=>{const c=car([0x7f8c8d,0x8e44ad,0x16a085,0xd35400,0x2c3e50,0xbdc3c7,0xd62828,0x1d4ed8][i],4.3);c.position.set(a[0],0,a[1]);c.rotation.y=Math.PI/2;c.col=blk(a[0],a[1],4.4,2.2,1.6);CARS.push(c)});
const guards=[[-8,-17],[8,-17],[-14,-26],[3,-29]].map(p=>{const g=person(p[0],p[1],0x1d2f5a,1);g.tm=Math.random();return g});
const civ=[];[[-10,-25,0xf1c40f],[-4,-25,0xf1c40f],[2,-25,0xf1c40f],[-17,-30,0x2ecc71],[-17,-14,0x2ecc71]].forEach(a=>civ.push(person(a[0],a[1],a[2])));
for(let i=0;i<25;i++)civ.push(Object.assign(person(-16+Math.random()*28,-19.5+Math.random()*5,[0x3498db,0xe67e22,0x95a5a6,0x9b59b6][i%4]),{wd:1}));
let tg=guards.slice(),foes=guards.slice(),bars=[];SHOPS.forEach(s=>{if(s.sel)tg.push(s.sel)});
peds.forEach(o=>tg.push(o.p));
// weapons
const W=[{n:'Пистолет',a:0,r:.22,d:25,g:40,s:.012,k:.012,p:1,l:.22,c:0x222222},{n:'АК',a:1,r:.1,d:35,g:80,s:.03,k:.012,p:1,l:.7,c:0x5a3a22},{n:'Пулемёт',a:1,r:.07,d:28,g:70,s:.045,k:.008,p:1,l:.8,c:0x2d3a2d},{n:'Винтовка',a:0,r:.8,d:90,g:200,s:.004,k:.035,p:1,l:.85,c:0x2a2a2a},{n:'Дробовик',a:0,r:.9,d:14,g:25,s:.07,k:.05,p:8,l:.65,c:0x4a2d1a},{n:'C4',a:0,r:.8,d:0,g:1,s:0,k:0,p:1,l:.2,c:0},{n:'P90',a:1,r:.06,d:18,g:45,s:.03,k:.01,p:1,l:.5,c:0x2a2a2a},{n:'Пистолет-очередь',a:0,r:.35,d:22,g:50,s:.012,k:.014,p:1,l:.25,c:0x222222,burst:3},{n:'Револьвер',a:0,r:.5,d:60,g:120,s:.01,k:.05,p:1,l:.35,c:0x7a5a2a},{n:'M4A1',a:1,r:.09,d:30,g:90,s:.02,k:.01,p:1,l:.75,c:0x333a33},{n:'Штурмовая винтовка',a:1,r:.12,d:40,g:100,s:.025,k:.015,p:1,l:.8,c:0x4a5a3a}];
const SC=[['Коллиматор',1,'•'],['Голографический',1,'◎'],['2x',2,'┼'],['3x',3,'┼'],['4x',4,'┼'],['5x',5,'┼'],['6x',6,'┼']];
const gun=new T.Group();C.add(gun);let wi=0,si=0,kick=0,cd=0,held=0;
const GB=i=>{const st=M(0x2a2d33,{metalness:.85,roughness:.35}),bk=M(0x15171a,{roughness:.6}),wo=M(0x6b3f1f,{roughness:.55}),br=M(0xb08d3a,{metalness:.9,roughness:.3}),ch=M(0x9aa0a8,{metalness:.95,roughness:.2}),G=(g,m,x,y,z,rx)=>{const o=part(gun,g,m,x,y,z);if(rx)o.rotation.x=rx;return o},cz=(r,l,s)=>new T.CylinderGeometry(r,r,l,s||10).rotateX(Math.PI/2);
if(i>=6){G(bx(.07,.11,.5),M(W[i].c),0,0,-.25);G(bx(.05,.14,.1),M(0x111),0,-.14,-.08)}
else if(i==5){G(bx(.1,.05,.2),M(0xc8c0b0),0,0,-.2);G(bx(.102,.02,.07),M(0x151515),0,.035,-.2);G(bx(.02,.02,.02),M(0xff2020,{emissive:0xff2020}),.03,.035,-.1)}
else if(i==0){G(bx(.045,.05,.22),st,0,.03,-.12);G(bx(.04,.035,.2),bk,0,-.005,-.12);G(cz(.011,.03),ch,0,.03,-.24);G(bx(.038,.13,.06),bk,0,-.09,-.03,.22);G(bx(.01,.012,.14),bk,0,-.045,-.1);G(bx(.03,.02,.07),bk,0,-.04,-.09);G(bx(.008,.025,.01),bk,0,.062,-.01);G(bx(.008,.02,.01),bk,0,.062,-.22);for(let k=0;k<4;k++)G(bx(.047,.04,.004),bk,0,.03,-.005-k*.012);G(bx(.01,.03,.012),ch,0,-.025,-.07)}
else if(i==1){G(bx(.05,.07,.34),st,0,0,-.2);G(bx(.045,.03,.3),st,0,.05,-.22);G(bx(.056,.05,.22),wo,0,-.015,-.5);G(bx(.05,.028,.22),wo,0,.04,-.5);G(cz(.012,.26),st,0,.055,-.5);G(cz(.011,.3),st,0,.01,-.78);G(cz(.017,.06),st,0,.01,-.94);G(bx(.008,.04,.01),st,0,.05,-.88);G(bx(.03,.02,.02),st,0,.055,-.3);G(bx(.04,.14,.07),st,0,-.11,-.25,.15);G(bx(.04,.14,.07),st,0,-.23,-.2,.45);G(bx(.045,.12,.06),bk,0,-.095,-.05,.3);G(bx(.01,.02,.08),st,0,-.045,-.15);G(bx(.045,.1,.26),wo,0,-.025,.12);G(bx(.05,.12,.02),st,0,-.025,.26)}
else if(i==2){G(bx(.06,.09,.42),bk,0,0,-.22);G(bx(.065,.03,.34),st,0,.06,-.24);G(cz(.034,.3),bk,0,0,-.62);for(let k=0;k<6;k++)G(bx(.071,.008,.03),st,0,.03,-.52-k*.045);G(cz(.014,.5),st,0,.005,-1);G(cz(.02,.07),st,0,.005,-1.25);G(bx(.01,.05,.012),st,0,.045,-1.18);G(bx(.09,.13,.16),st,0,-.115,-.26);G(bx(.075,.04,.15),bk,0,-.19,-.26);for(let k=0;k<7;k++)G(cz(.008,.04),br,.055,-.1,-.2-k*.018).rotation.y=1.57;G(bx(.01,.1,.01),st,-.03,-.06,-.95,.5);G(bx(.01,.1,.01),st,.03,-.06,-.95,.5);G(bx(.045,.13,.07),bk,0,-.1,-.08,.25);G(bx(.05,.12,.28),bk,0,-.02,.14);G(bx(.06,.14,.02),st,0,-.02,.29);G(bx(.02,.05,.2),st,0,.08,-.3)}
else if(i==3){G(bx(.045,.07,.32),st,0,0,-.2);G(cz(.012,.72),st,0,.005,-.72);G(cz(.019,.07),st,0,.005,-1.1);G(bx(.052,.06,.36),wo,0,-.02,-.52);G(bx(.05,.1,.36),wo,0,-.035,.17);G(bx(.052,.13,.03),bk,0,-.04,.36);G(bx(.03,.012,.3),bk,0,.042,-.2);G(bx(.03,.07,.08),bk,0,-.07,-.2);G(bx(.01,.012,.1),st,0,-.045,-.12);G(cz(.005,.05),st,.045,.01,-.12).rotation.y=1.57;G(sp(.012),st,.075,.01,-.12);G(bx(.045,.05,.18),wo,0,.045,.05);G(bx(.008,.06,.008),st,.03,-.05,-.8,.5);G(bx(.008,.06,.008),st,-.03,-.05,-.8,.5)}
else{G(bx(.052,.07,.28),st,0,0,-.16);G(cz(.021,.62),st,0,.02,-.6);G(cz(.017,.5),st,0,-.035,-.52);G(bx(.062,.055,.22),wo,0,-.035,-.45);G(bx(.05,.1,.3),wo,0,-.025,.17);G(bx(.054,.12,.03),bk,0,-.03,.33);G(sp(.01),br,0,.047,-.9);G(bx(.045,.12,.06),bk,0,-.095,-.06,.25);G(bx(.01,.02,.08),st,0,-.045,-.12);G(bx(.054,.02,.06),st,0,.03,-.1);for(let k=0;k<4;k++)G(cy(.011,.06),M(0xc0392b),.04,0,-.2-k*.03)}
const fm=G(sp(.04),M(0xffcc66,{emissive:0xffaa33}),0,.01,-([.27,.96,1.3,1.15,.95,.6,1.2,.27,.4,1.2,1.2][i]||.8));fm.visible=false;fm.castShadow=false;gun.fm=fm};
const OWN=[1,0,0,0,0,1,0,0,0,0,0];let c4n=3;const PRJ=[];
function setW(i){if(!OWN[i])return;wi=i;gun.clear();if(!gunGLB(i))GB(i);gun.position.set(.24,-.3,-.72);gun.scale.setScalar(([1.4,.8,.65,.6,.75,1.6,.9,1.4,1.4,.8,.8][i]||.9));return;const w=W[i];part(gun,new T.BoxGeometry(.07,.1,w.l),M(w.c,{metalness:.7,roughness:.35}),0,0,-w.l/2);part(gun,new T.BoxGeometry(.06,.16,.08),M(0x111),0,-.12,-.1);if(w.l>.5)part(gun,new T.BoxGeometry(.05,.05,.2),M(0x111),0,.07,-w.l*.6);gun.position.set(.24,-.3,-.72)}
function cycS(){si=(si+1)%SC.length;$('xh').innerHTML=RT[si];snd('square',.12,320,.05);$('vig').style.display=SC[si][1]>1?'block':'none'}
setW(0);
// state
const P={x:200,y:0,z:58,vy:0,yaw:0,pitch:0,hp:100,car:0},K={},mv={x:0,z:0};
let quest=0,qT=60,bankOn=0,snDone=0,seenT=0,seenNow=false,homeLvl=0,GARAGE=null,OWNC=[],helis=[],PCH=[];let spr=0,alarm=0,run=0,step=-1,money=0,hosts=0,peace=0,barr=null,bomb=-1,hudT=0,fl=0,mt=0,ct='joy',bs=72,nick='';
const rc=new T.Raycaster(),v1=new T.Vector3(),v2=new T.Vector3();
const say=t=>{const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(mt);mt=setTimeout(()=>m.style.opacity=0,3500)};
const flash=(c,t)=>{$('fl').style.background=c;fl=t};
function setObj(){if(!bankOn){$('obj').textContent=questTxt();return}const k=guards.filter(g=>g.hp<=0).length;$('obj').textContent=['Зайди в банк и обезвредь охранников ('+k+'/4)','Заблокируй вход: встань у двери внутри банка и нажми E','Поднимись по лестнице к хранилищу (2 этаж) и нажми E — взрывчатка','Собери деньги: $'+money.toLocaleString()+' / $100,000,000','Возьми всех заложников (E рядом): '+hosts+'/'+civ.length,'Переговоры…','Уезжай на чёрном пикапе (E у машины)'][step]}
function end(t){run=0;$('end').style.display='flex';$('et').textContent=t;document.exitPointerLock&&document.exitPointerLock()}
function push(o,r,h){for(const c of cols){if(c.dead||o.y+h<=c.y0||o.y>=c.y1)continue;const cx=Math.max(c.x0,Math.min(o.x,c.x1)),cz=Math.max(c.z0,Math.min(o.z,c.z1)),dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);if(d<r){if(d>1e-4){o.x+=dx/d*(r-d);o.z+=dz/d*(r-d)}else o.x=c.x1+r}}}
function gy(x,z,y){if(x>14&&x<18&&z<-15&&z>-27)return Math.min(20,Math.ceil((-15-z)/.6))*.25;if(z<-27&&z>-37&&x>-19.4&&x<19.4&&y>1)return 5;return 0}
function los(f){const ax=f.position.x,az=f.position.z,bx=P.x,bz=P.z,ay=f.position.y+1.5,by=P.y+1.4,d=Math.hypot(bx-ax,bz-az);if(d>(f.sw?50:28))return 0;const n=Math.ceil(d/.12);for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=ay+(by-ay)*t;for(const c of cols){if(!c.dead&&y>=c.y0&&y<=c.y1&&x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1)return 0}}return 1}
let c4g=null,pu=[],sw0=0,polT=-1;
const SWT=tex(256,(g,w)=>{g.fillStyle='#14171b';g.fillRect(0,0,w,w);g.fillStyle='#fff';g.font='bold 80px sans-serif';g.textAlign='center';g.fillText('SWAT',w/2,w/2+28)});
function c4(x,y,z){const g=new T.Group(),cv=document.createElement('canvas'),pp=(geo,mat,px,py,pz)=>part(g,geo,mat,px,py,pz),bk=M(0x151515,{roughness:.5}),pl=M(0xd8d2b8,{roughness:.9});cv.width=128;cv.height=64;g.ctx=cv.getContext('2d');g.tex=new T.CanvasTexture(cv);
[[-.27,.14],[.27,.14],[-.27,-.14],[.27,-.14]].forEach(a=>{pp(new T.BoxGeometry(.5,.25,.09),pl,a[0],a[1],.045);pp(new T.BoxGeometry(.5,.025,.095),M(0x4a5a30),a[0],a[1]+.1,.046)});
pp(new T.BoxGeometry(1.1,.05,.12),bk,0,.14,.1);pp(new T.BoxGeometry(1.1,.05,.12),bk,0,-.14,.1);pp(new T.BoxGeometry(.42,.3,.12),bk,0,0,.16);
const lcd=new T.Mesh(new T.PlaneGeometry(.34,.12),new T.MeshBasicMaterial({map:g.tex}));lcd.position.set(0,.04,.222);g.add(lcd);
g.led=pp(new T.SphereGeometry(.025,8,8),M(0xff0000,{emissive:0xff2020}),.15,-.09,.225);
[[0xe74c3c,-.2],[0x2980b9,-.07],[0xf1c40f,.07],[0x27ae60,.2]].forEach(a=>{pp(new T.CylinderGeometry(.01,.01,.36,6),M(a[0]),a[1],-.22,.19).rotation.z=(a[1]>0?-1:1)*.35});
pp(new T.CylinderGeometry(.01,.01,.35,6),bk,.17,.33,.16);pp(new T.BoxGeometry(.06,.04,.06),M(0xb08d3a,{metalness:.9}),.17,.16,.16);
g.position.set(x,y,z);S.add(g);return g}
function c4set(n){const g=c4g.ctx;g.fillStyle='#021';g.fillRect(0,0,128,64);g.fillStyle='#3f3';g.font='bold 44px monospace';g.fillText('00:0'+n,6,48);c4g.tex.needsUpdate=true}
function van(){const gv=glbVeh('vehicles/van',6.2,400);if(gv)return gv;const g=new T.Group();part(g,new T.BoxGeometry(2.4,1.9,6.2),M(0x14171b,{metalness:.5,roughness:.4}),0,1.25,0);part(g,new T.BoxGeometry(2.3,.7,1.6),M(0x223344,{metalness:.9,roughness:.1}),0,1.6,-2.4);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>part(g,wg,M(0x111),a[0]*1.2,.5,a[1]*2));[-1,1].forEach(s=>{const p=new T.Mesh(new T.PlaneGeometry(3,.9),new T.MeshBasicMaterial({map:SWT}));p.position.set(s*1.21,1.3,.6);p.rotation.y=s*Math.PI/2;g.add(p)});g.hp=400;g.isCar=1;g.traverse(m=>{if(m.isMesh)m.userData.o=g});S.add(g);return g}
const cop=()=>{const c=car(0x1a2a6a,4.6);part(c,new T.BoxGeometry(2.14,.3,2.2),M(0xffffff),0,.9,0);return c};
function callPolice(){const mk=(c,x,th,tx,v,h)=>{c.position.set(x,0,-3.5);c.rotation.y=th;CARS.push(c);pu.push({c,tx,d:Math.sign(tx-x),v});bars.push(part(c,new T.BoxGeometry(.9,.15,.3),M(0xffffff,{emissive:0xff0000}),0,h,0))};mk(cop(),-190,-Math.PI/2,-10,26,1.65);mk(cop(),190,Math.PI/2,10,26,1.65);mk(van(),-215,-Math.PI/2,-24,24,2.4)}
const FX=[];let shk=0;
const FXT={};
(()=>{const cv=()=>{const c=document.createElement('canvas');c.width=c.height=128;return c};
 let c=cv(),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.22,'rgba(255,230,140,.95)');gr.addColorStop(.55,'rgba(255,100,20,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);FXT.fire=new T.CanvasTexture(c);
 c=cv();g=c.getContext('2d');for(let i=0;i<16;i++){const x=24+Math.random()*80,y=24+Math.random()*80,r=16+Math.random()*24;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(70,70,70,.85)');q.addColorStop(1,'rgba(30,30,30,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}FXT.smoke=new T.CanvasTexture(c);
 c=cv();g=c.getContext('2d');gr=g.createRadialGradient(64,64,30,64,64,64);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.6,'rgba(255,235,190,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);FXT.ring=new T.CanvasTexture(c);
})();
function boom(x,y,z,k){const g=new T.Group();g.position.set(x,y,z);S.add(g);
 const light=new T.PointLight(0xff8a2a,10*k,40*k);light.position.set(0,1.5*k,0);g.add(light);
 const fire=[],smk=[],spk=[],deb=[];
 for(let i=0;i<14;i++){const m=new T.SpriteMaterial({map:FXT.fire,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:i%3?0xffffff:0xffc070});const sp=new T.Sprite(m);sp.position.set((Math.random()-.5)*.8*k,(Math.random()*.9+.3)*k,(Math.random()-.5)*.8*k);sp.userData.r=(.8+Math.random()*1.2)*k;sp.userData.d=Math.random()*.1;g.add(sp);fire.push(sp)}
 for(let i=0;i<12;i++){const m=new T.SpriteMaterial({map:FXT.smoke,transparent:true,depthWrite:false,color:0x4a4a4a});const sp=new T.Sprite(m);sp.position.set((Math.random()-.5)*1.5*k,(Math.random()*.5+.5)*k,(Math.random()-.5)*1.5*k);sp.userData.r=(1.4+Math.random()*1.2)*k;sp.userData.d=.15+Math.random()*.4;g.add(sp);smk.push(sp)}
 for(let i=0;i<40;i++){const m=new T.MeshBasicMaterial({color:i%2?0xffd27a:0xff8a2a});const sp=new T.Mesh(new T.SphereGeometry(.05*k*(.5+Math.random()),4,3),m);sp.position.set(0,.6*k,0);sp.userData.v=new T.Vector3(Math.random()-.5,Math.random()*.9+.2,Math.random()-.5).normalize().multiplyScalar((6+Math.random()*9)*k);g.add(sp);spk.push(sp)}
 for(let i=0;i<9;i++){const m=new T.MeshStandardMaterial({color:i%3?0x2a2a2a:0x6b4a2a,roughness:.9,emissive:0x331100});const sz=.12+Math.random()*.25;const d=new T.Mesh(new T.BoxGeometry(sz*k,sz*k*.6,sz*k),m);d.position.set(0,.5*k,0);d.userData.v=new T.Vector3(Math.random()-.5,Math.random()*.8+.6,Math.random()-.5).normalize().multiplyScalar((4+Math.random()*6)*k);d.userData.s=Math.random()*6;g.add(d);deb.push(d)}
 const rm=new T.SpriteMaterial({map:FXT.ring,transparent:true,depthWrite:false,blending:T.AdditiveBlending});const ring=new T.Sprite(rm);ring.position.set(0,.05,0);ring.scale.set(1,1,1);g.add(ring);
 FX.push({g,light,fire,smk,spk,deb,ring,t:0,k});shk=.6*k;snd('n',1,900,1.8);snd('sine',1,50,1.6,.3);flash('#ffb060',.25)}
function fxUpd(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;const t=f.t,k=f.k;
  f.light.intensity=Math.max(0,10*k*Math.exp(-t*2.6));
  f.fire.forEach(sp=>{const a=Math.max(0,t-sp.userData.d);sp.scale.setScalar(sp.userData.r*(1+a*3.5));sp.material.opacity=Math.max(0,1-a*2.2)});
  f.smk.forEach(sp=>{const a=Math.max(0,t-sp.userData.d);sp.position.y+=dt*.9*k;sp.scale.setScalar(sp.userData.r*(1+a*1.4));sp.material.opacity=Math.max(0,.75-a*.22)});
  f.spk.forEach(m=>{const v=m.userData.v;m.position.addScaledVector(v,dt);v.y-=14*dt*k;m.material.opacity=Math.max(0,1-t*1.3);m.material.transparent=true});
  f.deb.forEach(d=>{const v=d.userData.v;v.y-=18*dt*k;d.position.addScaledVector(v,dt);d.rotation.x+=d.userData.s*dt;d.rotation.z+=d.userData.s*dt*.7;if(d.position.y<.1){d.position.y=.1;v.y*=-.3;v.x*=.6;v.z*=.6}});
  const rr=Math.min(1,t*1.2);f.ring.scale.setScalar(.5+rr*9*k);f.ring.material.opacity=Math.max(0,1-t*2.4);
  if(t>3.5){S.remove(f.g);const all=[...f.fire,...f.smk,...f.spk,...f.deb,f.ring];all.forEach(o=>{if(o.geometry)o.geometry.dispose();o.material&&o.material.dispose()});FX.splice(i,1)}}}
const BAGS=[];for(let i=0;i<10;i++){const g2=new T.Group();const sk=new T.Mesh(new T.SphereGeometry(.07,10,8),M(0xc9b48a,{roughness:.95}));sk.scale.set(1,.9,1);const nk=new T.Mesh(new T.CylinderGeometry(.02,.03,.04,6),M(0xa89670));nk.position.y=.07;g2.add(sk,nk);g2.position.set(-.32+(i%5)*.1,-.42-(i>=5?.1:0),-.7);g2.visible=false;C.add(g2);BAGS.push(g2)}
function plantC4(){bomb=3;c4g=c4(-13.2,6.3,-29.74);c4set(3);say('C4 установлена! Отойди, взрыв через 3 секунды!')}
// make sure every standing wall is solid (fixes walls the player could walk through)
S.children.slice().forEach(m=>{if(!m.isMesh||!m.geometry||m.geometry.type!=='BoxGeometry')return;if(m.material&&m.material.transparent)return;if(m.rotation.x||m.rotation.z)return;
 const q=m.geometry.parameters,hw=q.width/2,hd=q.depth/2,hh=q.height/2;if(hh<1.2)return;if(m.position.y-hh>0.3)return;if(m.position.x>12&&m.position.x<20&&m.position.z<-13&&m.position.z>-28)return;
 const c={x0:m.position.x-hw,x1:m.position.x+hw,z0:m.position.z-hd,z1:m.position.z+hd,y0:0,y1:m.position.y+hh};
 if(cols.some(e=>Math.abs(e.x0-c.x0)<.02&&Math.abs(e.x1-c.x1)<.02&&Math.abs(e.z0-c.z0)<.02&&Math.abs(e.z1-c.z1)<.02))return;
 cols.push(c)});
// traffic lights, crossings, signs
const TL={st:0,t:0,heads:[]};
const STOPS=[{x:-79,d:1},{x:-61,d:-1},{x:61,d:1},{x:79,d:-1}];
const SIGNT=tex(128,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.strokeStyle='#d00';g.lineWidth=12;g.beginPath();g.arc(w/2,w/2,w/2-8,0,6.3);g.stroke();g.fillStyle='#111';g.font='bold 60px sans-serif';g.textAlign='center';g.fillText('40',w/2,w/2+22)});
[[-80.5,8.5,1],[-59.5,-8.5,-1],[59.5,8.5,1],[80.5,-8.5,-1]].forEach(a=>{const x=a[0],z=a[1];
 part(S,new T.CylinderGeometry(.12,.15,6,8),M(0x3a3f46,{metalness:.6}),x,3,z);
 part(S,new T.BoxGeometry(.5,1.5,.4),M(0x1c1f24),x,5.3,z);
 const hd={r:new T.MeshBasicMaterial({color:0x3a0a0a}),y:new T.MeshBasicMaterial({color:0x3a3010}),g:new T.MeshBasicMaterial({color:0x0a3a14})};
 [['r',4.7],['y',5.3],['g',5.9]].forEach(c=>{const m=new T.Mesh(new T.SphereGeometry(.15,10,8),hd[c[0]]);m.position.set(x,c[1],z+a[2]*-.22);S.add(m)});
 TL.heads.push(hd)});
[-84,-56,56,84].forEach(xc=>{for(let z=-6;z<=6;z+=2)box(xc,.06,z,3.5,.02,.7,M(0xf2f2f2),0)});
[[-79,1],[-61,-1],[61,1],[79,-1]].forEach(a=>box(a[0],.06,0,.35,.02,13,M(0xf2f2f2),0));
[[-74,9.6],[74,-9.6]].forEach(a=>{part(S,new T.CylinderGeometry(.05,.05,2.5,6),M(0x888d94,{metalness:.5}),a[0],1.25,a[1]);const sg2=new T.Mesh(new T.PlaneGeometry(.9,.9),new T.MeshBasicMaterial({map:SIGNT}));sg2.position.set(a[0],2.6,a[1]);sg2.rotation.y=a[1]>0?Math.PI:0;S.add(sg2)});
function trafficUpd(dt){TL.t+=dt;const cy2=TL.t%24;TL.st=cy2<10?0:cy2<12.5?1:2;
 TL.heads.forEach(h=>{h.r.color.setHex(TL.st==2?0xff2020:0x3a0a0a);h.y.color.setHex(TL.st==1?0xffc020:0x3a3010);h.g.color.setHex(TL.st==0?0x30ff60:0x0a3a14)});
 tr.forEach(o=>{if(o.spd==null)o.spd=o.v;const x=o.c.position.x,z=o.c.position.z;let tgt=o.v;
  for(const L of STOPS){if(L.d!==o.d)continue;const dist=(L.x-x)*o.d;if(dist>0&&dist<30&&(TL.st==2||(TL.st==1&&dist>10)))tgt=Math.min(tgt,Math.max(0,dist-2)*1.2)}
  const ahead=(P.x-x)*o.d;
  if(ahead>0&&ahead<16&&Math.abs(P.z-z)<3.2&&(P.car||P.y<1.2))tgt=Math.min(tgt,Math.max(0,ahead-3)*.8);
  o.spd+=(tgt-o.spd)*Math.min(1,dt*2.5)})}
let hitCd=0;
function wreck(o){boom(o.position.x,1.2,o.position.z,1.3);o.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&m.material!==GLS)m.material=M(0x1b1b1b,{roughness:.9})});part(o,new T.SphereGeometry(.55,8,8),M(0xff6a00,{emissive:0xff4400}),0,1.6,0);o.rotation.z=.12;o.ai=0;const i=tr.findIndex(q=>q.c===o);if(i>=0)tr.splice(i,1);if(o.col)o.col.dead=1;o.col={x0:o.position.x-2,x1:o.position.x+2,z0:o.position.z-2,z1:o.position.z+2,y0:0,y1:1.8};cols.push(o.col);const pq=pu.find(q=>q.c===o);if(pq)pq.done=1;snd('n',.9,1400,.9);snd('sine',.9,80,.7,.3);flash('#ff9a3c',.15)}
function spawnSwat(){const roles=[['lmg',2],['ak',5],['shield',2]];let i=0;for(const [r,n] of roles)for(let k=0;k<n;k++,i++){const s=person((i-5)*3.2,-8.5,0x111111,1);s.sw=1;s.hp=250;s.role=r;s.dmg=r=='shield'?8:12;s.rate=r=='lmg'?.3:r=='shield'?.7:undefined;s.tm=1+Math.random();if(r=='shield'){const pl=new T.Mesh(new T.BoxGeometry(.6,1.1,.05),M(0x222a44));pl.position.set(0,1,-.4);s.add(pl)}foes.push(s);tg.push(s)}const sn=person(0,-25,0x111111,1);sn.sw=1;sn.hp=250;sn.roof=1;sn.dmg=30;sn.rate=2.2;sn.tm=1+Math.random();sn.position.set(0,10,-25);foes.push(sn);tg.push(sn);const vn=van();vn.position.set(-13,0,-5.5)}
function veh(){if(!run)return 0;if(P.car){P.car=0;P.x=CAR.x+3*Math.cos(CAR.th);P.z=CAR.z-3*Math.sin(CAR.th);P.y=0;gun.visible=true;const ew=Math.abs(Math.sin(CAR.th))>.7;pk.col={x0:CAR.x-(ew?2.2:1.1),x1:CAR.x+(ew?2.2:1.1),z0:CAR.z-(ew?1.1:2.2),z1:CAR.z+(ew?1.1:2.2),y0:0,y1:1.6};cols.push(pk.col);if(eg)eg.gain.value=0;snd('n',.4,600,.1);return 1}
let b=null,bd=1.8;for(const c of CARS){if(c.hp<=0)continue;const k=carEdgeDist(c);if(k<bd){bd=k;b=c}}if(!b)return 0;if(b.col)b.col.dead=1;if(b.ai){b.ai=0;const i=tr.findIndex(o=>o.c===b);if(i>=0)tr.splice(i,1)}const q=pu.find(o=>o.c===b);if(q)q.done=1;pk=b;vmax=b.vmax||24;CAR={x:b.position.x,y:0,z:b.position.z,th:b.rotation.y,v:0};P.car=1;gun.visible=false;snd('n',.4,600,.1);return 1}
function animCiv(dt,t){civ.forEach((c,i)=>{const p=c.position;if(c.h){c.aL.rotation.x=c.aR.rotation.x=2.7;c.aL.rotation.z=.5;c.aR.rotation.z=-.5;c.lL.rotation.x=c.lR.rotation.x=0;c.rotation.z=Math.sin(t*9+i)*.02;return}
if(alarm){c.aL.rotation.x=c.aR.rotation.x=2.5+Math.sin(t*14+i)*.15;c.aL.rotation.z=.4;c.aR.rotation.z=-.4;c.scale.y=.85;c.rotation.z=Math.sin(t*18+i)*.05;return}
if(c.wd){if(!c.tg||Math.hypot(c.tg.x-p.x,c.tg.z-p.z)<.4)c.tg={x:-17+Math.random()*28,z:-19.5+Math.random()*5};const dx=c.tg.x-p.x,dz=c.tg.z-p.z,d=Math.hypot(dx,dz)||1;p.x+=dx/d*.9*dt;p.z+=dz/d*.9*dt;c.rotation.y=Math.atan2(-dx,-dz);const s=Math.sin(t*5+i)*.5;c.lL.rotation.x=s;c.lR.rotation.x=-s;c.aL.rotation.x=-s*.6;c.aR.rotation.x=s*.6}
else{c.children[0].scale.y=1+Math.sin(t*2+i)*.015;c.aR.rotation.x=Math.sin(t*1.5+i)*.05}})}
function callPoliceOld(){[-12,12].forEach(x=>{const c=car(0x1a2a6a,4.6);c.position.set(x,0,-3);c.rotation.y=Math.PI/2;bars.push(part(c,new T.BoxGeometry(.9,.15,.3),M(0xffffff,{emissive:0xff0000}),0,1.65,0))});
 for(let i=0;i<10;i++){const s=person((i-4.5)*3.4,-8.5,0x111111,1);s.sw=1;s.tm=1+Math.random();foes.push(s);tg.push(s)}}
let curShop=null,wanted=0,wT=0;const PAT=[];
function homeShelf(x,z,d){const wood=M(0x7a4f2a),zb=z+d/2-.65;box(x-2,2,zb,4,.1,.5,wood,0);
 [0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6,0xe67e22,0x1abc9c].forEach((c,i)=>box(x-3.6+i*.4,2.25,zb,.28,.4,.3,M(c),0));
 box(x+1.2,2.15,zb,.4,.25,.4,M(0x8a4b2a),0);box(x+1.2,2.5,zb,.5,.4,.5,M(0x2e7d32),0);box(x+.6,2.9,zb,.2,.2,.2,M(0x2e7d32),0);
 [[0xe84393,1.1,2.8],[0xf1c40f,1.3,2.95],[0xff6b6b,1.45,2.75]].forEach(q=>{const m=new T.Mesh(new T.SphereGeometry(.09,8,6),M(q[0]));m.position.set(x+q[1],q[2],zb);S.add(m)})}
function village(){const cols=[200,236,272],rows=[60,100,140],hs=[[7,10,8],[11,10,8],[15,12,10]];let k=0;rows.forEach(z=>cols.forEach(x=>{const[h,w,d]=(x==HX&&z==HZ)?[7,16,13]:hs[k%3];const o=(x==HX&&z==HZ)||k%2==0;houseV(x,z,o?1:0,h,w,d,[0xa08a6a,0xd8c7a0,0xc6f0d0,0xb8c4cf,0xffd6a5,0xe8d0a8][k%6],k);if(x==HX&&z==HZ)homeShelf(x,z,d);box(x,.01,z,w+12,.02,d+12,M(0x4f8f3a),0);plant(x+w/2+1.5,z+d/2+1.5,0,1.2);bench(x+w/2+2,z-2);k++}));cols.forEach(x=>box(x,.03,100,1.8,.02,120,M(0xd8c7a0),0));[80,120].forEach(z=>box(236,.03,z,110,.02,1.8,M(0xd8c7a0),0))}
function clouds(){for(let i=0;i<40;i++)for(let k=0;k<3;k++){const m=new T.Mesh(new T.SphereGeometry(7+Math.random()*4,10,8),M(0xffffff,{roughness:1}));m.position.set(-400+Math.random()*800+k*6,95+Math.random()*30,-400+Math.random()*800);m.scale.set(1.8,.6,1.2);S.add(m)}}
let tipH=0;function showTip(t,ms){$('tip').textContent=t;$('tip').style.display='block';clearTimeout(tipH);tipH=setTimeout(()=>$('tip').style.display='none',ms)}
function ctxLabel(){if(Math.hypot(P.x-HX,P.z-HZ)<4.5&&P.z>HZ-1.6)return 'дом';for(const h of HOUSES){const dd=Math.hypot(P.x-h.dx,P.z-h.dz),ins=h.ins||1;if(dd<3&&(P.z-h.dz)*ins<0)return 'дверь';if(dd<2&&(P.z-h.dz)*ins>0)return 'выход'}if(SHOPS.some(q=>Math.hypot(P.x-q.x,P.z-q.z)<4.5))return 'магазин';if(Math.hypot(P.x-GARAGE.x,P.z-GARAGE.z)<4)return 'гараж';if(step==4&&civ.some(c=>!c.h&&Math.hypot(c.position.x-P.x,c.position.z-P.z)<3.5))return 'заложник';if(step==1&&P.z<-14&&Math.hypot(P.x,P.z+13)<7)return 'баррикада';return null}
function drawCompass(){const c=$('cmp');if(!c)return;const g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);const th=Math.atan2(-Math.sin(P.yaw),Math.cos(P.yaw));const at=a=>{let d=a-th;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return W/2+d*(W/Math.PI)};
 g.fillStyle='#fff';g.font='bold 12px sans-serif';g.textAlign='center';[['С',0],['В',Math.PI/2],['Ю',Math.PI],['З',-Math.PI/2]].forEach(q=>{const x=at(q[1]);if(x>8&&x<W-8)g.fillText(q[0],x,15)});
 for(let k=0;k<36;k++){const x=at(k*Math.PI/18);if(x>0&&x<W)g.fillRect(x,0,1,k%2?3:6)}
 PINS.forEach((q,i)=>{const x=at(Math.atan2(q.x-P.x,-(q.z-P.z)));if(x>5&&x<W-5){g.fillStyle='#ff4d4d';g.beginPath();g.moveTo(x,H-2);g.lineTo(x-4,H-9);g.lineTo(x+4,H-9);g.fill();g.fillStyle='#fff';g.font='bold 9px sans-serif';g.fillText(String(i+1),x,H-11)}})}
function ctxUpd(){const c=$('ctl');if(!c||LM)return;const a=c.querySelector('[data-k=act]'),k=c.querySelector('[data-k=car]');if(a)a.style.display=(P.car||ctxLabel())?'':'none';if(k)k.style.display=(P.car||CARS.some(v=>v.hp>0&&carEdgeDist(v)<1.8))?'':'none'}
let _tl=null;function tiles(){if(_tl)return _tl;_tl=tex(128,(g,w)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,w,w);g.fillStyle='#1a1a1a';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2);g.strokeStyle='#888';g.strokeRect(0,0,w,w)});_tl.wrapS=_tl.wrapT=T.RepeatWrapping;return _tl}
function sgn(text,x,y,z,ry,bg){const m=new T.Mesh(new T.PlaneGeometry(3,.7),new T.MeshBasicMaterial({map:tex(256,(g,w)=>{g.fillStyle=bg||'#1f3b6b';g.fillRect(0,0,w,w);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(text,w/2,w/2+12)})}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m}
function bdoor(b){const sg=b[5],a=b[3]/2-.3,x=b[0],zf=b[1]+sg*a;const door=box(x,1.5,zf,5,3,.25,M(0x6b4a2a));HOUSES.push({x,z:b[1],dx:x,dz:zf,door,lock:false,ins:-sg});box(x-3,.35,b[1]-sg*4,2,.7,.9,M(0x2f5d8a));box(x+3,.4,b[1]-sg*4,1.4,.8,1,M(0x6b4a2a));box(x,.45,b[1]+sg*4,2,.9,1,M(0xd9d0c0));
 const sgn=new T.Mesh(new T.PlaneGeometry(2.6,.6),new T.MeshBasicMaterial({map:tex(256,(g,w)=>{g.fillStyle='#1f3b6b';g.fillRect(0,0,w,w);g.fillStyle='#fff';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText('ЛЕСТНИЦА',w/2,w/2+16)})}));sgn.position.set(x,3.5,zf+sg*.05);sgn.rotation.y=sg>0?0:Math.PI;S.add(sgn);
 {const el=glbFit('env/elevator',3,true);if(el){el.position.set(x+b[2]/2-3,0,b[1]-sg*(a-1.5));S.add(el);box(x+b[2]/2-3,1.5,b[1]-sg*(a-1.5),2.4,3,2,new T.MeshBasicMaterial({visible:false}),1)}else box(x+b[2]/2-3,1.5,b[1]-sg*(a-1.5),2.4,3,2,M(0x9aa0a8,{metalness:.6,roughness:.3}))};const tt=tiles().clone();tt.repeat.set(b[2]/3,b[3]/3);tt.needsUpdate=true;const fl=new T.Mesh(new T.PlaneGeometry(b[2]-.8,b[3]-.8),new T.MeshBasicMaterial({map:tt}));fl.rotation.x=-Math.PI/2;fl.position.set(x,.06,b[1]);S.add(fl);box(x-b[2]/2+3,.5,b[1]+sg*(a-3),3,1,1,M(0x5d4037));plant(x+b[2]/2-2.5,b[1]+sg*(a-2.5),0,1.1);plant(x-b[2]/2+2.5,b[1]+sg*(a-6),0,1.1);box(x+b[2]/2-6,2.9,b[1]-sg*(a-1),.8,.2,.8,M(0xfff3c4),0)}
SKYB.forEach(bdoor);SKYB.forEach((b,i)=>glbSkin(b[0],b[1],b[2],b[3],['central/sky-1','central/sky-2','central/sky-3','central/big-1','central/big-2','central/big-3'][i%6]));

SHOPS.forEach((q,i)=>{if(i==0||q.sky)return;sgn(q.n,q.x,3.2,q.z-2.2-4.2,Math.PI,q.gun?'#7a1f1f':'#1f6b3a')});
const HX=200,HZ=60;const HOMESH={n:'Улучшение дома (E у дома)',x:HX,z:HZ,gun:0,home:1,dead:0,cash:0,full:0,sel:null};village();clouds();
GARAGE={n:'Гараж',x:200,z:50,gun:0,garage:1,dead:0,cash:0,full:0,sel:null};
function carX(t,col){const g=new T.Group();const c={sport:[4.4,2,.5,.45],sedan:[4.8,2,.75,.55],suv:[4.8,2.1,1.05,.6]}[t];const L=c[0],W=c[1],H=c[2],cab=c[3];
 part(g,new T.BoxGeometry(W,H,L),M(col,{metalness:.5,roughness:.35}),0,H/2+.3,0);
 part(g,new T.BoxGeometry(W*.88,H*.55,L*cab),M(0x111a22,{metalness:.9,roughness:.1}),0,H+.3+H*.28,-L*.04);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>part(g,wg,M(0x111),a[0]*W/2,.45,a[1]*L*.33));
 if(t=='sport')part(g,new T.BoxGeometry(W*.9,.08,.4),M(0x111),0,H+.5,L/2-.2);
 g.hp=300;g.isCar=1;g.traverse(m=>{if(m.isMesh)m.userData.o=g});S.add(g);return g}
function buyCar(t,col,vmax,cap){const n=OWNC.length;if(n>=4){say('В гараже уже 4 машины');return}const g=glbVeh({sport:'vehicles/sports',sedan:'vehicles/car',suv:'vehicles/suv',van:'vehicles/van'}[t],t=='van'?6.2:(t=='sport'?4.4:4.8),300)||(t=='van'?van():carX(t,col));g.vmax=vmax;g.cap=cap;g.position.set(190-n*5,0,48);CARS.push(g);OWNC.push(g);say('Машина куплена, стоит в гараже')}
function homeUp(n){homeLvl=n;if(n==1){plant(HX-4,HZ-2.5);box(HX-1,.02,HZ-1.5,3,.04,2,M(0x8e3b46),0)}if(n==2){box(HX,1,HZ+5.9,2.2,1.2,.1,M(0x111),0)}if(n==3){plant(HX+4,HZ-2.5,0,1.4);box(HX,2.1,HZ+6.1,4,.2,.1,M(0xd4af37,{metalness:.8,roughness:.2}),0)}if(n==2)setHomeModel('sub/farm');say('Дом улучшен: уровень '+n)}
const GAR=[['c1','Седан (стиль Camry, 4 места)',160000,()=>buyCar('sedan',0x7f8c8d,30,4)],['c2','Спорткар (стиль Porsche 911, 2 места)',640000,()=>buyCar('sport',0xd62828,42,2)],['c3','Внедорожник (стиль BMW X5, 5 мест)',320000,()=>buyCar('suv',0x2c3e50,28,5)],['c4','Фургон (8 мест, медленный)',240000,()=>buyCar('van',0xbdc3c7,20,8)],['h1','Дом: ремонт (уровень 1)',160000,()=>homeUp(1),1],['h2','Дом: второй этаж (уровень 2)',1200000,()=>homeUp(2),2]];
function heli(sn){const g=new T.Group();part(g,new T.SphereGeometry(1.4,12,10),M(sn?0x111111:0x3a4a3a),0,0,0).scale.set(1,.9,2.2);part(g,new T.BoxGeometry(.25,.25,3),M(0x222222),0,.3,-3.2);part(g,new T.BoxGeometry(.2,.8,.2),M(0x111),0,.9,-3.6);const rot=part(g,new T.BoxGeometry(7,.04,.2),M(0x111),0,1.2,0);g.traverse(m=>{if(m.isMesh)m.userData.o=g});g.hp=150;g.sw=1;g.isHeli=1;g.position.y=24;S.add(g);tg.push(g);const h={g,rot,sn,a:Math.random()*6.28,tm:1+Math.random()};helis.push(h);return h}
function spawnAir(){if(wanted>=3&&!helis.some(h=>!h.sn))heli(0);if(wanted>=3&&PCH.length<2){for(let k=0;k<2;k++){const a=Math.random()*6.28,c=car(0x1a2a6a,4.6);c.position.set(P.x+Math.cos(a)*70,0,P.z+Math.sin(a)*70);PCH.push(c);tg.push(c)}}}
function spawnSn(){heli(1);heli(1);say('Два вертолёта со снайперами!')}
function airUpd(dt){helis.forEach(h=>{h.a+=dt*.4;h.g.position.set(P.x+Math.cos(h.a)*38,24,P.z+Math.sin(h.a)*38);h.g.lookAt(P.x,24,P.z);h.rot.rotation.y+=dt*30;h.tm-=dt;if(h.tm<=0){h.tm=h.sn?2:1.2;if(los(h.g))hurt(h.sn?25:7)}});
 PCH.forEach(c=>{if(c.hp<=0)return;const dx=P.x-c.position.x,dz=P.z-c.position.z,d=Math.hypot(dx,dz)||1;if(d>8){c.position.x+=dx/d*16*dt;c.position.z+=dz/d*16*dt}c.rotation.y=Math.atan2(dx,dz);})}
function questTxt(){return quest==0?'Цель: подойди к продавцу оружейного магазина у банка, убей его и ограбь кассу':quest==1?'Продержись на 3 звёздах: '+Math.ceil(qT)+' сек':quest==2?'Набери 5 звёзд розыска':'Цель: ограбить банк'}
function report(t){run=0;document.exitPointerLock&&document.exitPointerLock();$('rept').textContent=t;$('rep').style.display='flex'}
$('repb').onclick=()=>{$('rep').style.display='none';run=1};
function respawn(){if(bankOn&&step>=0&&step<=5&&!P.car){end('Ограбление банка провалено. Игра окончена.');return}P.hp=100;P.x=HX;P.z=HZ-2;P.y=0;P.car=0;armor=0;gun.visible=true;wanted=0;clearPat();window.armorSeg=0;armor=0;say('Ты очнулся дома. Розыск снят.')}
function credits(){run=0;document.exitPointerLock&&document.exitPointerLock();$('end').style.display='flex';$('et').innerHTML='<b>КОНЕЦ</b><br><br>Ты ушёл с $'+money.toLocaleString()+' на пикапе в закат<br><br>Титры<br>Игра: ты<br>Спасибо за игру'}
function addWanted(n){if(n){wanted=Math.min(5,wanted+n);wT=45}setTimeout(()=>{if(wanted>0){spawnPat();spawnAir()}},6000)}
function spawnPat(){const need=wanted*2;let alive=PAT.filter(p=>p.hp>0).length;while(alive<need&&PAT.length<40){const a=Math.random()*6.28,r=60+Math.random()*15,s=person(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r,0x111111,1);s.sw=1;s.pt=1;s.hp=250;s.dmg=7;s.tm=1+Math.random();foes.push(s);tg.push(s);PAT.push(s);alive++}}
function clearPat(){const ds=new Set(PAT);PAT.forEach(p=>{p.hp=0;S.remove(p)});foes=foes.filter(f=>!ds.has(f));tg=tg.filter(f=>!ds.has(f));PAT.length=0;PCH.forEach(c=>S.remove(c));PCH.length=0;helis.forEach(h=>S.remove(h.g));helis.length=0}
function onKill(o){if(o.isPet){return}if(o.isHeli){S.remove(o);helis=helis.filter(h=>h.g!==o);say('Вертолёт сбит!');return}if(o.isCar)return;if(o.shop){o.shop.dead=1;o.shop.t=90;addWanted(2);say('Продавец убит! Ограбь кассу');showTip('Направь экран на кассу и нажми E, чтобы ограбить',2000);return}if(o.sw||guards.includes(o)){money+=(o.sw&&!o.pt)?40000:20000;addWanted(1);return}money+=11000;addWanted(1);say('Пешеход убит: +$11000')}
function burst(w){for(let i=0;i<w.burst;i++)setTimeout(()=>{if(run&&!P.car&&W[wi]===w)shoot(w)},i*90)}
function shopUpd(dt){SHOPS.forEach(s=>{if(s.dead){s.t-=dt;if(s.t<=0){s.dead=0;s.cash=s.full;s.sel.hp=100;s.sel.rotation.x=0;tg.push(s.sel)}}});
seenT-=dt;if(seenT<=0){seenT=.5;seenNow=wanted>0&&(PAT.some(p=>p.hp>0&&Math.hypot(P.x-p.position.x,P.z-p.position.z)<70&&los(p))||helis.some(h=>los(h.g))||PCH.some(c=>c.hp>0&&los(c)))}
if(quest==1&&wanted>=3){qT-=dt;if(qT<=0){quest=2;report('Отчёт: ты продержался 60 секунд на 3 звёздах. Миссия выполнена! Набери 5 звёзд розыска — тогда банк.')}}
if(quest==2&&wanted>=5){quest=3;bankOn=1;step=0;report('5 звёзд! Цель: ограбить банк в центре города.')}
if(wanted>0&&!seenNow){wT-=dt;if(wT<=0){wanted--;wT=45;if(wanted==0)clearPat();else spawnPat()}}
if(bankOn&&step==3&&!snDone){snDone=1;spawnSn()}
airUpd(dt)}
function inside(x,z,r){for(const c of cols){if(c.dead||P.y+1.7<=c.y0||P.y>=c.y1)continue;if(x+r>c.x0&&x-r<c.x1&&z+r>c.z0&&z-r<c.z1)return 1}return 0}
function actHouse(){for(const h of HOUSES){const dd=Math.hypot(P.x-h.dx,P.z-h.dz),ins=h.ins||1;if(dd<3&&(P.z-h.dz)*ins<0){if(h.door){if(h.lock){say('Дверь заперта');return true}kill(h.door);h.door=null;say('Дверь открыта');return true}P.x=h.dx;P.z=h.dz+3*ins;say('Ты зашёл в дом');return true}if(dd<2&&(P.z-h.dz)*ins>0){P.x=h.dx;P.z=h.dz-1.6*ins;say('Ты вышел');return true}}
if(Math.hypot(P.x-HX,P.z-HZ)<4.5&&P.z>HZ-1.6){openShop(HOMESH);return true}if(Math.hypot(P.x-GARAGE.x,P.z-GARAGE.z)<4){openShop(GARAGE);return true}
const sh=SHOPS.find(q=>Math.hypot(P.x-q.x,P.z-q.z)<4.5);if(sh){if(sh.dead){if(sh.cash>0){money+=sh.cash;say('Касса ограблена: +$'+sh.cash.toLocaleString());sh.cash=0;addWanted(1);if(sh===SHOPS[0]&&quest==0){quest=1;qT=60;wanted=Math.max(wanted,3);wT=45;setTimeout(()=>{if(wanted>0){spawnAir();spawnPat()}},6000)}}else say('Касса пуста. Магазин восстановится позже');return true}openShop(sh);return true}
if(Math.hypot(P.x-SHOP.x,P.z-SHOP.z)<8){say('Подойди к продавцу за прилавком');return true}return false}
function useC4(){c4n--;if(c4n<=0){OWN[5]=0;if(wi==5)setW(0)}}
function throwC4(){if(c4n<=0){say('C4 закончилась — купи в магазине');return}
 if(step==2&&P.y>3&&bomb<0&&Math.hypot(P.x+14,P.z+28)<6){useC4();plantC4();return}
 const m=new T.Mesh(new T.BoxGeometry(.25,.12,.18),M(0xc8c0b0)),dir=new T.Vector3();C.getWorldDirection(dir);m.position.copy(C.position).addScaledVector(dir,.6);S.add(m);PRJ.push({m,v:dir.multiplyScalar(14).add(new T.Vector3(0,5,0)),t:3});useC4();say('C4 брошена! Взрыв через 3 секунды')}
function prjUpd(dt){for(let i=PRJ.length-1;i>=0;i--){const p=PRJ[i],q=p.m.position;p.v.y-=18*dt;q.addScaledVector(p.v,dt);if(q.y<.1){q.y=.1;p.v.x*=.5;p.v.z*=.5;p.v.y=0}p.t-=dt;if(p.t<=0){S.remove(p.m);PRJ.splice(i,1);boom(q.x,q.y,q.z,1.4);[...guards,...foes].forEach(g=>{if(g.hp>0&&Math.hypot(g.position.x-q.x,g.position.z-q.z)<6){g.hp-=120;if(g.hp<=0)die(g)}});if(Math.hypot(P.x-q.x,P.z-q.z)<6)hurt(40)}}}
function die(o){if(o.isCar){wreck(o);return}o.rotation.x=-Math.PI/2;snd('n',.5,300,.35);snd('sine',.5,120,.3,.4);tg=tg.filter(x=>x!==o)}
function hurt(n){if(armor&&(window.armorSeg||0)>0){window.armorSeg--;snd('triangle',.2,1200,.1);flash('#8cf',.1);statsUpd();return}if(armor){const ab=n*0.5;P.hp-=ab;window.armorPts=(window.armorPts===undefined?100:window.armorPts)-ab;if(window.armorPts<=0){armor=0;window.armorPts=0}}else P.hp-=n;snd('sine',.6,220,.2,.4);flash('#f00',.2);if(P.hp<=0)respawn()}
function shoot(w){kick=1;gunS();alarm=1;if(gun.fm){gun.fm.visible=true;setTimeout(()=>gun.fm&&(gun.fm.visible=false),50)}P.pitch+=w.k*(.5+Math.random());P.yaw+=(Math.random()-.5)*w.k*.8;const m=(mv.x||mv.z||K.KeyW||K.KeyA||K.KeyS||K.KeyD)?1.6:1;
 for(let i=0;i<w.p;i++){rc.setFromCamera({x:(Math.random()-.5)*2*w.s*m,y:(Math.random()-.5)*2*w.s*m},C);rc.far=150;const h=rc.intersectObjects(tg.concat(solids,CARS),true)[0];
  if(h){const o=h.object.userData.o;if(o&&o.hp>0){showHit(o.hp<=dm*w.d*2);o.hp-=dm*w.d*Math.max(.35,1-h.distance/w.g)*(h.object.userData.hd?2:1);const x=$('xh');x.style.transform='translate(-50%,-50%) scale(1.8)';snd('sine',.3,1500,.05);setTimeout(()=>x.style.transform='translate(-50%,-50%)',80);if(o.hp<=0){die(o);onKill(o)}}}}}
function act(){if(!run)return;if(!P.car&&actHouse())return;
 if(P.car){veh();return}
 const d=(x,z)=>Math.hypot(P.x-x,P.z-z);
 if(veh())return;
 if(step==1&&P.z<-14&&d(0,-13)<7){barr=box(0,1.5,-12.4,5.4,3,.8,M(0x7a5230));snd('n',.7,500,.25);step=2;say('Вход заблокирован! Полиция не ворвётся сразу.')}
 else if(step==2&&P.y>3&&d(-14,-28)<6){say('Выбери C4 (оружие 6) и брось рядом с хранилищем')}
 else if(step==4){const h=civ.find(c=>!c.h&&d(c.position.x,c.position.z)<3.5);if(h){h.h=1;snd('sine',.3,500,.12,.6);h.scale.y=.65;h.children[0].material.color.set(0xff8800);hosts++;if(hosts==civ.length){step=5;run=0;$('neg').style.display='flex';document.exitPointerLock&&document.exitPointerLock()}}}
 setObj()}
function fin(t){$('neg').style.display='none';step=6;kill(barr);run=1;say(t);setObj()}
$('n1').onclick=()=>{peace=1;fin('Полиция согласна: коридор открыт. Садись в пикап и уезжай!')};
$('n2').onclick=()=>{if(!sw0){sw0=1;spawnSwat()}fin('Переговоры сорваны! Спецназ открывает огонь — прорывайся к пикапу!')};
$('n3').onclick=()=>end('Ты сдался. Игра окончена.');
function drive(dt){const thr=(K.KeyW?1:0)-(K.KeyS?1:0)+mv.z,st=(K.KeyD?1:0)-(K.KeyA?1:0)+mv.x;
 CAR.v+=thr*14*dt;CAR.v*=Math.pow(.5,dt*(thr?.6:1.5));CAR.v=Math.max(-8,Math.min(vmax,CAR.v));
 CAR.th-=Math.max(-1,Math.min(1,st))*Math.min(1,Math.abs(CAR.v)/5)*Math.sign(CAR.v)*1.5*dt;
 const ox=CAR.x,oz=CAR.z;CAR.x-=Math.sin(CAR.th)*CAR.v*dt;CAR.z-=Math.cos(CAR.th)*CAR.v*dt;push(CAR,2.6,2);
 if(Math.hypot(CAR.x-ox,CAR.z-oz)<Math.abs(CAR.v)*dt*.6){if(Math.abs(CAR.v)>4)snd('n',.6,450,.2);CAR.v*=.3}
 if(eg){eo.frequency.value=45+Math.abs(CAR.v)*7;eg.gain.value=.12+Math.abs(thr)*.08}pk.position.set(CAR.x,0,CAR.z);pk.rotation.y=CAR.th;P.x=CAR.x;P.z=CAR.z;P.y=0;
 C.position.set(CAR.x+Math.sin(CAR.th)*9,4.5,CAR.z+Math.cos(CAR.th)*9);C.lookAt(CAR.x,1.5,CAR.z)}
function walk(dt){if(eg)eg.gain.value=0;const mx=Math.max(-1,Math.min(1,(K.KeyD?1:0)-(K.KeyA?1:0)+mv.x)),mz=Math.max(-1,Math.min(1,(K.KeyW?1:0)-(K.KeyS?1:0)+mv.z)),s=(K.ShiftLeft||spr?16:4.5)*dt,sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);
 const ox=P.x,oz=P.z;{const nx=(-sn*mz+cs*mx)*s,nz=(-cs*mz-sn*mx)*s,n=Math.max(1,Math.ceil(Math.hypot(nx,nz)/.1));for(let q=0;q<n;q++){P.x+=nx/n;P.z+=nz/n;push(P,.28,1.7);push(P,.28,1.7)}if(!inside(ox,oz,.28)&&inside(P.x,P.z,.28)){P.x=ox;P.z=oz}}stp+=Math.hypot(P.x-ox,P.z-oz);if(stp>(K.ShiftLeft||spr?1.5:1.1)&&P.vy==0){stp=0;fs=!fs;snd('n',.18,fs?700:520,.07)}
 P.vy-=22*dt;P.y+=P.vy*dt;const g=gy(P.x,P.z,P.y);if(P.y<=g){P.y=g;P.vy=0}
 P.pitch=Math.max(-1.4,Math.min(1.4,P.pitch));C.position.set(P.x,P.y+1.7,P.z);if(P.fall>0)P.fall-=dt;C.rotation.set(P.pitch,P.yaw,P.fall>0?Math.sin(P.fall*5)*.45:0);
 const w=W[wi];cd-=dt;if(K.f1||K.f2){if(cd<=0&&(w.a||!held)){(wi==5?throwC4():w.burst?burst(w):shoot(w));cd=w.r;held=1}}else held=0;
 kick*=.85;gun.position.z=-.35+kick*.06}
function upd(dt,t){
 trafficUpd(dt);tr.forEach(o=>{o.c.position.x+=o.d*o.spd*dt;if(Math.abs(o.c.position.x)>160)o.c.position.x=-o.d*160});CARS.forEach(updCarCol);hitCd-=dt;if(false)for(const o of tr){const c=o.c.position;if(Math.abs(P.x-c.x)<2.5&&Math.abs(P.z-c.z)<1.3&&P.y<1.2){hitCd=1.2;hurt(Math.round(o.v*2.2));P.vy=6;P.x+=o.d*2.5;P.z+=(P.z>c.z?1:-1)*1.2;P.fall=.9;snd('n',.8,350,.3);snd('sine',.8,90,.25,.4);say('Тебя сбила машина!');break}}
 peds.forEach(o=>{const p=o.p;if(p.hp<=0)return;const L=o.L;
 if(o.st==0&&!o.ai){o.s+=o.d*o.v*dt;const q=loopAt(L,o.s);p.position.set(q.x,0,q.z);p.rotation.y=Math.atan2(-o.d*q.dx,-o.d*q.dz);
  if(o.li==1&&Math.random()<dt*.03){const h=HOUSES.find(hh=>!hh.lock&&hh.z>=94&&Math.abs(hh.dx-q.x)<3&&Math.abs(q.z-(hh.z<120?80:120))<2);if(h){o.st=1;o.h=h;o.ap={x:q.x,z:q.z}}}}
 else if(o.st==1||o.st==3){const tx=o.st==1?o.h.dx:o.ap.x,tz=o.st==1?o.h.dz-1.5:o.ap.z,dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz)||1;p.rotation.y=Math.atan2(-dx,-dz);p.position.x+=dx/d*o.v*dt*1.5;p.position.z+=dz/d*o.v*dt*1.5;
  if(d<.6){if(o.st==1){o.st=2;o.tt=10;p.visible=false}else{o.st=0}}}
 else if(o.st==2){o.tt-=dt;if(o.tt<=0){o.st=3;p.visible=true;p.position.set(o.h.dx,0,o.h.dz-1.5)}}
 if(o.st!=2){const s=Math.sin(t*6+o.v)*.6;p.lL.rotation.x=s;p.lR.rotation.x=-s;p.aL.rotation.x=-s*.7;p.aR.rotation.x=s*.7}});
 if(polT>0){polT-=dt;if(polT<=0){polT=-1;callPolice();say('Сирены! Полиция и спецназ подъезжают к банку!')}}pu.forEach(o=>{if(o.done)return;o.c.position.x+=o.d*o.v*dt;if((o.tx-o.c.position.x)*o.d<=0){o.c.position.x=o.tx;o.done=1;o.c.col={x0:o.tx-3.4,x1:o.tx+3.4,z0:-5.2,z1:-1.8,y0:0,y1:2};cols.push(o.c.col)}});if(pu.length&&!sw0&&pu.every(o=>o.done)){sw0=1;spawnSwat();say('Спецназ окружил банк!')}if(ta){let m=1e9;tr.forEach(o=>{m=Math.min(m,Math.hypot(o.c.position.x-P.x,o.c.position.z-P.z))});ta.gain.value=Math.max(0,1-m/40)*.1}if(AC&&bars.length&&(t*2|0)!=lsr){lsr=t*2|0;snd('sawtooth',.05,lsr%2?900:650,.45,1)}bars.forEach((b,i)=>b.material.emissive.setHex(((t*3|0)+i)%2?0xff0000:0x0000ff));
 {const _x=P.x,_z=P.z;P.car?drive(dt):walk(dt);if(!P.car&&P.slowF<1){P.x=_x+(P.x-_x)*P.slowF;P.z=_z+(P.z-_z)*P.slowF}}fxUpd(dt);prjUpd(dt);shopUpd(dt);jumpUpd(dt);dismountUpd();pedsAI(dt);petUpd(dt);needsUpd(dt);bodyUpd(dt);tpCam();if(shk>0){C.position.x+=(Math.random()-.5)*shk;C.position.y+=(Math.random()-.5)*shk;shk*=.88;if(shk<.01)shk=0}
 const tf=P.car?70:70/SC[si][1];if(Math.abs(C.fov-tf)>.1){C.fov+=(tf-C.fov)*Math.min(1,dt*14);C.updateProjectionMatrix()}
 for(const f of foes){if(f.hp<=0||(!f.sw&&!alarm))continue;const hot=!f.sw||(step>=3&&!peace)||!!f.pt;const dd=Math.hypot(P.x-f.position.x,P.z-f.position.z);f.tm-=dt;if(f.sw&&hot&&!f.roof&&dd>10){const dx=P.x-f.position.x,dz=P.z-f.position.z;f.position.x+=dx/dd*1.6*dt;f.position.z+=dz/dd*1.6*dt}f.rotation.y=Math.atan2(-(P.x-f.position.x),-(P.z-f.position.z));if(f.tm<=0){f.tm=f.rate||(.9+Math.random()*.5);if(hot&&los(f)){snd('n',.25,2500,.12);if(Math.random()<.55)hurt(f.dmg||(f.sw?12:5))}}}
 animCiv(dt,t);if(step==0&&guards.every(g=>g.hp<=0)){step=1;say('Охрана нейтрализована!')}
 if(bomb>0){const b0=bomb|0;bomb-=dt;if((bomb|0)!=b0||bomb<=0)snd('square',.25,880,.1);if(c4g){c4g.led.visible=((bomb*5)|0)%2==0;if((bomb|0)!=b0)c4set(Math.ceil(bomb))}if(bomb<=0){bomb=-1;S.remove(c4g);c4g=null;snd('n',1,1500,1.4);snd('sine',1,70,1.2,.3);kill(door);boom(-14,6.5,-29.5,2);{const dd=Math.hypot(P.x+14,P.y-6.3,P.z+29.7);if(dd<8)hurt(Math.round(80*(1-dd/8))+15)}flash('#fff',.5);step=3;polT=95;say('Хранилище вскрыто! Полиция приедет примерно через полторы минуты — успей собрать деньги!')}}
 if(step==3){piles.forEach(p=>{if(p.visible&&Math.hypot(P.x-p.position.x,P.z-p.position.z)<2&&Math.abs(P.y-5)<1.5){p.visible=false;money+=8e6;snd('triangle',.3,700,.18,1.8);say('+$10,000,000')}});
  if(money>=1e8){step=4;say('Сумки полны. Спецназ снаружи — бери заложников!')}}
 if(step==6&&P.car&&Math.hypot(CAR.x,CAR.z+25)>130&&(peace||!foes.some(f=>f.sw&&!f.pt&&f.hp>0)))credits();
 fl=Math.max(0,fl-dt);$('fl').style.opacity=fl*2;
 hudT-=dt;if(hudT<=0){hudT=.2;setObj();ctxUpd();drawCompass();statsUpd();BAGS.forEach((b,i)=>b.visible=i<Math.min(10,Math.round(money/1e7)));$('st').innerHTML=IC.hp+' '+Math.max(0,P.hp|0)+' &nbsp;'+IC.cash+' $'+money.toLocaleString()+'<br>'+(wi==5?'C4 ×'+c4n:W[wi].n+' · урон '+W[wi].d+(W[wi].p>1?'×'+W[wi].p:''))+'<br>'+SC[si][0]+(wanted?' · розыск '+((wT<=22.5&&!seenNow&&Math.floor(performance.now()/200)%2)?'☆'.repeat(wanted):'★'.repeat(wanted)):'')}}
let last=0,lastR=0,fpsCap=(window.WEAK?60:120);function loop(t){requestAnimationFrame(loop);if(t-lastR<1000/fpsCap-2)return;lastR=t;if(window.fpsTick)fpsTick();const dt=Math.min(.05,(t-last)/1e3||0);last=t;if(run){try{upd(dt,t/1e3)}catch(e){run=0;throw e}}R.render(S,C)}requestAnimationFrame(loop);
// input
let AC,NB,eo,eg,ta,to,lsr=-1,stp=0,fs=0;const GS=[[3500,.12,150],[4000,.16,120],[3000,.13,100],[5500,.4,90],[2500,.32,70],[3800,.12,140],[4000,.09,110],[3700,.1,120],[5000,.3,100],[3600,.1,120],[3900,.12,110]];function gunS(){const g=GS[wi];snd('n',.7,g[0],g[1]);snd('sine',.9,g[2],.12,.3)}function snd(ty,v,f,d,sl){if(!AC)return;const t=AC.currentTime,g=AC.createGain(),s=ty=='n'?AC.createBufferSource():AC.createOscillator();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(AC.destination);if(ty=='n'){s.buffer=NB;const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(Math.max(60,f*.2),t+d);s.connect(l);l.connect(g)}else{s.type=ty;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,f*(sl||1)),t+d);s.connect(g)}s.start(t);s.stop(t+d)}
function osc(f,cut){const o=AC.createOscillator(),l=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.frequency.value=cut;g.gain.value=0;o.connect(l);l.connect(g);g.connect(AC.destination);o.start();return[o,g]}
function au(){if(AC){AC.resume();return}AC=new(window.AudioContext||window.webkitAudioContext)();const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NB=b;[eo,eg]=osc(50,500);[to,ta]=osc(62,300);const a=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();a.buffer=b;a.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=.1;a.connect(f);f.connect(g);g.connect(AC.destination);a.start()}
const sv=(b,w)=>`<svg viewBox='0 0 48 48' width='${w||'100%'}' height='${w||'100%'}'>${b}</svg>`;
const IC={fire:sv(`<path d='M24 3c-5 0-8 6-8 15v13h16V18c0-9-3-15-8-15z' fill='#fff'/><rect x='15' y='31' width='18' height='9' rx='2' fill='#ffb020'/>`,'62%'),act:sv(`<path d='M17 27V13a3 3 0 016 0v9m0-4a3 3 0 016 0v5m0-3a3 3 0 016 0v8c0 8-5 14-12 14-6 0-9-3-12-9l-4-8a3 3 0 015-3z' fill='none' stroke='#fff' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'/>`,'62%'),gun:sv(`<path d='M5 15h34v8H25.5l-.8 3.5H21L22.5 37H14L12 23H5z' fill='#fff'/><rect x='34' y='17' width='3' height='4' fill='#1b2330'/>`,'62%'),sco:sv(`<circle cx='24' cy='24' r='15' fill='none' stroke='#fff' stroke-width='3'/><path d='M24 4v13M24 31v13M4 24h13M31 24h13' stroke='#fff' stroke-width='2.5'/><circle cx='24' cy='24' r='2.2' fill='#ffb020'/>`,'62%'),up:sv(`<path d='M10 31l14-15 14 15' fill='none' stroke='#fff' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/>`),hp:`<svg viewBox='0 0 24 24' width='16' height='16' style='vertical-align:-3px'><path d='M12 21C5 15 3 11 3 8a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3-2 7-9 13z' fill='#e5384f'/></svg>`,cash:`<svg viewBox='0 0 24 24' width='18' height='18' style='vertical-align:-4px'><rect x='2' y='6' width='20' height='12' rx='2' fill='#2e9e46'/><circle cx='12' cy='12' r='3' fill='#bff0c8'/><path d='M5 9v6M19 9v6' stroke='#bff0c8' stroke-width='1.5'/></svg>`};
IC.car=`<div style='display:flex;flex-direction:column;align-items:center;font-size:12px;line-height:1'><svg viewBox='0 0 48 48' width='56%' height='56%'><path d='M6 28l4-9a4 4 0 013.7-2.4h20.6A4 4 0 0138 19l4 9v7h-4v-3H10v3H6z' fill='#fff'/><circle cx='15' cy='32' r='3.2' fill='#1b2330'/><circle cx='33' cy='32' r='3.2' fill='#1b2330'/><path d='M13 19.5l-2.2 6h26.4l-2.2-6z' fill='#1b2330'/></svg>Садиться</div>`;const AR=d=>`<span style='display:flex;width:62%;transform:rotate(${d}deg)'>${IC.up}</span>`;
const rt=(b,w)=>`<svg viewBox='0 0 100 100' width='${w||64}' height='${w||64}' fill='none' stroke='#ff3030' stroke-width='2.5' stroke-linecap='round'>${b}</svg>`;
const dots=(a,v)=>a.map(x=>`<circle cx='${50+x}' cy='50' r='1.6'/><circle cx='${50-x}' cy='50' r='1.6'/>${v?`<circle cx='50' cy='${50+x}' r='1.6'/><circle cx='50' cy='${50-x}' r='1.6'/>`:''}`).join('');
const RT=[rt(`<circle cx='50' cy='50' r='9' fill='#ff3030' fill-opacity='.25' stroke='none'/><circle cx='50' cy='50' r='3.2' fill='#ff3030' stroke='none'/>`,48),rt(`<circle cx='50' cy='50' r='26'/><circle cx='50' cy='50' r='2.2' fill='#ff3030'/><path d='M50 20v-9M50 80v9M20 50h-9M80 50h9'/>`),rt(`<path d='M50 10v34M50 56v34M10 50h34M56 50h34'/><circle cx='50' cy='50' r='1.8' fill='#ff3030'/>`,80),rt(`<circle cx='50' cy='50' r='30'/><path d='M50 10v30M50 60v30M10 50h30M60 50h30' stroke-width='3'/><circle cx='50' cy='50' r='2' fill='#ff3030'/>`,90),rt(`<path d='M50 8v36M8 50h36M56 50h36'/><path d='M40 64l10-7 10 7M37 76l13-9 13 9M34 88l16-11 16 11' stroke-width='2'/>`,100),rt(`<path d='M50 8v36M50 56v36M8 50h36M56 50h36'/><g fill='#ff3030' stroke='none'>${dots([16,26,36])}</g>`,110),rt(`<path d='M50 4v40M50 56v40M4 50h40M56 50h40'/><g fill='#ff3030' stroke='none'>${dots([14,24,34,44],1)}<path d='M4 47v6l14-3zM96 47v6L82 50z'/></g>`,130)];
$('xh').innerHTML=RT[0];
let armor=0,dm=1,vmax=24;
IC.shop=sv(`<path d='M10 18h28l-2 24H12z' fill='#ffb020'/><path d='M17 18v-4a7 7 0 0114 0v4' fill='none' stroke='#fff' stroke-width='3'/><path d='M24 24l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z' fill='#1b2330'/>`,'64%');
const SI={vest:sv(`<path d='M24 5l15 5v12c0 10-7 17-15 21-8-4-15-11-15-21V10z' fill='#3a7bd5'/><path d='M15 22l9 7 9-7' fill='none' stroke='#fff' stroke-width='3'/>`),med:sv(`<rect x='8' y='12' width='32' height='26' rx='4' fill='#fff'/><path d='M24 17v16M16 25h16' stroke='#e5384f' stroke-width='5'/>`),gold:sv(`<path d='M5 15h34v8H25.5l-.8 3.5H21L22.5 37H14L12 23H5z' fill='#d4af37'/>`),turbo:sv(`<path d='M27 4L12 27h10l-3 17 17-25H26z' fill='#ffb020'/>`),dmg:sv(`<path d='M24 4l4 12 12-4-8 10 10 8-12 1 2 13-8-9-8 9 2-13-12-1 10-8-8-10 12 4z' fill='#ff5b3a'/>`)};
IC.map=sv(`<path d='M6 10l12-4 8 4 12-4v28l-12 4-8-4-12 4z' fill='#fff'/><path d='M18 6v28M26 10v28' stroke='#1b2330' stroke-width='2'/>`,'62%');
const SH=[['w1','Автомат АК',4000000,()=>{OWN[1]=1}],['w2','Пулемёт',9600000,()=>{OWN[2]=1}],['w3','Снайперская винтовка',16000000,()=>{OWN[3]=1}],['w4','Дробовик',2400000,()=>{OWN[4]=1}],['c4','Пачка C4 (×3)',1200000,()=>{c4n+=3;OWN[5]=1}],['vest','Бронежилет',1600000,()=>{armor=1;window.armorSeg=8;window.armorPts=100}],['p90','P90',6400000,()=>{OWN[6]=1}],['burst','Пистолет-очередь (3 пули)',3200000,()=>{OWN[7]=1}],['rev','Револьвер',2000000,()=>{OWN[8]=1}],['m4','M4A1',9600000,()=>{OWN[9]=1}],['ar','Штурмовая винтовка',12000000,()=>{OWN[10]=1}],['med','Аптечка (+60 HP)',400000,()=>{P.hp=Math.min(100,P.hp+60)}]];
function renderShopOld(){const L=$('items');L.innerHTML='';(curShop&&curShop.home?GAR.filter(a=>a[4]):curShop&&curShop.garage?GAR:curShop&&!curShop.gun?SH.filter(a=>a[0]=='med'||a[0]=='vest'):SH).forEach(a=>{const d=document.createElement('div');d.className='it';d.innerHTML=`<div style='width:44px;height:44px;flex:none'>${SI[a[0]]||''}</div><div style='flex:1'><b>${a[1]}</b><br><small>$${a[2].toLocaleString()}</small>${a[5]?statBars(a[5]):''}</div>`;const b=document.createElement('button');b.textContent='Купить';b.disabled=money<a[2]||!!(a[4]&&homeLvl!==a[4]-1);b.onclick=()=>{if(money<a[2])return;money-=a[2];a[3]();snd('triangle',.3,800,.2,1.6);say('Куплено: '+a[1]);renderShop()};d.appendChild(b);L.appendChild(d)});$('smo').textContent='Деньги: $'+money.toLocaleString()}
function openShop(sh){if(!run)return;if(!sh)sh=SHOPS.find(s=>Math.hypot(P.x-s.x,P.z-s.z)<4.5)||SHOPS[0];if(Math.hypot(P.x-sh.x,P.z-sh.z)>4.5){say('Подойди к продавцу за прилавком');return}if(sh.dead){say('Продавец мёртв. Ограбь кассу');return}curShop=sh;run=0;document.exitPointerLock&&document.exitPointerLock();document.querySelector('#shop h2').textContent=sh.n;renderShop();$('shop').style.display='flex'}
function openShopOld(){if(!run)return;if(Math.hypot(P.x-SELLER.x,P.z-SELLER.z)>4.5){say('Подойди к продавцу за прилавком');return}run=0;document.exitPointerLock&&document.exitPointerLock();renderShop();$('shop').style.display='flex'}
$('shx').onclick=()=>{$('shop').style.display='none';run=1};
function nextW(){for(let k=1;k<=W.length;k++){const n=(wi+k)%W.length;if(OWN[n]){setW(n);return}}}
let PINS=[],MX=0,MZ=0,MS=1.8,mDown=null,mMoved=0;
function drawMap(){const c=$('mc'),g=c.getContext('2d'),W=c.width,H=c.height;const X=x=>W/2+(x-MX)*MS,Y=z=>H/2+(z-MZ)*MS;const R=(x0,z0,x1,z1,col)=>{g.fillStyle=col;g.fillRect(X(x0),Y(z0),(x1-x0)*MS,(z1-z0)*MS)};
 g.fillStyle='#4f7a46';g.fillRect(0,0,W,H);
 R(-900,-7,900,7,'#5a5f66');[-70,70].forEach(x=>R(x-7,-900,x+7,900,'#5a5f66'));
 [200,236,272].forEach(x=>R(x-1,40,x+1,160,'#d8c7a0'));[80,120].forEach(z=>R(180,z-1,290,z+1,'#d8c7a0'));
 SKYB.forEach(b=>R(b[0]-b[2]/2,b[1]-b[3]/2,b[0]+b[2]/2,b[1]+b[3]/2,'#6b7785'));
 R(-20,-37,20,-13,'#c9b99a');
 HOUSES.forEach(h=>R(h.x-5,h.z-4,h.x+5,h.z+4,'#8a6a4a'));
 const ic=(k,x,y)=>{if(k=='gun'){g.fillStyle='#222';g.fillRect(x-8,y-3,14,5);g.fillRect(x-2,y+2,4,7)}else if(k=='food'){g.fillStyle='#8a5a2b';g.fillRect(x-7,y-1,14,8);g.strokeStyle='#8a5a2b';g.lineWidth=4;g.beginPath();g.arc(x,y-1,6,Math.PI,0);g.stroke()}else if(k=='bank'){g.fillStyle='#f1c40f';g.beginPath();g.arc(x,y,8,0,6.3);g.fill();g.fillStyle='#222';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('$1',x,y+4)}else if(k=='home'){g.fillStyle='#c0392b';g.beginPath();g.moveTo(x-8,y);g.lineTo(x,y-8);g.lineTo(x+8,y);g.fill()}};
 SHOPS.forEach(q=>{ic(q.gun?'gun':'food',X(q.x),Y(q.z)-14);g.fillStyle='#fff';g.font='20px sans-serif';g.textAlign='center';g.fillText(q.n,X(q.x),Y(q.z)+22)});
 ic('bank',X(0),Y(-25));g.fillStyle='#fff';g.font='20px sans-serif';g.textAlign='center';g.fillText('Банк',X(0),Y(-25)+22);
 ic('home',X(HX),Y(HZ)-14);g.fillStyle='#fff';g.fillText('Дом',X(HX),Y(HZ)+18);
 g.fillStyle='#3498db';g.beginPath();g.arc(X(P.x),Y(P.z),6,0,6.3);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.beginPath();g.moveTo(X(P.x),Y(P.z));g.lineTo(X(P.x)-Math.sin(P.yaw)*14,Y(P.z)-Math.cos(P.yaw)*14);g.stroke();
 PINS.forEach((q,i)=>{const x=X(q.x),y=Y(q.z);g.fillStyle='#ff4d4d';g.beginPath();g.arc(x,y-8,7,0,6.3);g.fill();g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='center';g.fillText(String(i+1),x,y-5)});
}
function openMap(){if(!run)return;run=0;document.exitPointerLock&&document.exitPointerLock();MX=P.x;MZ=P.z;drawMap();$('map').style.display='flex'}
$('mx').onclick=()=>{$('map').style.display='none';run=1};
const mc=$('mc');mc.style.touchAction='none';
mc.onpointerdown=e=>{mDown={x:e.clientX,y:e.clientY,mx:MX,mz:MZ};mMoved=0;mc.setPointerCapture(e.pointerId)};
mc.onpointermove=e=>{if(!mDown)return;const dx=e.clientX-mDown.x,dy=e.clientY-mDown.y;mMoved=Math.max(mMoved,Math.hypot(dx,dy));if(mMoved>6){MX=mDown.mx-dx/MS;MZ=mDown.mz-dy/MS;drawMap()}};
mc.onpointerup=e=>{if(mDown&&mMoved<=6){const r=mc.getBoundingClientRect(),px=(e.clientX-r.left)*(mc.width/r.width),py=(e.clientY-r.top)*(mc.height/r.height);PINS.push({x:MX+(px-mc.width/2)/MS,z:MZ+(py-mc.height/2)/MS});say('Метка '+PINS.length+' поставлена');drawMap()}mDown=null};
mc.onpointercancel=()=>{mDown=null};
mc.onwheel=e=>{MS=Math.max(.6,Math.min(6,MS*(e.deltaY>0?.9:1.1)));drawMap();e.preventDefault()};
$('mclr').onclick=()=>{PINS=[];drawMap()};$('mctr').onclick=()=>{MX=P.x;MZ=P.z;drawMap()};
let sens=1.35;const look=(dx,dy)=>{const z=P.car?1:SC[si][1];P.yaw-=dx*.0022*sens/z;P.pitch-=dy*.0022*sens/z};
function openSet(){if(!run)return;run=0;document.exitPointerLock&&document.exitPointerLock();$('sct').value=ct;$('sbs').value=bs;$('ssn').value=sens;$('set').style.display='flex'}
$('sok').onclick=()=>{ct=$('sct').value;bs=+$('sbs').value;sens=+$('ssn').value;$('set').style.display='none';setupCtl();run=1};
const lk=$('lk');let lp=-1,lx=0,ly=0;
lk.onpointerdown=e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement!==lk)lk.requestPointerLock();else K.f1=1}else{lp=e.pointerId;lx=e.clientX;ly=e.clientY}};
lk.onpointermove=e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement===lk)look(e.movementX,e.movementY)}else if(e.pointerId===lp){look((e.clientX-lx)*1.4,(e.clientY-ly)*1.4);lx=e.clientX;ly=e.clientY}};
lk.onpointerup=e=>{if(e.pointerType==='mouse')K.f1=0;else if(e.pointerId===lp)lp=-1};
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{K[e.code]=1;if(!run)return;if(/^Digit[1-6]$/.test(e.code)){setW(+e.code[5]-1);snd('square',.12,300,.05)}if(e.code=='KeyQ')cycS();if(e.code=='Space'&&run){e.preventDefault();P.jump=1}if(e.code=='KeyV'&&run){TP=!TP;gun.visible=!TP}if(e.code=='KeyE')act();if(e.code=='KeyF')veh();if(e.code=='KeyB')openShop();if(e.code=='KeyM')openMap();if(e.code=='KeyH')$('help').style.display=$('help').style.display=='none'?'block':'none'});
addEventListener('keyup',e=>K[e.code]=0);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()});
let LAY={};try{LAY=JSON.parse(localStorage.getItem('bh_lay')||'{}')}catch(e){LAY={}}
let LM=0;
function makeDrag(e){let dx=0,dy=0;e.onpointerdown=ev=>{ev.preventDefault();const r=e.getBoundingClientRect();dx=ev.clientX-r.left;dy=ev.clientY-r.top;e._d=1;e.setPointerCapture(ev.pointerId)};
 e.onpointermove=ev=>{if(!e._d)return;const pr=$('ctl').getBoundingClientRect();e.style.left=Math.max(0,ev.clientX-dx-pr.left)+'px';e.style.top=Math.max(0,ev.clientY-dy-pr.top)+'px'};
 e.onpointerup=e.onpointercancel=()=>{e._d=0}}
function setupCtl(){const c=$('ctl'),b=bs;c.innerHTML='';document.documentElement.style.setProperty('--b',b+'px');
 const add=(e,key,css,sz)=>{e.className='tb';e.dataset.k=key;e.style.cssText=css+(sz?`;width:${sz}px;height:${sz}px`:'');c.appendChild(e);
  if(LAY[key]){e.style.left=LAY[key].l+'px';e.style.top=LAY[key].t+'px';e.style.right='auto';e.style.bottom='auto'}
  if(LM){const r=e.getBoundingClientRect(),pr=c.getBoundingClientRect();e.style.left=(r.left-pr.left)+'px';e.style.top=(r.top-pr.top)+'px';e.style.right='auto';e.style.bottom='auto';makeDrag(e)}
  return e};
 const mk=(t,css,k,dn,up,key)=>{const e=document.createElement('div');e.innerHTML=t;add(e,key,css,b*k);if(LM)return;
  let bp=-1,bx0=0,by0=0;e.onpointerdown=ev=>{ev.preventDefault();e.classList.add('dn');bp=ev.pointerId;bx0=ev.clientX;by0=ev.clientY;e.setPointerCapture(bp);dn()};e.onpointermove=ev=>{if(ev.pointerId===bp){look((ev.clientX-bx0)*1.4,(ev.clientY-by0)*1.4);bx0=ev.clientX;by0=ev.clientY}};const u=ev=>{if(ev&&ev.pointerId!==bp)return;bp=-1;e.classList.remove('dn');up&&up()};e.onpointerup=e.onpointercancel=u};
 if(ct=='joy'){const Z=b*2.2,e=document.createElement('div'),kn=document.createElement('i');e.appendChild(kn);add(e,'joy','left:20px;bottom:24px',Z);
  if(!LM){let id=-1;
   const set=ev=>{const r=e.getBoundingClientRect();let x=(ev.clientX-r.left-Z/2)/(Z/2),y=(ev.clientY-r.top-Z/2)/(Z/2),m=Math.hypot(x,y);if(m>1){x/=m;y/=m}mv.x=x;mv.z=-y;kn.style.transform=`translate(${x*Z/3}px,${y*Z/3}px)`};
   e.onpointerdown=ev=>{id=ev.pointerId;e.setPointerCapture(id);set(ev)};e.onpointermove=ev=>{if(ev.pointerId===id)set(ev)};e.onpointerup=e.onpointercancel=()=>{id=-1;mv.x=mv.z=0;kn.style.transform=''}}}
 else[[AR(0),1,2,'z',1,'up'],[AR(180),1,0,'z',-1,'dn'],[AR(-90),0,1,'x',-1,'lt'],[AR(90),2,1,'x',1,'rt']].forEach(a=>mk(a[0],`left:${20+a[1]*b}px;bottom:${24+a[2]*b}px`,1,()=>mv[a[3]]=a[4],()=>mv[a[3]]=0,a[5]));
 const F=b*1.3;
 mk(IC.fire,'right:16px;bottom:24px',1.3,()=>K.f2=1,()=>K.f2=0,'fire');
 mk(IC.act,`right:${26+F}px;bottom:24px`,1,act,null,'act');
 mk(IC.gun,`right:16px;bottom:${34+F}px`,1,()=>{nextW();snd('square',.12,300,.05)},null,'gun');
 mk(IC.sco,`right:${26+F}px;bottom:${34+F}px`,1,cycS,null,'sco');
 mk(IC.car,`right:${36+2*F}px;bottom:24px`,1,veh,null,'car');
 mk(IC.map,'right:10px;top:calc(env(safe-area-inset-top,0px) + 230px)',.8,openMap,null,'map');
 mk(sv(`<circle cx='30' cy='9' r='4.5' fill='#fff'/><path d='M27 17L21 30M22 21L33 25M21 30L31 38L37 45M21 30L13 36L8 42M22 21L14 19' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/>`,'62%'),`right:${36+2*F}px;bottom:${34+F}px`,1,()=>{spr=spr?0:1;say(spr?'Бег включён (нажми ещё раз, чтобы выключить)':'Бег выключен')},null,'spr');
 mk(sv(`<circle cx='24' cy='24' r='13' fill='none' stroke='#fff' stroke-width='6' stroke-dasharray='4 3.2'/><circle cx='24' cy='24' r='10' fill='none' stroke='#fff' stroke-width='3'/><circle cx='24' cy='24' r='4' fill='#fff'/>`,'62%'),`right:10px;top:calc(env(safe-area-inset-top,0px) + 170px)`,1,openSet,null,'gear')}
function openLayout(){LM=1;$('set').style.display='none';$('lay').style.display='block';setupCtl();say('Перетаскивай кнопки, потом нажми «Сохранить расстановку»')}
function saveLayout(){$('ctl').querySelectorAll('.tb').forEach(e=>{LAY[e.dataset.k]={l:parseFloat(e.style.left)||0,t:parseFloat(e.style.top)||0}});try{localStorage.setItem('bh_lay',JSON.stringify(LAY))}catch(err){}LM=0;$('lay').style.display='none';setupCtl();run=1;say('Расстановка сохранена')}
function resetLayout(){LAY={};try{localStorage.removeItem('bh_lay')}catch(err){}setupCtl()}
$('slay').onclick=openLayout;$('srst').onclick=resetLayout;$('lay').onclick=saveLayout;
// menu
$('go').onclick=()=>{au();nick=$('nick').value.trim()||'Игрок';ct=$('ct').value;bs=+$('bsz').value;$('menu').style.display='none';$('hud').style.display='block';setupCtl();run=1;setObj();say('Привет, '+nick+'! Банк прямо перед тобой.')};
$('fsb').onclick=()=>{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;const no=()=>say('Полный экран здесь заблокирован. Открой игру в отдельной вкладке по ссылке и нажми кнопку там.');let r=null;try{r=f&&f.call(e)}catch(x){}if(r&&r.catch)r.catch(no);else if(!r)no()};
document.addEventListener('fullscreenchange',()=>setTimeout(()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()},300));
$('hbtn').onclick=()=>{$('help').style.display='none'};$('go').addEventListener('click',()=>setTimeout(()=>{$('help').style.display='none'},10000));$('shint').onchange=()=>{$('help').style.display=$('shint').checked?'block':'none'};$('sfps').onchange=()=>{fpsCap=+$('sfps').value};$('sq').onchange=()=>{const v=+$('sq').value;R.shadowMap.enabled=!!v;R.setPixelRatio(v?Math.min(devicePixelRatio,2):1)};

// Trees on the grass of the village (countryside): not on paths, not inside house yards
(function plantVillageTrees(){
  const tk='props/tree';
  if(!GLBS[tk]){console.warn('Нет модели дерева: assets/city1/tree.glb не загрузился. Деревья не посажены.');return}
  const pathX=[200,236,272], pathZ=[80,120];
  const VPOS=[]; let n=0, tries=0;
  while(n<40 && tries<3000){
    tries++;
    const x=180+Math.random()*115, z=40+Math.random()*125;
    if(pathX.some(px=>Math.abs(x-px)<4)) continue;
    if(pathZ.some(pz=>Math.abs(z-pz)<4)) continue;
    if(HOUSES.some(h=>Math.abs(x-h.x)<11&&Math.abs(z-h.z)<10)) continue;
    if(Math.hypot(x-HX,z-HZ)<12) continue;
    VPOS.push({x:x,z:z,ry:Math.random()*6.28});
    cols.push({x0:x-.45,x1:x+.45,z0:z-.45,z1:z+.45,y0:0,y1:2.4});
    n++;
  }
  instanceModel(tk,VPOS,6,true);
  // Test tree right next to the player's house, so you can see at once if trees show up
  const tt=glbTree(tk,6);
  if(tt){tt.position.set(HX+9,0,HZ+6);S.add(tt)}
  console.log('Посажено деревьев в деревне: '+n+' (+1 тестовое у дома)');
})();

function showHit(kill){const e=document.getElementById('hitm');if(!e)return;e.style.borderColor=kill?'#ff3b3b':'#fff';e.style.opacity='1';clearTimeout(showHit.t);showHit.t=setTimeout(()=>{e.style.opacity='0'},kill?350:160)}

// Trees across the whole map: on grass, away from roads, the bank, skyscrapers and houses
(function plantTreesEverywhere(){
  const tk='props/tree';
  if(!GLBS[tk]){console.warn('Нет модели дерева: деревья по карте не посажены');return}
  const TREEPOS=[];let n=0,tries=0;
  while(n<90&&tries<6000){
    tries++;
    const x=-170+Math.random()*340,z=-170+Math.random()*340;
    if(Math.abs(z)<14)continue;
    if([-70,70].some(rx=>Math.abs(x-rx)<10))continue;
    if(Math.abs(x)<24&&z>-42&&z<-10)continue;
    if(SKYB.some(b=>Math.abs(x-b[0])<b[2]/2+3&&Math.abs(z-b[1])<b[3]/2+3))continue;
    if(HOUSES.some(h=>Math.abs(x-h.x)<10&&Math.abs(z-h.z)<9))continue;
    if(x>170&&x<300&&z>30&&z<170)continue;
    TREEPOS.push({x:x,z:z,ry:Math.random()*6.28});
    cols.push({x0:x-.45,x1:x+.45,z0:z-.45,z1:z+.45,y0:0,y1:2.4});
    n++;
  }
  instanceModel(tk,TREEPOS,6,true);
  console.log('Деревьев по карте: '+n);
})();

// Car collider follows the car (size of the 1.5x model, rotated with the car)
function updCarCol(c){
  if(c.hp<=0) return;
  if(!c.col){c.col={y0:0,y1:2};cols.push(c.col)}
  if(P.car&&c===pk){c.col.dead=1;return}
  c.col.dead=0;
  const a=c.rotation.y,ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a));
  const hx=1.0*ca+2.2*sa, hz=2.2*ca+1.0*sa;
  c.col.x0=c.position.x-hx; c.col.x1=c.position.x+hx;
  c.col.z0=c.position.z-hz; c.col.z1=c.position.z+hz;
}

// Distance from the player to the EDGE of a car (accounts for the car's size and turn).
// Used for sitting in the car and for the "sit" button, so reach is the same from every side.
function carEdgeDist(c){
  const dx=P.x-c.position.x, dz=P.z-c.position.z, a=c.rotation.y, ca=Math.cos(a), sa=Math.sin(a);
  const lx=dx*ca-dz*sa, lz=dx*sa+dz*ca;
  const ex=Math.max(Math.abs(lx)-2.0,0), ez=Math.max(Math.abs(lz)-3.8,0);
  return Math.hypot(ex,ez);
}

// Replace a procedural pedestrian with a character model (hides the old shapes, keeps the hit detection)
function glbPed(pg,i){
  const keys=['people/adventurer','people/man','people/woman'];
  const m=glbFit(keys[i%keys.length],1.75,true);
  if(!m) return pg;
  pg.children.forEach(c=>{c.visible=false});
  m.traverse(x=>{if(x.isMesh)x.userData.o=pg});
  pg.add(m);
  return pg;
}


// ---- New models: helpers ----
// Hide the procedural meshes created after index n (keep one mesh if asked)
function hideNew(n,keep){for(let k=n;k<S.children.length;k++){if(S.children[k]!==keep)S.children[k].visible=false}}
function shellV(){const n=S.children.length;shell.apply(null,arguments);hideNew(n,null)}
function crownV(){const n=S.children.length;crown.apply(null,arguments);hideNew(n,null)}
// A model fitted to a footprint w x d (keeps its proportions)
function glbFoot(key,w,d){
  const src=GLBS[key]; if(!src) return null;
  const m=(THREE.SkeletonUtils?THREE.SkeletonUtils.clone(src):src.clone(true));m.traverse(x=>{if(x.isMesh){x.castShadow=false;x.receiveShadow=false}});
  let b=new THREE.Box3().setFromObject(m), sz=b.getSize(new THREE.Vector3());
  const s=Math.min(w/Math.max(sz.x,.001), d/Math.max(sz.z,.001));
  m.scale.setScalar(s); m.updateMatrixWorld(true);
  b=new THREE.Box3().setFromObject(m); const c=b.getCenter(new THREE.Vector3());
  m.position.set(-c.x,-b.min.y,-c.z);
  const g=new THREE.Group(); g.add(m); return g;
}
function glbSkin(x,z,w,d,key){const g=glbFoot(key,w,d); if(!g) return false; g.position.set(x,0,z); S.add(g); return true}
// Store building: a Central City shop model in place of the walls (the door and the shop still work)
function houseS(x,z,open,h,w,d,wall){
  const n=S.children.length; const dr=house(x,z,open,h,w,d,wall);
  const key=((x*7+z)|0)%2 ? 'central/shop-1' : 'central/shop-2';
  if(!GLBS[key]) return dr;
  hideNew(n,dr); glbSkin(x,z,w,d,key); return dr;
}
// Village house: two Suburbs houses side by side, so it looks bigger
function houseV(x,z,open,h,w,d,wall,k){
  const n=S.children.length; const dr=house(x,z,open,h,w,d,wall);
  const keys=['sub/farm','sub/burunduk','sub/q1','sub/q2'];
  if(!GLBS[keys[0]]) return dr;
  hideNew(n,dr);
  const a=glbFoot(keys[k%4],w/2,d), b2=glbFoot(keys[(k+1)%4],w/2,d);
  if(a){a.position.set(x-w/4,0,z);S.add(a)}
  if(b2){b2.position.set(x+w/4,0,z);S.add(b2)}
  return dr;
}
// Invisible solid, so the ring buildings are not walked through
const INV=new T.MeshBasicMaterial({visible:false});
// Ring of buildings around the city (Outer City)
function placeRing(){
  if(!GLBS['ring/ring-1']) return;
  let n=0,tries=0;
  while(n<32&&tries<4000){
    tries++;
    const x=-175+Math.random()*350, z=-175+Math.random()*350;
    if(Math.hypot(x,z)<130) continue;
    if(Math.abs(z)<16||[-70,70].some(rx=>Math.abs(x-rx)<12)) continue;
    if(x>160&&x<310&&z>20&&z<180) continue;
    if(SKYB.some(b=>Math.abs(x-b[0])<b[2]/2+6&&Math.abs(z-b[1])<b[3]/2+6)) continue;
    const g=glbFoot('ring/ring-'+(1+n%7),15,15); if(!g) return;
    g.position.set(x,0,z); S.add(g);
    box(x,6,z,14,12,14,INV,1);
    n++;
  }
}
// Clouds in the sky and tufts of grass on the grass
function placeEnv(){
  if(GLBS['env/clouds-1']){
    for(let i=0;i<14;i++){const g=glbFoot('env/clouds-'+(1+i%2),40,40); if(!g) break;
      g.position.set(-300+Math.random()*600,80+Math.random()*30,-300+Math.random()*600); S.add(g)}
  }
  if(GLBS['env/tuft']){
    let n=0,tries=0;
    while(n<60&&tries<4000){
      tries++;
      const x=-170+Math.random()*340, z=-170+Math.random()*340;
      if(Math.abs(z)<12) continue;
      if([-70,70].some(rx=>Math.abs(x-rx)<10)) continue;
      if(Math.abs(x)<24&&z>-42&&z<-10) continue;
      if(HOUSES.some(h=>Math.abs(x-h.x)<9&&Math.abs(z-h.z)<9)) continue;
      const t=glbFit('env/tuft',1.2,true); if(!t) break;
      t.position.set(x,0,z); S.add(t); n++;
    }
  }
}
placeGridCity();
placeEnv2();
placeStreet();
placeHomeDecor();
placeInterior();
placeMailboxes();
placeHouseFurn();


// ---- Village houses: one big house per plot (no pairs) ----
function houseV(x,z,open,h,w,d,wall,k){
  const n=S.children.length; const dr=house(x,z,open,h,w,d,wall);
  const keys=['sub/farm','sub/burunduk','sub/q1','sub/q2'];
  if(!GLBS[keys[0]]) return dr;
  hideNew(n,dr);
  const g=glbFoot(keys[k%4],w*1.25,d*1.25);
  if(g){g.position.set(x,0,z);S.add(g)}
  return dr;
}

// ---- Outer City ring: blocks of 3 buildings that touch each other ----
function placeRing2(){
  if(!GLBS['ring/ring-1']) return;
  let placed=0,tries=0;
  while(placed<24&&tries<3000){
    tries++;
    const a=Math.random()*6.283, r=140+Math.random()*30;
    const cx=Math.cos(a)*r, cz=Math.sin(a)*r;
    if(Math.abs(cz)<16) continue;
    if(cx>160&&cx<310&&cz>20&&cz<180) continue;
    const spots=[]; let ok=true;
    for(let i=0;i<3;i++){const x=cx+(i-1)*15, z=cz; spots.push([x,z]); if([-70,70].some(rx=>Math.abs(x-rx)<14)) ok=false}
    if(!ok) continue;
    spots.forEach((s,i)=>{
      const gg=glbFoot('ring/ring-'+(1+(placed+i)%7),15,15); if(!gg) return;
      gg.position.set(s[0],0,s[1]); S.add(gg);
      box(s[0],6,s[1],14,12,14,new T.MeshBasicMaterial({visible:false}),1);
    });
    placed+=3;
  }
}

// ---- Flowers and grass, scattered on the grass (not on roads, not in buildings) ----
function scatter(key,count,h){
  if(!GLBS[key]) return;
  let n=0,tries=0;
  while(n<count&&tries<6000){
    tries++;
    const x=-170+Math.random()*340, z=-170+Math.random()*340;
    if(Math.abs(z)<12) continue;
    if([-70,70].some(rx=>Math.abs(x-rx)<10)) continue;
    if(Math.abs(x)<24&&z>-42&&z<-10) continue;
    if(HOUSES.some(hh=>Math.abs(x-hh.x)<9&&Math.abs(z-hh.z)<9)) continue;
    const t=glbFit(key,h,true); if(!t) return;
    t.position.set(x,0,z); S.add(t); n++;
  }
}
function placeEnv2(){
  scatter('env/flowers',40,1.0);
  scatter('env/grass-1',40,1.0);
  scatter('env/grass-2',40,1.0);
}

// ---- Jump: about half the player's height (0.85 m) ----
function jumpUpd(dt){
  if(P.car) return;
  P.vy=P.vy||0;
  const gr=gy(P.x,P.z,P.y);
  if(P.jump&&P.y<=gr+.02){P.vy=5.8*Math.sqrt(3)}
  P.jump=0;
  P.vy-=20*dt;
  P.y+=P.vy*dt;
  const g2=gy(P.x,P.z,P.y);
  if(P.y<=g2){P.y=g2;P.vy=0}
}
(function(){
  const b=document.createElement('div');
  b.textContent='\u2912';
  b.style.cssText='position:fixed;right:18px;bottom:150px;width:64px;height:64px;border-radius:50%;background:#fff3;border:2px solid #fff8;color:#fff;font:28px sans-serif;display:flex;align-items:center;justify-content:center;z-index:12;user-select:none;touch-action:none';
  b.addEventListener('pointerdown',e=>{e.preventDefault(); if(run) P.jump=1});
  document.body.appendChild(b);
})();


// ---- Home: one-storey white house by default; level 2 swaps it to the two-storey house ----
function houseV(x,z,open,h,w,d,wall,k){
  const n=S.children.length; const dr=house(x,z,open,h,w,d,wall);
  if(x==HX&&z==HZ){
    hideNew(n,dr);
    const hg=glbFoot('sub/q1',w*1.25,d*1.25);
    if(hg){hg.position.set(x,0,z);S.add(hg);window.HOMEG=hg}
    return dr;
  }
  const keys=['sub/farm','sub/burunduk','sub/q1','sub/q2'];
  if(!GLBS[keys[0]]) return dr;
  hideNew(n,dr);
  const g=glbFoot(keys[k%4],w*1.25,d*1.25);
  if(g){g.position.set(x,0,z);S.add(g)}
  return dr;
}
function setHomeModel(key){
  const old=window.HOMEG; if(!old) return;
  const g=glbFoot(key,20,16.25); if(!g) return;
  S.remove(old); g.position.set(HX,0,HZ); S.add(g); window.HOMEG=g;
}


// ---- Street life: sidewalk props, a parked bus, bicycles ----
function placeStreet(){
  const at=(key,x,z,len,ry,byH)=>{const gg=glbFit(key,len,byH); if(!gg) return null; gg.position.set(x,0,z); gg.rotation.y=ry; S.add(gg); return gg};
  const sw=[-9.5,9.5];
  const kinds=[['street/hydrant',.9,true],['street/mailbox',1.1,true],['street/planter',.9,true],['street/bench',1.8,false],['street/bicycle',1.7,false]];
  for(let i=0;i<70;i++){
    const z=sw[i%2]+(Math.random()*1.2-.6), x=-55+Math.random()*110;
    const k=kinds[i%kinds.length];
    if(!GLBS[k[0]]) continue;
    at(k[0],x,z,k[1],Math.random()*6.28,k[2]);
  }
  if(GLBS['street/bus']){
    const b=glbFit('street/bus',9,false);
    if(b){b.rotation.y=Math.PI/2;b.position.set(40,0,-4.5);S.add(b);
      box(40,1.6,-4.5,9,3.2,2.6,new T.MeshBasicMaterial({visible:false}),1)}
  }
}
// ---- Home decor: a houseplant and a lamp inside the home ----
function placeHomeDecor(){
  if(!GLBS['int/houseplant']) return;
  const a=glbFit('int/houseplant',1.4,true), b=glbFit('int/lamp',1.6,true);
  if(a){a.position.set(HX-6,0,HZ-4.5);S.add(a)}
  if(b){b.position.set(HX+6,0,HZ-4.5);S.add(b)}
}


// ---- Interior: furniture models in the Central City lobbies ----
function interiorSky(b){
  const sg=b[5], a=b[3]/2-.3, x=b[0], z=b[1];
  const put=(key,len,byH,px,pz,ry)=>{const m=glbFit(key,len,byH); if(!m) return; m.position.set(px,0,pz); m.rotation.y=ry||0; S.add(m)};
  put('int/couch',2.4,false,x-b[2]/2+3,z+sg*(a-4),0);
  put('int/table',1.4,true,x+b[2]/2-4,z+sg*(a-4),0);
  put('int/houseplant',1.6,true,x-b[2]/2+1.5,z+sg*(a-1.5),0);
  put('int/houseplant',1.6,true,x+b[2]/2-1.5,z+sg*(a-7),0);
  put('int/shelf',2.2,false,x,z-sg*(a-1),0);
}
function placeInterior(){ if(!GLBS['int/couch']) return; SKYB.forEach(interiorSky); }
// ---- Mailboxes by the village doors ----
function placeMailboxes(){
  if(!GLBS['street/mailbox']) return;
  HOUSES.forEach(h=>{
    if(h.x>150&&h.x<320&&h.z>30&&h.z<170){
      const m=glbFit('street/mailbox',1.1,true);
      if(m){m.position.set(h.dx+2.4,0,h.dz-1.2); S.add(m)}
    }
  });
}


// ---- Furniture in the countryside houses (bed, fridge, table, sofa) ----
function placeHouseFurn(){
  if(!GLBS['int/bed']) return;
  HOUSES.forEach(h=>{
    if(h.x>150&&h.x<320&&h.z>30&&h.z<170){
      const put=(key,len,byH,px,pz,ry)=>{const m=glbFit(key,len,byH); if(!m) return; m.position.set(px,0,pz); m.rotation.y=ry||0; S.add(m)};
      put('int/bed',2.2,false,h.x+2.5,h.z+1.5,0);
      put('int/fridge',1.9,true,h.x-3.5,h.z+3,0);
      put('int/table',1.3,true,h.x-1,h.z-1,0);
      put('int/couch',2.0,false,h.x+2,h.z-2.5,0);
    }
  });
}


// ---- FPS counter ----
(function(){
  const d=document.createElement('div');
  d.id='fpsc';
  d.style.cssText='position:fixed;left:8px;bottom:8px;background:#0008;color:#0f0;padding:2px 6px;border-radius:6px;font:12px monospace;z-index:20;display:none';
  document.body.appendChild(d);
  let f=0, t0=performance.now();
  window.fpsTick=()=>{f++; const now=performance.now(); if(now-t0>=500){d.textContent='FPS: '+Math.round(f*1000/(now-t0)); f=0; t0=now}};
})();
$('sfpsc').onchange=()=>{$('fpsc').style.display=$('sfpsc').checked?'block':'none'};

// ---- Fog and draw distance (sliders in the settings) ----
S.fog=new T.Fog(0x9ecbe8,160,320);
function setFog(n){S.fog.near=n;S.fog.far=n*2}
function setFar(v){C.far=v;C.updateProjectionMatrix()}
$('sfog').oninput=()=>setFog(+$('sfog').value);
$('sfar').oninput=()=>setFar(+$('sfar').value);
setFar(600);

// ---- Clouds: only the City Pack clouds now (the old procedural clouds are removed) ----
function clouds(){}

// ---- Grass over the whole ground: one draw call per grass type (instancing) ----
function grassBlocked(x,z){
  if(Math.abs(z)<12) return true;
  if([-70,70].some(rx=>Math.abs(x-rx)<10)) return true;
  if(Math.abs(x)<24&&z>-42&&z<-10) return true;
  if(SKYB.some(b=>Math.abs(x-b[0])<b[2]/2+3&&Math.abs(z-b[1])<b[3]/2+3)) return true;
  if(HOUSES.some(h=>Math.abs(x-h.x)<9&&Math.abs(z-h.z)<9)) return true;
  return false;
}
function instanceFrom(key,spacing){
  if(!GLBS[key]) return;
  const grp=glbFit(key,1.0,true); if(!grp) return;
  grp.updateMatrixWorld(true);
  let mesh=null; grp.traverse(x=>{if(!mesh&&x.isMesh) mesh=x});
  if(!mesh) return;
  const geo=mesh.geometry.clone(); geo.applyMatrix4(mesh.matrixWorld);
  const cnt=Math.ceil(340/spacing)*Math.ceil(340/spacing);
  const im=new T.InstancedMesh(geo,mesh.material,cnt);
  const dm=new T.Object3D(); let k=0;
  for(let x=-170;x<170;x+=spacing) for(let z=-170;z<170;z+=spacing){
    const px=x+Math.random()*spacing, pz=z+Math.random()*spacing;
    if(grassBlocked(px,pz)) continue;
    dm.position.set(px,0,pz); dm.rotation.y=Math.random()*6.28; dm.scale.set(1,1,1);
    dm.updateMatrix(); im.setMatrixAt(k++,dm.matrix);
  }
  im.count=k; S.add(im);
}
function buildGrass(){ instanceFrom('env/grass-1',4); instanceFrom('env/grass-2',4); instanceFrom('env/flowers',8); }
// The old scattered grass and flowers are replaced by the instanced version
function placeEnv2(){ buildGrass(); }

// ---- Garage: all car models, with speed / seats / health bars ----
function statBars(s){const row=(t,val,max,col)=>`<div style='font-size:11px;margin-top:2px'>${t}</div><div style='height:6px;background:#333;border-radius:3px;overflow:hidden'><div style='height:6px;width:${Math.min(100,val/max*100)}%;background:${col}'></div></div>`;return row('Скорость: '+Math.round(s.v*3.6)+' км/ч',s.v*3.6,180,'#ffd84a')+row('Места: '+s.c,s.c,8,'#7fd1ff')+row('Здоровье: '+s.h,s.h,420,'#ff6b6b')}
function buyCarKey(key,v,cap,hp,len){
  if(OWNC.length>=8){say('В гараже уже 8 машин');return}
  const gg=glbVeh(key,len,hp); if(!gg){say('Модель не загрузилась');return}
  gg.vmax=v; gg.cap=cap;
  const n=OWNC.length; gg.position.set(190-n*5,0,48); CARS.push(gg); OWNC.push(gg);
  say('Машина куплена, стоит в гараже');
}
const CAR_LIST=[{"id": "v_1994-nissan-180mx", "key": "veh/1994-nissan-180mx", "name": "1994 nissan 180mx", "price": 240000, "v": 40, "c": 2, "h": 240, "len": 4.4}, {"id": "v_2015-dodge-challenger", "key": "veh/2015-dodge-challenger", "name": "2015 dodge challenger", "price": 259200, "v": 44, "c": 4, "h": 280, "len": 4.8}, {"id": "v_car", "key": "veh/car", "name": "car", "price": 192000, "v": 30, "c": 4, "h": 300, "len": 4.5}, {"id": "v_car-model", "key": "veh/car-model", "name": "car model", "price": 192000, "v": 30, "c": 4, "h": 300, "len": 4.5}, {"id": "v_car-unqqkultru", "key": "veh/car-unqqkultru", "name": "car unqqkultru", "price": 201600, "v": 32, "c": 4, "h": 300, "len": 4.5}, {"id": "v_convertible", "key": "veh/convertible", "name": "convertible", "price": 220800, "v": 36, "c": 2, "h": 250, "len": 4.4}, {"id": "v_mitsubishi-l200", "key": "veh/mitsubishi-l200", "name": "mitsubishi l200", "price": 182400, "v": 28, "c": 5, "h": 360, "len": 5.0}, {"id": "v_nissan-gtr", "key": "veh/nissan-gtr", "name": "nissan gtr", "price": 268800, "v": 46, "c": 2, "h": 260, "len": 4.5}, {"id": "v_pickup-truck", "key": "veh/pickup-truck", "name": "pickup truck", "price": 172800, "v": 26, "c": 2, "h": 380, "len": 5.4}, {"id": "v_sports-car", "key": "veh/sports-car", "name": "sports car", "price": 249600, "v": 42, "c": 2, "h": 260, "len": 4.4}, {"id": "v_sports-car-gzj704dxdr", "key": "veh/sports-car-gzj704dxdr", "name": "sports car gzj704dxdr", "price": 259200, "v": 44, "c": 2, "h": 260, "len": 4.4}, {"id": "v_suv", "key": "veh/suv", "name": "suv", "price": 182400, "v": 28, "c": 5, "h": 360, "len": 4.8}, {"id": "v_van", "key": "veh/van", "name": "van", "price": 144000, "v": 20, "c": 8, "h": 420, "len": 6.2}];
(function(){const homeItems=GAR.filter(a=>a[4]);const cars=CAR_LIST.map(c=>[c.id,c.name,c.price,()=>buyCarKey(c.key,c.v,c.c,c.h,c.len),undefined,{v:c.v,c:c.c,h:c.h}]);GAR.splice(0,GAR.length,...cars,...homeItems)})();


// ---- Police cars: when a chasing car parks next to you, 2 officers get out of it ----
function dismountUpd(){
  PCH.forEach(c=>{
    if(c.hp<=0||c.done) return;
    const d=Math.hypot(P.x-c.position.x,P.z-c.position.z);
    if(d>9) return;
    c.done=1;
    for(let k=0;k<2;k++){
      const s=person(c.position.x+(k?1.6:-1.6), c.position.z+1.8, 0x111111, 1);
      glbPed(s,k);
      s.sw=1; s.pt=1; s.hp=250; s.dmg=12; s.tm=1+Math.random();
      foes.push(s); tg.push(s); PAT.push(s);
    }
  });
}


// ---- Shop window: weapons by class, each class has its own price; cards with a picture ----
const SHOP_CLASS={w1:'rifle',w2:'lmg',w3:'sniper',w4:'shotgun',p90:'smg',burst:'pistol',rev:'pistol',m4:'rifle',ar:'rifle',c4:'util',vest:'util',med:'util'};
const CLASS_PRICE={pistol:40000,smg:240000,rifle:400000,sniper:640000,shotgun:120000,lmg:960000,util:120000};
const CLASS_NAME={pistol:'Пистолеты',smg:'ПП',rifle:'Винтовки',sniper:'Снайперки',shotgun:'Дробовики',lmg:'Пулемёты',util:'Снаряжение'};
const ITEM_PRICE={c4:120000,vest:160000,med:40000};
const THUMB_KEY={w1:'assault-rifle',w2:'assault-rifle',w3:'sniper-rifle',w4:'shotgun',p90:'submachine-gun',burst:'pistol',rev:'revolver',m4:'assault-rifle',ar:'assault-rifle'};
const ICON={c4:'💣',vest:'🦺',med:'➕'};
function priceOfShop(id){return ITEM_PRICE[id]||CLASS_PRICE[SHOP_CLASS[id]||'util']}
let shopTab='pistol';
const THUMBS={};
// A small picture of a weapon model (rendered once and cached)
function thumbOf(k){
  if(!k||!GLBS['weapons/'+k]) return null;
  if(THUMBS[k]) return THUMBS[k];
  try{
    const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    r.setSize(200,120,false);
    const sc=new THREE.Scene();
    sc.add(new THREE.AmbientLight(0xffffff,.9));
    const dl=new THREE.DirectionalLight(0xffffff,.9); dl.position.set(1,2,3); sc.add(dl);
    const gun=glbFit('weapons/'+k,1.0); if(!gun){r.dispose();return null}
    gun.rotation.y=.5; sc.add(gun);
    const cam=new THREE.PerspectiveCamera(35,200/120,.01,50);
    cam.position.set(0,.6,2.2); cam.lookAt(0,.2,0);
    r.render(sc,cam);
    THUMBS[k]=r.domElement.toDataURL('image/png');
    r.dispose();
    return THUMBS[k];
  }catch(e){return null}
}
function renderShop(){
  if(curShop&&curShop.garage){ $('items').style.cssText=''; const t=$('shtabs'); if(t) t.innerHTML=''; renderShopOld(); return }
  const L=$('items'); L.innerHTML='';
  L.style.cssText='display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-height:48vh;overflow:auto;width:min(94vw,560px);margin:8px auto';
  let T=$('shtabs');
  if(!T){T=document.createElement('div');T.id='shtabs';L.parentNode.insertBefore(T,L)}
  T.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px';
  const list=SH.filter(a=>curShop&&!curShop.gun ? (SHOP_CLASS[a[0]]==='util') : true);
  const classes=[...new Set(list.map(a=>SHOP_CLASS[a[0]]||'util'))];
  if(!classes.includes(shopTab)) shopTab=classes[0];
  T.innerHTML='';
  classes.forEach(c=>{
    const b=document.createElement('button');
    b.textContent=CLASS_NAME[c]+' · $'+CLASS_PRICE[c].toLocaleString();
    b.style.cssText='padding:6px 10px;border-radius:8px;border:2px solid '+(c===shopTab?'#ffd84a':'#445');
    b.style.background=c===shopTab?'#ffd84a33':'#1b2333';b.style.color='#fff';
    b.onclick=()=>{shopTab=c;renderShop()};
    T.appendChild(b);
  });
  list.filter(a=>(SHOP_CLASS[a[0]]||'util')===shopTab).forEach(a=>{
    const price=priceOfShop(a[0]);
    const img=thumbOf(THUMB_KEY[a[0]]);
    const card=document.createElement('div');
    card.style.cssText='background:#1b2333;border:2px solid #334;border-radius:12px;padding:8px;text-align:center;cursor:pointer';
    card.style.opacity=money<price?'.5':'1';
    card.innerHTML=(img?`<img src="${img}" style="width:100%;max-height:90px;object-fit:contain">`:`<div style="font-size:40px;height:90px;line-height:90px">${ICON[a[0]]||'🔫'}</div>`)
      +`<div style="font-weight:bold;margin-top:4px">${a[1]}</div><div style="color:#ffd84a">$${price.toLocaleString()}</div>`;
    card.onclick=()=>{
      if(money<price){say('Не хватает денег');return}
      money-=price; a[3](); snd('triangle',.3,800,.2,1.6); say('Куплено: '+a[1]); renderShop();
    };
    L.appendChild(card);
  });
  $('smo').textContent='Деньги: $'+money.toLocaleString();
}

// ---- Every weapon model from the Low Poly Weapons pack (the ones not yet in the game) ----
const EXTRA_WEAPONS=[{"key": "assault-rifle-mdbcte6hh3", "id": "x_assault-rifle-mdbcte6hh3", "name": "Assault Rifle", "cls": "rifle", "r": 0.1, "d": 35, "auto": 1, "p": 1}, {"key": "assault-rifle-xgebgfqxyg", "id": "x_assault-rifle-xgebgfqxyg", "name": "Assault Rifle Xgebgfqxyg", "cls": "rifle", "r": 0.1, "d": 35, "auto": 1, "p": 1}, {"key": "pistol-l1u7kkjzy2", "id": "x_pistol-l1u7kkjzy2", "name": "Pistol", "cls": "pistol", "r": 0.35, "d": 25, "auto": 0, "p": 1}, {"key": "pistol-m6rrknpfim", "id": "x_pistol-m6rrknpfim", "name": "Pistol", "cls": "pistol", "r": 0.35, "d": 25, "auto": 0, "p": 1}, {"key": "revolver-e9wrywgp9d", "id": "x_revolver-e9wrywgp9d", "name": "Revolver", "cls": "pistol", "r": 0.35, "d": 25, "auto": 0, "p": 1}, {"key": "shotgun-f54zsbzz8k", "id": "x_shotgun-f54zsbzz8k", "name": "Shotgun", "cls": "shotgun", "r": 0.9, "d": 14, "auto": 0, "p": 8}, {"key": "sniper-rifle-zkwsiy3jov", "id": "x_sniper-rifle-zkwsiy3jov", "name": "Sniper Rifle", "cls": "sniper", "r": 1.2, "d": 90, "auto": 0, "p": 1}, {"key": "submachine-gun-e66lwulng4", "id": "x_submachine-gun-e66lwulng4", "name": "Submachine Gun", "cls": "smg", "r": 0.07, "d": 18, "auto": 1, "p": 1}, {"key": "submachine-gun-i9pqb6hwic", "id": "x_submachine-gun-i9pqb6hwic", "name": "Submachine Gun", "cls": "smg", "r": 0.07, "d": 18, "auto": 1, "p": 1}, {"key": "submachine-gun-thbpaytk5r", "id": "x_submachine-gun-thbpaytk5r", "name": "Submachine Gun", "cls": "smg", "r": 0.07, "d": 18, "auto": 1, "p": 1}, {"key": "submachine-gun-wnfec6z9ii", "id": "x_submachine-gun-wnfec6z9ii", "name": "Submachine Gun", "cls": "smg", "r": 0.07, "d": 18, "auto": 1, "p": 1}];
EXTRA_WEAPONS.forEach(e=>{
  const i=W.length;
  W.push({n:e.name,a:e.auto,r:e.r,d:e.d,g:60,s:.02,k:.05,p:e.p,l:.6,c:0x333333});
  GUNK[i]=e.key; OWN[i]=0;
  SHOP_CLASS[e.id]=e.cls; THUMB_KEY[e.id]=e.key;
  SH.push([e.id,e.name,0,()=>{OWN[i]=1}]);
});

// ---- Balance of all weapons: [damage, shot delay (s), auto, range, spread, pellets] ----
const BAL=[[25, 0.35, 0, 60, 0.02, 1], [34, 0.11, 1, 95, 0.03, 1], [26, 0.08, 1, 100, 0.06, 1], [95, 1.3, 0, 320, 0.004, 1], [12, 0.9, 0, 25, 0.06, 8], null, [16, 0.06, 1, 45, 0.035, 1], [20, 0.3, 0, 55, 0.02, 1], [62, 0.55, 0, 120, 0.008, 1], [30, 0.085, 1, 110, 0.02, 1], [38, 0.1, 1, 100, 0.025, 1], [32, 0.095, 1, 95, 0.025, 1], [30, 0.09, 1, 90, 0.03, 1], [22, 0.32, 0, 55, 0.025, 1], [28, 0.4, 0, 65, 0.018, 1], [58, 0.6, 0, 115, 0.01, 1], [14, 0.95, 0, 28, 0.07, 8], [85, 1.25, 0, 300, 0.005, 1], [17, 0.065, 1, 50, 0.04, 1], [15, 0.055, 1, 45, 0.045, 1], [18, 0.07, 1, 55, 0.035, 1], [16, 0.06, 1, 48, 0.04, 1]];
BAL.forEach((b,i)=>{const w=W[i]; if(!w||!b) return; w.d=b[0]; w.r=b[1]; w.a=b[2]; w.g=b[3]; w.s=b[4]; w.p=b[5];});


// ---- Smarter pedestrians: each one picks its own destination, idles, runs from the player, enters open doors ----
peds.forEach(o=>{o.ai=1;o.wait=0;o.flee=0});
function pickTarget(o){
  for(let t=0;t<20;t++){
    let x,z;
    if(o.li==0){ x=-55+Math.random()*110; z=(o.p.position.z>0?1:-1)*(9+Math.random()*3); }
    else { x=185+Math.random()*100; z=Math.random()<.5?80:120; }
    if(!inside(x,z,.35)){ o.tx=x; o.tz=z; return }
  }
}
function pedsAI(dt){
  peds.forEach(o=>{
    const p=o.p;
    if(p.hp<=0||!o.ai||o.st!==0) return;
    const x=p.position.x, z=p.position.z;
    // run away from the player if close (police do not run)
    if(!o.pt && Math.hypot(P.x-x,P.z-z)<7) o.flee=3;
    if(o.flee>0){
      o.flee-=dt;
      const dx=x-P.x, dz=z-P.z, d=Math.hypot(dx,dz)||1;
      const nx=x+dx/d*o.v*2.5*dt, nz=z+dz/d*o.v*2.5*dt;
      if(!inside(nx,nz,.3)){ p.position.x=nx; p.position.z=nz; }
      p.rotation.y=Math.atan2(-dx/d,-dz/d);
      return;
    }
    if(o.wait>0){ o.wait-=dt; return }
    if(o.tx===undefined || Math.hypot(o.tx-x,o.tz-z)<.5){
      if(Math.random()<.5) o.wait=1+Math.random()*3;     // sometimes stops for a while
      if(o.li==1 && Math.random()<.2){                    // sometimes goes into an open house
        const h=HOUSES.find(hh=>!hh.lock&&Math.hypot(hh.dx-x,hh.dz-z)<25);
        if(h){ o.h=h; o.ap={x:x,z:z}; o.st=1; return }
      }
      pickTarget(o); return;
    }
    const dx=o.tx-x, dz=o.tz-z, d=Math.hypot(dx,dz);
    const nx=x+dx/d*o.v*1.2*dt, nz=z+dz/d*o.v*1.2*dt;
    if(inside(nx,nz,.3)){ pickTarget(o); return }
    p.position.x=nx; p.position.z=nz;
    p.rotation.y=Math.atan2(-dx/d,-dz/d);
  });
}


// ---- NPC v2: they avoid obstacles early, fight back when hit (some with a pistol), speak Russian, walk dogs and cats ----
const IDLE_LINES=['Привет!','Какая сегодня погода!','Опять пробки...','Смотри, куда идёшь!','Отличный день!'];
const HOSTILE_LINES=['Ты что творишь?!','Помогите!','Вызывайте полицию!','Я тебя запомню!','Отстань!'];
function pickLine(a){return a[(Math.random()*a.length)|0]}
let subEl=null;
// Russian speech (the phone's voice) and a subtitle line, so it works even without a Russian voice
function npcSay(o,text){
  o.say=6;
  if(!subEl){
    subEl=document.createElement('div');
    subEl.style.cssText='position:fixed;left:50%;bottom:22%;transform:translateX(-50%);background:#000a;color:#fff;padding:6px 12px;border-radius:10px;font-size:15px;z-index:9;display:none;max-width:80vw;text-align:center';
    document.body.appendChild(subEl);
  }
  subEl.textContent='Прохожий: '+text; subEl.style.display='block';
  clearTimeout(npcSay.t); npcSay.t=setTimeout(()=>{subEl.style.display='none'},2500);
  try{ if('speechSynthesis' in window){ const u=new SpeechSynthesisUtterance(text); u.lang='ru-RU'; u.rate=1.05; speechSynthesis.speak(u) } }catch(e){}
}
// A direction that is free for 3 m ahead (goes around trees, cars and walls early)
const FDIR=[0,0];
function freeDir(x,z,dx,dz){
  const base=Math.atan2(dz,dx);
  for(const a of [0,.5,-.5,1,-1,1.5,-1.5]){
    const ang=base+a, ux=Math.cos(ang), uz=Math.sin(ang);
    let ok=true;
    for(let s=.5;s<=3;s+=.5){ if(inside(x+ux*s,z+uz*s,.3)){ok=false;break} }
    if(ok){FDIR[0]=ux;FDIR[1]=uz;return FDIR}
  }
  return null;
}
peds.forEach(o=>{ o.mhp=o.p.hp||100; o.gun=Math.random()<.3; o.say=0; o.atk=0; o.shot=0; o.hostile=0 });
function pedsAI(dt){
  peds.forEach(o=>{
    const p=o.p;
    if(p.hp<=0) return;
    if(o.say>0) o.say-=dt;
    if(o.atk>0) o.atk-=dt;
    if(o.shot>0) o.shot-=dt;
    if(p.hp<o.mhp) o.hostile=1;
    if(o.pet&&o.pet.hostile) o.hostile=1;
    if(o.hostile){
      // fights back: runs at the player, hits in melee, the armed ones shoot
      const dx=P.x-p.position.x, dz=P.z-p.position.z, d=Math.hypot(dx,dz)||1;
      p.rotation.y=Math.atan2(-dx/d,-dz/d);
      if(d>1.5){ const sp=o.v*3*dt; p.position.x+=dx/d*sp; p.position.z+=dz/d*sp; }
      else if(o.atk<=0){ hurt(4); snd('sawtooth',.12,300,.12); o.atk=1; }
      if(o.gun&&d<35&&o.shot<=0&&los(p)){ hurt(6); snd('n',.2,2500,.12); o.shot=1.5; }
      if(o.say<=0&&Math.random()<dt*.6) npcSay(o,pickLine(HOSTILE_LINES));
      return;
    }
    if(!o.ai||o.st!==0) return;
    const x=p.position.x, z=p.position.z;
    if(Math.hypot(P.x-x,P.z-z)<12&&o.say<=0&&Math.random()<dt*.05) npcSay(o,pickLine(IDLE_LINES));
    if(o.wait>0){ o.wait-=dt; return }
    if(o.tx===undefined||Math.hypot(o.tx-x,o.tz-z)<.5){
      if(Math.random()<.5) o.wait=1+Math.random()*3;
      if(o.li==1&&Math.random()<.2){
        const h=HOUSES.find(hh=>!hh.lock&&Math.hypot(hh.dx-x,hh.dz-z)<25);
        if(h){ o.h=h; o.ap={x:x,z:z}; o.st=1; return }
      }
      pickTarget(o); return;
    }
    const dx=o.tx-x, dz=o.tz-z, d=Math.hypot(dx,dz);
    const fd=freeDir(x,z,dx/d,dz/d);
    if(!fd){ pickTarget(o); return }
    const sp=o.v*1.2*dt;
    p.position.x=x+fd[0]*sp; p.position.z=z+fd[1]*sp;
    p.rotation.y=Math.atan2(-fd[0],-fd[1]);
  });
}

// ---- Dogs and cats: some NPCs walk one; it attacks when its owner is hit ----
function makePet(kind){
  const g=new THREE.Group();
  const cols=kind==='dog'?[0x8b5a2b,0x222222,0xddddcc]:[0x333333,0xdd8844,0xeeeeee];
  const col=cols[(Math.random()*3)|0];
  const k=kind==='dog'?1:.6;
  part(g,new T.BoxGeometry(.4*k,.35*k,.8*k),M(col),0,.45*k,0);
  part(g,new T.BoxGeometry(.3*k,.3*k,.3*k),M(col),0,.7*k,-.5*k);
  [[-.14,-.3],[.14,-.3],[-.14,.3],[.14,.3]].forEach(q=>part(g,new T.BoxGeometry(.08*k,.4*k,.08*k),M(col),q[0]*k,.2*k,q[1]*k));
  part(g,new T.BoxGeometry(.08*k,.08*k,.35*k),M(col),0,.6*k,.55*k);
  g.hp=40; g.isPet=1; g.kind=kind; g.hostile=false; g.atk=0; g.bark=0;
  g.traverse(m=>{if(m.isMesh) m.userData.o=g});
  S.add(g); tg.push(g);
  return g;
}
peds.forEach(o=>{
  if(Math.random()<.15){
    const kind=Math.random()<.5?'dog':'cat';
    const pet=makePet(kind);
    o.pet=pet; pet.owner=o;
    pet.position.set(o.p.position.x,0,o.p.position.z);
  }
});
function petUpd(dt){
  peds.forEach(o=>{
    const pet=o.pet; if(!pet) return;
    if(pet.hp<=0){ pet.visible=false; return }
    const p=o.p;
    pet.visible=p.visible;
    if(pet.hp<40) pet.hostile=true;
    if(o.hostile) pet.hostile=true;
    if(pet.atk>0) pet.atk-=dt;
    if(pet.bark>0) pet.bark-=dt;
    if(pet.hostile){
      const dx=P.x-pet.position.x, dz=P.z-pet.position.z, d=Math.hypot(dx,dz)||1;
      pet.rotation.y=Math.atan2(-dx/d,-dz/d);
      if(d>1.4){ pet.position.x+=dx/d*3*dt; pet.position.z+=dz/d*3*dt }
      else if(pet.atk<=0){ hurt(3); snd('sawtooth',.1,520,.14); pet.atk=1 }
      if(pet.bark<=0){ snd('sawtooth',.08,480,.1); pet.bark=2 }
      return;
    }
    // walk beside the owner
    const th=p.rotation.y;
    const tx=p.position.x+Math.sin(th)*1.3, tz=p.position.z+Math.cos(th)*1.3;
    const dx=tx-pet.position.x, dz=tz-pet.position.z, d=Math.hypot(dx,dz);
    if(d>.2){
      const st=Math.min(d,o.v*1.5*dt);
      pet.position.x+=dx/d*st; pet.position.z+=dz/d*st;
      pet.rotation.y=Math.atan2(-dx/d,-dz/d);
    }
    if(Math.hypot(P.x-pet.position.x,P.z-pet.position.z)<10&&Math.random()<dt*.12){
      if(pet.kind==='dog') snd('sawtooth',.12,520,.08); else snd('triangle',.3,980,.08);
    }
  });
}


// ---- Health / armour / food / water bars, food and water drop when you are active ----
(function(){
  const box=document.createElement('div');
  box.id='stats';
  box.style.cssText='position:fixed;right:8px;top:70px;width:170px;z-index:11;font:11px sans-serif;color:#fff;pointer-events:none';
  const mk=(id,label,col)=>{const row=document.createElement('div');row.style.cssText='margin:2px 0';
    row.innerHTML=label+"<div style='height:7px;background:#333;border-radius:4px;overflow:hidden'><div id='"+id+"' style='height:7px;width:100%;background:"+col+"'></div></div>";
    box.appendChild(row)};
  mk('b_hp','Здоровье','#ff4d4d'); mk('b_ar','Броня','#4da6ff'); mk('b_food','Еда','#ffa94d'); mk('b_water','Вода','#4dd8ff');
  document.body.appendChild(box);
})();
function statsUpd(){
  const set=(id,v)=>{const e=document.getElementById(id); if(e) e.style.width=Math.max(0,Math.min(100,v))+'%'};
  set('b_hp',(P.hp||0)/150*100);
  set('b_ar',armor?100:0);
  set('b_food',P.food===undefined?100:P.food);
  set('b_water',P.water===undefined?100:P.water);
}
let NX=null, NZ=null;
function needsUpd(dt){
  if(P.food===undefined){P.food=100;P.water=100;P.starve=0;P.slowF=1}
  if(!run) return;
  const d=NX===null?0:Math.hypot(P.x-NX,P.z-NZ); NX=P.x; NZ=P.z;
  const active=d/Math.max(dt,.001)>0.5;
  P.food=Math.max(0,P.food-(active?0.06:0.01)*dt);
  P.water=Math.max(0,P.water-(active?0.09:0.015)*dt);
  const m=Math.min(P.food,P.water);
  P.slowF=m>=50?1:0.4+0.6*(m/50);          // below 50% you move slower, the lower the slower
  if(P.food<=0||P.water<=0){ P.starve=(P.starve||0)+dt; if(P.starve>=18){ P.starve=0; hurt(10) } }
  else P.starve=0;
}

// ---- Shop: food, water and coffee (the grocery and the minimarket) ----
SH.push(['food','Еда (+50)',0,()=>{P.food=Math.min(100,(P.food===undefined?100:P.food)+50)}]);
SH.push(['water','Вода (+50)',0,()=>{P.water=Math.min(100,(P.water===undefined?100:P.water)+50)}]);
SH.push(['coffee','Кофе (+30 воды, +10 еды)',0,()=>{P.water=Math.min(100,(P.water===undefined?100:P.water)+30);P.food=Math.min(100,(P.food===undefined?100:P.food)+10)}]);
SHOP_CLASS.food='util'; SHOP_CLASS.water='util'; SHOP_CLASS.coffee='util';
ITEM_PRICE.food=4000; ITEM_PRICE.water=2000; ITEM_PRICE.coffee=1500;
ICON.food='🍞'; ICON.water='💧'; ICON.coffee='☕';


// ---- Coffee shop: a Central City building (3-4 floors, bins behind it), sign, a seller ----
(function(){
  const x=110, z=-70;
  glbSkin(x,z,18,18,'central/big-1');
  box(x,8,z,18,16,18,new T.MeshBasicMaterial({visible:false}),1);
  const s=person(x,z-11.5,0x6b3a1a,0);
  const obj={n:'Кофейня',x:x,z:z-11.5,cash:300000,full:300000,gun:0,dead:0,t:0,sel:s};
  s.shop=obj; SHOPS.push(obj); tg.push(s);
  box(x,.55,z-10.3,4.2,1.1,.8,M(0x7a4a22));
  sgn('КОФЕЙНЯ',x,7,z-9.4,Math.PI,'#6b3a1a');
  [[-7,11],[7,11]].forEach(q=>{const t=glbFit('street/trash',1.2,true); if(t){t.position.set(x+q[0],0,z+q[1]);S.add(t)}});
})();

// ---- Armour: 8 segments (each one reflects one bullet); health and armour bars as on the HUD ----
(function(){
  const hpRow=document.getElementById('b_hp').parentNode.parentNode;
  const arRow=document.getElementById('b_ar').parentNode.parentNode;
  arRow.style.display='none';
  const row=document.createElement('div');
  row.style.cssText='margin:2px 0';
  row.innerHTML='Броня<div style="display:flex;gap:2px">'+Array.from({length:8},()=>"<div class='seg' style='flex:1;height:7px;background:#333;border-radius:2px'></div>").join('')+'</div>';
  hpRow.parentNode.insertBefore(row,hpRow.nextSibling);
})();
function statsUpd(){
  const set=(id,v)=>{const e=document.getElementById(id); if(e) e.style.width=Math.max(0,Math.min(100,v))+'%'};
  set('b_hp',(P.hp||0)/100*100);
  set('b_food',P.food===undefined?100:P.food);
  set('b_water',P.water===undefined?100:P.water);
  const segs=document.querySelectorAll('.seg');
  segs.forEach((s,i)=>{ s.style.background=(armor&&(window.armorSeg||0)>i)?'#4da6ff':'#333' });
}


// ---- No final mission and no game over: all objectives are removed, dying respawns you at home ----
quest=99; bankOn=0;
function questTxt(){return ''}
function credits(){}
function respawn(){P.hp=100;P.x=HX;P.z=HZ-2;P.y=0;P.car=0;armor=0;window.armorPts=0;window.armorSeg=0;gun.visible=true;wanted=0;clearPat();say('Ты очнулся дома.')}
// The armour bar shows the 8 reflections, then the armour points (100 = 8 full segments)
function statsUpd(){
  const set=(id,v)=>{const e=document.getElementById(id); if(e) e.style.width=Math.max(0,Math.min(100,v))+'%'};
  set('b_hp',(P.hp||0));
  set('b_food',P.food===undefined?100:P.food);
  set('b_water',P.water===undefined?100:P.water);
  let n=0;
  if(armor){ n=(window.armorSeg||0)>0 ? window.armorSeg : Math.ceil((window.armorPts||0)/12.5) }
  document.querySelectorAll('.seg').forEach((s,i)=>{ s.style.background=i<n?'#4da6ff':'#333' });
}


// ---- Player's body (Adventurer model) with run and idle animations; third-person view (V) ----
let TP=false, PM=null, PMX=null, PAC={}, PLX=null, PLZ=null;
(function setupPlayerBody(){
  const src=GLBS['people/adventurer'];
  if(!src||!window.THREE||!THREE.SkeletonUtils) return;
  const m=THREE.SkeletonUtils.clone(src);
  let b=new THREE.Box3().setFromObject(m); const sz=b.getSize(new THREE.Vector3());
  m.scale.setScalar(1.75/Math.max(sz.y,.001)); m.updateMatrixWorld(true);
  b=new THREE.Box3().setFromObject(m); m.position.y=-b.min.y;
  PM=new THREE.Group(); PM.add(m); PM.visible=false; S.add(PM);
  PMX=new THREE.AnimationMixer(m);
  const clips=(window.GLBANIM||{})['people/adventurer']||[];
  const find=re=>clips.find(c=>re.test(c.name));
  PAC.run=find(/run/i)||find(/walk/i)||clips[0];
  PAC.idle=find(/idle/i)||clips[0];
  PAC.runA=PAC.run?PMX.clipAction(PAC.run):null;
  PAC.idleA=PAC.idle?PMX.clipAction(PAC.idle):null;
  if(PAC.idleA) PAC.idleA.play();
})();
function bodyUpd(dt){
  if(!PM) return;
  PM.visible=TP&&!P.car;
  PM.position.set(P.x,P.y,P.z);
  PM.rotation.y=P.yaw+Math.PI;
  const moved=PLX===null?0:Math.hypot(P.x-PLX,P.z-PLZ)/Math.max(dt,.001);
  PLX=P.x; PLZ=P.z;
  if(PAC.runA&&PAC.idleA){
    if(moved>1.2){ if(!PAC.runA.isRunning()){PAC.idleA.stop(); PAC.runA.play()} }
    else { if(!PAC.idleA.isRunning()){PAC.runA.stop(); PAC.idleA.play()} }
  }
  PMX.update(dt);
}
// third-person camera: behind the player and a little above
function tpCam(){
  if(!TP||!PM||P.car) return;
  const yaw=P.yaw;
  C.position.set(P.x+Math.sin(yaw)*3.2, P.y+2.4, P.z+Math.cos(yaw)*3.2);
  C.lookAt(P.x, P.y+1.4, P.z);
}
// the view button on the screen (the same as V)
(function(){
  const b=document.createElement('div');
  b.textContent='Вид';
  b.style.cssText='position:fixed;left:18px;bottom:150px;width:64px;height:64px;border-radius:50%;background:#fff3;border:2px solid #fff8;color:#fff;font:15px sans-serif;display:flex;align-items:center;justify-content:center;z-index:12;user-select:none;touch-action:none';
  b.addEventListener('pointerdown',e=>{e.preventDefault(); if(run){TP=!TP; gun.visible=!TP}});
  document.body.appendChild(b);
})();

S.add(new T.AmbientLight(0xffffff,0.55));


// ---- Instancing: one draw call per model type, the copies are placed by matrices ----
function instanceModel(key,items,len,byH){
  if(!items.length||!GLBS[key]) return;
  const grp=glbFit(key,len,byH); if(!grp) return;
  grp.updateMatrixWorld(true);
  const dm=new T.Object3D();
  grp.traverse(m=>{
    if(!m.isMesh) return;
    const geo=m.geometry.clone(); geo.applyMatrix4(m.matrixWorld);
    const im=new T.InstancedMesh(geo,m.material,items.length);
    items.forEach((it,i)=>{ dm.position.set(it.x,0,it.z); dm.rotation.set(0,it.ry||0,0); dm.scale.set(1,1,1); dm.updateMatrix(); im.setMatrixAt(i,dm.matrix) });
    im.instanceMatrix.needsUpdate=true;
    im.castShadow=false; im.receiveShadow=false; im.frustumCulled=false;
    S.add(im);
  });
}

// Street props: one instanced draw per type (hydrant, mailbox, planter, bench, bicycle)
function placeStreet(){
  const sw=[-9.5,9.5];
  const kinds=[['street/hydrant',.9,true],['street/mailbox',1.1,true],['street/planter',.9,true],['street/bench',1.8,false],['street/bicycle',1.7,false]];
  const buckets={}; kinds.forEach(k=>buckets[k[0]]=[]);
  for(let i=0;i<70;i++){
    const z=sw[i%2]+(Math.random()*1.2-.6), x=-55+Math.random()*110;
    const k=kinds[i%kinds.length];
    buckets[k[0]].push({x:x,z:z,ry:Math.random()*6.28});
  }
  kinds.forEach(k=>instanceModel(k[0],buckets[k[0]],k[1],k[2]));
  if(GLBS['street/bus']){
    const b=glbFit('street/bus',9,false);
    if(b){b.rotation.y=Math.PI/2;b.position.set(40,0,-4.5);S.add(b);
      box(40,1.6,-4.5,9,3.2,2.6,new T.MeshBasicMaterial({visible:false}),1)}
  }
}


// ---- City by the sketch grid: 1 cell = 10 m, the bank (cell C7) is the centre ----
// Layout data: js/city_layout.json. Cells: x = column offset, z = row offset (metres).
function placeGridCity(){
  const L=window.CITY_LAYOUT||[];
  const ORX=0, ORZ=-25;                   // the bank is at (0,-25) in the game: the grid centre
  const place=(key,x,z,h)=>{
    const gg=glbFoot(key,9.5,9.5); if(!gg) return;
    gg.position.set(x,0,z); S.add(gg);
    box(x,h/2,z,9.5,h,9.5,new T.MeshBasicMaterial({visible:false}),1);
  };
  let ring=0,big=0,small=0,sub=0;
  L.forEach(it=>{
    const x=ORX+it.x, z=ORZ+it.z;
    if(it.kind==='ring'){ place('ring/ring-'+(1+ring%7),x,z,12); ring++ }
    else if(it.kind==='sky_big'){ place('central/big-'+(1+big%3),x,z,20); big++ }
    else if(it.kind==='sky_small'){ place('central/sky-'+(1+small%3),x,z,16); small++ }
    else if(it.kind==='suburb'){ place(['sub/farm','sub/burunduk','sub/q1','sub/q2'][sub%4],x,z,8); sub++ }
  });
  console.log('Дома по сетке: кольцевых '+ring+', больших небоскрёбов '+big+', маленьких '+small+', загородных '+sub);
}
