(() => {
"use strict";
const $=(s)=>document.querySelector(s), $$=(s)=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!reduced.matches, introTimer=0, ticking=false, transitionBusy=false;
const setMotion=(active)=>{
 motion=active;document.body.classList.toggle('motion-off',!motion);$('#motionBtn').setAttribute('aria-pressed',String(motion));$('.motion-label').textContent=motion?'Motion on':'Motion off';
 if(!motion){clearInterval(introTimer);$('#loader').classList.add('done');document.body.classList.add('ready');$$('.reveal').forEach(x=>x.classList.add('visible')); draw(0,true)}
};
function intro(){
 clearInterval(introTimer);
 if(!motion){document.body.classList.add('ready');$('#loader').classList.add('done');return}
 document.body.classList.remove('ready');const loader=$('#loader');loader.classList.remove('done');let step=0;const start=performance.now();
 const update=()=>{step=Math.min(100,Math.floor((performance.now()-start)/850*100));$('#loadNumber').textContent=String(step).padStart(2,'0');$('.loading-track i').style.width=step+'%';if(step===100){clearInterval(introTimer);loader.classList.add('done');document.body.classList.add('ready');}};
 update();introTimer=setInterval(update,36)
}
$('#motionBtn').addEventListener('click',()=>setMotion(!motion));reduced.addEventListener('change',e=>setMotion(!e.matches));
$('#replay').addEventListener('click',()=>{if(!motion)setMotion(true);window.scrollTo({top:0,behavior:'instant'});intro()});
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}},{threshold:.12});
$$('.reveal').forEach(el=>observer.observe(el));
function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;$('#progress').style.width=(max>0?scrollY/max*100:0)+'%';let current='';for(const s of $$('main section, main footer'))if(s.getBoundingClientRect().top<innerHeight*.36)current=s.id;$$('.nav nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+current));ticking=false}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true}},{passive:true});updateScroll();
for(const a of $$('a[href^="#"]')){
 a.addEventListener('click',e=>{
 const href=a.getAttribute('href');if(!href||href[0]!=='#'||href.length<2)return;
 let target=$(href);if(!target)return;e.preventDefault();if(transitionBusy)return;
 const fromHero=a.closest('.hero');
 const jump=()=>{if(!motion||!window.portfolioSceneEnd||!window.portfolioSceneEnd(target))target.scrollIntoView({behavior:'instant',block:'start'});history.replaceState(null,'',href)};
 if(!motion){jump();return}
 if(fromHero){window.scrollTo({top:scrollY+target.getBoundingClientRect().top,behavior:'smooth'});history.replaceState(null,'',href);return}
 transitionBusy=true;const w=$('#wipe');w.classList.remove('active');void w.offsetWidth;w.classList.add('active');setTimeout(jump,420);setTimeout(()=>{w.classList.remove('active');transitionBusy=false},870)
 })
}
for(const x of $$('.magnetic')){
 x.addEventListener('pointermove',e=>{if(!motion||e.pointerType==='touch')return;const r=x.getBoundingClientRect();x.style.transform='translate('+((e.clientX-r.left-r.width/2)*.14)+'px,'+((e.clientY-r.top-r.height/2)*.18)+'px)'});
 x.addEventListener('pointerleave',()=>x.style.transform='')
}
const details=[
{title:'CodeWeave',desc:'A repository-aware AI software engineering workspace designed to inspect projects and support developer workflows.',tags:['Java 17','Spring Boot','React','MySQL','FastAPI'],items:['Built authentication and project management using Spring Boot, JWT and MySQL.','Connected a Python FastAPI AI service to support repository analysis, review, tests and documentation.','Developed a React workspace for projects and analysis results.']},
{title:'Offline Survival LLM',desc:'An offline-first survival assistance system that combines deterministic rules with retrieved knowledge and a local language model.',tags:['Java','Ollama','TF-IDF','Local LLM'],items:['Implemented deterministic emergency rules and context-aware knowledge retrieval.','Used TF-IDF similarity, metadata and query expansion to rank relevant knowledge.','Integrated a local language model with knowledge-grounded response guardrails.'],link:'https://github.com/Kavinbuck77/offline-survival-llm.git'},
{title:'Xeno AI CRM',desc:'A mini CRM that demonstrates customer management and AI-assisted campaign creation through connected services.',tags:['Java','Spring Boot','React','REST APIs'],items:['Built CRM and channel services with REST endpoints for customers, campaigns and communication receipts.','Designed a campaign studio, dashboard, customer views and analytics in React.','Implemented rule-based campaign suggestions and a simulated delivery workflow.']}
];
const dialog=$('#projectDialog');
function showProject(i){
 const p=details[i];dialog.style.setProperty('--project-accent',['#d5ff47','#78eab8','#c8b4ff'][i]);$('#detailTitle').textContent=p.title;$('#detailDesc').textContent=p.desc;
 $('#detailTags').replaceChildren(...p.tags.map(v=>Object.assign(document.createElement('span'),{textContent:v})));
 $('#detailList').replaceChildren(...p.items.map(v=>Object.assign(document.createElement('li'),{textContent:v})));
 $('#detailLink').hidden=!p.link;$('#detailLink').style.display=p.link?'inline-flex':'none';if(p.link)$('#detailLink').href=p.link;
 dialog.showModal();document.body.style.overflow='hidden'
}
$$('.project').forEach(card=>{
 const idx=Number(card.dataset.project);card.addEventListener('click',()=>showProject(idx));card.addEventListener('keydown',e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showProject(idx)}});
 const art=card.querySelector('.project-art');
 card.addEventListener('pointermove',e=>{if(!motion||e.pointerType==='touch')return;const r=art.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;art.style.transform='perspective(1300px) rotateY('+Math.max(-4,Math.min(4,x*7))+'deg) rotateX('+Math.max(-4,Math.min(4,-y*7))+'deg)'});
 card.addEventListener('pointerleave',()=>art.style.transform='')
});
$('#closeDialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>document.body.style.overflow='');
const canvas=$('#orb'),ctx=canvas.getContext('2d');let w=0,h=0,dpr=1,visible=true,mouse={x:0,y:0},smooth={x:0,y:0};
const vis=new IntersectionObserver(e=>{visible=e[0].isIntersecting});vis.observe(canvas);
function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);if(!motion)draw(0,true)}
new ResizeObserver(resize).observe(canvas);
document.querySelector('.hero').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=canvas.getBoundingClientRect();mouse.x=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.5)));mouse.y=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height*.5)))});
document.querySelector('.hero').addEventListener('pointerleave',()=>{mouse.x=mouse.y=0});
const TAU=Math.PI*2;
const seed=n=>{let v=Math.sin(n*127.1+311.7)*43758.5453123;return v-Math.floor(v)};
const particles=Array.from({length:95},(_,i)=>({a:seed(i*4)*TAU,r:.75+seed(i*4+1)*.45,y:(seed(i*4+2)-.5)*.7,s:.4+seed(i*4+3)*1.3}));
function draw(ms,staticMode=false){
 if(!w||!h||!ctx)return;const t=ms*.001;
 const size=Math.min(w,h)*.365,cx=w*.53,cy=h*.50;
 if(!staticMode){smooth.x+=(mouse.x-smooth.x)*.04;smooth.y+=(mouse.y-smooth.y)*.04}else{smooth.x=smooth.y=0}
 ctx.clearRect(0,0,w,h);
 let glow=ctx.createRadialGradient(cx,cy,size*.14,cx,cy,size*1.35);glow.addColorStop(0,'rgba(159,217,50,.11)');glow.addColorStop(.55,'rgba(124,171,43,.07)');glow.addColorStop(1,'rgba(26,40,15,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 const ax=.61+smooth.y*.23+Math.sin(t*.34)*.08,ay=t*.14+smooth.x*.34,az=-.30+Math.sin(t*.25)*.1;
 function project(x,y,z){let X=x*Math.cos(ay)-z*Math.sin(ay),Z=x*Math.sin(ay)+z*Math.cos(ay),Y=y*Math.cos(ax)-Z*Math.sin(ax);Z=y*Math.sin(ax)+Z*Math.cos(ax);x=X*Math.cos(az)-Y*Math.sin(az);y=X*Math.sin(az)+Y*Math.cos(az);const p=4.5/(4.5-Z);return{x:cx+x*size*p,y:cy+y*size*p,z:Z,p}}
 function point(u,v){let ripple=.07*Math.sin(u*5+t*1.4)+.04*Math.cos(u*3-v*2-t*.7),r=.65+(.24+ripple)*Math.cos(v+u*.65);return project(r*Math.cos(u),(.24+ripple)*Math.sin(v+u*.65),r*Math.sin(u))}
 // A warped torus, woven from hundreds of fine luminous curves.
 const rings=23,steps=112;
 for(let j=0;j<rings;j++){
  const v=j/rings*TAU;let last=point(0,v);
  for(let i=1;i<=steps;i++){
    const p=point(i/steps*TAU,v),d=(p.z+1)/2;
    ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle='rgba('+Math.round(154+d*74)+','+Math.round(205+d*44)+','+Math.round(67+d*57)+','+(.13+d*.46)+')';ctx.lineWidth=.7+d*.65;ctx.stroke();last=p
  }
 }
 for(let i=0;i<76;i++){
  const u=i/76*TAU;let last=point(u,0);
  for(let j=1;j<=rings;j++){
   const p=point(u,j/rings*TAU),d=(p.z+1)/2;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle='rgba(174,229,83,'+(.08+d*.23)+')';ctx.lineWidth=.56;ctx.stroke();last=p
  }
 }
 // Outer orbital trajectories and moving points.
 for(let k=0;k<3;k++){ctx.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU;let R=1.12+k*.065;const p=project(R*Math.cos(a),.38*Math.sin(a+k*1.8),R*Math.sin(a));if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)}ctx.strokeStyle='rgba(190,231,128,'+(.17-k*.035)+')';ctx.lineWidth=.75;ctx.setLineDash(k===1?[4,8]:[]);ctx.stroke();ctx.setLineDash([])}
 for(let i=0;i<particles.length;i++){const q=particles[i],a=q.a+t*(.13+q.s*.047),p=project(q.r*Math.cos(a),q.y+.10*Math.sin(a*3),q.r*Math.sin(a));const alpha=.18+(p.z+1.2)*.28;ctx.beginPath();ctx.arc(p.x,p.y,q.s*p.p*.92,0,TAU);ctx.fillStyle='rgba(223,255,160,'+Math.max(.1,Math.min(.9,alpha))+')';ctx.fill()}
 // A luminous "core" suspended in the open center.
 let core=ctx.createRadialGradient(cx,cy,0,cx,cy,size*.115);core.addColorStop(0,'rgba(226,255,185,.92)');core.addColorStop(.13,'rgba(214,255,121,.65)');core.addColorStop(.3,'rgba(198,255,83,.22)');core.addColorStop(1,'rgba(150,240,64,0)');ctx.fillStyle=core;ctx.fillRect(cx-size*.13,cy-size*.13,size*.26,size*.26);
 ctx.strokeStyle='rgba(219,255,152,.5)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(cx-8,cy);ctx.lineTo(cx+8,cy);ctx.moveTo(cx,cy-8);ctx.lineTo(cx,cy+8);ctx.stroke();
}
let lastFrame=0;
function loop(t){if(motion&&visible&&t-lastFrame>30){draw(t);lastFrame=t}requestAnimationFrame(loop)}
resize();setMotion(motion);intro();requestAnimationFrame(loop);
})();
