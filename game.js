(()=>{'use strict';
const O=window.OWC,$=s=>document.querySelector(s),f=n=>Math.floor(n).toLocaleString('en-US'),CELL=52;
const t=k=>(O.T[O.cfg.lang]||{})[k]||O.T.en[k]||k;
const SK=['#f1c9a5','#e0ac69','#c68642','#8d5524','#5a3a1e'],HC=['#111111','#4a2c12','#b5651d','#e8d28a','#b01e1e'],CC=['#2a6cff','#d62828','#2a9d4f','#f4a300','#222222','#eeeeee'],PC=['#d62828','#18a0ff','#f4a300','#222222','#eeeeee','#2a9d4f','#b46bff'];
const PD=[['bank',0,0,'#18a0ff','🏦 BANK'],['dealer',1,0,'#ff8a1f','🚗 AUTOSALON'],['shop',0,1,'#2ecc71','🛒 KORZINKA'],['estate',1,1,'#b46bff','🏠 ESTATE'],['jobs',-1,0,'#f1c40f','💼 JOBS'],['biz',0,-1,'#e74c3c','🏢 BUSINESS']];
const K={},joy={x:0,y:0},cols=[],pois=[],traffic=[],smoke=[];
let S,ren,scene,cam,sun,hemi,bm,rain,rp,pl,beacon,veh,inCar=false,mode='load',paused=false,panel=null,tab='buy',cart={},draft,yaw=0,pitch=.4,px=26,pz=26,py=0,vy=0,mission=null,wp=null,weather=0,wT=50,menuT=9,tc=0,tS=0,tM=0,tB=0,hitCD=0,ph=0,AC,musG,engO,engG,lt=null,toastTO;
const clock=new THREE.Clock(),cN=new THREE.Color('#050a1c'),cD=new THREE.Color('#8cc8ff'),cW=new THREE.Color(),cc=new THREE.Color('#8cc8ff');
const newDraft=()=>({name:'Player',g:'m',skin:SK[1],hair:HC[0],cloth:CC[0],acc:{}});draft=newDraft();
const dOf=(x,z)=>{const i=Math.round(x/CELL),j=Math.round(z/CELL);return Math.abs(i)<=1&&Math.abs(j)<=1?0:j>=2?3:j<=-2?4:i>=2?1:i<=-2?2:3};
const lerpAng=(a,b,k)=>{const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k};
const sv=()=>{if(S){if(mode=='play')S.pos=[px,pz];O.S=S;O.save()}};
const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(toastTO);toastTO=setTimeout(()=>e.classList.remove('show'),2200)};
/* ---------- AUDIO (procedural, no files needed) ---------- */
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();musG=AC.createGain();musG.connect(AC.destination);const o=AC.createOscillator(),o2=AC.createOscillator();o.type='triangle';o2.type='sine';o.connect(musG);o2.connect(musG);o.start();o2.start();const n=[220,262,330,392,330,262,196,247];let i=0;setInterval(()=>{o.frequency.setTargetAtTime(n[i%8],AC.currentTime,.2);o2.frequency.setTargetAtTime(n[i%8]/2,AC.currentTime,.2);i++},700);engO=AC.createOscillator();engO.type='sawtooth';engG=AC.createGain();engG.gain.value=0;const lp=AC.createBiquadFilter();lp.frequency.value=400;engO.connect(lp);lp.connect(engG);engG.connect(AC.destination);engO.start();vol()}catch(e){AC=null}}
const vol=()=>{if(musG)musG.gain.value=O.cfg.music?O.cfg.mv*.12:0};
function sfx(){if(!AC||!O.cfg.sv)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=700;g.gain.value=O.cfg.sv*.1;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.06)}
/* ---------- 3D WORLD ---------- */
function initGL(){ren=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true});ren.shadowMap.enabled=true;scene=new THREE.Scene();scene.background=cc;scene.fog=new THREE.Fog('#8cc8ff',120,520);cam=new THREE.PerspectiveCamera(65,1,.3,700);
hemi=new THREE.HemisphereLight('#ffffff','#444455',.7);sun=new THREE.DirectionalLight('#fff4d6',.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=c.bottom=-90;c.right=c.top=90;c.far=400;scene.add(hemi,sun,sun.target);applyQ();addEventListener('resize',applyQ);loop()}
function applyQ(){const q={low:.6,medium:1,high:1.5,ultra:2}[O.cfg.q]||1;ren.setPixelRatio(Math.min(devicePixelRatio,q));ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();sun.castShadow=O.cfg.q!='low'}
function winTex(l){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=l?'#000':'#cfd6e4';g.fillRect(0,0,64,64);for(let i=0;i<64;i++){const on=(i*37+(i>>3)*11)%7<3;g.fillStyle=l?(on?'#ffd27a':'#000'):(on?'#6b8cc0':'#2c3a55');g.fillRect((i%8)*8+1,(i>>3)*8+2,6,5)}return new THREE.CanvasTexture(c)}
function buildGround(){const g=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({color:'#2f5d3a'}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g);
const rm=new THREE.MeshStandardMaterial({color:'#25272d'}),lm=new THREE.MeshBasicMaterial({color:'#d9d9d9'}),P=(w,h,x,z,m,y)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o)};
for(let k=-5;k<=4;k++){const c=k*CELL+26;P(12,484,c,0,rm,.02);P(484,12,0,c,rm,.02);P(.3,484,c,0,lm,.06);P(484,.3,0,c,lm,.06)}
rp=new Float32Array(9000);for(let i=0;i<1500;i++){const x=(Math.random()-.5)*80,y=Math.random()*40,z=(Math.random()-.5)*80;rp.set([x,y,z,x,y+1.2,z],i*6)}
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:'#9bbcff',transparent:true,opacity:.5}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
beacon=new THREE.Mesh(new THREE.CylinderGeometry(2,2,90,12,1,true),new THREE.MeshBasicMaterial({color:'#ffd400',transparent:true,opacity:.4,depthWrite:false}));beacon.visible=false;scene.add(beacon);
for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.5,6,6),new THREE.MeshBasicMaterial({color:'#cccccc',transparent:true,opacity:.5,depthWrite:false}));m.visible=false;scene.add(m);smoke.push({m,l:0})}}
function buildCity(){const geo=new THREE.BoxGeometry(1,1,1);geo.translate(0,.5,0);const mat=new THREE.MeshStandardMaterial({map:winTex(0),emissiveMap:winTex(1),emissive:'#ffffff',emissiveIntensity:0});bm=mat;
const im=new THREE.InstancedMesh(geo,mat,400),sw=new THREE.InstancedMesh(new THREE.BoxGeometry(40,.1,40),new THREE.MeshStandardMaterial({color:'#8d9097'}),81);
const H=[[40,110],[50,130],[12,30],[10,22],[5,9]],DC=['#9fb0cf','#62b0ff','#d1ac8f','#8f949c','#a6c9a6'],m=new THREE.Matrix4(),col=new THREE.Color();let n=0,s=0;
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){m.makeTranslation(i*CELL,.05,j*CELL);sw.setMatrixAt(s++,m);if(PD.some(p=>p[1]==i&&p[2]==j))continue;const d=dOf(i*CELL,j*CELL);
for(const sx of[-1,1])for(const sz of[-1,1]){const w=13+Math.random()*4,dp=13+Math.random()*4,h=H[d][0]+Math.random()*(H[d][1]-H[d][0]),x=i*CELL+sx*10,z=j*CELL+sz*10;m.compose(new THREE.Vector3(x,0,z),new THREE.Quaternion(),new THREE.Vector3(w,h,dp));im.setMatrixAt(n,m);col.set(DC[d]).offsetHSL(0,0,(Math.random()-.5)*.15);im.setColorAt(n,col);n++;cols.push({x,z,hx:w/2,hz:dp/2})}}
im.count=n;im.frustumCulled=sw.frustumCulled=false;im.castShadow=im.receiveShadow=true;sw.receiveShadow=true;scene.add(im,sw)}
function buildPOI(){PD.forEach(([id,i,j,c,lb])=>{const x=i*CELL,z=j*CELL,b=new THREE.Mesh(new THREE.BoxGeometry(26,18,26),new THREE.MeshStandardMaterial({color:c,map:bm.map,emissive:c,emissiveIntensity:.15}));b.position.set(x,9,z);b.castShadow=true;scene.add(b);cols.push({x,z,hx:13,hz:13});
const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d');g.fillStyle='#000c';g.fillRect(0,0,512,128);g.fillStyle='#fff';g.font='bold 54px Arial';g.textAlign='center';g.fillText(lb,256,84);
const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));sp.scale.set(24,6,1);sp.position.set(x,24,z);scene.add(sp);
const bc=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,80,12,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3,depthWrite:false}));bc.position.set(x,40,z);scene.add(bc);pois.push({id,x,z,lb})})}
function makeCar(sp,col,lights){const g=new THREE.Group(),s=sp.s,M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.4,metalness:.5}),B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w*s,h*s,d*s),m);o.position.set(x*s,y*s,z*s);o.castShadow=true;g.add(o);return o};
g.body=B(2,.7,4.2,M(col),0,.75,0);B(1.7,.6,2,M('#16202e'),0,1.4,-.2);const L=new THREE.MeshBasicMaterial({color:'#fff6c8'}),R=new THREE.MeshBasicMaterial({color:'#ff2222'});
B(.4,.25,.1,L,-.7,.8,2.1);B(.4,.25,.1,L,.7,.8,2.1);B(.4,.25,.1,R,-.7,.8,-2.1);B(.4,.25,.1,R,.7,.8,-2.1);
g.w=[[-1,1.3],[1,1.3],[-1,-1.3],[1,-1.3]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x*s,.4*s,z*s);const c=new THREE.Mesh(new THREE.CylinderGeometry(.4*s,.4*s,.3,12),M('#111111'));c.rotation.z=Math.PI/2;p.add(c);g.add(p);return p});
if(lights){g.spot=new THREE.SpotLight('#fff2cc',0,70,.55,.5);g.spot.position.set(0,1,2);g.spot.target.position.set(0,0,18);g.add(g.spot,g.spot.target)}return g}
function buildTraffic(){for(let n=0;n<10;n++){const m=makeCar(O.CARS[n%4],['#cc3333','#3399cc','#ffcc33','#cccccc','#33cc66'][n%5],false);scene.add(m);traffic.push({m,ax:n%2,c:(Math.floor(Math.random()*10)-5)*CELL+26+(n%4<2?3:-3),dir:n%4<2?1:-1,p:(Math.random()-.5)*440,s:10+Math.random()*6,w:0})}}
function moveTraffic(dt){traffic.forEach(o=>{if(o.w>0){o.w-=dt;return}o.p+=o.dir*o.s*dt;if(o.p>238)o.p=-238;if(o.p<-238)o.p=238;o.m.position.set(o.ax?o.p:o.c,0,o.ax?o.c:o.p);o.m.rotation.y=o.ax?o.dir*Math.PI/2:(o.dir>0?0:Math.PI)})}
function buildPlayer(ch){const old=pl;if(old)scene.remove(old);const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c}),B=(w,h,d,c,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));o.position.set(x,y,z);o.castShadow=true;(p||g).add(o);return o},
L=(x,y,h,w,c)=>{const p=new THREE.Group();p.position.set(x,y,0);B(w,h,w,c,0,-h/2,0,p);g.add(p);return p};
B(.7,.85,.4,ch.cloth,0,1.35,0);B(.46,.46,.46,ch.skin,0,2,0);B(.5,.16,.5,ch.hair,0,2.28,0);if(ch.g=='f')B(.5,.7,.14,ch.hair,0,1.95,-.28);if(ch.acc.cap)B(.56,.1,.7,'#c0392b',0,2.38,.08);if(ch.acc.glasses)B(.5,.1,.06,'#000000',0,2.02,.24);
g.a=L(-.48,1.72,.8,.2,ch.cloth);g.b=L(.48,1.72,.8,.2,ch.cloth);g.l=L(-.18,.9,.9,.3,'#222a44');g.r=L(.18,.9,.9,.3,'#222a44');if(old){g.position.copy(old.position);g.rotation.copy(old.rotation);g.visible=old.visible}pl=g;scene.add(g)}
function collide(p,rad){let hit=0;for(const c of cols){const cx=Math.max(c.x-c.hx,Math.min(p.x,c.x+c.hx)),cz=Math.max(c.z-c.hz,Math.min(p.z,c.z+c.hz));let dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d<rad){hit=1;if(d<1e-4){dx=p.x-c.x;dz=p.z-c.z;d=Math.hypot(dx,dz)||1}p.x+=dx/d*(rad-d);p.z+=dz/d*(rad-d)}}return hit}
function env(h){const a=(h-6)/12*Math.PI,s=Math.sin(a),day=Math.max(0,Math.min(1,s*2+.3));cc.copy(cN).lerp(cD,day);if(weather){cW.set(['','#9aa4b2','#5a6575','#b8c0c8'][weather]);cc.lerp(cW,[0,.5,.8,.85][weather]*Math.max(.35,day))}
scene.fog.color.copy(cc);scene.fog.near=[120,90,45,5][weather];scene.fog.far=[520,420,240,90][weather];hemi.intensity=.18+.6*day*(weather?.7:1);sun.intensity=Math.max(0,s)*.95*[1,.55,.3,.4][weather];
sun.position.set(px+Math.cos(a)*90,30+Math.abs(s)*70,pz+40);sun.target.position.set(px,0,pz);if(bm)bm.emissiveIntensity=(1-day)*1.1;if(veh&&veh.m.spot)veh.m.spot.intensity=day<.5?2:0}
function rainUp(dt){if(!rain)return;rain.visible=weather==2;if(!rain.visible)return;rain.position.set(px,0,pz);for(let i=0;i<1500;i++){const o=i*6;rp[o+1]-=45*dt;rp[o+4]-=45*dt;if(rp[o+1]<0){rp[o+1]+=40;rp[o+4]+=40}}rain.geometry.attributes.position.needsUpdate=true}
/* ---------- GAMEPLAY ---------- */
function walk(dt,i){let mx=Math.sin(yaw)*i.y-Math.cos(yaw)*i.x,mz=Math.cos(yaw)*i.y+Math.sin(yaw)*i.x;const l=Math.hypot(mx,mz),mv=l>.1,run=(K.ShiftLeft||K.ShiftRight)&&S.st>2&&mv,sp=run?9:5;
if(mv){mx/=l;mz/=l;px+=mx*sp*dt;pz+=mz*sp*dt;pl.rotation.y=lerpAng(pl.rotation.y,Math.atan2(mx,mz),.25);ph+=dt*sp*1.3}
S.st=Math.max(0,Math.min(100,S.st+(run?-18:14)*dt));if(K.Space&&py<=.001)vy=7.5;vy-=22*dt;py+=vy*dt;if(py<0){py=0;vy=0}
const p={x:px,z:pz};collide(p,.6);px=Math.max(-240,Math.min(240,p.x));pz=Math.max(-240,Math.min(240,p.z));
const w=mv?Math.sin(ph)*.9:0;pl.l.rotation.x=w;pl.r.rotation.x=-w;pl.a.rotation.x=-w;pl.b.rotation.x=w;pl.position.set(px,py,pz);if(engG)engG.gain.value=0}
function puff(x,z){const s=smoke.find(q=>q.l<=0);if(!s)return;s.l=1;s.m.visible=true;s.m.position.set(x,.5,z);s.m.scale.setScalar(.6)}
function drive(dt,i){const v=veh,sp=v.sp,vm=sp.v/3.6,gas=i.y>.3,br=i.y<-.3,hb=K.Space,m=v.m;let a=0;if(gas&&v.o.fuel>0)a=sp.a*1.5;if(br)a=v.v>.5?-sp.a*3:-sp.a*.9;
v.v+=a*dt;v.v-=v.v*.18*dt;if(!gas&&!br)v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),3*dt);if(hb)v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),14*dt);v.v=Math.max(-vm*.25,Math.min(vm,v.v));
const turn=sp.h*1.8*Math.min(1,Math.abs(v.v)/5)*(hb?1.7:1)*(1-Math.abs(v.v)/vm*.35);v.ang+=Math.max(-1,Math.min(1,-i.x))*turn*dt*Math.sign(v.v);
m.position.x+=Math.sin(v.ang)*v.v*dt;m.position.z+=Math.cos(v.ang)*v.v*dt;const p={x:m.position.x,z:m.position.z};if(collide(p,2.1*sp.s))v.v*=.4;
m.position.x=Math.max(-240,Math.min(240,p.x));m.position.z=Math.max(-240,Math.min(240,p.z));m.rotation.y=v.ang;
if(hb&&Math.abs(v.v)>7)for(const lx of[-1,1]){const c=Math.cos(v.ang),s=Math.sin(v.ang),lz=-1.3*sp.s;puff(m.position.x+lx*sp.s*c+lz*s,m.position.z-lx*sp.s*s+lz*c)}
v.o.fuel=Math.max(0,v.o.fuel-(.003+Math.abs(v.v)*.004)*dt);m.w.forEach(w=>w.rotation.x+=v.v*dt/(.4*sp.s));px=m.position.x;pz=m.position.z;py=0;
if(engG){engO.frequency.value=45+Math.abs(v.v)*4+(gas?15:0);engG.gain.value=O.cfg.sv*.06}}
function needs(dt){hitCD-=dt;S.hu=Math.max(0,S.hu-dt*.12);S.en=Math.max(0,S.en-dt*.04);if(S.hu<=0||S.en<=0)S.hp-=dt*1.5;else if(S.hp<100)S.hp=Math.min(100,S.hp+dt*.4);
if(S.hp<=0){S.hp=100;S.hu=Math.max(S.hu,40);S.en=Math.max(S.en,40);const l=Math.floor(S.money*.1);S.money-=l;O.log('Hospital',-l);if(inCar)exitCar();px=26;pz=26;toast('🏥 -$'+l)}}
function startJob(i){const j=O.JOBS[i];if(j.car&&!inCar)return toast(t('nocar'));let x,z;const r=()=>(Math.floor(Math.random()*9)-4)*CELL+26;do{x=r();z=r()}while(Math.hypot(x-px,z-pz)<90);const d=Math.hypot(x-px,z-pz);
mission={j,x,z,left:d/(inCar?10:5.5)+30,rew:Math.floor(j.base+d*j.k)};beacon.visible=true;beacon.position.set(x,45,z);closeModal();toast('🎯 '+j.n)}
function missionUp(dt){if(!mission){beacon.visible=false;return}const m=mission,d=Math.hypot(px-m.x,pz-m.z);m.left-=dt;
if(d<(inCar?8:4)&&(!m.j.car||inCar)){O.earn(m.rew,m.j.n);O.xp(m.j.xp);S.done++;toast(t('done')+' +$'+m.rew);mission=null;sv()}else if(m.left<=0){toast(t('fail'));mission=null}}
function spawn(o){if(veh)scene.remove(veh.m);inCar=false;pl.visible=true;const sp=O.CARS[o.i],m=makeCar(sp,o.c,true),p={x:px+Math.sin(yaw)*6,z:pz+Math.cos(yaw)*6};collide(p,3);m.position.set(p.x,0,p.z);m.rotation.y=yaw;scene.add(m);veh={m,o,sp,v:0,ang:yaw};closeModal();toast('🚗 '+sp.n)}
function despawn(){if(veh){scene.remove(veh.m);veh=null;inCar=false;pl.visible=true}}
function enterCar(){inCar=true;pl.visible=false;toast('🚗 F / E = exit')}
function exitCar(){inCar=false;pl.visible=true;const a=veh.ang,p={x:veh.m.position.x-Math.cos(a)*3,z:veh.m.position.z+Math.sin(a)*3};collide(p,.7);px=p.x;pz=p.z;veh.v=0}
function interact(){if(mode!='play'||paused)return;if(inCar)return exitCar();const p=pois.find(q=>Math.hypot(px-q.x,pz-q.z)<22);if(p)return open(p.id);if(veh&&Math.hypot(px-veh.m.position.x,pz-veh.m.position.z)<6)enterCar()}
function camUpd(dt){const d=inCar?11:6.5,h=inCar?2.4:1.8;if(inCar)yaw=lerpAng(yaw,veh.ang,Math.min(1,dt*2.2));const cp=Math.cos(pitch);cam.position.set(px-Math.sin(yaw)*d*cp,py+h+d*Math.sin(pitch),pz-Math.cos(yaw)*d*cp);cam.lookAt(px,py+h+.4,pz)}
function update(dt){S.time=O.cfg.dn=='day'?12:O.cfg.dn=='night'?0:(S.time+dt/60)%24;env(S.time);wT-=dt;if(wT<=0){wT=60+Math.random()*60;weather=[0,0,1,2,3][Math.random()*5|0];toast(t('w'+weather))}
const dz=v=>Math.abs(v)<.2?0:v,i={x:(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+dz(joy.x),y:(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-dz(joy.y)};
inCar?drive(dt,i):walk(dt,i);needs(dt);moveTraffic(dt);rainUp(dt);missionUp(dt);
traffic.forEach(o=>{const d=Math.hypot(px-o.m.position.x,pz-o.m.position.z);if(d<(inCar?4:2)&&hitCD<=0){hitCD=1.5;o.w=2;if(inCar)veh.v*=-.3;else{S.hp-=15;toast('💥')}}});
smoke.forEach(s=>{if(s.l>0){s.l-=dt;s.m.position.y+=dt;s.m.scale.addScalar(dt*2);s.m.material.opacity=Math.max(0,s.l)*.5;if(s.l<=0)s.m.visible=false}});
const near=pois.find(p=>Math.hypot(px-p.x,pz-p.z)<22);$('#hint').textContent=inCar?'F — 🚗':near?'E — '+near.lb:(veh&&Math.hypot(px-veh.m.position.x,pz-veh.m.position.z)<6)?'E — 🚗':'';
camUpd(dt);drawMap($('#mm'),.35,px,pz);tM+=dt;if(tM>.2){tM=0;hud()}tS+=dt;if(tS>20){tS=0;sv()}
tB+=dt;if(tB>=60){tB=0;const inc=S.biz.reduce((s,k)=>s+O.BIZ[k].inc,0);if(inc){O.earn(inc,'Business');toast('🏢 +$'+inc)}const it=Math.floor(S.bank*.01);if(it>0){S.bank+=it;O.log('Savings interest',it)}}}
function hud(){$('#hName').textContent=S.name;$('#hMoney').textContent=f(S.money);$('#hLvl').textContent=S.lvl;$('#hXp').textContent=Math.floor(S.xp)+'/'+S.lvl*100;['hp','st','hu','en'].forEach(k=>$('#b_'+k).style.width=Math.max(0,S[k])+'%');
const h=Math.floor(S.time),mi=Math.floor(S.time%1*60);$('#hTime').innerHTML=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')+' · '+t('w'+weather)+'<br>'+t('d'+dOf(px,pz));
let m2='';if(mission)m2='🎯 '+mission.j.n+' → '+Math.round(Math.hypot(px-mission.x,pz-mission.z))+' m · ⏱ '+Math.ceil(mission.left)+'s · +$'+mission.rew;else if(wp){const d=Math.hypot(px-wp[0],pz-wp[1]);if(d<10)wp=null;else m2='📍 '+Math.round(d)+' m'}
$('#hMis').textContent=m2;$('#spd').textContent=inCar?Math.round(Math.abs(veh.v)*3.6)+' km/h ⛽'+Math.round(veh.o.fuel)+'%':''}
function drawMap(cv,sc,cx,cz,full){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.fillStyle='#0b1226';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);const X=x=>(x-cx)*sc,Z=z=>(z-cz)*sc;
g.fillStyle='#4a5878';for(let k=-5;k<=4;k++){const c=k*CELL+26;g.fillRect(X(c)-6*sc,Z(-242),12*sc,484*sc);g.fillRect(X(-242),Z(c)-6*sc,484*sc,12*sc)}
g.font='11px Arial';g.textAlign='center';PD.forEach(d=>{g.fillStyle=d[3];g.fillRect(X(d[1]*CELL)-13*sc,Z(d[2]*CELL)-13*sc,26*sc,26*sc);if(full){g.fillStyle='#fff';g.fillText(d[4],X(d[1]*CELL),Z(d[2]*CELL)+4)}});
if(full)[[26,26],[156,0],[-156,0],[0,156],[0,-156]].forEach((q,i)=>{g.fillStyle='#ffffffaa';g.fillText(t('d'+i),X(q[0]),Z(q[1]))});
if(mission){g.fillStyle='#ffd400';g.beginPath();g.arc(X(mission.x),Z(mission.z),5,0,7);g.fill()}if(wp){g.fillStyle='#ff3b3b';g.fillRect(X(wp[0])-4,Z(wp[1])-4,8,8)}
g.translate(X(px),Z(pz));g.rotate(Math.PI-(inCar&&veh?veh.ang:yaw));g.fillStyle='#ff8a1f';g.beginPath();g.moveTo(0,-7);g.lineTo(5,6);g.lineTo(-5,6);g.fill();g.restore()}
function menuCam(dt){tc+=dt;menuT=(menuT+dt/8)%24;env(menuT);rainUp(dt);if(!pl)return;
if(panel=='create'){pl.visible=true;pl.position.set(26,0,26);pl.rotation.y=Math.sin(tc)*.7+.2;cam.position.set(26,2.1,31.5);cam.lookAt(27.6,1.4,26)}else{pl.visible=false;const a=tc*.07;cam.position.set(Math.cos(a)*170,75,Math.sin(a)*170);cam.lookAt(0,8,0)}}
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(mode=='play'){if(!paused)update(dt)}else{menuCam(dt);moveTraffic(dt)}ren.render(scene,cam)}
/* ---------- UI ---------- */
const row=(a,b,c)=>`<div class=it><span>${a}</span><span>${b||''}</span><span>${c||''}</span></div>`,btn=(a,v,l,x)=>`<button class="btn sm" data-a="${a}" data-v="${v}" ${x||''}>${l}</button>`;
const swatch=(k,arr)=>`<div class=row>${arr.map(c=>`<button class="sw ${draft[k]==c?'on':''}" style="background:${c}" data-a=col data-v="${k}:${c}"></button>`).join('')}</div>`;
const cartTot=()=>Object.entries(cart).reduce((s,[id,q])=>s+O.SHOP.find(x=>x.id==id).p*q,0);
const P={
bank:()=>[t('bank'),`<p class=big>💵 $${f(S.money)} · 🏦 $${f(S.bank)}</p><div class=row><input id=amt type=number min=1 value=100>${btn('dep','',t('dep'))}${btn('wd','',t('wd'))}</div><h4>${t('hist')}</h4>`+S.hist.slice(0,12).map(h=>row(h.t+' · '+h.d,'',`<b class=${h.a<0?'neg':'pos'}>${h.a<0?'-':'+'}$${f(Math.abs(h.a))}</b>`)).join('')],
shop:()=>{const tot=cartTot();return [t('shop'),`<div class=cols><div>${O.SHOP.map(x=>row(x.e+' '+x.n+' · $'+x.p,'',btn('add',x.id,'+'))).join('')}</div><div><h4>🛒 ${t('cart')}</h4>${Object.entries(cart).map(([id,q])=>{const x=O.SHOP.find(y=>y.id==id);return row(x.n+' ×'+q,'$'+x.p*q,btn('sub',id,'−'))}).join('')||'<p>'+t('empty')+'</p>'}<p class=big>$${tot}</p>${btn('pay','',t('pay'),tot?'':'disabled')}</div></div>`]},
inv:()=>{const ids=Object.keys(S.inv).filter(k=>S.inv[k]>0),sec=(n,ty)=>{const l=ids.map(id=>O.SHOP.find(x=>x.id==id)).filter(x=>x&&x.t==ty);return l.length?`<h4>${n}</h4>`+l.map(x=>row(x.e+' '+x.n+' ×'+S.inv[x.id],'',btn('use',x.id,t('use')))).join(''):''};
return [t('inv'),sec(t('food'),'food')+sec(t('clothes'),'cloth')+sec(t('acc'),'acc')+`<h4>🔑 ${t('keys')}</h4>`+(S.cars.map(o=>O.CARS[o.i].n).join(', ')||'-')+`<h4>📄 ${t('docs')}</h4>`+([...S.houses.map(i=>O.HOUSES[i].n),...S.biz.map(i=>O.BIZ[i].n)].join(', ')||'-')]},
estate:()=>[t('estate'),O.HOUSES.map((h,i)=>row(`<b>${h.n}</b> · ${h.rooms} 🛏 · ${h.area} m² · ${h.addr}`,'$'+f(h.p),S.houses.includes(i)?btn('sellh',i,t('sell')+' $'+f(h.p*.8)):btn('buyh',i,t('buy')))).join('')+(S.houses.length?btn('rest','',t('rest')):'')],
biz:()=>[t('biz'),O.BIZ.map((b,i)=>row(`${b.e} <b>${b.n}</b> · +$${b.inc}/min`,'$'+f(b.p),S.biz.includes(i)?btn('sellb',i,t('sell')+' $'+f(b.p*.7)):btn('buyb',i,t('buy')))).join('')],
jobs:()=>[t('jobs'),`<p>${t('lvl')} ${S.lvl} · XP ${Math.floor(S.xp)}/${S.lvl*100} · ✔ ${S.done}</p>`+(mission?row('🎯 '+mission.j.n,'',btn('cancel','',t('cancel'))):'')+O.JOBS.map((j,i)=>row(`${j.e} <b>${j.n}</b> ${j.car?'🚗 ':''}· $${j.base}+`,'',btn('job',i,t('start')))).join('')],
dealer:()=>[tab=='mine'?t('gar'):t('dealer'),`<div class=row>${btn('tab','buy',t('buy'))}${btn('tab','mine',t('gar'))}</div>`+(tab=='buy'?O.CARS.map((c,i)=>row(`🚘 <b>${c.n}</b> · ${c.k} · ${c.v} km/h · ⚡${c.a} · 🎯${c.h}`,'$'+f(c.p),btn('buycar',i,t('buy')))).join(''):S.cars.map((o,k)=>{const c=O.CARS[o.i];return row(`<i class=sw style="background:${o.c};width:16px;height:16px"></i> <b>${c.n}</b> · ⛽${Math.round(o.fuel)}%`,'',btn('take',k,t('take'),mode=='play'?'':'disabled')+btn('paint',k,t('paint'))+btn('fuel',k,t('fuel'))+btn('sellcar',k,t('sell')+' $'+f(c.p*.7)))}).join('')||`<p>${t('empty')}</p>`)],
set:()=>{const c=O.cfg,sl=(k,l)=>`<label class=row>${l}<input type=range min=0 max=1 step=.05 value=${c[k]} data-r=${k}></label>`,sg=(k,a)=>`<div class=row>${a.map(([v,l])=>`<button class="btn sm ${c[k]==v?'on':''}" data-a=cfg data-v="${k}:${v}">${l}</button>`).join('')}</div>`;
return [t('set'),`<h4>${t('lang')}</h4>${sg('lang',[['uz','UZBEK'],['en','ENGLISH'],['ru','RUSSIAN']])}<h4>${t('qual')}</h4>${sg('q',[['low','Low'],['medium','Medium'],['high','High'],['ultra','Ultra']])}<h4>${t('dn')}</h4>${sg('dn',[['auto','Auto'],['day','Day'],['night','Night']])}${sl('mv',t('music'))}${sl('sv',t('snd'))}${sl('sens',t('sens'))}<div class=row>${btn('music','',t('music')+': '+(c.music?'ON':'OFF'))}${btn('fs','',t('full'))}</div><p>${t('ctl')}</p>`]},
prof:()=>[t('prof'),`<p class=big>${S.name}</p>`+[['💵',f(S.money)],['🏦',f(S.bank)],[t('lvl'),S.lvl+' (XP '+Math.floor(S.xp)+'/'+S.lvl*100+')'],['🚗',S.cars.length],['🏠',S.houses.length],['🏢',S.biz.length],['✔',S.done]].map(a=>row(a[0],a[1])).join('')],
cred:()=>[t('cred'),`<p>${t('cr')}</p>`],mp:()=>[t('mp'),`<p>${t('mpmsg')}</p>`],
confirm:()=>[t('new'),`<p>${t('sure')}</p><div class=row>${btn('yes','',t('yes'))}${btn('no','',t('no'))}</div>`],
pause:()=>[t('pause'),btn('resume','',t('resume'))+btn('save','',t('save'))+btn('open','set',t('set'))+btn('open','map',t('map'))+btn('exit','',t('exit'))],
map:()=>[t('map'),`<canvas id=fm width=700 height=500 style="width:100%;border-radius:10px;cursor:crosshair"></canvas><p>${t('maphint')}</p>`],
create:()=>[t('create'),`<label>${t('name')} <input id=nm maxlength=14 value="${draft.name}"></label><div class=row>${btn('g','m',t('male'),draft.g=='m'?'style="background:#ff8a1f"':'')}${btn('g','f',t('female'),draft.g=='f'?'style="background:#ff8a1f"':'')}</div><h4>${t('skin')}</h4>${swatch('skin',SK)}<h4>${t('hair')}</h4>${swatch('hair',HC)}<h4>${t('clothes')}</h4>${swatch('cloth',CC)}<div class=row>${btn('mk','',t('create'))}</div>`]};
function render(){if(!panel)return;const [ti,b]=P[panel]();$('#mT').textContent=ti;$('#mB').innerHTML=b;if(panel=='map'){const cv=$('#fm'),sc=.95;drawMap(cv,sc,0,0,true);cv.onclick=e=>{const r=cv.getBoundingClientRect();wp=[(e.clientX-r.left)*(cv.width/r.width)-cv.width/2,(e.clientY-r.top)*(cv.height/r.height)-cv.height/2].map(v=>v/sc);toast('📍');drawMap(cv,sc,0,0,true)}}}
function open(p){if(!S&&!['set','cred','mp','create','confirm'].includes(p))return;panel=p;paused=true;if(document.exitPointerLock)document.exitPointerLock();if(p=='create')$('#menu').classList.add('hide');$('#modal').classList.remove('hide');$('#modal').classList.toggle('side',p=='create');render()}
function closeModal(){panel=null;paused=false;$('#modal').classList.add('hide');if(mode!='play')$('#menu').classList.remove('hide');else if(matchMedia('(pointer:fine)').matches)lock()}
function lock(){try{const r=$('#gl').requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
const sync=()=>{const n=$('#nm');if(n)draft.name=n.value};
function newGame(){draft=newDraft();buildPlayer(draft);open('create')}
function startGame(){mode='play';$('#menu').classList.add('hide');$('#hud').classList.remove('hide');$('#touch').classList.remove('hide');closeModal();px=S.pos[0];pz=S.pos[1];py=0;vy=0;inCar=false;mission=null;wp=null;veh&&despawn();S.ch.acc=S.ch.acc||{};buildPlayer(S.ch);pl.visible=true;pl.position.set(px,0,pz);yaw=0;pitch=.4;weather=0;applyLang();toast('👋 '+S.name)}
const refreshMenu=()=>{$('[data-a=cont]').disabled=!O.hasSave()};
function applyLang(){document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.documentElement.lang=O.cfg.lang;$('#mus').textContent='♪ '+(O.cfg.music?'ON':'OFF')}
const A={close:()=>closeModal(),no:()=>closeModal(),resume:()=>closeModal(),
open:v=>{if(v=='prof'&&!S){if(!O.hasSave())return toast(t('nosave'));O.load();S=O.S}open(v)},
new:()=>O.hasSave()?open('confirm'):newGame(),yes:()=>newGame(),
cont:()=>{if(!O.load())return toast(t('nosave'));S=O.S;startGame()},
gar:()=>{if(!S){if(!O.hasSave())return toast(t('nosave'));O.load();S=O.S}tab='mine';open('dealer')},
g:v=>{sync();draft.g=v;buildPlayer(draft);render()},col:v=>{sync();const [k,c]=v.split(':');draft[k]=c;buildPlayer(draft);render()},
mk:()=>{sync();draft.name=(draft.name.trim()||'Player').slice(0,14);S=O.S=O.newState(JSON.parse(JSON.stringify(draft)));startGame()},
dep:()=>{O.deposit(+$('#amt').value)?sfx():toast(t('nomoney'));render()},wd:()=>{O.withdraw(+$('#amt').value)?sfx():toast(t('nomoney'));render()},
add:id=>{cart[id]=(cart[id]||0)+1;render()},sub:id=>{if(--cart[id]<=0)delete cart[id];render()},
pay:()=>{const tot=cartTot();if(!tot)return;if(O.spend(tot,'Korzinka')){for(const id in cart)S.inv[id]=(S.inv[id]||0)+cart[id];cart={};toast('✔ Korzinka')}else toast(t('nomoney'));render()},
use:id=>{const x=O.SHOP.find(y=>y.id==id);if(x.t=='food'){S.inv[id]--;S[x.k]=Math.min(100,S[x.k]+x.v);S.hp=Math.min(100,S.hp+5)}else if(x.t=='cloth'){S.ch.cloth=x.v;buildPlayer(S.ch)}else{S.ch.acc[x.v]=!S.ch.acc[x.v];buildPlayer(S.ch)}render()},
tab:v=>{tab=v;render()},
buycar:i=>{const c=O.CARS[i];if(O.spend(c.p,c.n)){S.cars.push({i:+i,c:c.c,fuel:100});toast('🚗 '+c.n)}else toast(t('nomoney'));render()},
sellcar:k=>{const o=S.cars[k],c=O.CARS[o.i];if(veh&&veh.o===o)despawn();O.earn(Math.floor(c.p*.7),c.n);S.cars.splice(k,1);render()},
take:k=>spawn(S.cars[k]),
paint:k=>{const o=S.cars[k];if(!O.spend(200,'Paint'))return toast(t('nomoney'));o.c=PC[(PC.indexOf(o.c)+1)%PC.length];if(veh&&veh.o===o)veh.m.body.material.color.set(o.c);render()},
fuel:k=>{if(O.spend(30,'Fuel'))S.cars[k].fuel=100;else toast(t('nomoney'));render()},
buyh:i=>{const h=O.HOUSES[i];if(O.spend(h.p,h.n)){S.houses.push(+i);toast('🏠 '+h.n)}else toast(t('nomoney'));render()},
sellh:i=>{const h=O.HOUSES[i];S.houses=S.houses.filter(x=>x!=i);O.earn(Math.floor(h.p*.8),h.n);render()},
rest:()=>{S.en=100;S.hp=100;S.time=(S.time+8)%24;toast('😴');render()},
buyb:i=>{const b=O.BIZ[i];if(O.spend(b.p,b.n)){S.biz.push(+i);toast('🏢 '+b.n)}else toast(t('nomoney'));render()},
sellb:i=>{const b=O.BIZ[i];S.biz=S.biz.filter(x=>x!=i);O.earn(Math.floor(b.p*.7),b.n);render()},
job:i=>startJob(i),cancel:()=>{mission=null;render()},
cfg:v=>{const [k,x]=v.split(':');O.cfg[k]=x;O.saveCfg();if(k=='q')applyQ();applyLang();render()},
music:()=>{O.cfg.music=!O.cfg.music;O.saveCfg();vol();applyLang();render()},
fs:()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen()},
save:()=>{sv();toast(t('saved'))},
exit:()=>{sv();mode='menu';mission=null;inCar=false;closeModal();$('#hud').classList.add('hide');$('#touch').classList.add('hide');$('#menu').classList.remove('hide');if(document.exitPointerLock)document.exitPointerLock();refreshMenu()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;audio();sfx();if(A[b.dataset.a])A[b.dataset.a](b.dataset.v);if(S&&mode!='load')sv();b.blur()});
document.addEventListener('input',e=>{const k=e.target.dataset.r;if(k){O.cfg[k]=+e.target.value;O.saveCfg();vol()}});
/* ---------- INPUT ---------- */
function look(dx,dy){const s=.4+O.cfg.sens*1.6;yaw-=dx*.004*s;pitch=Math.max(.05,Math.min(1.2,pitch+dy*.003*s))}
addEventListener('keydown',e=>{if(e.code=='Escape'){if(panel)closeModal();else if(mode=='play')open('pause');return}if(e.target.tagName=='INPUT')return;K[e.code]=true;audio();if(e.code=='Space'&&mode=='play')e.preventDefault();if(e.repeat||mode!='play')return;
if(e.code=='KeyE')interact();if(e.code=='KeyF'&&inCar&&!paused)exitCar();if(e.code=='KeyM'){if(panel=='map')closeModal();else if(!panel)open('map')}if(e.code=='KeyI'){if(panel=='inv')closeModal();else if(!panel)open('inv')}});
addEventListener('keyup',e=>K[e.code]=false);addEventListener('blur',()=>{for(const k in K)K[k]=false});addEventListener('beforeunload',sv);
document.addEventListener('mousemove',e=>{if(mode=='play'&&!paused&&(document.pointerLockElement||e.buttons))look(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{if(mode=='play'&&!paused&&!document.pointerLockElement&&matchMedia('(pointer:fine)').matches)open('pause')});
function setupTouch(){const cv=$('#gl');cv.addEventListener('click',()=>{if(mode=='play'&&!paused&&matchMedia('(pointer:fine)').matches)lock()});
cv.addEventListener('touchstart',e=>{lt=e.changedTouches[0]},{passive:true});cv.addEventListener('touchmove',e=>{if(!lt||mode!='play'||paused)return;const c=[...e.changedTouches].find(x=>x.identifier==lt.identifier);if(!c)return;look(c.clientX-lt.clientX,c.clientY-lt.clientY);lt=c},{passive:true});
const jy=$('#joy'),kn=$('#knob'),jm=e=>{e.preventDefault();const r=jy.getBoundingClientRect(),c=e.targetTouches[0];if(!c)return;let x=(c.clientX-r.left-r.width/2)/(r.width/2),y=(c.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;kn.style.transform=`translate(${x*35}px,${y*35}px)`};
jy.addEventListener('touchstart',jm,{passive:false});jy.addEventListener('touchmove',jm,{passive:false});jy.addEventListener('touchend',()=>{joy.x=joy.y=0;kn.style.transform=''});
document.querySelectorAll('#tb [data-k]').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();K[k]=true},off=()=>K[k]=false;b.addEventListener('touchstart',on,{passive:false});b.addEventListener('touchend',off);b.addEventListener('touchcancel',off);b.addEventListener('mousedown',on);b.addEventListener('mouseup',off)});
$('#tAct').addEventListener('touchstart',e=>{e.preventDefault();interact()},{passive:false});$('#tAct').addEventListener('click',interact)}
/* ---------- BOOT ---------- */
async function boot(){applyLang();setupTouch();let ti=0;const tt=()=>{const a=(O.T[O.cfg.lang]||O.T.en).tips||O.T.en.tips;$('#ltip').textContent='💡 '+a[ti++%a.length]};tt();setInterval(tt,2500);
const step=async(p,fn)=>{if(fn)fn();$('#lbar').style.width=p+'%';$('#lpct').textContent=p+'%';await new Promise(r=>setTimeout(r,220))};
try{await step(15,initGL);await step(40,buildGround);await step(70,buildCity);await step(85,buildPOI);await step(95,buildTraffic);buildPlayer(draft);pl.visible=false;await step(100)}catch(e){console.error(e);$('#ltip').textContent='WebGL error: '+e.message;return}
mode='menu';$('#loading').classList.add('hide');$('#menu').classList.remove('hide');refreshMenu()}
boot();
})();
