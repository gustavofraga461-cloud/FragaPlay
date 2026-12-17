(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=$('gameCanvas'),ctx=canvas.getContext('2d');
let VW=1280;const VH=720,GROUND=590,GRAVITY=.72;
let dpr=1,scaleX=1,scaleY=1,offsetX=0,offsetY=0;
let state='menu',stage=0,deaths=0,frame=0,camera=0,shake=0,toastTimer=0,deathAge=0,jumpPulse=0;
let player,world,keys={left:false,right:false,jump:false,jumpPressed:false},particles=[],floatingText=[],audioCtx=null;
const unlockedKey='fragaplay_unlocked_v2',savedUnlocked=Math.max(1,+(localStorage.getItem(unlockedKey)||1));
let unlocked=savedUnlocked;
const specs=[
{name:'PRIMEIROS PASSOS',length:2600,spikes:[[500,GROUND-26,80],[880,GROUND-26,80],[1450,GROUND-26,90],[2050,GROUND-26,90]],platforms:[[650,470,150],[1120,420,140],[1720,460,150]],trap:'pop'},
{name:'CHÃO DE MENTIRA',length:2750,spikes:[[400,GROUND-26,70],[780,GROUND-26,80],[1190,GROUND-26,90],[1750,GROUND-26,90],[2200,GROUND-26,80]],platforms:[[560,455,130],[980,420,120],[1500,450,130],[1980,410,140]],trap:'fake'},
{name:'SALTO NO ESCURO',length:2900,spikes:[[520,GROUND-26,90],[1100,GROUND-26,90],[1780,GROUND-26,100],[2320,GROUND-26,90]],platforms:[[700,475,130],[990,410,120],[1320,350,120],[1650,410,120],[2040,450,130]],trap:'vanish'},
{name:'PAREDE DE SURPRESAS',length:3000,spikes:[[450,GROUND-26,80],[850,GROUND-26,80],[1380,GROUND-26,90],[1880,GROUND-26,90],[2450,GROUND-26,90]],platforms:[[620,460,140],[1100,410,130],[1600,450,140],[2150,420,140]],trap:'wall'},
{name:'PLATAFORMA INSTÁVEL',length:3150,spikes:[[500,GROUND-26,90],[950,GROUND-26,90],[1450,GROUND-26,90],[1950,GROUND-26,90],[2550,GROUND-26,100]],platforms:[[680,460,130],[1200,410,130],[1700,440,130],[2250,390,130]],trap:'moving'},
{name:'NÃO OLHE PARA CIMA',length:3200,spikes:[[430,GROUND-26,80],[900,GROUND-26,90],[1400,GROUND-26,90],[2000,GROUND-26,100],[2600,GROUND-26,90]],platforms:[[650,450,130],[1120,420,140],[1750,430,130],[2300,400,130]],trap:'ceiling'},
{name:'CAMINHO ERRADO',length:3350,spikes:[[480,GROUND-26,90],[920,GROUND-26,90],[1450,GROUND-26,100],[1980,GROUND-26,100],[2500,GROUND-26,90],[2920,GROUND-26,90]],platforms:[[700,450,130],[1180,400,130],[1660,450,130],[2180,400,130],[2700,440,130]],trap:'fakegoal'},
{name:'A TORRE CAI',length:3450,spikes:[[500,GROUND-26,90],[1000,GROUND-26,90],[1540,GROUND-26,100],[2100,GROUND-26,100],[2700,GROUND-26,100]],platforms:[[700,450,140],[1250,390,140],[1800,430,140],[2350,380,140],[2850,430,140]],trap:'crusher'},
{name:'ÚLTIMA CHANCE',length:3600,spikes:[[420,GROUND-26,80],[850,GROUND-26,90],[1300,GROUND-26,90],[1800,GROUND-26,100],[2300,GROUND-26,100],[2850,GROUND-26,100]],platforms:[[620,460,130],[1050,410,130],[1530,370,130],[2050,430,130],[2550,390,130],[3100,430,130]],trap:'combo'},
{name:'FRAGA FINAL',length:3900,spikes:[[480,GROUND-26,90],[920,GROUND-26,90],[1400,GROUND-26,100],[1900,GROUND-26,100],[2450,GROUND-26,100],[3000,GROUND-26,110],[3500,GROUND-26,100]],platforms:[[700,460,130],[1150,410,130],[1650,360,130],[2150,420,130],[2700,380,130],[3250,430,130]],trap:'finale'}
];
function resize(){
 const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 const s=h/720;scaleX=scaleY=s;
 VW=w/s;offsetX=0;offsetY=0;
 // Expand the logical camera viewport to the phone's real landscape aspect ratio.
 ctx.setTransform(dpr*s,0,0,dpr*s,0,0);
 if(player) camera=Math.max(0,Math.min(world.length-VW,player.x-VW*.35));
}
addEventListener('resize',resize);resize();
function sound(freq=440,duration=.07,type='square',vol=.035){try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');toastTimer=85}
function setScreen(name){['menuScreen','levelScreen','pauseScreen','resultScreen'].forEach(id=>$(id).classList.toggle('hidden',id!==name));$('gameHud').classList.toggle('hidden',name!=='game');$('touchControls').classList.toggle('hidden',name!=='game')}
function loadStage(n){stage=n;const s=specs[n];world={length:s.length,platforms:s.platforms.map((p,i)=>({x:p[0],y:p[1],w:p[2],h:22,type:'stone',id:i})),spikes:s.spikes.map(p=>({x:p[0],y:p[1],w:p[2],h:26,active:true})),trap:s.trap,triggered:false,trapObjects:[],exit:{x:s.length-130,y:GROUND-104,w:62,h:104},checkpoint:{x:Math.floor(s.length*.52),active:false},fakeFloor:null,moving:null,crusher:null,saw:null,laser:null};
 if(n===2||n===8||n===9)world.saw={x:980,y:GROUND-125,w:50,h:50,origin:980,range:150};
 if(n===5||n===7||n===9)world.laser={x:1250,y:GROUND-145,w:145,h:7,active:false};player={x:75,y:GROUND-66,w:40,h:58,vx:0,vy:0,onGround:false,dead:false,spawnX:75,spawnY:GROUND-66,face:1,anim:0,coyote:0,jumpBuffer:0};camera=0;particles=[];frame=0;$('levelName').textContent=`FASE ${String(n+1).padStart(2,'0')}  /  ${s.name}`;$('deathCount').textContent=deaths;$('progressBar').style.width='0%';state='game';setScreen('game');}
function startGame(n=0){deaths=0;loadStage(n);sound(520,.12,'triangle')}
function die(){
 if(player.dead||state!=='game')return;
 player.dead=true;deathAge=0;deaths++;$('deathCount').textContent=deaths;
 player.vx=0;player.vy=-5;shake=18;sound(115,.32,'sawtooth',.05);
 for(let i=0;i<54;i++){
   const a=Math.PI*2*i/54,sp=2+Math.random()*8;
   particles.push({x:player.x+20,y:player.y+28,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,life:42+Math.random()*20,color:i%3?'#ffc83d':'#ff6576',size:3+Math.random()*6});
 }
 floatingText.push({x:player.x+20,y:player.y-18,text:'BOOM!',color:'#ffdb75',life:38});
}
function win(){if(state!=='game')return;state='result';sound(760,.2,'triangle');setTimeout(()=>{if(state!=='result')return;const last=stage===specs.length-1;$('resultTitle').textContent=last?'VOCÊ ZEROU!':'FASE CONCLUÍDA!';$('resultText').textContent=last?'Você venceu o FragaPlay. Isso é coisa de lenda.':'Você sobreviveu. A próxima fase não terá piedade.';$('resultDeaths').textContent=deaths;$('resultStage').textContent=String(stage+1).padStart(2,'0')+'/10';$('nextBtn').textContent=last?'JOGAR NOVAMENTE  ▶':'PRÓXIMA FASE  ▶';setScreen('resultScreen');if(!last){unlocked=Math.max(unlocked,stage+2);localStorage.setItem(unlockedKey,unlocked)}},250)}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function roundRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBackground(){let g=ctx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#14243d');g.addColorStop(.55,'#263e5b');g.addColorStop(1,'#101b2e');ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 // distant layered mountains
 for(let layer=0;layer<3;layer++){ctx.beginPath();ctx.moveTo(0,VH);for(let x=-80;x<=VW+100;x+=100){let y=310+layer*65+Math.sin((x+camera*(.08+layer*.06))*.009+layer)*38+(Math.sin(x*.023)*20);ctx.lineTo(x,y)}ctx.lineTo(VW,VH);ctx.closePath();ctx.fillStyle=['#233956','#1a304b','#14263e'][layer];ctx.fill()}
 for(let i=0;i<70;i++){let x=((i*197-camera*.12)%1400+1400)%1400,y=35+(i*83)%280;rect(x,y,2+(i%3),2+(i%2),'#91a8c8'+(i%2?'88':'55'))}
 // distant city silhouettes
 for(let i=0;i<22;i++){let x=((i*103-camera*.2)%1400+1400)%1400;let h=45+(i*47)%110;rect(x,500-h,45,h,'#101f34');for(let wy=510-h+12;wy<490;wy+=18)for(let wx=x+8;wx<x+38;wx+=14)rect(wx,wy,4,5,'#e7b95633')}
}
function drawWorld(){ctx.save();ctx.translate(-camera,0);
 // ground
 rect(0,GROUND,world.length,130,'#293b50');rect(0,GROUND,world.length,10,'#71869a');rect(0,GROUND+10,world.length,7,'#182a40');
 for(let x=0;x<world.length;x+=64){rect(x,GROUND+24,2,90,'#40536a');rect(x+22,GROUND+50,16,3,'#40536a')}
 // platforms
 world.platforms.forEach(p=>{roundRect(p.x,p.y,p.w,p.h,5,'#657d94');rect(p.x,p.y,p.w,5,'#c1d0dc');rect(p.x+8,p.y+9,p.w-16,3,'#435970')});
 // spike strips
 world.spikes.forEach(s=>{if(!s.active)return;for(let x=s.x;x<s.x+s.w;x+=22){ctx.beginPath();ctx.moveTo(x,s.y+s.h);ctx.lineTo(x+11,s.y);ctx.lineTo(x+22,s.y+s.h);ctx.closePath();ctx.fillStyle='#f25d72';ctx.fill();ctx.strokeStyle='#ffb0b8';ctx.lineWidth=2;ctx.stroke()}});
 // trap render
 const t=world.trapObjects;
 t.forEach(o=>{if(o.kind==='pop'&&o.active){for(let x=o.x;x<o.x+o.w;x+=22){ctx.beginPath();ctx.moveTo(x,o.y+25);ctx.lineTo(x+11,o.y);ctx.lineTo(x+22,o.y+25);ctx.fillStyle='#ff526b';ctx.fill()}}if(o.kind==='fall')drawCrusher(o);if(o.kind==='fake')roundRect(o.x,o.y,o.w,o.h,3,o.active?'#ec6374':'#8296a9');if(o.kind==='laser'){rect(o.x,o.y,o.w,5,'#ff526b');rect(o.x,o.y-5,o.w,15,'#ff526b33')}});
 if(world.moving){let m=world.moving;roundRect(m.x,m.y,m.w,m.h,5,'#e9b94d');rect(m.x,m.y,m.w,4,'#fff0a4')}
 if(world.crusher)drawCrusher(world.crusher);
 if(world.saw){ctx.save();ctx.translate(world.saw.x+world.saw.w/2,world.saw.y+world.saw.h/2);ctx.rotate(frame*.13);ctx.beginPath();for(let i=0;i<16;i++){let a=i*Math.PI/8,r=i%2?13:25;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fillStyle='#dce6f3';ctx.fill();ctx.restore()}
 if(world.laser&&world.laser.active){rect(world.laser.x,world.laser.y,world.laser.w,7,'#ff4968');ctx.fillStyle='#ff496866';ctx.fillRect(world.laser.x,world.laser.y-8,world.laser.w,23)}
 // checkpoint
 if(world.checkpoint.x){rect(world.checkpoint.x,GROUND-105,5,105,'#b7c5d7');roundRect(world.checkpoint.x+5,GROUND-104,38,24,4,world.checkpoint.active?'#ffc83d':'#74869b');ctx.fillStyle='#172238';ctx.font='bold 12px Inter';ctx.fillText('F',world.checkpoint.x+18,GROUND-87)}
 // exit portal
 const ex=world.exit;ctx.save();ctx.shadowColor='#ffca43';ctx.shadowBlur=24;roundRect(ex.x,ex.y,ex.w,ex.h,24,'#ffca43');ctx.shadowBlur=0;roundRect(ex.x+8,ex.y+8,ex.w-16,ex.h-8,20,'#1b2c46');ctx.beginPath();ctx.ellipse(ex.x+ex.w/2,ex.y+48,12,28,0,0,Math.PI*2);ctx.fillStyle='#ffdf76';ctx.fill();ctx.restore();
 drawPlayer();
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/35);rect(p.x,p.y,p.size,p.size,p.color);ctx.globalAlpha=1});
 floatingText.forEach(t=>{ctx.font='900 18px Inter';ctx.textAlign='center';ctx.fillStyle=t.color;ctx.fillText(t.text,t.x,t.y)});
 ctx.restore()}
