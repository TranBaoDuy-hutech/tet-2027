const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const midnight = Date.parse('2027-02-06T00:00:00+07:00');
const digits = document.querySelectorAll('.clock b');
function tick() {
  const t = Math.ceil((midnight - Date.now()) / 1000);
  if (t <= 0) {
    $('#caption').textContent = 'Chúc mừng năm mới Đinh Mùi!';
    $('.clock').style.display = 'none';
    $('#caption').style.marginBottom = '28px';
    return;
  }
  [Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60]
    .forEach((v,i) => {
      const next = String(v).padStart(2,'0');
      if (digits[i].textContent === next) return;
      digits[i].textContent = next;
      if (!reduced.matches) digits[i].animate([{opacity:.45,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],260);
    });
  setTimeout(tick, 1000 - Date.now()%1000);
}
tick();

const wishes = [
  ['Bình an','Chúc bạn một năm lòng nhẹ như mây, đi xa có người mong, trở về có người đợi.'],
  ['Tài lộc','Chúc bạn năm mới làm ăn thuận lợi, tiền đầy túi, niềm vui đầy nhà.'],
  ['Sum vầy','Chúc nhà mình năm nay có thêm nhiều bữa cơm đông đủ, nhiều chuyện vui để kể cho nhau.'],
  ['Như ý','Chúc bạn đủ can đảm để bắt đầu điều mình ấp ủ và đủ bền lòng để thấy ngày đơm hoa.'],
  ['Sức khỏe','Chúc bạn sáng dậy đầy năng lượng, tối ngủ thật ngon, cả năm khỏe mạnh và yêu đời.'],
  ['Duyên lành','Chúc bạn đi đâu cũng gặp người tử tế, đến đâu cũng có bạn hiền.'],
  ['May mắn','Chúc bạn năm mới gặp nhiều bất ngờ dễ thương, mở cửa đón xuân, mở lòng đón hỷ.']
];
let last = -1;
const modal = $('dialog');
function draw() {
  let n;
  do { n = Math.floor(Math.random()*wishes.length); } while(n === last);
  last = n;
  $('#fortune').textContent = wishes[n][0];
  $('#wish').textContent = wishes[n][1];
  $('#copy').textContent = 'Sao chép lời chúc';
  if (!modal.open) modal.showModal();
  modal.classList.remove("reveal");
  void modal.offsetWidth;
  modal.classList.add("reveal");
}
$('#draw').onclick = $('#again').onclick = draw;
$('#close').onclick = () => modal.close();
modal.onclick = e => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
};
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#wish').textContent);
    $('#copy').textContent = 'Đã sao chép ✓';
  } catch {
    window.getSelection().selectAllChildren($('#wish'));
    $('#copy').textContent = 'Chọn Sao chép trên thiết bị';
  }
};

// Draw in CSS pixels. Cache the glow once for each spark colour.
const sky = $('#sky').getContext('2d');
const show = $('#show').getContext('2d');
const random = Math.random;
const tau = Math.PI*2;
const lights = ['#ffbe39','#ff5234','#ff9cce','#80e7ff','#ffe596'].map(color => {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const c = sprite.getContext('2d');
  const glow = c.createRadialGradient(24,24,0,24,24,24);
  glow.addColorStop(0,'white');
  glow.addColorStop(.12,color);
  glow.addColorStop(.33,color+'60');
  glow.addColorStop(1,color+'00');
  c.fillStyle = glow;
  c.fillRect(0,0,48,48);
  return sprite;
});
function shine(c,x,y,r,tint=0){
  c.drawImage(lights[tint],x-r,y-r,2*r,2*r);
}
let w,h;
function resize(){
  const scale = Math.min(1.5,devicePixelRatio);
  w = sky.canvas.clientWidth;
  h = sky.canvas.clientHeight;
  for (const context of [sky,show]){
    context.canvas.width = w*scale;
    context.canvas.height = h*scale;
    context.setTransform(scale,0,0,scale,0,0);
    context.globalCompositeOperation = 'lighter';
  }
}
resize();
new ResizeObserver(resize).observe($('.page'));

