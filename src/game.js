const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W=960,H=540,started=false,paused=false,ended=false;
const keys={},player={x:120,y:410,vx:0,vy:0,running:false};
let awake=0,film=100,rec=false,recTime=0,score=0,evidence=0,noise=0,flash=0;
const zones=[{x:290,y:330,w:90,h:76,label:'02'},{x:535,y:185,w:95,h:70,label:'03'},{x:760,y:350,w:90,h:78,label:'04'}];
const resident={x:640,y:285,phase:0};
const seen=new Set();
function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
addEventListener('keydown',e=>{keys[e.key.toLower]=true;if(e.key.toLowerCase()=='e')toggleRec();if(e.key.toLowerCase()=='r')exit();if(e.key.toLowerCase()==='escape'&&started&&!ended)togglePause()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toggleRec(){if(!started||paused||ended)return;rec=!rec;if(rec)flash=.12;else if(recTime>0){} }
function togglePause(){paused=!paused;document.getElementById('pause').style.display=paused?'grid':'none'}
function exit(){if(!started||ended)return;if(evidence>=2)finish(true);else finish(false,'FOTO INSUFFICIENTI','Hai lasciato troppe poche tracce.');}
function finish(success,title,text){ended=true;rec=false;document.getElementById('ending').style.display='grid';document.getElementById('endTag').textContent=success?'SEGNALE COMPLETATO':'SEGNale perso';document.getElementById('endTitle').textContent=title||'MORNING CHECK';document.getElementById('endText').textContent=text||(success?'Hai raccolto '+evidence+' tracce e ottenuto '+score+' punti.':'La coinquilina ti ha trovato nel corridoio.');}
function drawRoom(){const S=Math.min(innerWidth/960,innerHeight/540),ox=(innerWidth-960*S)/2,oy=(innerHeight-540*S)/2;ctx.save();ctx.translate(ox,oy);ctx.scale(S,S);
ctx.fillStyle='#090d0c';ctx.fillRect(0,0,960,540);
// corridor + doors
ctx.fillStyle='#151a17';ctx.fillRect(0,60,960,420);ctx.fillStyle='#1d2420';ctx.fillRect(0,75,960,12);ctx.fillStyle='#0d1210';ctx.fillRect(0,478,960,62);
for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#111713':'#0e1310';ctx.fillRect(i*80,480,80,60)}
// door frames
ctx.fillStyle='#202925';ctx.fillRect(210,138,160,312);ctx.fillRect(430,138,170,312);ctx.fillRect(700,138,160,312);
ctx.fillStyle='#0c100e';ctx.fillRect(225,153,130,297);ctx.fillRect(445,153,140,297);ctx.fillRect(715,153,130,297);
ctx.fillStyle='#39443d';ctx.fillRect(218,147,8,303);ctx.fillRect(362,147,8,303);ctx.fillRect(438,147,8,303);ctx.fillRect(584,147,8,303);ctx.fillRect(708,147,8,303);ctx.fillRect(845,147,8,303);
// apartment labels
ctx.fillStyle='#738076';ctx.font='12px monospace';ctx.fillText('02',270,140);ctx.fillText('03',506,140);ctx.fillText('04',774,140);
// zones
zones.forEach((z,i)=>{ctx.fillStyle=seen.has(i)?'rgba(118,147,112,.12)':'rgba(190,205,184,.06)';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeStyle=seen.has(i)?'#718b71':'#3d4a42';ctx.setLineDash([4,5]);ctx.strokeRect(z.x,z.y,z.w,z.h);ctx.setLineDash([]);if(!seen.has(i)){ctx.fillStyle='#b9c8b4';ctx.font='10px monospace';ctx.fillText('REC POINT',z.x+8,z.y-8)}});
// sleeping silhouette in room 03
ctx.fillStyle='#0a0d0b';ctx.fillRect(500,245,120,85);ctx.fillStyle='#536057';ctx.fillRect(594,264,18,18);ctx.fillRect(574,282,48,34);ctx.fillStyle='#2f3833';ctx.fillRect(552,286,65,11);
// player
ctx.fillStyle='#0a0b0a';ctx.fillRect(player.x-10,player.y-20,24,38);ctx.fillStyle='#647b69';ctx.fillRect(player.x-7,player.y-23,18,10);ctx.fillStyle='#202923';ctx.fillRect(player.x-13,player.y+12,10,20);ctx.fillRect(player.x+6,player.y+12,10,20);
// camera
ctx.translate(player.x+14,player.y-8);ctx.fillStyle='#a7b7a2';ctx.fillRect(0,0,22,11);ctx.fillStyle='#090b0a';ctx.fillRect(18,-3,5,17);ctx.translate(-player.x-14,-player.y+8);
// light cone
if(rec){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(205,220,175,.07)';ctx.beginPath();ctx.moveTo(player.x+25,player.y);ctx.lineTo(player.x+200,player.y-95);ctx.lineTo(player.x+200,player.y+95);ctx.closePath();ctx.fill();ctx.globalCompositeOperation='source-over'}
// scanlines
ctx.fillStyle='rgba(220,255,220,.025)';for(let y=0;y<540;y+=4)ctx.fillRect(0,y,960,1);
if(flash>0){ctx.fillStyle='rgba(245,255,235,.12)';ctx.fillRect(0,0,960,540)}
ctx.restore();}
function update(dt){if(!started||paused||ended)return;const run=(keys.shift||touchRun)&&film>2;player.running=run;const sp=run?150:82;let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(touchDx||touchDy){dx=touchDx;dy=touchDy}const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;player.vx=dx*sp;player.vy=dy*sp;player.x=Math.max(35,Math.min(925,player.x+player.vx*dt));player.y=Math.max(105,Math.min(450,player.y+player.vy*dt));if(run&&Math.hypot(player.vx,player.vy))noise=Math.min(1,noise+dt*.35);else noise=Math.max(0,noise-dt*.45);
if(rec){film=Math.max(0,film-dt*3.2);recTime+=dt;let inZone=false;zones.forEach((z,i)=>{if(player.x>z.x&&player.x<z.x+z.w&&player.y>z.y&&player.y<z.y+z.h){inZone=true;awake+=dt*(0.7-noise*.25);if(!seen.has(i)&&recTime%1<dt){seen.add(i);evidence++;score+=100;flash=.25}}});if(!inZone)awake+=dt*.08;if(film<=0)rec=false}else awake=Math.max(0,awake-dt*.12);flash=Math.max(0,flash-dt);document.getElementById('awake').style.width=Math.min(100,awake*18)+'%';document.getElementById('recTime').textContent='00:'+String(Math.floor(recTime)).padStart(2,'0');document.getElementById('film').textContent=Math.ceil(film)+'%';if(awake>=100)finish(false,'TROVATO','Il rumore ha svegliato la coinquilina.');}
let touchDx=0,touchDy=0,touchRun=false;
function loop(t){const dt=Math.min(.033,(t-(loop.last||t))/1000);loop.last=t;update(dt);drawRoom();requestAnimationFrame(loop)}requestAnimationFrame(loop);
document.getElementById('start').onclick=()=>{document.getElementById('intro').style.display='none';started=true};document.getElementById('resume').onclick=togglePause;document.getElementById('again').onclick=()=>location.reload();
// touch joystick
const pad=document.getElementById('pad'),stick=document.getElementById('stick');let pid=null;pad.addEventListener('pointerdown',e=>{pid=e.pointerId;pad.setPointerCapture(pid)});pad.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const r=pad.getBoundingRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=38;if(l>m){dx*=m/l;dy*=m/l}touchDx=dx/m;touchDy=dy/m;stick.style.transform=`translate(${dx}px,${dy}px)`});pad.addEventListener('pointerup',()=>{pid=null;touchDx=touchDy=0;stick.style.transform='' });
document.getElementById('record').onpointerdown=e=>{e.prevent;toggleRec()};document.getElementById('run').onpointerdown=()=>touchRun=true;document.getElementById('run').onpointerup=()=>touchRun=false;