function drawCrusher(o){roundRect(o.x,o.y,o.w,o.h,6,'#9baabd');rect(o.x,o.y,o.w,7,'#e5edf3');for(let x=o.x+10;x<o.x+o.w-8;x+=22){ctx.beginPath();ctx.moveTo(x,o.y+o.h);ctx.lineTo(x+9,o.y+o.h+13);ctx.lineTo(x+18,o.y+o.h);ctx.fillStyle='#71849a';ctx.fill()}}
function drawPlayer(){
 let p=player,x=p.x,y=p.y;ctx.save();
 const dying=p.dead,da=deathAge;
 const bodyAlpha=dying?Math.max(0,1-da/42):1;ctx.globalAlpha=bodyAlpha;
 ctx.translate(x+p.w/2,y+p.h/2);
 if(dying)ctx.rotate(da*.22);
 ctx.scale(p.face,1);
 const airborne=!p.onGround&&!dying;
 const stretch=airborne?Math.min(.18,Math.abs(p.vy)*.012):0;
 ctx.scale(1-stretch*.35,1+stretch);
 let bob=p.onGround?Math.sin(p.anim*.22)*2:0;
 if(airborne)bob=-2;
 if(p.landSquash>0)ctx.scale(1+.07*(p.landSquash/7),1-.12*(p.landSquash/7));
 ctx.translate(0,bob);
 // shadow
 ctx.globalAlpha=bodyAlpha*.25;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,p.h/2+5,22,5,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=bodyAlpha;
 // legs
 if(airborne){
   roundRect(-17,9,12,15,4,'#26364c');roundRect(5,8,12,15,4,'#26364c');
   roundRect(-21,20,15,7,3,'#f3b83e');roundRect(7,19,16,7,3,'#f3b83e');
 }else{
   roundRect(-14,12,11,17,4,'#26364c');roundRect(3,12,11,17,4,'#26364c');
   roundRect(-17,25,15,7,3,'#f3b83e');roundRect(2,25,17,7,3,'#f3b83e');
 }
 // body
 roundRect(-19,-25,38,42,10,'#ffc83d');roundRect(-16,-22,32,35,8,'#ffdc75');rect(-17,3,34,7,'#eaa82c');
 // face
 roundRect(-12,-13,24,17,5,'#19263b');rect(-8,-9,5,7,'#fff');rect(4,-9,5,7,'#fff');rect(-7,-8,3,5,'#19263b');rect(5,-8,3,5,'#19263b');
 ctx.restore()}