const dust = Array.from({length:115},()=>({
  x:random(),y:random(),size:random(),phase:random()*tau
}));
const trail = [];
let lastMove = 0;
window.addEventListener('pointermove',e=>{
  if(reduced.matches || e.pointerType!=='mouse' || modal.open || e.timeStamp-lastMove<18) return;
  lastMove=e.timeStamp;
  trail.push({x:e.pageX,y:e.pageY,t:performance.now(),drift:random()-.5});
});
let ambientFrame,previous=0;
function ambient(now){
  if (reduced.matches) return;
  ambientFrame=requestAnimationFrame(ambient);
  if(now-previous<30) return;
  previous=now;
  const t=now/1000;
  sky.clearRect(0,0,w,h);
  dust.forEach(({x,y,size,phase},i)=>{
    if(w<600 && i>65) return;
    const wave=Math.sin(t*1.4+phase);
    const px=x*w+wave*18;
    if(i<14){
      const py=((y+t*(.026+size*.045))%1)*(h+40)-20;
      sky.save();
      sky.translate(px+Math.sin(t+phase)*28,py);
      sky.rotate(phase+t*.95);
      sky.scale(.3+.7*Math.abs(wave),1);
      sky.globalAlpha=.35+.45*size;
      sky.fillStyle='#ffb22b';
      sky.beginPath();
      sky.ellipse(0,0,2+size*2,4+size*5,0,0,tau);
      sky.fill();
      sky.restore();
    }else{
      sky.globalAlpha=.36+.3*wave;
      shine(sky,px,((y+1-t*.01)%1+1)%1*h,2+size*6);
    }
  });
  while(trail.length && now-trail[0].t>550) trail.shift();
  for(const p of trail){
    const u=Math.max(0,(now-p.t)/550);
    sky.globalAlpha=1-u;
    shine(sky,p.x+u*p.drift*40,p.y+u*u*38,10-u*8,4);
  }
}
function toggleMotion(){
  cancelAnimationFrame(ambientFrame);
  sky.clearRect(0,0,w,h);
  trail.length=0;
  if(!reduced.matches) ambientFrame=requestAnimationFrame(ambient);
}
toggleMotion();
reduced.addEventListener('change',toggleMotion);

// Each shell follows a timed ascent, then its sparks slow down under drag.
let shells=[],frame=0;
function launch(x,y,delay=0,kind=0){
  const radius=Math.min(w*.36,h*.29)*(random()*.34+.75);
  const tint=Math.floor(random()*lights.length);
  const sparks=Array.from({length:w<600?68:108},(_,i)=>{
    const a=i*2.39996;
    const speed=kind===1?1:Math.sqrt(random());
    return {vx:Math.cos(a)*speed*radius,vy:Math.sin(a)*speed*radius,
      life:1.15+random()*.85,color:i%4?tint:4,phase:random()*tau};
  });
  const flight=reduced.matches?0:650;
  shells.push({x,y,sparks,t:performance.now()+delay+flight,flight,kind});
  if(shells.length>10) shells.shift();
  if(!frame) frame=requestAnimationFrame(paint);
}
function paint(now){
  show.clearRect(0,0,w,h);
  shells=shells.filter(s=>now-s.t<(reduced.matches?420:2100));
  for (const {x,y,sparks,t,flight,kind} of shells){
    const elapsed=(now-t)/1000;
    if(elapsed<0){
      if(now<t-flight || !flight) continue;
      for(let j=0;j<26;j++){
        const u=(t-now)/flight+j*.009;
        show.globalAlpha=(1-j/26)**2;
        shine(show,x+u*28+Math.sin(u*16)*2,y+(h-y)*u**1.6,j?6:17);
      }
      continue;
    }
    show.globalAlpha=Math.max(0,1-elapsed*4)*.72;
    shine(show,x,y,115);
    for(const s of sparks){
      const age=elapsed/(reduced.matches ? .42 : s.life);
      if(age>=1) continue;
      const time=reduced.matches ? .42 : elapsed;
      const drag=1-Math.exp(-time*2.6);
      const gravity=kind===2?90:46;
      const px=x+s.vx*drag,py=y+s.vy*drag+gravity*time*time;
      show.globalAlpha=(1-age)*(.77+.23*Math.sin(s.phase+elapsed*26));
      shine(show,px,py,8-age*4,s.color);
      if(reduced.matches) continue;
      const past=Math.max(0,time-.07);
      const before=1-Math.exp(-past*2.6);
      show.beginPath();
      show.moveTo(px,py);
      show.lineTo(x+s.vx*before,y+s.vy*before+gravity*past*past);
      show.strokeStyle='#ffe5a2';
      show.lineWidth=1.35-age;
      show.stroke();
    }
  }
  frame=shells.length?requestAnimationFrame(paint):0;
}
$('#fireworks').onclick=()=>{
  if(reduced.matches) return launch(w*.5,h*.25);
  [[.25,.26],[.75,.32],[.49,.18],[.12,.41],[.84,.2],[.36,.3],[.6,.34],[.22,.17],[.76,.22]]
    .forEach(([x,y],i)=>launch(x*w,y*h,i*395,i%3));
};
$('.page').addEventListener('click',e=>{
  if(!e.target.closest('button') && !window.getSelection().toString()) launch(e.pageX,e.pageY,0,Math.floor(random()*3));
});

