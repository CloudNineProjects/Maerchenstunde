const $=s=>document.querySelector(s);
let data,story,cur=-1,turning=false,step=2;
const narr=new Audio(),bg=new Audio();bg.loop=true;
const mob=()=>matchMedia('(max-width:700px)').matches;
const pg=n=>story.pages[n]?`<div class="t">${story.pages[n]}</div><div class="n">${n+1}</div>`:'';

function flip(){ // Umblättergeräusch: Datei, sonst synthetisch
  const a=new Audio('sounds/page.mp3');a.volume=Math.min(1,$('#vn').value*0.8);
  a.play().catch(()=>{
    try{const c=new (window.AudioContext||window.webkitAudioContext)(),n=c.sampleRate*0.45,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
      const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=2500;g.gain.value=.25*$('#vn').value;
      s.buffer=b;s.connect(f);f.connect(g);g.connect(c.destination);s.start();}catch(e){}
  });
}
function show(s){
  step=mob()?1:2;cur=s;const i=s*step;
  if(step==2)$('#left').innerHTML=pg(i);
  $('#right').innerHTML=pg(i+step-1);
}
function go(s,fromAudio){
  const max=Math.ceil(story.pages.length/step)-1;s=Math.max(0,Math.min(max,s));
  if(s===cur||turning)return;
  if(!fromAudio&&narr.readyState>0)narr.currentTime=story.starts[s*step];
  flip();
  const leaf=$('#leaf');
  if(step==2&&s==cur+1){
    turning=true;const i=cur*2;
    $('#leaf .front').innerHTML=pg(i+1);$('#leaf .back').innerHTML=pg(i+2);
    $('#right').innerHTML=pg(i+3);
    leaf.className='show';void leaf.offsetWidth;leaf.className='show turn';
    setTimeout(()=>{show(s);leaf.className='';turning=false},950);
  }else{
    const b=$('#book');b.classList.add('fade');
    setTimeout(()=>{show(s);b.classList.remove('fade')},250);
  }
}
narr.ontimeupdate=()=>{
  const t=narr.currentTime;let p=0;
  story.starts.forEach((x,i)=>{if(t>=x)p=i});
  go(Math.floor(p/step),true);
};
async function init(){
  data=await (await fetch('maerchen.json')).json();
  const id=new URLSearchParams(location.search).get('id');
  story=data.stories.find(x=>x.id==id)||data.stories[0];
  narr.src=story.audio;
  $('#bgsel').innerHTML=data.sounds.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('');
  bg.src=data.sounds[0].file;
  bg.volume=$('#vb').value;
}
$('#start').onclick=()=>{
  const st=$('#start');st.style.opacity=0;setTimeout(()=>st.remove(),1000);
  document.body.classList.add('on');
  bg.play().catch(()=>{});
  show(0);
  setTimeout(()=>{const b=$('#book');b.classList.remove('closed');b.classList.add('open');flip()},700);
  setTimeout(()=>$('#cover').classList.add('gone'),2300);
  setTimeout(()=>narr.play().catch(()=>{}),2600);
};
$('#vn').oninput=e=>narr.volume=e.target.value;
$('#vb').oninput=e=>bg.volume=e.target.value;
$('#bgsel').onchange=e=>{bg.src=data.sounds[e.target.value].file;bg.play().catch(()=>{})};
$('#next').onclick=()=>go(cur+1);
$('#prev').onclick=()=>go(cur-1);
$('#right').onclick=()=>go(cur+1);
$('#left').onclick=()=>go(cur-1);
$('#play').onclick=()=>{narr.paused?narr.play().catch(()=>{}):narr.pause();$('#play').textContent=narr.paused?'▶':'❚❚'};
narr.onplay=narr.onpause=()=>$('#play').textContent=narr.paused?'▶':'❚❚';
document.onkeydown=e=>{if(e.key=='ArrowRight')go(cur+1);if(e.key=='ArrowLeft')go(cur-1)};
init();
