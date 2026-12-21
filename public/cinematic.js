(() => {
'use strict';
const TAU=Math.PI*2, PI=Math.PI;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const range=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const out=t=>1-Math.pow(1-clamp(t),3);
const wave=t=>Math.sin(clamp(t)*PI);
const color=(a,b,c,v)=>'rgba('+a+','+b+','+c+','+clamp(v)+')';
const lime=(a)=>color(213,255,71,a);
const seed=n=>{let x=Math.sin(n*134.834+79.123)*43758.5453123;return x-Math.floor(x)};
const accent='#d5ff47';
function polygon(ctx,pts,fill,stroke,lw=1){
 ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
}
function line(ctx,x1,y1,x2,y2,s,lw=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=s;ctx.lineWidth=lw;ctx.stroke()}
function arc(ctx,x,y,r,a,b,s,lw=1){ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.lineWidth=lw;ctx.strokeStyle=s;ctx.stroke()}
function light(ctx,x,y,r,strength=1,tint=[212,255,79]){
 if(r<=0||strength<=0)return;let g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color(tint[0],tint[1],tint[2],.8*strength));
 g.addColorStop(.24,color(tint[0],tint[1],tint[2],.35*strength));
 g.addColorStop(1,color(tint[0],tint[1],tint[2],0));
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function grid(ctx,w,h,spacing=52,stroke='rgba(153,182,119,.105)'){
 ctx.beginPath();for(let x=w/2%spacing;x<w;x+=spacing){ctx.moveTo(x,0);ctx.lineTo(x,h)}
 for(let y=h/2%spacing;y<h;y+=spacing){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()
}
function gradientFill(ctx,w,h,x,y,inner,outer){let g=ctx.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.72);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
function trace(ctx,pts,stroke,lw=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
function sparkField(ctx,w,h,p,fade=1,n=100){
 for(let i=0;i<n;i++){const x=(seed(i*3)*w+p*(seed(i*3+1)-.5)*160+w)%w,y=(seed(i*3+2)*h+p*100)%h,r=.45+seed(i+400)*1.25;ctx.fillStyle=lime((.08+seed(i+100)*.32)*fade);ctx.fillRect(x,y,r,r)}
}
function pointOnCircle(cx,cy,r,a){return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}
function ringSegment(ctx,cx,cy,r1,r2,a,b,fill,stroke){
 ctx.beginPath();ctx.arc(cx,cy,r2,a,b);ctx.arc(cx,cy,r1,b,a,true);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}
}
function shutter(ctx,w,h,p){
 const cx=w*.5,cy=h*.49,s=Math.min(w,h),r=s*.25;
 const energy=ease(range(p,.03,.42)),unlock=ease(range(p,.38,.58)),opening=ease(range(p,.54,.99));
 const punch=Math.max(0,1-Math.abs(p-.43)/.095);
 gradientFill(ctx,w,h,cx,cy,'#222e18','#080b0b');
 grid(ctx,w,h,58);
 sparkField(ctx,w,h,p,1,125);
 // Radial machine plate. Its eight metal segments are visibly connected to the iris.
 const rot=-.16+unlock*.86;
 for(let i=0;i<8;i++){
  const a=i*TAU/8+rot,b=a+TAU/8,reach=Math.hypot(w,h)*.64;
  const near=r*.92,outer=r*1.27;
  const pts=[pointOnCircle(cx,cy,near,a+.05),pointOnCircle(cx,cy,reach,a+.025),pointOnCircle(cx,cy,reach,b-.025),pointOnCircle(cx,cy,near,b-.05)];
  const g=ctx.createLinearGradient(...pts[0],...pts[2]);g.addColorStop(0,i%2?'#222c1d':'#1c281a');g.addColorStop(.44,i%2?'#111a13':'#131b16');g.addColorStop(1,'#080a0b');
  ctx.save();polygon(ctx,pts,g,'#3a4c32',.65);
  // inset circuit lanes and fasteners along each plate
  let mid=(a+b)/2;const q1=pointOnCircle(cx,cy,r*1.51,mid),q2=pointOnCircle(cx,cy,reach*.99,mid);
  trace(ctx,[q1,pointOnCircle(cx,cy,r*1.79,mid+.035),q2],lime(.08+energy*.10),.9);
  for(let k=0;k<3;k++){const v=pointOnCircle(cx,cy,outer*(1.14+k*.19),a+.09);arc(ctx,v[0],v[1],2.8,0,TAU,'#536746',.8)}
  ctx.restore()
 }
 // counter-rotating track, pinions, ticks, layered bearing.
 for(const [rr,weight,opacity] of [[1.43,1,.27],[1.32,.8,.4],[1.24,2,.4],[1.15,1,.45],[.99,1,.75],[.88,1,.35],[.67,1,.24]])arc(ctx,cx,cy,r*rr,0,TAU,lime(opacity),weight);
 for(let i=0;i<96;i++){const a=i*TAU/96-rot*.65,pa=pointOnCircle(cx,cy,r*1.26,a),pb=pointOnCircle(cx,cy,r*(i%6===0?1.34:1.29),a);line(ctx,...pa,...pb,lime(i%6===0?.73:.23),i%6===0?1.5:.8)}
 for(let i=0;i<12;i++){
  const a=i*TAU/12+rot*.8;
  ringSegment(ctx,cx,cy,r*1.06,r*1.14,a+.035,a+TAU/12-.07,i%2===0?'#334329':'#202c1b',lime(.24));
  if(i<Math.floor(energy*12+.5))ringSegment(ctx,cx,cy,r*1.07,r*1.115,a+.07,a+TAU/12-.10,lime(.60),lime(.75))
 }
 // Machined inner blades, each running along the curved edges of the locked aperture.
 for(let i=0;i<9;i++){
  const a=i*TAU/9+rot*1.1,b=a+TAU/9;
  const pts=[pointOnCircle(cx,cy,r*.14,a+.6),pointOnCircle(cx,cy,r*.99,a-.10),pointOnCircle(cx,cy,r*1.03,b+.10),pointOnCircle(cx,cy,r*.51,b+.29),pointOnCircle(cx,cy,r*.13,b+.56)];
  let g=ctx.createLinearGradient(...pts[1],...pts[0]);g.addColorStop(0,i%2?'#37482b':'#263822');g.addColorStop(.4,'#18231a');g.addColorStop(1,'#090f0a');
  polygon(ctx,pts,g,lime(.23+unlock*.3),1);
  trace(ctx,[pts[1],pts[0]],lime(.2+energy*.13),1.05)
 }
 // A guided projectile: moves along diagonal track, strikes central lock, sends out a ripple.
 const start=[w*.18,h*.80],mid=[w*.27,h*.55],dest=[cx,cy];
 const path=t=>[(1-t)*(1-t)*start[0]+2*(1-t)*t*mid[0]+t*t*dest[0],(1-t)*(1-t)*start[1]+2*(1-t)*t*mid[1]+t*t*dest[1]];
 const pathPts=Array.from({length:55},(_,i)=>path(i/54));trace(ctx,pathPts,'rgba(164,199,110,.2)',1);
 if(p<.48){
  const tail=Math.max(0,energy-.3);
  ctx.save();ctx.lineCap='round';const pts=Array.from({length:35},(_,i)=>path(mix(tail,energy,i/34)));
  ctx.shadowColor=accent;ctx.shadowBlur=16;trace(ctx,pts,lime(.7),2.6);ctx.shadowBlur=0;
  const [x,y]=path(energy);light(ctx,x,y,52,1);ctx.fillStyle='#f7ffd4';ctx.beginPath();ctx.arc(x,y,4.8,0,TAU);ctx.fill();
  // elongated light capsule lined to trajectory
  const angle=Math.atan2(y-path(Math.max(0,energy-.03))[1],x-path(Math.max(0,energy-.03))[0]);
  ctx.translate(x,y);ctx.rotate(angle);polygon(ctx,[[-18,-5],[5,-5],[13,0],[5,5],[-18,5],[-25,0]],'#b6e46a',accent,1);line(ctx,-16,0,6,0,'#fff',1.4);ctx.restore()
 }
 light(ctx,cx,cy,r*.38,.45+energy*.65);
 polygon(ctx,Array.from({length:6},(_,i)=>pointOnCircle(cx,cy,r*.115,i*TAU/6+rot)),'#d7ff6c','#f7ffd2',1);
 for(let k=0;k<3;k++){let q=range(p,.39+k*.03,.64+k*.04);if(q>0&&q<1){arc(ctx,cx,cy,r*(.12+q*2.9),0,TAU,lime((1-q)*.85),2.3-q)}}
 if(punch>0){light(ctx,cx,cy,r*1.2,punch*.50)}
 // The aperture is an actual transparent cutout in the canvas; the page behind shows through.
 if(opening>0){
  const radius=mix(0,Math.hypot(w,h)*.71,out(opening));
  const irisAngle=rot+opening*.5;
  const edge=[];for(let i=0;i<36;i++){const a=i*TAU/36+irisAngle;const serration=i%4===0?.91:1;edge.push(pointOnCircle(cx,cy,radius*serration,a))}
  ctx.save();ctx.globalCompositeOperation='destination-out';polygon(ctx,edge,'#000');ctx.restore();
  if(radius>0&&opening<.998){
   ctx.save();ctx.globalAlpha=1-opening*.32;ctx.shadowColor=accent;ctx.shadowBlur=22;polygon(ctx,edge,null,lime(.85),2);ctx.shadowBlur=0;
   for(let i=0;i<9;i++){
    const a=i*TAU/9+irisAngle,from=pointOnCircle(cx,cy,radius*1.01,a),to=pointOnCircle(cx,cy,radius+Math.max(26,r*.28),a+.16);
    line(ctx,...from,...to,lime(.8),1.3);arc(ctx,to[0],to[1],3.7,0,TAU,lime(.8),1.2)
   }
   ctx.restore()
  }
 }
}
function crystal(ctx,cx,cy,size,p,alpha=1){
 const angle=p*2.6+.5,ax=.45+Math.sin(p*6)*.12;
 const raw=[[0,-1.25,0],[0,1.25,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1]];
 const points=raw.map(([x,y,z])=>{let X=x*Math.cos(angle)-z*Math.sin(angle),Z=x*Math.sin(angle)+z*Math.cos(angle),Y=y*Math.cos(ax)-Z*Math.sin(ax);Z=y*Math.sin(ax)+Z*Math.cos(ax);let scale=3.2/(3.2-Z);return{x:cx+X*size*scale,y:cy+Y*size*scale,z:Z}});
 const faces=[[0,2,3],[0,3,4],[0,4,5],[0,5,2],[1,3,2],[1,4,3],[1,5,4],[1,2,5]].map((f,i)=>({i,pts:f.map(j=>points[j]),z:f.reduce((n,j)=>n+points[j].z,0)/3})).sort((a,b)=>a.z-b.z);
 ctx.save();ctx.globalAlpha=alpha;
 for(const f of faces){let a=f.pts.map(v=>[v.x,v.y]);let g=ctx.createLinearGradient(...a[0],...a[2]);if(f.i%3===0){g.addColorStop(0,'#b0abfaad');g.addColorStop(.5,'#59488bca');g.addColorStop(1,'#1f1736ed')}else if(f.i%3===1){g.addColorStop(0,'#e3ffdcb0');g.addColorStop(.48,'#4d8b70bd');g.addColorStop(1,'#142e2ad8')}else{g.addColorStop(0,'#a9c5d8ba');g.addColorStop(.5,'#3d4e70ab');g.addColorStop(1,'#17202cdb')}polygon(ctx,a,g,'#d5f5da',1.35);
  const [a0,a1,a2]=a;for(let i=1;i<6;i++){let t=i/6;line(ctx,mix(a0[0],a1[0],t),mix(a0[1],a1[1],t),mix(a0[0],a2[0],t),mix(a0[1],a2[1],t),'#d9eece38',.7)}
 }
 ctx.restore()
}
function prismFrame(ctx,w,h,p){
 const cx=w*.5,cy=h*.47,s=Math.min(w,h),size=s*.15,refract=ease(range(p,.08,.38));
 gradientFill(ctx,w,h,cx,cy,'#2a3147','#080c11');grid(ctx,w,h,53,'#a4b3df15');
 sparkField(ctx,w,h,p,.63,115);
 // A lens frame with rotating guides and spectral arcs.
 for(let k=0;k<4;k++){arc(ctx,cx,cy,size*(1.3+k*.21),k*1.4+p*.9,k*1.4+p*.9+PI*1.67,color(166,188,218,.23-k*.035),.8)}
 for(let i=0;i<60;i++){let a=TAU*i/60-p*.5;const a1=pointOnCircle(cx,cy,size*1.96,a),a2=pointOnCircle(cx,cy,size*(i%5===0?2.05:2),a);line(ctx,...a1,...a2,color(174,191,216,i%5===0?.55:.19),.8)}
 const entry=[w*.07,cy+h*.19],tip=[cx-size*.2,cy];
 ctx.save();ctx.globalAlpha=.55+refract*.45;
 let grad=ctx.createLinearGradient(...entry,...tip);grad.addColorStop(0,'#bbffe600');grad.addColorStop(1,'#e2ffd9');ctx.shadowColor='#d6ff9d';ctx.shadowBlur=16;line(ctx,...entry,...tip,grad,2.8);ctx.restore();
 const spectral=['#e8ff82','#b5ffad','#68ffd6','#9cceff','#b8a2ff','#f6b5ff'];
 for(let j=0;j<spectral.length;j++){
  const target=[w*.98,cy+mix(-h*.33,h*.30,j/5)*refract];
  const source=[cx+size*.28,cy+mix(-size*.12,size*.12,j/5)];
  const g=ctx.createLinearGradient(...source,...target);g.addColorStop(0,spectral[j]);g.addColorStop(.88,spectral[j]+'b0');g.addColorStop(1,spectral[j]+'00');
  ctx.save();ctx.shadowColor=spectral[j];ctx.shadowBlur=15;ctx.globalAlpha=.23+refract*.77;line(ctx,...source,...target,g,1.5+refract*1.1);ctx.restore()
 }
 crystal(ctx,cx,cy,size,.7+p*1.5,1);
 const flare=wave(range(p,.18,.56));light(ctx,cx,cy,size*.92,flare*.62,[194,255,198]);
}
const opticalBuffer=document.createElement('canvas');
let opticalSize='';
function prism(ctx,w,h,p){
 const peel=range(p,.39,.98),bands=9,bandH=h/bands;
 if(peel<=0){prismFrame(ctx,w,h,p);return}
 // Freeze the optical image at the moment the light reaches full refraction.
 // Render once and move actual image strips, instead of rebuilding the crystal for every strip.
 const key=w+'x'+h;
 if(opticalSize!==key){opticalBuffer.width=Math.max(1,Math.round(w*1.25));opticalBuffer.height=Math.max(1,Math.round(h*1.25));const b=opticalBuffer.getContext('2d');b.setTransform(opticalBuffer.width/w,0,0,opticalBuffer.height/h,0,0);prismFrame(b,w,h,.39);opticalSize=key}
 for(let i=0;i<bands;i++){
  const delay=Math.abs(i-(bands-1)/2)*.065;
  const t=ease(range(peel,delay,.80+delay));
  const direction=(i%2===0?1:-1),x=direction*w*1.12*t,y=i*bandH;
  if(Math.abs(x)>=w+25)continue;
  const sourceY=y*opticalBuffer.height/h,sourceH=Math.min(opticalBuffer.height-sourceY,(bandH+1.2)*opticalBuffer.height/h);
  ctx.drawImage(opticalBuffer,0,sourceY,opticalBuffer.width,sourceH,x,y,w,bandH+1.2);
  if(t>.005){const edge=direction===1?x:x+w;
   const g=ctx.createLinearGradient(edge-direction*25,y,edge+direction*10,y);g.addColorStop(0,'#c5ffc700');g.addColorStop(.75,'#c5ffc7d0');g.addColorStop(1,'#c5ffc700');
   ctx.fillStyle=g;ctx.fillRect(edge-16,y,32,bandH);
   line(ctx,edge,y,edge,y+bandH,'#d9f9cff0',1.2);
   line(ctx,Math.max(0,x),y+.7,Math.min(w,x+w),y+.7,'#a5b1c666',.8)
  }
 }
}
function pulse(ctx,w,h,p){
 const cols=w<650?10:18,rows=12,cw=w/cols,ch=h/rows;
 const origin={x:w*.12,y:h*.77},destination={x:w*.89,y:h*.22};
 const travel=ease(range(p,.03,.95)),front=range(p,.15,.94);
 const maxD=Math.hypot(w-origin.x,origin.y),moving={x:mix(origin.x,destination.x,travel),y:mix(origin.y,destination.y,travel)};
 // Dense mechanical tiles, rotated around their pivot by a physical wave.
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=i*cw,y=j*ch,cx=x+cw*.5,cy=y+ch*.5;
  const distance=Math.hypot(cx-origin.x,cy-origin.y)/maxD;
  const phase=range(front,distance*.71,distance*.71+.22),flip=ease(phase);
  if(flip>=.999)continue;
  const tilt=flip*PI*.5,fw=cw*Math.cos(tilt),fh=ch*(1-flip*.15),slant=ch*.27*Math.sin(tilt),shift=-flip*ch*.28;
  const glow=wave(phase);
  const shade=13+Math.round(seed(i+j*cols)*7),base='rgb('+shade+','+(shade+5)+','+(shade+2)+')';
  const a=[[cx-fw/2,cy-fh/2+slant+shift],[cx+fw/2,cy-fh/2-slant+shift],[cx+fw/2,cy+fh/2-slant+shift],[cx-fw/2,cy+fh/2+slant+shift]];
  let g=ctx.createLinearGradient(cx-fw/2,cy-fh/2,cx+fw/2,cy+fh/2);g.addColorStop(0,glow>.02?color(70+Math.round(glow*55),90+Math.round(glow*70),32,.98):'#263124');g.addColorStop(.23,base);g.addColorStop(1,'#0a100c');
  polygon(ctx,a,g,glow>.03?lime(.2+glow*.85):'#3b503345',glow>.03?1.3:.65);
  if(fw>12){line(ctx,a[0][0]+4,a[0][1]+3,a[1][0]-4,a[1][1]+3,lime(.10+glow*.35),.6);if((i+j)%4===0){let q=a[2];ctx.fillStyle=lime(.25+glow*.44);ctx.fillRect(q[0]-8,q[1]-8,3,3)}}
 }
 const energyFade=1-ease(range(p,.78,.99));
 if(energyFade>0){
  const glowR=Math.min(w,h)*(.11+front*.14);
  light(ctx,moving.x,moving.y,glowR,energyFade*.72);
  const trailLen=Math.min(.32,travel);ctx.save();ctx.globalAlpha=energyFade;ctx.lineCap='round';ctx.shadowColor='#d5ff47';ctx.shadowBlur=14;
  for(let k=0;k<4;k++){
   const start=travel-trailLen*(1-k*.12);const x1=mix(origin.x,destination.x,start),y1=mix(origin.y,destination.y,start);
   const gy=y1+Math.sin(k*1.8+p*8)*13,dy=Math.sin(k*1.2)*4;
   const g=ctx.createLinearGradient(x1,gy,moving.x,moving.y);g.addColorStop(0,'#d5ff4700');g.addColorStop(1,k===0?'#f7ffd7':'#d5ff47aa');
   ctx.beginPath();ctx.moveTo(x1,gy);ctx.quadraticCurveTo((x1+moving.x)/2,gy+dy,moving.x,moving.y);ctx.strokeStyle=g;ctx.lineWidth=k===0?2.7:.85;ctx.stroke()
  }
  ctx.shadowBlur=0;light(ctx,moving.x,moving.y,32,1);
  polygon(ctx,Array.from({length:4},(_,i)=>pointOnCircle(moving.x,moving.y,13,i*PI/2+.1+travel*5)),accent,'#ffffff',1);
  ctx.restore()
 }
 // Ring front tracks the actual expanding wave of tile pivots.
 if(front>0&&front<.95){
  const r=front*maxD/.85;ctx.save();ctx.globalAlpha=1-front;arc(ctx,origin.x,origin.y,Math.max(1,r),0,TAU,lime(.8),1.4);ctx.restore()
 }
}
const scenes=[...document.querySelectorAll('.cinematic')].map(el=>{
 const canvas=el.querySelector('canvas');return{el,pin:el.querySelector('.cinema-pin'),canvas,ctx:canvas.getContext('2d'),type:el.dataset.scene,last:-10,w:0,h:0,dpr:1,
   status:el.querySelector('.scene-status'),percent:el.querySelector('.scene-percent'),track:el.querySelector('.scene-track i'),skip:el.querySelector('.scene-skip'),previousFinish:null}
});
const phaseLabels={iris:['AWAITING INPUT','SIGNAL IN TRANSIT','LATCH ENGAGED','APERTURE UNLOCKING','ACCESS GRANTED'],prism:['AWAITING INPUT','BEAM ALIGNED','LIGHT REFRACTED','PANELS DISENGAGING','CLEAR VIEW'],pulse:['AWAITING INPUT','ENERGY CHARGING','WAVE PROPAGATING','MATRIX FOLDING','ACTIVATED']};
let pending=false;
const hero=document.querySelector('.hero');
const cards=[...document.querySelectorAll('.project')],skillRows=[...document.querySelectorAll('.skill-row')];
function drawScene(s,p){
 const rect=s.pin.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(devicePixelRatio||1,1.6);
 if(!w||!h||!s.ctx)return;
 if(s.w!==w||s.h!==h||s.dpr!==dpr){s.w=w;s.h=h;s.dpr=dpr;s.canvas.width=Math.round(w*dpr);s.canvas.height=Math.round(h*dpr);s.ctx.setTransform(dpr,0,0,dpr,0,0);s.last=-10}
 if(Math.abs(s.last-p)<.0015)return;s.last=p;
 s.ctx.clearRect(0,0,w,h);
 if(p>=.985)return;
 if(s.type==='iris')shutter(s.ctx,w,h,p);
 if(s.type==='prism')prism(s.ctx,w,h,p);
 if(s.type==='pulse')pulse(s.ctx,w,h,p)
}
function scrollEnd(s,behavior='instant'){const top=scrollY+s.el.getBoundingClientRect().top+Math.max(0,s.el.offsetHeight-s.pin.offsetHeight);window.scrollTo({top,behavior})}
window.portfolioSceneEnd=(el,behavior='instant')=>{
 const s=scenes.find(s=>el===s.el||el===s.el.parentElement);if(s){scrollEnd(s,behavior);return true}return false
};
function render(){
 pending=false;const disabled=document.body.classList.contains('motion-off');
 if(hero){const hp=disabled?0:clamp(-hero.getBoundingClientRect().top/hero.offsetHeight);hero.style.setProperty('--hero-scroll',hp.toFixed(4))}
 for(const card of cards){const r=card.getBoundingClientRect(),f=disabled?1:ease(clamp((innerHeight-r.top)/Math.min(480,r.height+115)));card.style.setProperty('--card-reveal',f.toFixed(4))}
 for(const row of skillRows){const r=row.getBoundingClientRect(),f=disabled?1:ease(clamp((innerHeight-r.top)/235));row.style.setProperty('--row-progress',f.toFixed(4))}
 for(const s of scenes){
  const r=s.el.getBoundingClientRect(),height=s.pin.offsetHeight,span=Math.max(1,s.el.offsetHeight-height);
  const p=disabled?1:clamp(-r.top/span),finish=p>=.962;
  s.el.classList.toggle('interactive',p>=.86);
  let reveal=s.type==='pulse'?ease(range(p,.26,.87)):ease(range(p,.40,.92));
  if(disabled)reveal=1;
  if(s.previousFinish!==finish){s.el.classList.toggle('finished',finish);s.previousFinish=finish}
  s.el.style.setProperty('--reveal',reveal.toFixed(4));s.el.style.setProperty('--scene-interface',(1-ease(range(p,.84,.96))).toFixed(3));
  s.track.style.width=(p*100).toFixed(2)+'%';s.percent.textContent=String(Math.round(p*100)).padStart(2,'0')+'%';
  s.status.textContent=phaseLabels[s.type][p<.08?0:p<.35?1:p<.53?2:p<.93?3:4];
  if(!disabled && r.bottom>0 && r.top<innerHeight)drawScene(s,p);
 }
}
function request(){if(!pending){pending=true;requestAnimationFrame(render)}}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});
for(const s of scenes){
 s.skip.addEventListener('click',()=>scrollEnd(s,'smooth'));
 s.el.querySelector('.cinema-reveal').addEventListener('focusin',()=>{if(!s.el.classList.contains('finished')&&!document.body.classList.contains('motion-off'))scrollEnd(s)});
 new ResizeObserver(request).observe(s.pin)
}
request();
})();
