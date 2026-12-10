// Game bootstrap. Generated from the legacy single-file build by tools/build-page.py.
import * as THREE_NS from '../vendor/three.module.js';
import { ASSETS, BGMETA, CATMETA, CATANCH } from './assets.js';
import { TIERS, QUALITY_KEY, pickTier, createMeter, createAdaptive, createDebug } from './perf.js';
import { BALANCE as B } from './config.js';
import { FACE_RECT, catCanvas, faceCanvas, accCanvas } from './catart.js';
const A=ASSETS, BGM=BGMETA, CMETA=CATMETA;
const $=id=>document.getElementById(id);
const fa=n=>String(Math.max(0,Math.floor(n))).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.random()*(b-a);

document.querySelectorAll('[data-src]').forEach(el=>{el.src=A[el.dataset.src]});
const rs=document.documentElement.style;
rs.setProperty('--img-panel',`url(${A.ui_panel})`);
rs.setProperty('--img-plaque',`url(${A.ui_plaque})`);
rs.setProperty('--img-coin',`url(${A.ui_coin})`);
rs.setProperty('--img-bar',`url(${A.ui_bar})`);
rs.setProperty('--img-splash',`url(${A.splash})`);

/* ================= DATA ================= */
const CATS=[
 {id:'zafaroon',name:'زعفرون',w:1.00,trait:'normal',tint:'#f0a35e'},
 {id:'doodi',name:'دودی',w:1.02,trait:'sticky',tint:'#9c958b'},
 {id:'zoolbia',name:'زولبیا',w:1.03,trait:'double',tint:'#f2a03d'},
 {id:'pashmak',name:'پشمک',w:1.04,trait:'float',tint:'#f6e3e0'},
 {id:'ghand',name:'قند',w:1.03,trait:'normal',tint:'#f8dcd8'},
 {id:'kashk',name:'کشک',w:1.02,trait:'calm',tint:'#cfd8e6'},
 {id:'zoghal',name:'زغال',w:1.02,trait:'dark',tint:'#2b2622'},
 {id:'abr',name:'ابر',w:1.03,trait:'normal',tint:'#7d7392'},
 {id:'narangi',name:'نارنگی',w:1.00,trait:'normal',tint:'#f4a55a'},
 {id:'tooska',name:'توسکا',w:1.01,trait:'normal',tint:'#8f8a84'},
 {id:'khorma',name:'خرما',w:1.10,trait:'heavy',tint:'#6e4327'},
 {id:'banafsheh',name:'بنفشه',w:1.00,trait:'lucky',tint:'#c4b5dc'}
].map(c=>Object.assign(c,CATANCH[c.id]));
const EXPRS=['blink','happy','scared','oof'];
const TRAIT={normal:'',sticky:'چسبناک؛ راحت‌تر می‌نشیند',double:'فرود دقیق = امتیاز دوبل',float:'سبک مثل پَر؛ آرام می‌افتد',
 calm:'آرام‌کن؛ برج را صاف می‌کند',dark:'شب‌رنگ؛ همه‌جا تاریک می‌شود',heavy:'سنگین؛ لرزش کمتر',lucky:'خوش‌شانس؛ سکه اضافه'};
const CITIES=[
 {id:'tehran',name:'تهران'},{id:'esfahan',name:'اصفهان'},{id:'shiraz',name:'شیراز'},{id:'tabriz',name:'تبریز'},{id:'yazd',name:'یزد'}
];
// Nothing sits on the cats' heads any more: every accessory hangs at the neck or the eyes.
const ACCS=[
 {id:'none',name:'بدون اکسسوری',price:0},
 {id:'bowtie',name:'پاپیون نارنجی',price:25,art:'bowtie',kind:'neck',ws:.46},
 {id:'scarf',name:'شال نارنجی',price:35,img:'acc_scarf',kind:'neck',ws:.60},
 {id:'glasses',name:'عینک گرد',price:45,img:'acc_glasses',kind:'eyes',ws:1.05,ax:.37,ay:.55},
 {id:'bell',name:'قلباده زنگوله',price:70,art:'bell',kind:'neck',ws:.52}
];
const BADGES=[
 {id:'first',img:'ui_m_bronze',name:'اولین پیشی',desc:'اولین گربه را روی برج بگذار'},
 {id:'ten',img:'ui_m_silver',name:'برج محله',desc:'در یک دور به ۱۰ پیشی برس'},
 {id:'perfect5',img:'ui_m_gold',name:'پنجه طلایی',desc:'پنج فرود دقیق پشت سرهم'},
 {id:'twenty',img:'ui_m_silver',gold:true,name:'سر به آسمان',desc:'در یک دور به ۲۰ پیشی برس'},
 {id:'shopper',img:'ui_m_crown',name:'خوش‌تیپ',desc:'اولین اکسسوری را بخر'},
 {id:'daily',img:'ui_m_sun',name:'پیشی روز',desc:'چالش روزانه را بازی کن'}
];
const MILESTONES={8:'از پشت‌بوم‌ها بالاتر رفتیم!',15:'رسیدیم به ابرها!',25:'سلام آقای بالن!',40:'شب شد؛ ستاره‌ها رو ببین!',52:'ماه رو بغل کن!',75:'پیشی‌های فضایی!'};

/* ================= SAVE ================= */
// One versioned JSON file, plus one backup copy of the last good file.
const SAVE_VERSION=6;
const SAVE_KEY='pishy_save_v6';
const SAVE_BACKUP='pishy_save_v6_backup';
const SAVE_OLD='pishy_save_v5';
const SAVE_LEGACY='pishy_premium_v4';
function readSave(key){
 try{const raw=localStorage.getItem(key);if(!raw)return null;
  const s=JSON.parse(raw);return s&&typeof s==='object'&&!Array.isArray(s)?s:null}catch(e){return null}
}
// Upgrade old files step by step. Unknown fields stay untouched.
function migrate(s){
 if(!s||typeof s!=='object'||Array.isArray(s))return {};
 if(!s.v)s.v=4;
 if(s.v<5){s.owned=Array.isArray(s.owned)&&s.owned.length?s.owned:['none'];
  s.badges=Array.isArray(s.badges)?s.badges:[];s.tut=!!s.tut;s.v=5}
 if(s.v<6){s.daily=s.daily&&typeof s.daily==='object'?s.daily:null;s.v=6}
 return s;
}
function loadSave(){
 return migrate(readSave(SAVE_KEY)||readSave(SAVE_OLD)||readSave(SAVE_LEGACY)||readSave(SAVE_BACKUP));
}
let save=loadSave();
let state='loading',mode=save.mode||'endless',city=save.city||'tehran',yalda=!!save.yalda,muted=!!save.muted;
if(!CITIES.find(c=>c.id===city))city='tehran';
let score=0,best=save.best||0,coins=save.coins||0,runCoins=0,combo=0,maxCombo=0,runPerfects=0;
let accessory=save.accessory||'none';
let owned=new Set(save.owned||['none']);
let badges=new Set(save.badges||[]);
let tutDone=!!save.tut;
if(!ACCS.find(a=>a.id===accessory))accessory='none';
function persist(){
 save={v:SAVE_VERSION,best,coins,accessory,owned:[...owned],badges:[...badges],city,mode,yalda,muted,tut:tutDone,daily};
 try{const old=localStorage.getItem(SAVE_KEY);if(old)localStorage.setItem(SAVE_BACKUP,old);
  localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}
}

/* ================= DAILY MISSIONS ================= */
// Three missions per calendar day. Progress and rewards survive a reload.
const MISSION_TEXT={
 perfect5:'۵ فرود دقیق در یک روز',perfect12:'۱۲ فرود دقیق در یک روز',
 score15:'در یک دور به ۱۵ پیشی برس',score25:'در یک دور به ۲۵ پیشی برس',
 combo3:'کمبوی ۳ تایی بساز',combo5:'کمبوی ۵ تایی بساز',
 runs3:'۳ دور بازی کن',coins30:'۳۰ سکه در یک روز بگیر'
};
function dayKey(){const d=new Date();return d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()}
function dayNum(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function missionSeed(n){let x=(n^(n>>>16))>>>0;x=Math.imul(x,2246822507)>>>0;x^=(x>>>13);return (x>>>0)/4294967296}
function pickMissions(){
 const pool=[...B.missionPool],out=[],n=dayNum();
 for(let k=0;k<B.missionsPerDay&&pool.length;k++){
  const i=Math.floor(missionSeed(n+k*7919)*pool.length);
  const def=pool.splice(i,1)[0];
  out.push({id:def.id,p:0,done:false});
 }
 return out;
}
function loadDaily(){
 const d=save.daily;
 if(d&&d.date===dayKey()&&Array.isArray(d.list)&&d.list.length)return {date:d.date,list:d.list.filter(m=>MISSION_TEXT[m.id])};
 return {date:dayKey(),list:pickMissions()};
}
let daily=loadDaily();
function missionDef(id){return B.missionPool.find(m=>m.id===id)}
function renderMissions(){
 const box=$('missionList');if(!box)return;
 box.innerHTML=daily.list.map(m=>{const def=missionDef(m.id);if(!def)return '';
  const pc=Math.min(100,Math.round(m.p/def.goal*100));
  return `<div class="mission ${m.done?'done':''}"><div class="mTop"><span>${MISSION_TEXT[m.id]}</span>
   <b>${m.done?'انجام شد':fa(m.p)+'/'+fa(def.goal)}</b>
   <u class="rw"><i class="coinIco"></i>${fa(def.reward)}</u></div>
   <div class="mBar"><i style="width:${pc}%"></i></div></div>`}).join('');
}
function progressMissions(stats){
 let changed=false;
 for(const m of daily.list){
  if(m.done)continue;
  const def=missionDef(m.id);if(!def)continue;
  const v=stats[def.stat]||0;
  if(def.kind==='sum'&&v>0){m.p=Math.min(def.goal,m.p+v);changed=true}
  else if(def.kind==='max'&&v>m.p){m.p=Math.min(def.goal,v);changed=true}
  if(m.p>=def.goal){m.done=true;coins+=def.reward;changed=true;toastMission(def)}
 }
 if(changed){persist();renderMissions();updateUI()}
}
function toastMission(def){
 const el=$('achieve');$('achImg').src=A.ui_coin;$('achText').textContent='مأموریت انجام شد: +'+fa(def.reward)+' سکه';
 el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2600);sfx('badge');
}

/* ================= THREE BOOT ================= */
const THREE = THREE_NS;