// Browsers may require a gesture before they allow audible playback.
const audio = $('#player audio');
const picker = $('#song');
const statusLine = $('#track');
const musicButton = $('#music');
let sourceURL;
let waiting = false;
audio.volume = .38;

function stopRetrying() {
  waiting = false;
  document.removeEventListener('click', retryPlayback, true);
  document.removeEventListener('keydown', retryPlayback, true);
}
function retryPlayback(event) {
  if (!waiting || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target.closest?.('audio, #choose, #song')) return;
  if (!audio.src) useDefault();
  else playTrack();
}
async function playTrack() {
  const src = audio.src;
  try {
    await audio.play();
  } catch (error) {
    if (src !== audio.src || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') {
      if (audio.paused) {
        statusLine.textContent = 'Chạm để nghe nhạc.';
        musicButton.classList.add('blocked');
      }
    } else {
      showAudioError();
    }
  }
}
function showAudioError() {
  stopRetrying();
  musicButton.classList.remove('playing');
  statusLine.textContent = 'Không phát được nhạc. Hãy chọn tệp MP3 hoặc M4A.';
}
audio.onplaying = () => {
  stopRetrying();
  musicButton.classList.remove('blocked');
  musicButton.classList.add('playing');
  statusLine.textContent = audio.dataset.title;
};
audio.onpause = () => {
  stopRetrying();
  musicButton.classList.remove('playing');
};
audio.onerror = showAudioError;
$('#choose').onclick = () => picker.click();

// Save only the chosen file in this browser, never upload it.
const remember = $('#remember');
const saved = $('#saved');
let selected;
function localTrack(mode, file) {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open('tet-viet',1);
    request.onupgradeneeded = () => request.result.createObjectStore('music');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('music',mode==='read'?'readonly':'readwrite');
      const store = tx.objectStore('music');
      const op = mode==='read' ? store.get('track') :
        mode==='save' ? store.put(file,'track') : store.delete('track');
      tx.oncomplete = () => resolve(op.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}
async function updateSaved() {
  try {
    if (remember.checked && selected) {
      await localTrack('save',selected);
      saved.textContent = 'Đã lưu trên máy để tự phát lần sau.';
    } else {
      await localTrack('remove');
      saved.textContent = '';
    }
  } catch {
    saved.textContent = 'Không thể cập nhật bộ nhớ nhạc của trình duyệt.';
  }
}
function startFile(file) {
  selected = file;
  if (sourceURL) URL.revokeObjectURL(sourceURL);
  sourceURL = URL.createObjectURL(file);
  audio.src = sourceURL;
  $('#resetMusic').hidden = false;
  statusLine.textContent = audio.dataset.title = file.name;
  $('#choose').textContent = 'Đổi nhạc';
  playTrack();
}
picker.onchange = () => {
  const file = picker.files[0];
  if (!file) return;
  stopRetrying();
  picker.value = '';
  startFile(file);
  updateSaved();
};
remember.onchange = updateSaved;
function useDefault() {
  if (sourceURL) URL.revokeObjectURL(sourceURL);
  sourceURL = null;
  selected = null;
  $('#resetMusic').hidden = true;
  audio.src = audio.dataset.default;
  statusLine.textContent = audio.dataset.title = 'Nhạc Tết Đinh Mùi';
  playTrack();
}
$('#resetMusic').onclick = () => {
  useDefault();
  updateSaved();
};

// Start even when private browsing prevents reading saved preferences.
waiting = true;
document.addEventListener('click', retryPlayback, true);
document.addEventListener('keydown', retryPlayback, true);
Promise.race([
  localTrack('read').catch(() => null),
  new Promise(resolve => setTimeout(resolve, 400))
]).then(file => {
  if (selected || audio.src) return;
  if (file && remember.checked) startFile(file);
  else useDefault();
});
