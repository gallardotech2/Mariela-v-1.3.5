/* ─── FLOWER BG CANVAS ─── */
const fc=document.getElementById('flowerCanvas'),fx=fc.getContext('2d');
let floaties=[];
function resizeFc(){fc.width=innerWidth;fc.height=innerHeight;}
resizeFc();window.addEventListener('resize',resizeFc);

const fems=['🌸','🌺','🌼','🌹','✿','❀'];
for(let i=0;i<18;i++){
  floaties.push({
    x:Math.random()*innerWidth, y:Math.random()*innerHeight,
    em:fems[Math.floor(Math.random()*fems.length)],
    sz:14+Math.random()*18,
    vx:(Math.random()-0.5)*0.25,
    vy:-0.15-Math.random()*0.25,
    alpha:0.06+Math.random()*0.1,
    rot:Math.random()*Math.PI*2,
    rv:(Math.random()-0.5)*0.005,
    wave:Math.random()*Math.PI*2
  });
}

function drawFloaties(){
  fx.clearRect(0,0,fc.width,fc.height);
  for(const f of floaties){
    f.wave+=0.012; f.x+=f.vx+Math.sin(f.wave)*0.3; f.y+=f.vy; f.rot+=f.rv;
    if(f.y<-40){f.y=fc.height+20;f.x=Math.random()*fc.width;}
    if(f.x<-40)f.x=fc.width+20; if(f.x>fc.width+40)f.x=-20;
    fx.save();
    fx.globalAlpha=f.alpha;
    fx.translate(f.x,f.y);fx.rotate(f.rot);
    fx.font=`${f.sz}px serif`;fx.textAlign='center';fx.textBaseline='middle';
    fx.fillText(f.em,0,0);
    fx.restore();
  }
  requestAnimationFrame(drawFloaties);
}
drawFloaties();

/* ─── PETAL CANVAS ─── */
const pc=document.getElementById('petalCanvas'),px=pc.getContext('2d');
let petals=[],pid=null;
function resizePc(){pc.width=innerWidth;pc.height=innerHeight;}
resizePc();window.addEventListener('resize',resizePc);

const pcolors=['#ffc8d5','#f9a0b8','#f07090','#fde0b0','#e0c8f0','#b8e8d8'];
function spawnPetals(n){
  for(let i=0;i<n;i++) petals.push({
    x:Math.random()*pc.width,y:-15,
    sz:6+Math.random()*9,
    vx:(Math.random()-0.5)*1.6,vy:0.8+Math.random()*2,
    rot:Math.random()*Math.PI*2,rv:(Math.random()-0.5)*0.06,
    a:0.8,c:pcolors[Math.floor(Math.random()*pcolors.length)],
    wave:Math.random()*Math.PI*2,wa:0.3+Math.random()*0.5
  });
  if(!pid)animPetals();
}
function animPetals(){
  px.clearRect(0,0,pc.width,pc.height);
  petals=petals.filter(p=>p.y<pc.height+30&&p.a>0.03);
  for(const p of petals){
    p.wave+=0.04;p.x+=p.vx+Math.sin(p.wave)*p.wa;p.y+=p.vy;p.rot+=p.rv;p.a-=0.003;
    px.save();px.globalAlpha=p.a;px.translate(p.x,p.y);px.rotate(p.rot);
    px.beginPath();px.ellipse(0,0,p.sz,p.sz*0.5,0,0,Math.PI*2);
    px.fillStyle=p.c;px.fill();px.restore();
  }
  pid=petals.length?requestAnimationFrame(animPetals):null;
}
setTimeout(()=>spawnPetals(10),1200);setInterval(()=>spawnPetals(2),4000);

/* ─── ROSAS ─── */
const grid=document.getElementById('rosesGrid');
const ctrNum=document.getElementById('ctrNum'),ctrMsg=document.getElementById('ctrMsg');
const ctrFlowers=document.getElementById('ctrFlowers');
const progressBar=document.getElementById('progressBar');
const modal=document.getElementById('modal');
let count=0;

const flowerSets=['🌹','🌹🌹','🌹🌹🌹','🌹🌸🌹','🌹🌸🌸🌹','🌹🌸🌺🌸🌹'];
const msgs=['Esperando tus rosas…','Una promesa nace 🌱','El amor florece 🌸','Pétalos y sueños 💭','La alfombra crece 🌹','¡Casi listas! ✨','¡Las 20 rosas son tuyas! 🎉'];

for(let i=0;i<20;i++){
  const item=document.createElement('div');item.className='rose-item';
  const inp=document.createElement('input');inp.type='checkbox';inp.id=`r${i}`;
  const lbl=document.createElement('label');lbl.className='rose-circle';lbl.htmlFor=`r${i}`;lbl.textContent='🌹';
  const num=document.createElement('span');num.className='rose-label';num.textContent=i+1;
  inp.addEventListener('change',()=>{
    count+=inp.checked?1:-1;
    if(inp.checked)spawnPetals(4);
    updateCounter();
  });
  item.append(inp,lbl,num);grid.appendChild(item);
}