/* ---- quality tier + adaptive resolution ---- */
const QTIER=pickTier(), QT=TIERS[QTIER], QAA=QT.aa;
const adaptive=createAdaptive(), meter=createMeter(2), debug=createDebug();
let lastFps=0;
function targetDpr(){return clamp((window.devicePixelRatio||1)*adaptive.scale,.6,QT.dpr)}
function applyDpr(){if(!renderer)return;renderer.setPixelRatio(targetDpr());if(W&&H)renderer.setSize(W,H,false)}
function particleCount(n){return Math.max(1,Math.round(n*QT.particles))}
function setLoad(p,t){$('loadFill').style.width=(p*100)+'%';if(t)$('loadText').textContent=t}

/* world constants */
const VIEW_W=B.viewWidth, D=30, ZF=18, CAT_W=B.catWidth, STEP=B.step;
let W=0,H=0,viewH=20,fov=40;
let renderer,scene,camera,skyMesh,skyMat,hemi,dirL,starPts,snowPts,decor,tower,fgMesh,farMesh,baseShadow;
let camY=0,camY0=0,camX=0,cityKey=null,bgToken=0;
const T={};      // textures
const SZ={};     // image sizes
let PLANE_B,PLANE_C,CAT_GEO;
const matCache={};

function releaseTex(key){
 const t=T[key];if(!t)return;
 for(const k in matCache){const m=matCache[k];if(m.map===t||(m.uniforms&&m.uniforms.map&&m.uniforms.map.value===t)){m.dispose();delete matCache[k]}}
 t.dispose();delete T[key];delete SZ[key];
}
function loadTex(key){
 if(T[key])return Promise.resolve(T[key]);
 return new Promise((res,rej)=>{
  new THREE.TextureLoader().load(A[key],t=>{
   t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;T[key]=t;SZ[key]=[t.image.width,t.image.height];res(t)
  },undefined,rej);
 });
}

// Cats are drawn on canvases (paper-cut black cats), not loaded from image files.
const CAT_TEX=new Set();
function catTexture(id){
 const key='cat_'+id;
 if(!CAT_TEX.has(id)){
  CAT_TEX.add(id);
  const cv=catCanvas(id);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  T[key]=t;SZ[key]=[cv.width,cv.height];
  // shop and other HTML previews need the head drawn over the body
  const pv=document.createElement('canvas');pv.width=cv.width;pv.height=cv.height;
  const pg=pv.getContext('2d');pg.drawImage(cv,0,0);
  pg.drawImage(faceCanvas(id,'base'),Math.round(FACE_RECT[0]*cv.width),Math.round(FACE_RECT[1]*cv.height));
  A[key]=pv.toDataURL('image/png');
 }
 return T[key];
}
function faceTexture(id,expr){
 const key='face_'+id+'_'+expr;
 if(!T[key]){
  const cv=faceCanvas(id,expr);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;
  T[key]=t;
 }
 return T[key];
}
// Accessories that are drawn on canvases (neck items), cached like the cats.
const ACC_TEX=new Set();
function accTexture(id){
 const key='acc2_'+id;
 if(!ACC_TEX.has(id)){
  ACC_TEX.add(id);
  const cv=accCanvas(id);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  T[key]=t;SZ[key]=[cv.width,cv.height];A[key]=cv.toDataURL('image/png');
 }
 return T[key];
}
function accArt(a){
 if(!a)return null;
 if(a.art){accTexture(a.art);return {tex:T['acc2_'+a.art],src:A['acc2_'+a.art],sz:SZ['acc2_'+a.art]}}
 if(a.img&&T[a.img])return {tex:T[a.img],src:A[a.img],sz:SZ[a.img]};
 return null;
}
function warmCatArt(){for(const c of CATS){catTexture(c.id);faceTexture(c.id,'base')}}

