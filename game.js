(()=>{
const c=document.getElementById('game'),ctx=c.getContext('2d');
const $=id=>document.getElementById(id);
let W=960,H=540,scale=1,level=0,deaths=0,running=false,paused=false,frame=0,keys={},camera=0;
const player={x:70,y:390,w:28,h:38,vx:0,vy:0,on:false,spawnX:70,spawnY:390};
let platforms=[],spikes=[],traps=[],goal=null,checkpoint=null,particles=[];
const levels=[
{ name:'Boas-vindas?',ground:[0,960],plats:[[210,410,120],[410,350,100],[610,410,120]],sp:[[350,488,60],[540,488,60]],trap:'drop',goal:870 },
{ name:'O chão mente',ground:[0,960],plats:[[170,420,100],[350,370,100],[540,420,110],[730,360,100]],sp:[[280,488,65],[470,488,65],[660,488,65]],trap:'fake',goal:875},
{ name:'Cuidado com o teto',ground:[0,960],plats:[[170,420,120],[390,390,110],[610,350,110]],sp:[[300,488,70],[520,488,70],[760,488,70]],trap:'ceiling',goal:875},
{ name:'Plataformas nervosas',ground:[0,960],plats:[[160,420,100],[340,360,100],[520,420,100],[700,350,100]],sp:[[270,488,70],[450,488,70],[630,488,70]],trap:'move',goal:875},
{ name:'A última pegadinha',ground:[0,960],plats:[[180,410,100],[380,340,100],[580,410,100],[760,340,90]],sp:[[290,488,70],[490,488,70],[690,488,70]],trap:'fakegoal',goal:875}
];
function resize(){const dpr=Math.min(devicePixelRatio||1,2);W=960;H=540;c.width=W*dpr;c.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
function build(){const l=levels[level];platforms=[{x:0,y:500,w:960,h:40,kind:'ground'},...l.plats.map(p=>({x:p[0],y:p[1],w:p[2],h:18,kind:'platform'}))];spikes=l.sp.map(p=>({x:p[0],y:p[1],w:p[2],h:12,active:true}));traps=[];if(l.trap==='drop')traps.push({x:290,y:0,w:55,h:500,kind:'drop',trigger:240,active:false});if(l.trap==='fake')traps.push({x:410,y:350,w:100,h:18,kind:'fake',active:false});if(l.trap==='ceiling')traps.push({x:500,y:0,w:130,h:22,kind:'ceiling',active:false});if(l.trap==='move')traps.push({x:410,y:280,w:90,h:18,kind:'move',active:true});if(l.trap==='fakegoal')traps.push({x:830,y:440,w:50,h:60,kind:'fakegoal',active:false});goal={x:l.goal,y:430,w:32,h:70};checkpoint=null;player.x=70;player.y=440;player.vx=player.vy=0;player.spawnX=70;player.spawnY=440;camera=0;$('stage').textContent=`FASE ${level+1} • ${l.name.toUpperCase()}`;$('deaths').textContent='☠ '+deaths}
function die(){deaths++;$('deaths').textContent='☠ '+deaths;for(let i=0;i<12;i++)particles.push({x:player.x+14,y:player.y+18,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,life:25});player.x=player.spawnX;player.y=player.spawnY;player.vx=player.vy=0;traps.forEach(t=>{if(t.kind!=='move')t.active=false});}
function next(){level++;if(level>=levels.length){running=false;$('menuTitle').textContent='VOCÊ VENCEU!';$('menuText').textContent=`Você venceu as ${levels.length} fases com ${deaths} mortes. Quer tentar novamente?`;$('menu').classList.remove('hidden');$('play').textContent='JOGAR DE NOVO';level=0;}else build()}
function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function draw(){ctx.clearRect(0,0,W,H);let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#182642');g.addColorStop(1,'#263a55');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
for(let i=0;i<35;i++){let x=(i*137-camera*.25)%1050;if(x<0)x+=1050;rect(x,70+(i*71)%300,3,3,'#7187a8')}
ctx.save();ctx.translate(-camera,0);
platforms.forEach(p=>{rect(p.x,p.y,p.w,p.h,p.kind==='ground'?'#5a6680':'#9aa9bd');rect(p.x,p.y,p.w,5,'#dce6f2')});
spikes.forEach(s=>{if(!s.active)return;ctx.fillStyle='#ff5364';for(let x=s.x;x<s.x+s.w;x+=16){ctx.beginPath();ctx.moveTo(x,s.y+s.h);ctx.lineTo(x+8,s.y);ctx.lineTo(x+16,s.y+s.h);ctx.fill()}});
traps.forEach(t=>{if(t.kind==='drop'&&t.active)rect(t.x,t.y,t.w,t.h,'#ff5364');if(t.kind==='fake')rect(t.x,t.y,t.w,t.h,t.active?'#ff5364':'#9aa9bd');if(t.kind==='ceiling'&&t.active)rect(t.x,t.y,t.w,40,'#ff5364');if(t.kind==='move')rect(t.x+Math.sin(frame/35)*70,t.y,t.w,t.h,'#ffcc38');if(t.kind==='fakegoal')rect(t.x,t.y,t.w,t.h,'#ff5364')});
rect(goal.x,goal.y,goal.w,goal.h,'#ffcc38');rect(goal.x+8,goal.y+8,16,54,'#fff1a8');
rect(player.x,player.y,player.w,player.h,'#ffcc38');rect(player.x+5,player.y+8,6,6,'#172033');rect(player.x+18,player.y+8,6,6,'#172033');rect(player.x+7,player.y+27,14,5,'#172033');
particles.forEach(p=>rect(p.x,p.y,4,4,'#ffcc38'));ctx.restore();
}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function update(){if(!running||paused)return;frame++;const l=levels[level];let left=keys.left,right=keys.right,jump=keys.jump;
player.vx=(right?3.7:0)-(left?3.7:0);if(jump&&player.on){player.vy=-11.5;player.on=false}
player.vy=Math.min(player.vy+.55,13);let oldY=player.y;player.x+=player.vx;player.x=Math.max(0,Math.min(932,player.x));player.y+=player.vy;player.on=false;
platforms.forEach(p=>{if(player.x+player.w>p.x&&player.x<p.x+p.w&&oldY+player.h<=p.y+5&&player.y+player.h>=p.y&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.on=true}});
if(player.y>570)die();
if(l.trap==='drop'&&player.x>210){traps[0].active=true;if(traps[0].y<500)traps[0].y+=10;if(overlap(player,traps[0]))die()}
if(l.trap==='fake'&&player.x>360){traps[0].active=true;if(overlap(player,traps[0])){traps[0].y+=12;if(traps[0].y>490)die()}}
if(l.trap==='ceiling'&&player.x>460){traps[0].active=true;if(overlap(player,traps[0]))die()}
if(l.trap==='move'){let t=traps[0],tx=t.x+Math.sin(frame/35)*70;if(overlap(player,{x:tx,y:t.y,w:t.w,h:t.h})&&player.vy>0){player.y=t.y-player.h;player.vy=0;player.on=true}}
if(l.trap==='fakegoal'&&player.x>800){traps[0].active=true;if(overlap(player,traps[0]))die()}
spikes.forEach(s=>{if(overlap(player,{x:s.x,y:s.y-4,w:s.w,h:s.h+4}))die()});
if(overlap(player,goal)){if(l.trap==='fakegoal'&&!traps[0].active){traps[0].active=true;die()}else next()}
particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life--});particles=particles.filter(p=>p.life>0);
camera=Math.max(0,Math.min(0,player.x-300));draw()}
function loop(){update();if(!running)draw();requestAnimationFrame(loop)}loop();
function start(){ $('menu').classList.add('hidden');$('modal').classList.add('hidden');if(level===0&&levels.length===0)level=0;build();running=true;paused=false}
$('play').onclick=()=>{if($('menuTitle').textContent==='VOCÊ VENCEU!'){level=0;deaths=0}$('menuTitle').textContent='PRONTO PARA SOFRER?';start()};
$('pause').onclick=()=>{if(!running)return;paused=true;$('modalTitle').textContent='PAUSADO';$('modalText').textContent='Respire. A próxima armadilha está esperando.';$('modal').classList.remove('hidden')};
$('resume').onclick=()=>{$('modal').classList.add('hidden');paused=false};
$('restart').onclick=()=>{build();$('modal').classList.add('hidden');paused=false};
$('home').onclick=()=>{running=false;paused=false;$('modal').classList.add('hidden');$('menu').classList.remove('hidden')};
$('how').onclick=()=>{$('menuText').textContent='Use ◀ ▶ para andar e PULAR para saltar. No teclado: setas ou A/D e Espaço. Cuidado: as armadilhas mudam quando você se aproxima!';};
function bind(id,k){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{keys[k]=false}))}
bind('left','left');bind('right','right');bind('jump','jump');
addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=true;if(['ArrowRight','d','D'].includes(e.key))keys.right=true;if([' ','ArrowUp','w','W'].includes(e.key)){keys.jump=true;e.preventDefault()}});
addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=false;if(['ArrowRight','d','D'].includes(e.key))keys.right=false;if([' ','ArrowUp','w','W'].includes(e.key))keys.jump=false});
document.addEventListener('contextmenu',e=>e.preventDefault());
})();