function updateCounter(){
  ctrNum.textContent=count;
  progressBar.style.width=(count/20*100)+'%';
  const idx=Math.min(Math.floor(count/3.5),msgs.length-1);
  ctrMsg.textContent=count===20?msgs[msgs.length-1]:msgs[idx];
  const fi=Math.min(Math.floor(count/4),flowerSets.length-1);
  ctrFlowers.textContent=flowerSets[fi];
  if(count===20){
    for(let i=0;i<8;i++)setTimeout(()=>spawnPetals(16),i*130);
    setTimeout(()=>modal.classList.add('open'),700);
  }
}

document.getElementById('btnAlfombra').addEventListener('click',function(){
  for(let i=0;i<12;i++)setTimeout(()=>spawnPetals(14),i*80);
  this.textContent='🌺 ¡Alfombra extendida! 🌺';
  setTimeout(()=>{this.textContent='🌸 Alfombra de pétalos 🌸';},5000);
});

document.getElementById('mClose').addEventListener('click',()=>modal.classList.remove('open'));

/* ─── SCROLL REVEAL ─── */
const revEls=document.querySelectorAll('.reveal');
const io=new IntersectionObserver(entries=>{
  entries.forEach((e,i)=>{if(e.isIntersecting){e.target.style.transitionDelay=(i*0.07)+'s';e.target.classList.add('visible');io.unobserve(e.target);}});
},{threshold:0.1});
revEls.forEach(el=>io.observe(el));

/* ─── AUDIO PLAYER ─── */
(function(){
  const audio=document.getElementById('bgAudio');
  const btn=document.getElementById('apBtn');
  const bar=document.getElementById('apBar');
  const vol=document.getElementById('apVol');
  let muted=false;
  audio.volume=0.7;
  btn.addEventListener('click',function(){
    if(audio.paused){audio.play();btn.textContent='⏸';}
    else{audio.pause();btn.textContent='▶';}
  });
  vol.addEventListener('click',function(){
    muted=!muted;audio.muted=muted;vol.textContent=muted?'🔇':'🔊';
  });
  audio.addEventListener('timeupdate',function(){
    if(audio.duration)bar.style.width=(audio.currentTime/audio.duration*100)+'%';
  });
  document.addEventListener('click',function s(){
    if(audio.paused){audio.play().then(()=>btn.textContent='⏸').catch(()=>{});}
    document.removeEventListener('click',s);
  },{once:true});
})();

/* ══════════ SINGLE LYRIC SYNC (Apple Music Style) ══════════ */
const lyricsData=[
  {time:39,text:"Sé que no significo nada en tu vida"},
  {time:44,text:"Y que no estoy en tu corazón ni pensamiento"},
  {time:55,text:"Pero estoy lleno de ilusiones"},
  {time:61,text:"Quizá, quizá"},
  {time:64,text:"No seas para mí"},
  {time:68,text:"Quizá, quizá"},
  {time:71,text:"Tus labios nunca pueda besar"},
  {time:76,text:"Mientras estés sola"},
  {time:78,text:"En todos los abriles te llevaré 20 rosas"},
  {time:84,text:"En tu cumpleaños te llevaré 20 rosas"},
  {time:89,text:"Al final y principios de año"},
  {time:94,text:"Te llevaré 20 rosas"},
  {time:95,text:"Y pondré"},
  {time:99,text:"Una alfombra de pétalos de rosas a tus pies"},
  {time:103,text:"De un azul"},
  {time:105,text:"Veo una linda y hermosa princesita como tú"},
  {time:133,text:"Quizá, quizá"},
  {time:135,text:"No seas para mí"},
  {time:139,text:"Quizá, quizá"},
  {time:142,text:"Tus labios nunca pueda besar"},
  {time:147,text:"Mientras estés sola"},
  {time:149,text:"En todos los abriles te llevaré 20 rosas"},
  {time:155,text:"En tu cumpleaños te llevaré 20 rosas"},
  {time:160,text:"Al final y principios de año"},
  {time:163,text:"Te llevaré 20 rosas"}
];

const lyricsOverlay=document.getElementById('lyricsOverlay');
const singleLyric=document.getElementById('singleLyric');
const audio=document.getElementById('bgAudio');
let currentIdx=-1;

function updateSingleLyric(){
  const ct=audio.currentTime;
  let newIdx=-1;
  for(let i=0;i<lyricsData.length;i++){
    if(ct>=lyricsData[i].time)newIdx=i;
  }
  if(newIdx!==currentIdx){
    currentIdx=newIdx;
    singleLyric.classList.remove('show');
    setTimeout(()=>{
      singleLyric.textContent=newIdx>=0?lyricsData[newIdx].text:'';
      singleLyric.classList.add('show');
    },150);
  }
}

function createLyricsButton(){
  const btn=document.createElement('button');
  btn.className='lyric-btn-open';
  btn.textContent='🎵 Letra';
  btn.addEventListener('click',(e)=>{
    e.stopPropagation();
    lyricsOverlay.classList.add('active');
    if(audio.paused){
      audio.play();
      document.getElementById('apBtn').textContent='⏸';
    }
  });
  document.body.appendChild(btn);
  
  const closeBtn=document.createElement('button');
  closeBtn.className='lyric-btn-close';
  closeBtn.innerHTML='×';
  closeBtn.addEventListener('click',()=>lyricsOverlay.classList.remove('active'));
  lyricsOverlay.appendChild(closeBtn);
}

createLyricsButton();
audio.addEventListener('timeupdate',updateSingleLyric);