function draw(){ctx.clearRect(0,0,VW,VH);ctx.save();if(shake>0){ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.82}drawBackground();if(world)drawWorld();ctx.restore()}
function triggerTrap(){if(world.triggered)return;world.triggered=true;const x=player.x+260;switch(world.trap){
 case'pop':world.trapObjects.push({kind:'pop',x,y:GROUND,w:80,active:false,delay:22});break;
 case'fake':world.trapObjects.push({kind:'fake',x:player.x+250,y:GROUND-18,w:100,h:18,active:false,delay:18});break;
 case'vanish':world.platforms.forEach(p=>{if(p.x>player.x+130&&p.x<player.x+700)p.vanishAt=frame+55});break;
 case'wall':world.trapObjects.push({kind:'fall',x:player.x+330,y:-190,w:90,h:190,active:true,vy:0});break;
 case'moving':world.moving={x:player.x+300,y:430,w:125,h:20,origin:player.x+300,phase:0};break;
 case'ceiling':world.crusher={x:player.x+330,y:60,w:170,h:34,active:true,vy:0};break;
 case'fakegoal':world.trapObjects.push({kind:'fake',x:world.exit.x-40,y:GROUND-18,w:90,h:18,active:false,delay:15});break;
 case'crusher':world.crusher={x:player.x+320,y:40,w:150,h:34,active:true,vy:0};break;
 case'combo':world.trapObjects.push({kind:'pop',x:player.x+250,y:GROUND,w:90,active:false,delay:24});world.moving={x:player.x+430,y:430,w:110,h:20,origin:player.x+430,phase:0};break;
 case'finale':world.crusher={x:player.x+360,y:25,w:180,h:36,active:true,vy:0};world.trapObjects.push({kind:'pop',x:player.x+220,y:GROUND,w:100,active:false,delay:35});break;
}}
function update(){
 if(state!=='game'||!player)return;
 frame++;
 if(player.dead){
   deathAge++;player.x+=player.vx;player.y+=player.vy;player.vy+=.48;
   particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.22;p.vx*=.985;p.life--});
   particles=particles.filter(p=>p.life>0);
   floatingText.forEach(t=>{t.y-=.9;t.life--});floatingText=floatingText.filter(t=>t.life>0);
   shake*=.88;draw();
   if(deathAge>46){
     const spawn=world.checkpoint.active?world.checkpoint.x:75;
     loadStage(stage);player.x=spawn;player.spawnX=spawn;
     if(spawn>75){world.checkpoint.active=true;toast('CHECKPOINT!')}
   }
   return;
 }
 player.anim++;
 // Direction can change instantly in the air; gradual acceleration avoids harsh snapping.
 const target=(keys.right?1:0)-(keys.left?1:0);
 const accel=player.onGround?.95:.58;
 if(target)player.vx+=(target*5.7-player.vx)*accel;
 else player.vx*=player.onGround?.72:.96;
 if(Math.abs(player.vx)<.12)player.vx=0;
 if(target)player.face=target;
 // Buffered, edge-triggered jump with coyote time. A tap is never lost between frames.
 if(keys.jumpPressed){player.jumpBuffer=12;keys.jumpPressed=false;}
 if(player.jumpBuffer>0)player.jumpBuffer--;
 if(player.onGround)player.coyote=10;else player.coyote=Math.max(0,player.coyote-1);
 if(player.jumpBuffer>0&&player.coyote>0){
   player.vy=-16.8;player.onGround=false;player.coyote=0;player.jumpBuffer=0;
   player.jumpAnim=1;jumpPulse=12;sound(420,.11,'square',.03);
   for(let i=0;i<10;i++)particles.push({x:player.x+20,y:player.y+player.h-3,vx:(Math.random()-.5)*4,vy:Math.random()*-3,life:18,color:'#d7e7ff',size:2+Math.random()*3});
 }
 if(keys.jump&&player.vy< -5)player.vy-=.18; // variable-height jump while held
 player.vy=Math.min(17,player.vy+GRAVITY);
 const oldBottom=player.y+player.h,oldY=player.y;
 player.x=Math.max(0,Math.min(world.length-player.w,player.x+player.vx));player.y+=player.vy;player.onGround=false;
 const solids=[{x:0,y:GROUND,w:world.length,h:160},...world.platforms.filter(p=>!p.vanishAt||frame<p.vanishAt)];
 solids.forEach(p=>{
   if(player.vy>=0&&player.x+player.w>p.x&&player.x<p.x+p.w&&oldBottom<=p.y+18&&player.y+player.h>=p.y-1){
     player.y=p.y-player.h;player.vy=0;player.onGround=true;
   }
 });
 if(world.moving){
   let m=world.moving;m.phase+=.035;m.x=m.origin+Math.sin(m.phase)*105;
   if(player.vy>=0&&player.x+player.w>m.x&&player.x<m.x+m.w&&oldBottom<=m.y+15&&player.y+player.h>=m.y){
     player.y=m.y-player.h;player.vy=0;player.onGround=true;
   }
 }
 if(player.onGround&&oldY<player.y)player.landSquash=7;
 if(player.landSquash>0)player.landSquash--;
 if(jumpPulse>0)jumpPulse--;
 if(player.x>world.length*.17)triggerTrap();
 world.platforms.forEach(p=>{if(p.vanishAt&&frame>p.vanishAt+30)p.gone=true});
 world.platforms=world.platforms.filter(p=>!p.gone);
 world.trapObjects.forEach(o=>{
   if(o.delay>0)o.delay--;else o.active=true;
   if(o.kind==='pop'&&o.active)o.y=Math.max(GROUND-26,o.y-5);
   if(o.kind==='fall'&&o.active){o.vy=Math.min(15,o.vy+.8);o.y+=o.vy}
   if(o.kind==='fake'&&o.active&&player.x+player.w>o.x&&player.x<o.x+o.w)o.y+=8;
 });
 if(world.crusher&&world.crusher.active){world.crusher.vy=Math.min(17,world.crusher.vy+.7);world.crusher.y+=world.crusher.vy}
 // Extra stage-specific moving hazards.
 if(world.saw){world.saw.x=world.saw.origin+Math.sin(frame*.055)*world.saw.range}
 if(world.laser){world.laser.active=(Math.floor(frame/52)%2)===0}
 const hazards=[...world.spikes.filter(s=>s.active),...world.trapObjects.filter(o=>o.active&&o.kind!=='fake'),...(world.crusher&&world.crusher.active?[world.crusher]:[]),...(world.saw?[world.saw]:[]),...(world.laser&&world.laser.active?[world.laser]:[])];
 if(hazards.some(h=>player.x+player.w-7>h.x+4&&player.x+7<h.x+h.w-4&&player.y+player.h>h.y+5&&player.y<h.y+h.h+10))die();
 if(player.y>VH+80)die();
 if(!world.checkpoint.active&&player.x>world.checkpoint.x){world.checkpoint.active=true;player.spawnX=world.checkpoint.x+15;player.spawnY=GROUND-player.h;toast('CHECKPOINT ATIVADO');sound(620,.15,'triangle')}
 if(player.x+player.w>world.exit.x+8&&player.y+player.h>world.exit.y){if(world.trap==='fakegoal'&&!world.trapObjects.some(o=>o.active)){triggerTrap();die()}else win()}
 camera=Math.max(0,Math.min(world.length-VW,player.x-VW*.35));
 $('progressBar').style.width=Math.min(100,player.x/world.length*100)+'%';
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.life--});
 particles=particles.filter(p=>p.life>0);
 floatingText.forEach(t=>{t.y-=.7;t.life--});floatingText=floatingText.filter(t=>t.life>0);
 if(toastTimer>0&&!--toastTimer)$('toast').classList.remove('show');
 if(shake>0)shake*=.9;
 draw();
}
function loop(){if(state==='game')update();else draw();requestAnimationFrame(loop)}
function buildLevelButtons(){const grid=$('levelGrid');grid.innerHTML='';specs.forEach((s,i)=>{let b=document.createElement('button');b.className='levelTile '+(i+1<=unlocked?'':'locked')+(i+1===stage+1?' current':'')+(i+1<unlocked?' done':'');b.innerHTML=`${String(i+1).padStart(2,'0')}<small>${i+1<=unlocked?(i+1<unlocked?'✓ CONCLUÍDA':'DISPONÍVEL'):'🔒 BLOQUEADA'}</small>`;b.disabled=i+1>unlocked;b.onclick=()=>{sound(500,.06);loadStage(i)};grid.appendChild(b)})}
function showMenu(){state='menu';setScreen('menuScreen')}
$('playBtn').onclick=()=>startGame(0);$('levelsBtn').onclick=()=>{buildLevelButtons();state='levels';setScreen('levelScreen')};$('levelBack').onclick=showMenu;
$('pauseBtn').onclick=()=>{if(state==='game'){state='pause';setScreen('pauseScreen')}};
$('resumeBtn').onclick=()=>{state='game';setScreen('game')};
$('restartBtn').onclick=()=>loadStage(stage);$('pauseHomeBtn').onclick=showMenu;$('resultHomeBtn').onclick=showMenu;
$('nextBtn').onclick=()=>{if(stage===specs.length-1)startGame(0);else loadStage(stage+1)};
// One continuous left-side touch surface: slide horizontally to reverse direction
// without lifting the thumb. Separate jump control on the right.
const movePad=$('moveCluster');
let movePointer=null,moveOrigin=0;
function setMoveFromX(x){
 const r=movePad.getBoundingClientRect(),mid=r.left+r.width/2;
 const delta=x-mid;
 keys.left=delta< -8;keys.right=delta>8;
 movePad.classList.toggle('leftActive',keys.left);
 movePad.classList.toggle('rightActive',keys.right);
}
movePad.addEventListener('pointerdown',e=>{
 e.preventDefault();movePointer=e.pointerId;movePad.setPointerCapture(e.pointerId);
 setMoveFromX(e.clientX);
});
movePad.addEventListener('pointermove',e=>{if(e.pointerId===movePointer){e.preventDefault();setMoveFromX(e.clientX)}});
function clearMove(e){if(movePointer===null||(e&&e.pointerId!==movePointer))return;movePointer=null;keys.left=false;keys.right=false;movePad.classList.remove('leftActive','rightActive')}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>movePad.addEventListener(ev,clearMove));
const jumpBtn=$('jumpBtn');
function beginJump(e){
 if(e) e.preventDefault();
 if(state!=='game'||!player||player.dead)return;

 // PULO DIRETO: funciona mesmo com pequenas falhas de contato do chão.
 const grounded = player.onGround ||
                  player.y + player.h >= GROUND - 18 ||
                  player.coyote > 0;

 if(grounded){
   player.vy = -18;
   player.onGround = false;
   player.coyote = 0;
   player.jumpBuffer = 0;
   keys.jumpPressed = false;
   keys.jump = true;
   jumpPulse = 14;
   sound(420,.11,'square',.04);

   for(let i=0;i<12;i++){
     particles.push({
       x:player.x+20,
       y:player.y+player.h-3,
       vx:(Math.random()-.5)*5,
       vy:-Math.random()*4,
       life:22,
       color:'#d7e7ff',
       size:3+Math.random()*3
     });
   }
 }
 jumpBtn.classList.add('pressed');
}
jumpBtn.addEventListener('pointerdown',beginJump,{passive:false});
// Touch fallback for Android WebViews/devices that deliver touch but miss pointer events.
jumpBtn.addEventListener('touchstart',e=>{beginJump(e);},{passive:false});
function releaseJump(e){keys.jump=false;jumpBtn.classList.remove('pressed')}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>jumpBtn.addEventListener(ev,releaseJump));
['touchend','touchcancel'].forEach(ev=>jumpBtn.addEventListener(ev,releaseJump,{passive:true}));
addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=true;if(['ArrowRight','d','D'].includes(e.key))keys.right=true;if([' ','ArrowUp','w','W'].includes(e.key)){if(!keys.jump){keys.jumpPressed=true;if(player)player.jumpBuffer=18;}keys.jump=true;e.preventDefault()}if(e.key==='Escape'&&state==='game')$('pauseBtn').click()});
addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=false;if(['ArrowRight','d','D'].includes(e.key))keys.right=false;if([' ','ArrowUp','w','W'].includes(e.key))keys.jump=false});
document.addEventListener('contextmenu',e=>e.preventDefault());
showMenu();loop();
})();