function basicMat(tex){
 const k='b'+tex.uuid;
 if(!matCache[k])matCache[k]=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 return matCache[k];
}
function shadowMat(tex){
 const k='s'+tex.uuid;
 if(!matCache[k])matCache[k]=new THREE.ShaderMaterial({
  uniforms:{map:{value:tex},uS:{value:1.03},uR:{value:.07},uOp:{value:.26},uCol:{value:new THREE.Color('#22150e')}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform sampler2D map;uniform float uS,uR,uOp;uniform vec3 uCol;varying vec2 vUv;
   float SA(vec2 p){vec2 q=step(vec2(0.0),p)*step(p,vec2(1.0));return texture2D(map,p).a*q.x*q.y;}
   void main(){vec2 uv=(vUv-0.5)*uS+0.5;float a=0.0;
    for(int i=0;i<12;i++){float t=float(i)*0.5235988;vec2 o=vec2(cos(t),sin(t))*uR;a+=SA(uv+o)+SA(uv+o*0.45);}
    a=a/24.0;a=a*0.8+SA(uv)*0.2;
    if(a<0.004)discard;
    gl_FragColor=vec4(uCol,a*uOp);
    #include <colorspace_fragment>
   }`,
  transparent:true,depthWrite:false
 });
 return matCache[k];
}
function setRO(obj,base){
 obj.traverse(o=>{if(o.isMesh||o.isSprite){o.renderOrder=base+(o.userData.ro||0)}});
}

/* accessory placement in cat sprite space (u right, v down, normalized) */
function accBox(c,catAsp,acc,accAsp){
 const uw=c.hw*acc.ws, vh=uw*catAsp/accAsp;
 let u0,v0;
 if(acc.kind==='neck'){u0=c.hx+.02-uw/2;v0=c.cy-.02}
 else{u0=c.ex-acc.ax*uw;v0=c.ey-acc.ay*vh}
 return {u0,v0,uw,vh};
}

/* ---------- living cat: soft-deform shader + face expressions ---------- */
const CAT_VS=`uniform float uBreath,uBend,uHead,uAsp;uniform vec4 uHE;uniform vec2 uPiv;varying vec2 vUv;
void main(){vUv=uv;vec3 p=position;
 vec2 q=vec2((uv.x-uHE.x)/uHE.z,((1.0-uv.y)-uHE.y)/uHE.w);float w=1.0-smoothstep(0.75,1.35,length(q));
 vec2 pv=vec2(uPiv.x-0.5,1.0-uPiv.y);vec2 r=p.xy-pv;r.x*=uAsp;float a=uHead*w;float c=cos(a),s=sin(a);
 r=vec2(c*r.x-s*r.y,s*r.x+c*r.y);r.x/=uAsp;p.xy=pv+r;
 p.y*=1.0+uBreath*smoothstep(0.0,1.0,uv.y);p.x*=1.0+uBreath*0.5*sin(uv.y*3.14159);
 p.x+=uBend*uv.y*uv.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`;
const CAT_FS=`uniform sampler2D map,uFace;uniform vec4 uFR;uniform float uFaceOn,uFlash,uOp;varying vec2 vUv;
void main(){vec4 t=texture2D(map,vUv);if(t.a<0.01)discard;vec3 col=t.rgb;
 if(uFaceOn>0.5){vec2 f=vec2((vUv.x-uFR.x)/uFR.z,1.0-((1.0-vUv.y)-uFR.y)/uFR.w);
  if(f.x>0.0&&f.x<1.0&&f.y>0.0&&f.y<1.0){vec4 fc=texture2D(uFace,f);col=mix(col,fc.rgb,fc.a);}}
 col=mix(col,vec3(1.0,0.96,0.85),uFlash);gl_FragColor=vec4(col,t.a*uOp);
 #include <colorspace_fragment>
}`;
function makeCatVisual(ci,accId){
 const c=CATS[ci],key='cat_'+c.id,tex=catTexture(c.id),[iw,ih]=SZ[key];
 const asp=iw/ih,w=CAT_W*c.w,h=w/asp;
 const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
 const S=1.16;
 const sh=new THREE.Mesh(PLANE_B,shadowMat(tex));
 sh.scale.set(w*S,h*S,1);sh.position.set(.02,-h*(S-1)/2-.07,-.03);sh.userData.ro=0;
 const fr=FACE_RECT;
 const mat=new THREE.ShaderMaterial({
  uniforms:{map:{value:tex},uFace:{value:faceTexture(c.id,'base')},uFR:{value:new THREE.Vector4(fr[0],fr[1],fr[2],fr[3])},
   uFaceOn:{value:1},uFlash:{value:0},uOp:{value:1},uBreath:{value:0},uBend:{value:0},uHead:{value:0},uAsp:{value:asp},
   uHE:{value:new THREE.Vector4(c.hx,(c.ht+c.cy)/2,c.hw/2,(c.cy-c.ht)/2+.04)},uPiv:{value:new THREE.Vector2(c.hx,c.cy+.08)}},
  vertexShader:CAT_VS,fragmentShader:CAT_FS,transparent:true,depthWrite:false});
 const m=new THREE.Mesh(CAT_GEO,mat);m.scale.set(w,h,1);m.userData.ro=1;
 inner.add(sh,m);
 const hb={x:(c.hx-.5)*w,y:(1-(c.cy+.08))*h};
 const head=new THREE.Group();head.position.set(hb.x,hb.y,.02);inner.add(head);
 const acc=ACCS.find(a=>a.id===accId),aa=accArt(acc);
 if(aa){
  const [aw,ah]=aa.sz;
  const b=accBox(c,asp,acc,aw/ah);
  const am=new THREE.Mesh(PLANE_B,basicMat(aa.tex));
  am.scale.set(b.uw*w,b.vh*h,1);
  am.position.set((b.u0+b.uw/2-.5)*w-hb.x,(1-(b.v0+b.vh))*h-hb.y,0);am.userData.ro=2;
  head.add(am);
 }
 g.userData={w,h,inner,ci,mat,head,hb,anim:newAnim()};
 return g;
}
function newAnim(){return{expr:'base',shown:'base',exprT:0,blinkT:rnd(.8,4),head:0,headV:0,headT:0,headTimer:rnd(.3,2),
 sq:0,sqV:0,bend:0,bendV:0,ph:Math.random()*6,sleepy:false,sleepT:rnd(5,14),flash:0,q:[]}}
function setExpr(g,e,dur){const a=g.userData.anim;a.expr=e;a.exprT=dur;a.sleepy=false}
function kick(g,v,delay){const a=g.userData.anim;if(delay)a.q.push({t:delay,v});else a.sqV+=v}
function animCat(g,dt,o){
 const u=g.userData,a=u.anim,un=u.mat.uniforms;
 for(let i=a.q.length-1;i>=0;i--){a.q[i].t-=dt;if(a.q[i].t<=0){a.sqV+=a.q[i].v;a.q.splice(i,1)}}
 let e;
 if(a.exprT>0){a.exprT-=dt;e=a.expr}
 else if(o.forced)e=o.forced;
 else{
  if(o.idle){a.sleepT-=dt;if(a.sleepT<=0){a.sleepy=!a.sleepy&&Math.random()<.55;a.sleepT=a.sleepy?rnd(2.5,6):rnd(5,13)}}else a.sleepy=false;
  a.blinkT-=dt;
  if(a.sleepy)e='blink';
  else if(a.blinkT<0){e='blink';if(a.blinkT<-.13)a.blinkT=Math.random()<.18?.12:rnd(2,5.5)}
  else e='base';
 }
 if(e!==a.shown){a.shown=e;un.uFace.value=faceTexture(CATS[u.ci].id,e);un.uFaceOn.value=1}
 a.headTimer-=dt;if(a.headTimer<=0){a.headTimer=rnd(1.2,3.6);a.headT=rnd(-.075,.075)}
 const fear=o.fear||0;
 let ht=a.headT*(a.sleepy?.35:1)+(o.look||0)+(e==='happy'?Math.sin(tNow*9+u.ci)*.05:0);
 if(fear>0)ht+=Math.sin(tNow*41+u.ci*3)*.035*fear;
 a.headV+=((ht-a.head)*70-a.headV*10)*dt;a.head+=a.headV*dt;
 a.sqV+=(-a.sq*190-a.sqV*10)*dt;a.sq+=a.sqV*dt;
 a.bendV+=(((o.bend||0)-a.bend)*95-a.bendV*7.5)*dt;a.bend+=a.bendV*dt;
 a.ph+=dt*(a.sleepy?1.5:2.5);
 const br=Math.sin(a.ph)*(a.sleepy?.03:.016);
 const bend=clamp(a.bend+(fear>0?Math.sin(tNow*27+u.ci*2)*.025*fear:0),-.2,.2);
 un.uHead.value=clamp(a.head,-.16,.16);un.uBend.value=bend;un.uBreath.value=br;
 a.flash=Math.max(0,a.flash-dt*2.5);un.uFlash.value=a.flash*.55;
 const sq=clamp(a.sq,-.3,.4);
 u.inner.scale.set((1+sq*.6)*(o.sx||1),(1-sq)*(o.sy||1),1);
 u.head.rotation.z=un.uHead.value;
 u.head.position.x=u.hb.x+bend*.72*u.w;u.head.position.y=u.hb.y*(1+br*.8);
}

/* ---------- canvas textures ---------- */
function canvasTex(size,draw){
 const cv=document.createElement('canvas');cv.width=cv.height=size;draw(cv.getContext('2d'),size);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function glowTex(){return canvasTex(128,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)})}
function starTex(){return canvasTex(64,(g,s)=>{const c=s/2;const gr=g.createRadialGradient(c,c,0,c,c,c);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.2,'rgba(255,245,220,.8)');gr.addColorStop(1,'rgba(255,240,200,0)');
 g.fillStyle=gr;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?c*.22:c;g.lineTo(c+Math.cos(a)*r,c+Math.sin(a)*r)}g.closePath();g.fill();
 g.fillStyle=gr;g.beginPath();g.arc(c,c,c*.35,0,7);g.fill()})}
function dotTex(){return canvasTex(32,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.6,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)})}
function blobTex(){return canvasTex(128,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
 gr.addColorStop(0,'rgba(40,20,10,.55)');gr.addColorStop(.6,'rgba(40,20,10,.25)');gr.addColorStop(1,'rgba(40,20,10,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)})}
function paperTex(){
 const t=canvasTex(128,(g,s)=>{const id=g.createImageData(s,s);
  for(let i=0;i<id.data.length;i+=4){const v=232+Math.random()*23;id.data[i]=v;id.data[i+1]=v-2;id.data[i+2]=v-6;id.data[i+3]=255}
  g.putImageData(id,0,0);g.globalAlpha=.07;g.strokeStyle='#5a4030';
  for(let k=0;k<70;k++){g.beginPath();const x=Math.random()*s,y=Math.random()*s;g.moveTo(x,y);g.quadraticCurveTo(x+rnd(-8,8),y+rnd(-8,8),x+rnd(-14,14),y+rnd(-14,14));g.stroke()}});
 t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}

let GLOW,STAR,DOT,PAPER;

/* ================= SCENE ================= */
async function initGfx(){
 const canvas=$('game');
 renderer=new THREE.WebGLRenderer({canvas,antialias:QAA,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(targetDpr());
 renderer.setClearColor(0x2c2a5a,1);
 scene=new THREE.Scene();
 camera=new THREE.PerspectiveCamera(40,1,.1,500);
 camera.position.set(0,0,D);
 scene.add(camera);
 PLANE_B=new THREE.PlaneGeometry(1,1);PLANE_B.translate(0,.5,0);
 PLANE_C=new THREE.PlaneGeometry(1,1);
 CAT_GEO=new THREE.PlaneGeometry(1,1,24,16);CAT_GEO.translate(0,.5,0);
 GLOW=glowTex();STAR=starTex();DOT=dotTex();PAPER=paperTex();

 hemi=new THREE.HemisphereLight(0xfff6e6,0xc9b8d8,1.9);scene.add(hemi);
 dirL=new THREE.DirectionalLight(0xffffff,2.0);dirL.position.set(-4,7,9);scene.add(dirL);

 // sky gradient quad (child of camera)
 skyMat=new THREE.ShaderMaterial({
  uniforms:{cTop:{value:new THREE.Color('#6d89ae')},cBot:{value:new THREE.Color('#6d89ae')}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 cTop,cBot;varying vec2 vUv;void main(){gl_FragColor=vec4(mix(cBot,cTop,smoothstep(0.0,1.0,vUv.y)),1.0);\n#include <colorspace_fragment>\n}',
  depthWrite:false,depthTest:false
 });
 skyMesh=new THREE.Mesh(PLANE_C,skyMat);skyMesh.renderOrder=-100;skyMesh.frustumCulled=false;
 camera.add(skyMesh);

 // stars
 {
  const n=particleCount(520),pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=rnd(-22,22);pos[i*3+1]=rnd(18,330);pos[i*3+2]=rnd(-70,-50)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  starPts=new THREE.Points(geo,new THREE.PointsMaterial({size:.55,map:STAR,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xfff1d0,opacity:0}));
  starPts.renderOrder=-90;starPts.frustumCulled=false;scene.add(starPts);
 }
 // snow (yalda)
 {
  const n=particleCount(260),pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=rnd(-8,8);pos[i*3+1]=rnd(-12,12);pos[i*3+2]=rnd(-4,4)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  snowPts=new THREE.Points(geo,new THREE.PointsMaterial({size:.16,map:DOT,transparent:true,depthWrite:false,color:0xffffff,opacity:.85}));
  snowPts.renderOrder=960;snowPts.frustumCulled=false;snowPts.visible=false;scene.add(snowPts);
 }

 // background layers
 farMesh=new THREE.Mesh(PLANE_C,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));
 farMesh.position.z=-ZF;farMesh.renderOrder=-80;scene.add(farMesh);
 fgMesh=new THREE.Mesh(PLANE_C,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));
 fgMesh.renderOrder=-70;scene.add(fgMesh);
 baseShadow=new THREE.Mesh(PLANE_C,new THREE.MeshBasicMaterial({map:canvasTex(128,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(40,20,10,.5)');gr.addColorStop(1,'rgba(40,20,10,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)}),transparent:true,depthWrite:false}));
 baseShadow.scale.set(CAT_W*1.25,.7,1);baseShadow.position.set(0,.05,.1);baseShadow.renderOrder=50;scene.add(baseShadow);

 tower=new THREE.Group();tower.position.z=.3;scene.add(tower);

 // load sprites
 const keys=[...ACCS.filter(a=>a.img).map(a=>a.img),'pin','pose_dust','balloon_cat'];
 let done=0;
 await Promise.all(keys.map(k=>loadTex(k).then(()=>{done++;setLoad(.35+.4*done/keys.length)})));

 buildDecor();
 buildRig();
 buildFx();
 resize();
 await applyBackground();
}

/* ---------- decor (3D paper objects) ---------- */
let clouds=[],kites=[],flocks=[],lanterns=[],balloon,moon,planet;
function roundedRect(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function buildDecor(){
 decor=new THREE.Group();scene.add(decor);
 const disc=new THREE.CylinderGeometry(1,1,.16,40);disc.rotateX(Math.PI/2);
 const pill=new THREE.ExtrudeGeometry(roundedRect(3.6,.9,.45),{depth:.16,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:12});
 pill.translate(0,0,-.08);
 const front=new THREE.MeshLambertMaterial({color:'#fff8ec',map:PAPER});
 const back=new THREE.MeshLambertMaterial({color:'#f2c9b4',map:PAPER});
 const mk=(mat,parent,dz,sc)=>{
  const g=new THREE.Group();
  const p=new THREE.Mesh(pill,mat);p.position.set(0,0,dz);g.add(p);
  [[-1.05,.35,.62],[-.25,.62,.9],[.7,.42,.72],[1.3,.2,.45]].forEach((b,i)=>{
   const d=new THREE.Mesh(disc,mat);d.scale.set(b[2],b[2],1);d.position.set(b[0],b[1],dz-.02*i);g.add(d)});
  g.scale.setScalar(sc);parent.add(g);return g};
 const cl=[[ -2.8,9,-13,.8],[3.4,12,-11,.7],[-3.5,17,-9,1],[2.6,22,-14,1.1],[-1.5,27,-10,.9],[3.8,33,-12,1],[-3.6,39,-9,.8],
   [1.8,46,-13,1.2],[-2.4,54,-11,1],[3.2,62,-10,.85],[-3.4,70,-14,1.1],[2.2,80,-12,.9],[-1,92,-11,1],[3.5,104,-13,1.1],[-3,118,-10,.9],[2,134,-12,1]];
 cl.forEach(([x,y,z,s])=>{
  const grp=new THREE.Group();grp.position.set(x*(1+(-z-8)/30),y,z);
  const fb=mk(back,grp,-.18,s*1.06);fb.position.set(.14,-.12,0);
  mk(front,grp,0,s);
  grp.userData={vx:rnd(.05,.18)*(Math.random()<.5?-1:1),x0:grp.position.x,z};
  decor.add(grp);clouds.push(grp);
 });
 // kites
 const kiteCols=[['#f4a53a','#2bb3b1','#e2657a','#ffd36b'],['#7c6fd0','#f4a53a','#2bb3b1','#fff1d6'],['#e2657a','#ffd36b','#2bb3b1','#f4a53a']];
 [[-2.9,10,-5],[3.1,20,-7],[-1.8,32,-9]].forEach((p,k)=>{
  const g=new THREE.Group();g.position.set(...p);
  const sail=new THREE.Group();g.add(sail);
  const P={T:[0,1],R:[.75,0],B:[0,-1.35],L:[-.75,0],C:[0,0]};
  [['T','R'],['R','B'],['B','L'],['L','T']].forEach(([a,b],i)=>{
   const s=new THREE.Shape();s.moveTo(...P.C);s.lineTo(...P[a]);s.lineTo(...P[b]);s.lineTo(...P.C);
   const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshLambertMaterial({color:kiteCols[k][i],side:THREE.DoubleSide,map:PAPER}));
   m.position.z=i*.002;sail.add(m)});
  const stickM=new THREE.MeshLambertMaterial({color:'#8a5a32'});
  const v=new THREE.Mesh(new THREE.BoxGeometry(.05,2.35,.04),stickM);v.position.set(0,-.17,.02);sail.add(v);
  const hz=new THREE.Mesh(new THREE.BoxGeometry(1.5,.05,.04),stickM);hz.position.z=.02;sail.add(hz);
  const bows=[];
  for(let i=0;i<4;i++){
   const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(-.22,.12);s.lineTo(-.22,-.12);s.lineTo(0,0);s.lineTo(.22,.12);s.lineTo(.22,-.12);s.lineTo(0,0);
   const b=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshLambertMaterial({color:kiteCols[k][(i+1)%4],side:THREE.DoubleSide}));
   b.position.set(0,-1.6-i*.5,0);sail.add(b);bows.push(b)}
  const lg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-1.35,0),new THREE.Vector3(k%2?-6:6,-14,0)]);
  const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.45}));sail.add(line);
  g.userData={sail,bows,ph:Math.random()*6};decor.add(g);kites.push(g);
 });
 // pigeons
 const pgM=new THREE.MeshLambertMaterial({color:'#8f8aa6'}),pgW=new THREE.MeshLambertMaterial({color:'#a9a4c0',side:THREE.DoubleSide});
 const wingS=new THREE.Shape();wingS.moveTo(0,0);wingS.quadraticCurveTo(.25,.5,.75,.55);wingS.quadraticCurveTo(.4,.15,.28,0);wingS.lineTo(0,0);
 const wingG=new THREE.ShapeGeometry(wingS);
 [[6,-4],[16,-6],[26,-5]].forEach(([y,z],f)=>{
  const flock=new THREE.Group();flock.position.set(-8,y,z);
  for(let i=0;i<4;i++){
   const b=new THREE.Group();b.position.set(-i*.9,(i%2)*.5+rnd(-.2,.2),0);
   const body=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),pgM);body.scale.set(1.6,.85,.7);b.add(body);
   const head=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),pgM);head.position.set(.3,.08,0);b.add(head);
   const w1=new THREE.Mesh(wingG,pgW);w1.position.set(-.05,.05,.05);b.add(w1);
   const w2=new THREE.Mesh(wingG,pgW);w2.position.set(-.05,.05,-.05);b.add(w2);
   b.userData={w1,w2,ph:Math.random()*6};flock.add(b)}
  flock.userData={vx:1.4+f*.3};decor.add(flock);flocks.push(flock)});
 // hot air balloon with a cat
 {
  balloon=new THREE.Group();balloon.position.set(-2.4,46,-8);
  const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(new THREE.Vector2(Math.max(.02,1.15*Math.pow(Math.sin(Math.PI*(.12+.88*t)),.85)),-1.3+t*2.7))}
  const cols=['#f4a53a','#fff1d6','#2bb3b1','#e2657a'];
  for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.LatheGeometry(pts,4,i*Math.PI/4,Math.PI/4),new THREE.MeshLambertMaterial({color:cols[i%4],map:PAPER}));balloon.add(m)}
  const bk=new THREE.Mesh(new THREE.BoxGeometry(.6,.42,.6),new THREE.MeshLambertMaterial({color:'#9a6a3a',map:PAPER}));bk.position.y=-2.05;balloon.add(bk);
  const rp=new THREE.LineBasicMaterial({color:0x6b4426});
  [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(([x,z])=>{balloon.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x*1.5,-1.25,z*1.5),new THREE.Vector3(x,-1.85,z)]),rp))});
  const ct=T.balloon_cat,[cw,ch]=SZ.balloon_cat;
  const cat=new THREE.Mesh(PLANE_B,new THREE.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false}));
  cat.scale.set(1.0,1.0*ch/cw,1);cat.position.set(0,-2.1,.31);cat.renderOrder=-60;balloon.add(cat);
  decor.add(balloon);
 }
 // moon
 {
  moon=new THREE.Group();moon.position.set(3,92,-34);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xffe7a8,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(13,13,1);glow.renderOrder=-85;moon.add(glow);
  const m=new THREE.Mesh(new THREE.SphereGeometry(2.2,40,24),new THREE.MeshLambertMaterial({color:'#fbe9bd',emissive:'#6b5a33',map:PAPER}));moon.add(m);
  [[-.7,.5,.45],[.6,-.4,.35],[.5,.8,.25],[-.3,-.9,.3]].forEach(([x,y,r])=>{const c=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:'#e8d29a'}));c.position.set(x,y,2.15);c.lookAt(x*3,y*3,10);moon.add(c)});
  decor.add(moon);
 }
 // planet
 {
  planet=new THREE.Group();planet.position.set(-2.6,150,-30);
  planet.add(new THREE.Mesh(new THREE.SphereGeometry(1.7,40,24),new THREE.MeshLambertMaterial({color:'#e9a86a',emissive:'#3a2010',map:PAPER})));
  const ring=new THREE.Mesh(new THREE.RingGeometry(2.3,3.3,64),new THREE.MeshLambertMaterial({color:'#f6d6a8',emissive:'#3a2a10',side:THREE.DoubleSide}));
  ring.rotation.set(1.2,.3,0);planet.add(ring);decor.add(planet);
 }
 // sky lanterns (yalda)
 for(let i=0;i<9;i++){
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.2,.14,.46,14,1,true),new THREE.MeshBasicMaterial({color:'#ffb24a',side:THREE.DoubleSide}));g.add(body);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xff9a3a,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));gl.scale.set(1.5,1.5,1);gl.renderOrder=-75;g.add(gl);
  g.position.set(rnd(-4.5,4.5),rnd(4,70),rnd(-12,-4));g.userData={vy:rnd(.25,.5),ph:Math.random()*6};
  decor.add(g);lanterns.push(g);
 }
}

/* ---------- swing rig (clothesline + clothespin) ---------- */
let rig,pinMesh,rope,ropeGeo,ropePos;
const ROPE_N=48;
function buildRig(){
 rig=new THREE.Group();rig.position.set(0,10,.5);scene.add(rig);
 const [pw,ph]=SZ.pin;
 pinMesh=new THREE.Mesh(PLANE_B,new THREE.MeshBasicMaterial({map:T.pin,transparent:true,depthWrite:false}));
 pinMesh.scale.set(.42,.42*ph/pw,1);pinMesh.position.set(0,-.16,-.06);pinMesh.renderOrder=880;rig.add(pinMesh);
 ropePos=new Float32Array(ROPE_N*2*3);
 const idx=[];for(let i=0;i<ROPE_N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 ropeGeo=new THREE.BufferGeometry();ropeGeo.setAttribute('position',new THREE.BufferAttribute(ropePos,3));ropeGeo.setIndex(idx);
 rope=new THREE.Mesh(ropeGeo,new THREE.MeshBasicMaterial({color:'#8a6544',side:THREE.DoubleSide}));
 rope.frustumCulled=false;rope.renderOrder=870;scene.add(rope);
 rig.visible=rope.visible=false;
}
function pinTopY(){return rig.position.y+pinMesh.position.y+pinMesh.scale.y-.06}
function updateRope(){
 const px=rig.position.x,py=pinTopY(),ex=VIEW_W*.85,ey=py+.55,th=.05,z=.42;
 for(let i=0;i<ROPE_N;i++){
  const t=i/(ROPE_N-1);let x,y;
  if(t<.5){const u=t*2;x=lerp(-ex,px,u);y=lerp(ey,py,u)-Math.sin(u*Math.PI)*.12}
  else{const u=(t-.5)*2;x=lerp(px,ex,u);y=lerp(py,ey,u)-Math.sin(u*Math.PI)*.12}
  ropePos[i*6]=x;ropePos[i*6+1]=y+th;ropePos[i*6+2]=z;ropePos[i*6+3]=x;ropePos[i*6+4]=y-th;ropePos[i*6+5]=z;
 }
 ropeGeo.attributes.position.needsUpdate=true;
}

/* ---------- FX pools ---------- */
let confetti=[],rings=[],sparks=[],dusts=[];
function buildFx(){
 const cg=new THREE.PlaneGeometry(.14,.24);
 const cols=['#f4a53a','#2bb3b1','#e2657a','#ffd36b','#fff6e3','#7c6fd0'];
 const mats=cols.map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
 for(let i=0;i<particleCount(160);i++){const m=new THREE.Mesh(cg,mats[i%mats.length]);m.visible=false;scene.add(m);confetti.push({m,life:0})}
 for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,72),new THREE.MeshBasicMaterial({color:'#ffd36b',transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  m.visible=false;m.renderOrder=950;scene.add(m);rings.push({m,life:0})}
 for(let i=0;i<particleCount(34);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:STAR,color:0xfff0b0,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));
  s.visible=false;s.renderOrder=955;scene.add(s);sparks.push({s,life:0})}
 for(let i=0;i<particleCount(24);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T.pose_dust,transparent:true,depthWrite:false}));
  s.visible=false;s.renderOrder=940;scene.add(s);dusts.push({s,life:0})}
}
function burstConfetti(x,y,n){
 let k=0;for(const p of confetti){if(p.life>0)continue;if(k++>=n)break;
  p.life=rnd(1.1,1.9);p.max=p.life;p.m.visible=true;p.m.position.set(x+rnd(-.6,.6),y+rnd(-.2,.3),.9+rnd(0,.6));
  const a=rnd(.15,Math.PI-.15),s=rnd(4,8.5);p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s+1;p.vz=rnd(-1,2.5);
  p.rx=rnd(-9,9);p.ry=rnd(-9,9);p.rz=rnd(-5,5);p.m.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6))}
}
function spawnRing(x,y,col){
 const r=rings.find(r=>r.life<=0)||rings[0];r.life=.6;r.m.visible=true;r.m.position.set(x,y,1);r.m.rotation.set(-1.22,0,0);r.m.material.color.set(col||'#ffd36b')
}
function spawnSparks(x,y,n,col){
 let k=0;for(const p of sparks){if(p.life>0)continue;if(k++>=n)break;
  p.life=rnd(.5,.9);p.max=p.life;p.s.visible=true;p.s.position.set(x+rnd(-1.6,1.6),y+rnd(-.4,1.4),1.1);p.vy=rnd(.4,1.4);p.sz=rnd(.35,.8);p.s.material.color.set(col||'#fff0b0')}
}
function spawnDust(x,y,n,tint){
 let k=0;for(const p of dusts){if(p.life>0)continue;if(k++>=n)break;
  const dir=k%2?1:-1;p.life=rnd(.45,.7);p.max=p.life;p.s.visible=true;p.s.position.set(x+dir*rnd(.6,1.7),y+rnd(0,.3),1);
  p.vx=dir*rnd(1,2.4);p.vy=rnd(.2,.9);p.sz=rnd(.45,.8);p.s.material.color.set(tint||'#ffffff');p.s.material.rotation=rnd(0,6)}
}
function updateFx(dt){
 for(const p of confetti){if(p.life<=0)continue;p.life-=dt;
  p.vy-=9*dt;p.vx*=Math.pow(.2,dt);if(p.vy<-2.2)p.vy=-2.2;
  p.m.position.x+=(p.vx+Math.sin(p.life*7)*.6)*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
  p.m.rotation.x+=p.rx*dt;p.m.rotation.y+=p.ry*dt;p.m.rotation.z+=p.rz*dt;
  p.m.scale.setScalar(clamp(p.life*2.5,0,1));if(p.life<=0)p.m.visible=false}
 for(const r of rings){if(r.life<=0)continue;r.life-=dt;const t=1-r.life/.6;
  r.m.scale.setScalar(lerp(1,3.4,1-Math.pow(1-t,3)));r.m.material.opacity=(1-t)*.95;if(r.life<=0)r.m.visible=false}
 for(const p of sparks){if(p.life<=0)continue;p.life-=dt;const t=1-p.life/p.max;
  p.s.position.y+=p.vy*dt;const s=p.sz*Math.sin(t*Math.PI);p.s.scale.set(s,s,1);p.s.material.opacity=1-t*.5;if(p.life<=0)p.s.visible=false}
 for(const p of dusts){if(p.life<=0)continue;p.life-=dt;const t=1-p.life/p.max;
  p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.vx*=Math.pow(.1,dt);const s=p.sz*(.6+t*.9);p.s.scale.set(s,s,1);p.s.material.opacity=(1-t)*.9;if(p.life<=0)p.s.visible=false}
}

/* ================= LAYOUT ================= */
let imgTop=0,imgBottom=0;
function resize(){
 const fr=$('frame');W=fr.clientWidth;H=fr.clientHeight;if(!renderer)return;
 renderer.setPixelRatio(targetDpr());renderer.setSize(W,H,false);
 const asp=W/H;viewH=VIEW_W/asp;
 fov=2*Math.atan(viewH/2/D)*180/Math.PI;
 camera.fov=fov;camera.aspect=asp;camera.updateProjectionMatrix();
 const L=D+ZF+60;skyMesh.position.set(0,0,-L);
 const sh=2*L*Math.tan(fov*Math.PI/360)*1.15;skyMesh.scale.set(sh*asp,sh,1);
 if(cityKey)layoutBg();
}
function layoutBg(){
 const m=BGM[cityKey];const asp=m.aspect,va=VIEW_W/viewH;
 let iw,ih;if(va<asp){ih=viewH;iw=ih*asp}else{iw=VIEW_W;ih=iw/asp}
 iw*=1.05;ih*=1.05;
 imgTop=m.base*ih;imgBottom=imgTop-ih;
 const lo=imgBottom+viewH/2,hi=imgTop-viewH/2;
 camY0=clamp(.33*viewH,lo,hi);
 const fh=(1-m.cut)*ih;
 fgMesh.scale.set(iw,fh,1);fgMesh.position.set(0,imgBottom+fh/2,0);
 const s=(D+ZF)/D;
 farMesh.scale.set(iw*s,ih*s,1);farMesh.position.set(0,camY0+((imgBottom+ih/2)-camY0)*s,-ZF);
 decor.position.y=camY0;
 if(state==='home'||state==='loading'||state==='shop'||state==='badges')camY=camY0;
}
async function applyBackground(){
 const key=yalda?'yalda':city;const tok=++bgToken;
 const [far,fg]=await Promise.all([loadTex('far_'+key),loadTex('fg_'+key)]);
 if(tok!==bgToken)return;
 const old=cityKey;
 farMesh.material.map=far;farMesh.material.needsUpdate=true;
 fgMesh.material.map=fg;fgMesh.material.needsUpdate=true;
 cityKey=key;
 if(old&&old!==key){releaseTex('far_'+old);releaseTex('fg_'+old)}
 const night=key==='yalda';
 snowPts.visible=night;
 kites.forEach(k=>k.visible=!night);flocks.forEach(f=>f.visible=!night);
 lanterns.forEach(l=>l.visible=night);moon.visible=!night;
 layoutBg();
}

/* sky palette by altitude */
function skyAt(alt){
 const m=BGM[cityKey];const night=cityKey==='yalda';
 const keys=night?
  [[0,m.top,m.top],[25,'#2a2352','#16122f'],[70,'#140f30','#07061a'],[160,'#0b0920','#020208']]:
  [[0,m.top,m.top],[26,'#7c9fd6','#4b6cbf'],[58,'#454a95','#22275e'],[95,'#1f1c4a','#0b0b25'],[170,'#120f30','#040410']];
 let i=0;while(i<keys.length-1&&alt>keys[i+1][0])i++;
 const a=keys[i],b=keys[Math.min(i+1,keys.length-1)];
 const t=b===a?0:clamp((alt-a[0])/(b[0]-a[0]),0,1);
 skyMat.uniforms.cBot.value.set(a[1]).lerp(new THREE.Color(b[1]),t);
 skyMat.uniforms.cTop.value.set(a[2]).lerp(new THREE.Color(b[2]),t);
 const nightF=night?.6+.4*smooth(0,40,alt):smooth(35,85,alt);
 starPts.material.opacity=night?.35+.65*smooth(5,40,alt):smooth(40,85,alt);
 hemi.intensity=lerp(1.9,.85,nightF);dirL.intensity=lerp(2.0,.7,nightF);
}

/* ================= GAME STATE ================= */
let stack=[],swing=null,fall=null,debris=[];
let topY=0,shake=0,wind=0,tNow=0,theta=0,stab=0;
let timeLeft=B.timedSeconds,runStart=0,spawnIndex=0,dailySeed=0,endPending=false,darkT=0,flashT=0;
let rigY=10,rigVX=0,rigRot=0,rigRotV=0,camTarget=0;

function clearStack(){
 for(const s of stack)tower.remove(s.g);
 stack=[];topY=0;
 for(const d of debris)scene.remove(d.g);debris=[];
 if(swing){rig.remove(swing.g);swing=null}
 if(fall){scene.remove(fall.g);fall=null}
}
function pushCat(ci,x,accId,g){
 if(!g)g=makeCatVisual(ci,accId);
 const {w,h}=g.userData;const bottom=topY,step=h*STEP;
 g.position.set(x,bottom,stack.length*.004);
 g.rotation.set(0,0,0);g.scale.set(1,1,1);
 tower.add(g);setRO(g,100+stack.length*3);
 const s={ci,x,tx:x,bottom,h,w,step,g,tilt:0};
 stack.push(s);topY=bottom+step;return s;
}
function buildDemo(){
 clearStack();
 const pick=[...Array(CATS.length).keys()].sort(()=>Math.random()-.5).slice(0,3);
 pick.forEach((ci,i)=>{const s=pushCat(ci,i?rnd(-.35,.35):0,i===pick.length-1?accessory:'none');s.tilt=rnd(-.03,.03)});
}
function dateSeed(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function seeded(i){let x=(dailySeed+i*2654435761)>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}
function nextCatId(){if(mode==='daily')return Math.floor(seeded(spawnIndex++)*CATS.length);spawnIndex++;return Math.floor(Math.random()*CATS.length)}
function gapAbove(){return Math.max(B.gapMin,B.gapShare*viewH)}

function spawn(){
 if(state!=='play')return;
 const ci=nextCatId(),c=CATS[ci];
 const speed=B.swingSpeedBase+Math.min(score*B.swingSpeedPerScore,B.swingSpeedMax)+(mode==='timed'?B.timedSpeedBonus:0);
 const g=makeCatVisual(ci,accessory);const {w,h}=g.userData;
 g.position.set(-.1*w,-.9*h,0);g.scale.setScalar(.01);
 rig.add(g);setRO(g,890);setExpr(g,'happy',.55);
 swing={ci,g,w,h,phase:mode==='daily'?seeded(spawnIndex+80)*Math.PI*2:Math.random()*Math.PI*2,
  amp:VIEW_W*(B.swingAmpShare+Math.min(score*B.swingAmpPerScore,B.swingAmpMax)),speed,dir:mode==='daily'?(seeded(spawnIndex+120)>.5?1:-1):(Math.random()>.5?1:-1),pop:0};
 const tag=$('nextTag');
 tag.innerHTML=`<i>${c.name}</i>${TRAIT[c.trait]?' · '+TRAIT[c.trait]:''}`;tag.classList.add('show');
}

function tap(ev){
 if(ev&&ev.preventDefault)ev.preventDefault();
 if(state!=='play'||fall||!swing||swing.pop<.6)return;
 initAudio();
 const g=swing.g;rig.updateMatrixWorld(true);
 scene.attach(g);
 const c=CATS[swing.ci];
 fall={ci:swing.ci,g,x:g.position.x,y:g.position.y,vy:c.trait==='float'?-3.5:-7.5,grav:c.trait==='float'?24:38,
  rot:g.rotation.z,vr:-rigRotV*.25,w:swing.w,h:swing.h};
 g.position.z=.5;setRO(g,910);
 swing=null;rigRotV+=.6*(Math.random()-.5);
 $('hint').style.display='none';$('nextTag').classList.remove('show');
 sfx('drop');vibrate(10);
 tutEvent('tap');
}

function towerTop(){
 const s=stack[stack.length-1];if(!s)return{x:0};
 const y=s.bottom+s.h*.5;return{x:s.x*Math.cos(theta)-y*Math.sin(theta)};
}

function land(){
 if(!fall||endPending)return;
 const ci=fall.ci,c=CATS[ci];
 const prev=stack[stack.length-1];
 const px=towerTop().x;
 const offset=fall.x-px;
 let error=Math.abs(offset)/(CAT_W*.54);
 if(c.trait==='sticky')error*=B.stickyErrorScale;
 const missLimit=score<B.warmScore?B.missLimitWarm:B.missLimit;
 const g=fall.g,fy=topY;
 if(error>missLimit){
  showMsg('وای!',true);
  scene.attach(g);
  debris.push({g,vx:Math.sign(offset||1)*rnd(3,5),vy:2.5,vz:rnd(0,2),rx:rnd(-2,2),ry:rnd(-3,3),rz:-Math.sign(offset||1)*rnd(2,4)});
  fall=null;spawnDust(g.position.x,fy,4);collapse();return;
 }
 const perfect=error<B.perfect;
 let add=1;
 const localX=(prev?prev.tx:0)+(perfect?0:offset*B.offsetShare);
 fall=null;
 const s=pushCat(ci,localX,accessory,g);
 s.tilt=perfect?0:clamp(-offset/CAT_W*.09,-.06,.06);
 const wx=localX,wy=s.bottom;
 kick(g,perfect?2.6:3.6);g.userData.anim.bendV+=clamp(offset*1.2,-2,2);
 if(perfect){setExpr(g,'happy',.9);g.userData.anim.flash=1}else setExpr(g,'oof',.32);
 for(let k=1;k<=Math.min(7,stack.length-1);k++){
  const q=stack[stack.length-1-k];kick(q.g,(perfect?1.8:2.6)*Math.pow(.62,k-1),k*.045);
  if(k===1)setExpr(q.g,perfect?'happy':'oof',perfect?.7:.42);else if(perfect&&k===2)setExpr(q.g,'happy',.6);
  q.g.userData.anim.bendV-=clamp(offset*.6,-1.2,1.2)*Math.pow(.6,k);
 }
 if(perfect&&combo>=4)stack.forEach(q=>setExpr(q.g,'happy',.9));
 if(perfect){
  combo++;maxCombo=Math.max(maxCombo,combo);runPerfects++;
  if(c.trait==='double')add+=B.doubleTraitBonus;
  if(combo>=B.comboBonusAt)add+=B.comboBonus;
  score+=add;runCoins+=combo>=B.comboHighAt?B.comboCoinHigh:B.comboCoin;
  if(c.trait==='lucky')runCoins+=B.luckyCoin;
  pop('+'+fa(add),wx,wy+s.h*.9,false);
  showMsg(['میو عالی!','پنجه‌طلا!','دقیق!','همینه!','به‌به!'][Math.floor(Math.random()*5)]);
  if(combo>=B.comboBonusAt)showCombo();
  spawnRing(wx,wy+.15,combo>=B.comboHighAt?'#ffb0d0':'#ffd36b');
  burstConfetti(wx,wy+s.h*.6,combo>=B.comboHighAt?46:30);
  spawnSparks(wx,wy+s.h*.4,combo>=B.comboHighAt?12:7,c.trait==='lucky'?'#d9c8ff':null);
  flashT=.5;sfx(combo>=B.comboHighAt?'perfectHigh':'perfect');vibrate([12,18,12]);
  tutEvent(combo>=B.tutorialCombo?'combo':'perfect');
 }else{
  combo=0;score++;
  if(c.trait==='lucky'){runCoins++;spawnSparks(wx,wy+s.h*.4,5,'#d9c8ff')}
  pop('+۱',wx,wy+s.h*.9,true);
  showMsg(error<.48?['خوبه!','رفت بالا!','آفرین!'][Math.floor(Math.random()*3)]:'نریزه!',error>=.48);
  shake=error*.5;sfx('land');vibrate(15);
 }
 tutEvent('land');
 spawnDust(wx,wy+.1,perfect?2:4,null);
 if(c.trait==='calm')stack.forEach(q=>q.tx*=.85);
 if(c.trait==='heavy')shake*=.4;
 if(c.trait==='dark')darkT=.9;
 if(score>=1)unlockBadge('first');
 if(score>=10)unlockBadge('ten');
 if(score>=20)unlockBadge('twenty');
 if(maxCombo>=5)unlockBadge('perfect5');
 checkMilestone();
 updateUI();
 if(stability()>1){collapse();return}
 spawn();
}

let shownMs=new Set();
function checkMilestone(){
 for(const k of Object.keys(MILESTONES)){const n=+k;if(score>=n&&!shownMs.has(n)){shownMs.add(n);const el=$('milestone');el.textContent=MILESTONES[k];el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2200);sfx('badge');stack.forEach(q=>setExpr(q.g,'happy',1.1));break}}
}

function stability(){
 const n=stack.length;if(n<3)return 0;
 const push=wind*.1*CAT_W;let worst=0;
 for(let k=0;k<n-1;k++){
  let sum=0;for(let j=k+1;j<n;j++)sum+=stack[j].tx;
  const com=sum/(n-1-k)+push*Math.min(1,(n-1-k)/6);
  worst=Math.max(worst,Math.abs(com-stack[k].tx)/(CAT_W*.46));
 }
 return worst;
}

function collapse(){
 if(endPending)return;
 endPending=true;shake=1.2;sfx('collapse');vibrate([40,30,70]);
 if(swing){scene.attach(swing.g);debris.push({g:swing.g,vx:rnd(-2,2),vy:1,vz:1,rx:1,ry:2,rz:rnd(-2,2)});swing=null}
 tower.updateMatrixWorld(true);
 stack.forEach((s,i)=>{
  scene.attach(s.g);
  debris.push({g:s.g,vx:rnd(-4,4)+(i%2?2.5:-2.5)+theta*-20,vy:rnd(1,6),vz:rnd(0,5),rx:rnd(-3,3),ry:rnd(-4,4),rz:rnd(-4,4),delay:i*.012});
  if(i%2===0)spawnDust(s.g.position.x,s.g.position.y+s.h*.5,2,CATS[s.ci].tint);
 });
 stack=[];
 $('nextTag').classList.remove('show');
 setTimeout(()=>finishRun('collapse'),1150);
}

// Minimal anti-cheat: an impossible score is not saved as a best.
function plausibleScore(s){return s<= (mode==='timed'?B.maxScoreTimed:B.maxScoreEndless)}
function finishRun(reason){
 if(state!=='play')return;
 endPending=true;state='end';
 const capped=plausibleScore(score);
 const oldBest=best;if(capped&&score>best)best=score;
 const bonus=mode==='timed'?Math.floor(score/B.bonusTimedDiv):Math.floor(score/B.bonusEndlessDiv);
 const reward=runCoins+bonus;coins+=reward;runCoins=0;
 progressMissions({perfects:runPerfects,score:capped?score:0,combo:maxCombo,runs:1,coins:reward});
 persist();updateUI();
 $('endTitle').textContent=reason==='time'?'وقت تموم شد':'برج ریخت';
 $('endScore').textContent=fa(score);$('rewardCoins').textContent=fa(reward);
 const nb=capped&&score>oldBest&&score>0;
 $('newBest').style.display=nb?'block':'none';
 $('endPeek').src=nb||reason==='time'?A.peek_happy:A.peek_scared;
 $('endText').textContent=nb?'بلندترین برجت تا امروز!':score>=15?'این برج از نصف محله بلندتر شد.':score>=7?'یک پیشی دیگه کم بود!':'دوباره بزن؛ این بار دقیق‌تر.';
 $('hint').style.display='none';$('nextTag').classList.remove('show');
 rig.visible=rope.visible=false;
 hideTutorial();
 setTimeout(()=>{if(state==='end')$('end').style.display='flex'},reason==='collapse'?150:300);
}

/* ================= TUTORIAL ================= */
// Three short steps, only on the first run after install.
const TUT_TEXTS=[
 'روی صفحه بزن تا پیشی بیفتد',
 'نزدیک خط بنداز تا برج کج نشود',
 'سه فرود دقیق پشت‌سرهم؛ کمبو بساز!'
];
let tutStep=-1,tutLands=0;
function showTutorial(){
 if(tutDone){tutStep=-1;return}
 tutStep=0;tutLands=0;renderTut();
}
function renderTut(){
 const box=$('tut');if(tutStep<0||tutStep>=TUT_TEXTS.length){hideTutorial();return}
 $('tutText').textContent=TUT_TEXTS[tutStep];
 $('tutDots').innerHTML=TUT_TEXTS.map((_,i)=>`<i class="${i<=tutStep?'on':''}"></i>`).join('');
 box.classList.add('show');
 $('hint').style.display='none';
}
function hideTutorial(){$('tut').classList.remove('show')}
function tutEvent(kind){
 if(tutStep<0||state!=='play')return;
 if(tutStep===0&&kind==='tap')tutStep=1;
 else if(tutStep===1&&kind==='land'){if(++tutLands>=2)tutStep=2}
 else if(tutStep===2&&kind==='combo'){tutStep=-1;tutDone=true;persist();hideTutorial();sfx('badge');return}
 else return;
 renderTut();
}

/* ================= SCREENS ================= */
function hideScreens(){['start','end','pause','shop','badges'].forEach(id=>$(id).style.display='none')}
function hud(on){$('hud').classList.toggle('on',on)}
async function startGame(){
 initAudio();hideScreens();
 state='countdown';
 clearStack();
 score=0;runCoins=0;combo=0;maxCombo=0;runPerfects=0;shake=0;wind=0;darkT=0;stab=0;endPending=false;spawnIndex=0;timeLeft=B.timedSeconds;shownMs=new Set();
 dailySeed=dateSeed();camY=camY0;
 rigY=gapAbove()+3;rig.position.set(0,rigY,.5);rig.rotation.set(0,0,0);rigRot=rigRotV=0;
 rig.visible=rope.visible=true;
 hud(true);updateUI();
 $('hint').style.display='none';
 $('timerBar').style.opacity=mode==='timed'?1:0;
 $('hud').classList.toggle('hasTimer',mode==='timed');
 $('timerFill').style.transform='scaleX(1)';
 $('modeLabel').textContent=mode==='endless'?'بی‌نهایت':mode==='timed'?'۶۰ ثانیه':'چالش روزانه';
 await countdown();
 if(state!=='countdown')return;
 state='play';runStart=performance.now();
 $('hint').style.display='block';
 if(mode==='daily')unlockBadge('daily');
 spawn();
 showTutorial();
}
function countdown(){
 return new Promise(resolve=>{
  const box=$('countdown'),span=box.querySelector('span');let n=3;box.style.display='flex';
  const show=()=>{
   if(state!=='countdown'){box.style.display='none';resolve();return}
   span.textContent=n?fa(n):'میو!';span.style.animation='none';void span.offsetWidth;span.style.animation='countPop .55s both';
   sfx(n?'count':'start');
   if(n--<=0)setTimeout(()=>{box.style.display='none';resolve()},460);else setTimeout(show,580);
  };show();
 });
}
let pauseStartedAt=0;
function pauseGame(ev){
 if(ev&&ev.stopPropagation)ev.stopPropagation();if(state!=='play'||endPending)return;
 pauseStartedAt=performance.now();
 state='pause';$('pauseScore').textContent=fa(score);$('pauseBest').textContent=fa(Math.max(best,score));
 $('pause').style.display='flex';sfx('paper');
}
function resumeGame(){if(state!=='pause')return;$('pause').style.display='none';state='play';runStart+=performance.now()-pauseStartedAt;sfx('click');startLoop()}
function home(){
 state='home';hideScreens();$('start').style.display='flex';hud(false);
 $('hint').style.display='none';$('timerBar').style.opacity=0;
 rig.visible=rope.visible=false;
 hideTutorial();
 endPending=false;camY=camY0;buildDemo();syncMenu();
}
function openShop(){state='shop';$('shop').style.display='flex';buildShop();sfx('paper')}
function openBadges(){state='badges';$('badges').style.display='flex';buildBadges();sfx('paper')}
function closeSub(){state='home';$('shop').style.display='none';$('badges').style.display='none';sfx('paper')}

function createCityMenu(){
 const row=$('cityRow');
 row.innerHTML=CITIES.map(c=>`<div class="cityItem" data-city="${c.id}"><div class="sw" style="background-image:url(${A['sw_'+c.id]})"></div><small>${c.name}</small></div>`).join('');
 row.querySelectorAll('.cityItem').forEach(el=>el.addEventListener('click',()=>{city=el.dataset.city;if(yalda){yalda=false}persist();syncMenu();applyBackground();sfx('paper')}));
}
function syncMenu(){
 document.querySelectorAll('.chip').forEach(e=>e.classList.toggle('active',e.dataset.mode===mode));
 document.querySelectorAll('.cityItem').forEach(e=>e.classList.toggle('active',!yalda&&e.dataset.city===city));
 $('yaldaSwitch').classList.toggle('on',yalda);
 $('muteBtn').classList.toggle('muted',muted);
 renderMissions();
 updateUI();
}
function catArtHTML(ci,accId){
 const c=CATS[ci],[cw,ch]=SZ['cat_'+c.id];let acc='';
 const a=ACCS.find(x=>x.id===accId),art=accArt(a);
 if(art){const [aw,ah]=art.sz;const b=accBox(c,cw/ch,a,aw/ah);
  acc=`<img class="accArt" src="${art.src}" style="left:${(b.u0*100).toFixed(2)}%;top:${(b.v0*100).toFixed(2)}%;width:${(b.uw*100).toFixed(2)}%">`}
 return `<div class="catArt"><img src="${A['cat_'+c.id]}">${acc}</div>`;
}
function buildShop(){
 $('shopCoins').textContent=fa(coins);
 const grid=$('shopGrid');
 grid.innerHTML=ACCS.map(it=>{const has=owned.has(it.id),sel=accessory===it.id;
  return `<div class="shopCard ${sel?'selected':''} ${has?'':'locked'}" data-id="${it.id}">${catArtHTML(2,it.id)}
   <div class="shopName">${it.name}</div>
   <div class="shopPrice">${has?'خریده شده':'<i class="coinIco"></i>'+fa(it.price)+' سکه'}</div>
   <div class="shopState">${sel?'پوشیده شده':has?'لمس کن تا بپوشه':'لمس کن تا بخری'}</div></div>`}).join('');
 grid.querySelectorAll('.shopCard').forEach(el=>el.addEventListener('click',()=>shopClick(el.dataset.id)));
}
function shopClick(id){
 const it=ACCS.find(a=>a.id===id);if(!it)return;
 if(owned.has(id)){accessory=id;sfx('equip')}
 else if(coins>=it.price){coins-=it.price;owned.add(id);accessory=id;unlockBadge('shopper');sfx('buy')}
 else{showMsg('سکه کم داری!',true);sfx('fail')}
 persist();buildShop();updateUI();buildDemo();
 const tc=stack[stack.length-1];if(tc&&owned.has(id))setExpr(tc.g,'happy',1.6);
}
function buildBadges(){
 $('badgeGrid').innerHTML=BADGES.map(b=>`<div class="badge ${badges.has(b.id)?'':'locked'} ${b.gold?'gold':''}"><img src="${A[b.img]}"><div class="badgeName">${b.name}</div><div class="badgeDesc">${badges.has(b.id)?b.desc:'هنوز باز نشده · '+b.desc}</div></div>`).join('');
}
function unlockBadge(id){
 if(badges.has(id))return;badges.add(id);persist();
 const b=BADGES.find(x=>x.id===id);const el=$('achieve');
 $('achImg').src=A[b.img];$('achText').textContent='نشان تازه: '+b.name;
 el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2400);sfx('badge');
}
function updateUI(){
 $('score').textContent=fa(score);$('best').textContent=fa(Math.max(best,score));$('coinHud').textContent=fa(coins+runCoins);
}
function showMsg(t,warn){const el=$('msg');el.textContent=t;el.classList.toggle('warn',!!warn);el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),650)}
function showCombo(){const el=$('combo');el.textContent='کمبو ×'+fa(combo);el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),800)}
function pop(text,x,y,dim){
 const v=new THREE.Vector3(x,y,tower.position.z).project(camera);
 const el=document.createElement('div');el.className='pop'+(dim?' dim':'');el.textContent=text;
 el.style.left=((v.x+1)/2*W)+'px';el.style.top=((1-v.y)/2*H)+'px';
 $('fx').appendChild(el);setTimeout(()=>el.remove(),1000);
}
function vibrate(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}

/* ================= AUDIO ================= */
let audioCtx=null;
function initAudio(){if(muted)return;try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch(e){}}
function tone(f,d,v=.08,type='triangle',delay=0,ef=null){
 if(muted)return;initAudio();if(!audioCtx)return;
 const now=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=type;o.frequency.setValueAtTime(f,now);if(ef)o.frequency.exponentialRampToValueAtTime(ef,now+d);
 g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(v,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+d);
 o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+d+.03);
}
function noise(d=.12,v=.035){
 if(muted)return;initAudio();if(!audioCtx)return;
 const len=Math.floor(audioCtx.sampleRate*d),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),ch=buf.getChannelData(0);
 for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
 const src=audioCtx.createBufferSource(),g=audioCtx.createGain();src.buffer=buf;g.gain.value=v;src.connect(g).connect(audioCtx.destination);src.start();
}
function sfx(t){
 if(muted)return;
 switch(t){
  case'drop':tone(285,.09,.06,'triangle',0,210);break;
  case'land':tone(150,.08,.08,'sine');noise(.06,.025);break;
  case'perfect':tone(480,.08,.07,'triangle');tone(690,.12,.06,'triangle',.07);break;
  case'perfectHigh':tone(520,.08,.07,'triangle');tone(720,.1,.06,'triangle',.07);tone(920,.13,.05,'sine',.15);break;
  case'collapse':tone(150,.35,.11,'sawtooth',0,48);noise(.32,.07);break;
  case'count':tone(330,.08,.05,'square');break;
  case'start':tone(440,.07,.06);tone(660,.12,.06,'triangle',.08);break;
  case'click':tone(460,.05,.04);break;
  case'paper':noise(.07,.025);break;
  case'buy':tone(440,.07,.06);tone(660,.08,.06,'triangle',.07);tone(880,.15,.05,'triangle',.14);break;
  case'equip':tone(560,.08,.05);break;
  case'fail':tone(130,.18,.07,'square',0,90);break;
  case'badge':tone(440,.1,.05);tone(554,.1,.05,'triangle',.1);tone(660,.18,.05,'triangle',.2);break;
 }
}

/* ================= LOOP ================= */
let last=0,rafId=0;
function canRender(){return !document.hidden&&state!=='pause'}
function loop(ts){
 rafId=0;
 const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;tNow+=dt;
 update(dt);render(dt);
 const avg=meter.push(dt);
 if(avg){lastFps=avg;if(adaptive.sample(avg))applyDpr()}
 debug.update(dt,{fps:lastFps||0,dpr:targetDpr(),tier:QTIER,calls:renderer.info.render.calls,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries});
 if(canRender())rafId=requestAnimationFrame(loop);
}
function startLoop(){if(rafId||!canRender())return;last=performance.now();rafId=requestAnimationFrame(loop)}
function stopLoop(){if(rafId)cancelAnimationFrame(rafId);rafId=0}
function update(dt){
 const playing=state==='play';
 if(playing){
  if(mode==='timed'){
   timeLeft=Math.max(0,B.timedSeconds-(performance.now()-runStart)/1000);
   $('timerFill').style.transform=`scaleX(${timeLeft/B.timedSeconds})`;
   if(timeLeft<=0&&!endPending){finishRun('time')}
  }
  wind=Math.sin(tNow*.45+score*.2)*Math.min(B.windMax,score*B.windPerScore);
  $('windTag').style.opacity=Math.abs(wind)>.35?1:0;
  $('windTag').textContent=wind>0?'باد ← می‌وزد':'باد → می‌وزد';
  if(stack.length>3&&!endPending&&!fall){stab=stability();if(stab>1)collapse()}
 }else{$('windTag').style.opacity=0}

 // swing rig
 if(rig.visible){
  const targetY=topY+gapAbove()+(swing?swing.h*.9:2.2);
  rigY=lerp(rigY,targetY,1-Math.exp(-dt*5));
  let tx=rig.position.x;
  if(swing&&playing){
   swing.phase+=swing.speed*swing.dir*dt;
   tx=Math.sin(swing.phase)*swing.amp;
   swing.pop=Math.min(1,swing.pop+dt*4);
   const p=swing.pop,sc=p<1?1+Math.sin(p*Math.PI)*.15:1;
   swing.g.scale.setScalar(Math.max(.01,p*sc));
   swing.g.rotation.y=Math.sin(tNow*1.5)*.22;
   const vel=Math.cos(swing.phase)*swing.speed*swing.dir*swing.amp;
   rigRotV+=(-vel*.018-rigRot*9)*dt*6;
   animCat(swing.g,dt,{bend:clamp(-rigRotV*.25,-.15,.15),sy:1.04,sx:.985,look:-rigRot*.6});
  }else{
   rigRotV+=(-rigRot*9)*dt*6;
  }
  rigRotV*=Math.pow(.25,dt);rigRot+=rigRotV*dt;
  rig.position.set(tx,rigY,.5);rig.rotation.z=rigRot;
  updateRope();
 }

 // falling
 if(fall&&playing){
  fall.vy-=fall.grav*dt;fall.y+=fall.vy*dt;fall.rot+=fall.vr*dt;fall.rot*=Math.pow(.3,dt);
  fall.g.position.set(fall.x,fall.y,.5);fall.g.rotation.z=fall.rot;fall.g.rotation.y*=Math.pow(.02,dt);
  const st=Math.min(.08,-fall.vy*.004);animCat(fall.g,dt,{forced:'scared',sx:1-st*.6,sy:1+st,bend:clamp(fall.vr*.05,-.1,.1)});
  if(fall.y<=topY){fall.y=topY;fall.g.userData.inner.scale.set(1,1,1);land()}
 }

 // tower motion
 const n=stack.length;
 const prevTheta=theta;
 theta=Math.sin(tNow*2.1)*(B.swayBase+B.swayPerStability*stab*stab)*Math.min(1,n/8)+wind*.003;
 if(state==='home')theta=Math.sin(tNow*1.3)*.004;
 tower.rotation.z=theta;
 const thV=(theta-prevTheta)/Math.max(dt,1e-3);
 const fear=playing?smooth(.5,.95,stab):0;
 for(let i=0;i<n;i++){
  const s=stack[i];
  s.x=lerp(s.x,s.tx,1-Math.exp(-dt*8));
  s.g.position.x=s.x;
  s.g.rotation.z=lerp(s.g.rotation.z,s.tilt,1-Math.exp(-dt*10));
  const hf=n>1?i/(n-1):0;
  const look=(i===n-1&&swing&&playing)?clamp(-(rig.position.x-.1*swing.w-s.x)*.03,-.1,.1):0;
  animCat(s.g,dt,{idle:true,fear,forced:fear>.45?'scared':null,bend:clamp(-thV*(.5+hf*1.5),-.14,.14)+wind*.04*hf,look});
 }
 baseShadow.visible=n>0||!!fall;

 // debris
 for(let i=debris.length-1;i>=0;i--){
  const d=debris[i];if(d.delay>0){d.delay-=dt;continue}
  d.vy-=22*dt;d.g.position.x+=d.vx*dt;d.g.position.y+=d.vy*dt;d.g.position.z+=d.vz*dt;
  d.g.rotation.x+=d.rx*dt;d.g.rotation.y+=d.ry*dt;d.g.rotation.z+=d.rz*dt;
  animCat(d.g,dt,{forced:'scared'});
  if(d.g.position.y<camY-viewH*.9){scene.remove(d.g);debris.splice(i,1)}
 }

 // camera
 if(playing||state==='countdown'){camTarget=Math.max(camY0,topY+.1*viewH)}
 else if(state==='home'||state==='shop'||state==='badges'){camTarget=camY0}
 else camTarget=camY;
 camY=lerp(camY,camTarget,1-Math.exp(-dt*4.2));
 shake*=Math.pow(.02,dt);
 const sx=shake>.01?(Math.random()-.5)*shake:0,sy=shake>.01?(Math.random()-.5)*shake*.6:0;
 camera.position.set(sx,camY+sy,D);

 // decor
 const alt=camY-camY0;
 skyAt(alt);
 const halfW=z=>VIEW_W/2*(D-z)/D+3;
 for(const c of clouds){const u=c.userData;c.position.x+=u.vx*dt;const hw=halfW(u.z);if(c.position.x>hw)c.position.x=-hw;if(c.position.x<-hw)c.position.x=hw;c.position.y+=Math.sin(tNow*.5+u.x0)*.002}
 for(const k of kites){if(!k.visible)continue;const u=k.userData;u.sail.rotation.z=Math.sin(tNow*1.2+u.ph)*.18+wind*.2;u.sail.position.y=Math.sin(tNow*.9+u.ph)*.25;
  u.bows.forEach((b,i)=>{b.position.x=Math.sin(tNow*3+i*.9+u.ph)*.18*(i+1)*.5;b.rotation.z=Math.sin(tNow*3+i)*.3})}
 for(const f of flocks){if(!f.visible)continue;f.position.x+=f.userData.vx*dt;if(f.position.x>halfW(f.position.z)+4)f.position.x=-halfW(f.position.z)-4;
  f.children.forEach(b=>{const a=Math.sin(tNow*11+b.userData.ph);b.userData.w1.rotation.x=a*1.1;b.userData.w2.rotation.x=-a*1.1+Math.PI;b.position.y+=Math.sin(tNow*2+b.userData.ph)*.003})}
 balloon.position.y=46+Math.sin(tNow*.6)*.4;balloon.rotation.y=Math.sin(tNow*.3)*.3;
 moon.rotation.z=Math.sin(tNow*.2)*.05;planet.rotation.y+=dt*.2;
 for(const l of lanterns){if(!l.visible)continue;l.position.y+=l.userData.vy*dt;l.position.x+=Math.sin(tNow*.7+l.userData.ph)*.004;if(l.position.y>alt+40)l.position.y=alt-8;
  l.children[1].material.opacity=.6+Math.sin(tNow*6+l.userData.ph)*.15}
 starPts.rotation.z=0;
 if(snowPts.visible){
  const p=snowPts.geometry.attributes.position.array;
  for(let i=0;i<p.length;i+=3){p[i+1]-=(.7+(i%7)*.08)*dt;p[i]+=Math.sin(tNow+i)*.004;if(p[i+1]<-viewH*.6)p[i+1]+=viewH*1.2}
  snowPts.geometry.attributes.position.needsUpdate=true;snowPts.position.y=camY;
 }
 updateFx(dt);
 darkT=Math.max(0,darkT-dt);$('dark').style.opacity=darkT>0?Math.min(1,darkT*2.2):0;
 flashT=Math.max(0,flashT-dt*2.2);$('flash').style.opacity=flashT;
}
function render(){renderer.render(scene,camera)}

/* ================= EVENTS ================= */
function bind(){
 $('game').addEventListener('pointerdown',tap,{passive:false});
 window.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){if(state==='play')tap(e);else if(state==='home')startGame()}if(e.code==='Escape'||e.code==='KeyP'){state==='play'?pauseGame():state==='pause'&&resumeGame()}});
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(state==='play')pauseGame();stopLoop()}
  else startLoop();
 });
 window.addEventListener('pagehide',stopLoop);
 $('pauseBtn').addEventListener('pointerdown',e=>{e.stopPropagation();pauseGame(e)});
 $('muteBtn').addEventListener('pointerdown',e=>{e.stopPropagation();muted=!muted;persist();syncMenu();if(!muted){initAudio();sfx('click')}});
 $('playBtn').addEventListener('click',startGame);
 $('againBtn').addEventListener('click',startGame);
 $('homeBtn1').addEventListener('click',home);
 $('homeBtn2').addEventListener('click',home);
 $('resumeBtn').addEventListener('click',resumeGame);
 $('shopBtn').addEventListener('click',openShop);
 $('badgeBtn').addEventListener('click',openBadges);
 $('shopBack').addEventListener('click',closeSub);
 $('badgeBack').addEventListener('click',closeSub);
 $('yaldaSwitch').style.pointerEvents='auto';
 $('yaldaSwitch').addEventListener('click',()=>{yalda=!yalda;persist();syncMenu();applyBackground();sfx('paper')});
 document.querySelectorAll('.chip').forEach(el=>el.addEventListener('click',()=>{mode=el.dataset.mode;persist();syncMenu();sfx('paper')}));
}


async function boot(){
 setLoad(.08,'در حال بارگذاری موتور سه‌بعدی…');

 setLoad(.3,'در حال بریدن کاغذها و چیدن پیشی‌ها…');
 try{await initGfx()}catch(e){console.error(e);$('loadText').innerHTML='خطا در راه‌اندازی گرافیک.<div class="fatal">'+(e&&e.message||e)+'</div>';return}
 warmCatArt();
 setLoad(.9,'تقریباً آماده‌ست…');
 try{await Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),sleep(1500)])}catch(e){}
 createCityMenu();bind();
 setLoad(1);
 state='home';home();
 $('loading').style.transition='opacity .5s';$('loading').style.opacity=0;setTimeout(()=>$('loading').style.display='none',500);
 startLoop(); if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
 }
}
window.__game={get aimErr(){if(!swing||swing.pop<.6||fall)return null;return rig.position.x-.1*swing.w-towerTop().x},get coins(){return coins},get badges(){return [...badges]},get alt(){return camY-camY0},get state(){return state},tap,startGame,home,get score(){return score},get stack(){return stack},openShop,shopClick,pauseGame,resumeGame,
 get camY(){return camY},setYalda(v){yalda=v;applyBackground()},selectCity(c){city=c;applyBackground()},stability,boot,
 get tut(){return{step:tutStep,done:tutDone,lands:tutLands}},
 get daily(){return{date:daily.date,list:daily.list.map(m=>({...m}))}},
 plausibleScore,
 get perf(){return{tier:QTIER,dpr:targetDpr(),scale:adaptive.scale,fps:lastFps,calls:renderer?renderer.info.render.calls:0,frames:renderer?renderer.info.render.frame:0,textures:renderer?renderer.info.memory.textures:0,geometries:renderer?renderer.info.memory.geometries:0,running:!!rafId}},
 setQuality(q){try{localStorage.setItem(QUALITY_KEY,q)}catch(e){}location.reload()}};
boot();
