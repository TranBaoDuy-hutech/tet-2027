const $ = selector => document.querySelector(selector);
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
    .forEach((v,i) => digits[i].textContent = String(v).padStart(2,'0'));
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

for(let i=0;i<24;i++){
  const petal = document.createElement('span');
  const size = 4+Math.random()*9;
  petal.style.cssText = 'left:'+Math.random()*110+'%;width:'+size+'px;height:'+size*.6+'px;opacity:'+
    (.3+Math.random()*.6)+';animation-duration:'+(9+Math.random()*12)+'s;animation-delay:-'+Math.random()*20+'s';
  $('#petals').append(petal);
}

const canvas = $('canvas');
const ctx = canvas.getContext('2d');
let frame;
$('#fireworks').onclick = () => {
  cancelAnimationFrame(frame);
  const w = canvas.width = canvas.clientWidth;
  const h = canvas.height = canvas.clientHeight;
  const start = performance.now();
  const sparks = [];
  for(let j=0;j<9;j++){
    const x = w*(.1+.8*Math.random()), y = h*(.07+.56*Math.random());
    for(let i=0;i<90;i++){
      const a = i*Math.PI/45, speed = (.2+Math.random())*Math.min(w*.32,185);
      sparks.push({x,y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed,delay:j*310,
        color:['#fffadb','#ffcb42','#ff9676'][i%3]});
    }
  }
  function paint(now){
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'lighter';
    for(const s of sparks){
      const t = (now-start-s.delay)/1400;
      if(t<0 || t>1) continue;
      ctx.globalAlpha = 1-t*t;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for(const u of [Math.max(0,t-.044),t]){
        const r = 1-(1-u)**3;
        ctx.lineTo(s.x+s.dx*r,s.y+s.dy*r+110*u*u);
      }
      ctx.stroke();
    }
    if(now-start<4000) frame = requestAnimationFrame(paint);
  }
  frame = requestAnimationFrame(paint);
};

