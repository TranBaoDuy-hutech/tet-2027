(() => {
  const studio = $('#studio');
  const card = $('#card');
  const c = card.getContext('2d');
  const colors = [
    ['#580310','#bf2115','#ff832c','#8f0810'],
    ['#090d32','#303568','#ce6a68','#171733'],
    ['#012829','#00665b','#ffaf48','#023436']
  ];
  let theme = 0;
  const gold = '#ffdc87';
  function line(x,y,u,v,color=gold,weight=2){
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.strokeStyle=color; c.lineWidth=weight; c.stroke();
  }
  function oval(x,y,rx,ry,color){
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau);
    c.fillStyle=color; c.fill();
  }
  function lantern(x,y,k){
    c.save();
    c.translate(x,y); c.scale(k,k);
    const lit = c.createRadialGradient(0,10,2,0,10,145);
    lit.addColorStop(0,'#ffd463bb'); lit.addColorStop(1,'#ff800000');
    c.fillStyle=lit; c.fillRect(-160,-160,320,320);
    line(0,-650,0,190);
    for(let j=-5;j<=5;j++) line(j,118,j*1.8,186-Math.abs(j),gold,2);
    oval(0,110,10,12,'#ff7624');
    const silk=c.createRadialGradient(-6,18,5,0,0,98);
    silk.addColorStop(0,'#ffe281');silk.addColorStop(.48,'#ff6f18');silk.addColorStop(1,'#9c0010');
    oval(0,0,94,76,silk);
    for(const r of [27,63,83,94]){
      c.beginPath();c.ellipse(0,0,r,76,0,0,tau);
      c.strokeStyle='#ffde7daa';c.lineWidth=2;c.stroke();
    }
    for(const y of [-79,67]){
      c.fillStyle=gold;c.fillRect(-38,y,76,12);
      c.fillStyle='#9a4115';c.fillRect(-30,y+4,60,4);
    }
    c.restore();
  }
  function flower(x,y,r){
    c.save();c.translate(x,y);c.rotate(x);
    for(let i=0;i<5;i++){
      c.rotate(tau/5);oval(0,-r*.58,r*.4,r*.55,i%2?gold:'#ffb64a');
    }
    oval(0,0,r*.23,r*.23,'#b52e0b');
    c.restore();
  }
  function label(text,y,font,color=gold,width=840){
    c.font=font;c.fillStyle=color;c.fillText(text,540,y,width);
  }
  function wrap(text){
    const rows=[];
    let current='';
    for(const word of text.trim().split(/\s+/u)){
      const candidate=current+word;
      if(current && c.measureText(candidate).width>820){
        rows.push(current); current='';
      }
      for(const ch of word){
        if(c.measureText(current+ch).width>820){rows.push(current);current='';}
        current+=ch;
      }
      current+=' ';
    }
    if(current)rows.push(current.trim());
    return rows;
  }
  function paintCard(){
    const [dark,mid,sunset,base]=colors[theme];
    const bg=c.createLinearGradient(0,0,0,1350);
    bg.addColorStop(0,dark);bg.addColorStop(.65,mid);bg.addColorStop(1,sunset);
    c.fillStyle=bg;c.fillRect(0,0,1080,1350);
    c.textAlign='center';
    for(let j=1;j<140;j++){
      const r=1+j%3;
      oval((j*431)%1080,(j*j*37)%1350,r,r,'#ffda865a');
    }
    for(const [x,y,r] of [[38,426,184],[997,625,176],[690,86,134]]){
      for(let i=0;i<60;i++){
        const a=i*tau/60;
        const len=r*(i%2?.71:1);
        line(x+Math.cos(a)*40,y+Math.sin(a)*40,x+Math.cos(a)*len,y+Math.sin(a)*len,'#ffdf7438');
      }
    }
    oval(540,1135,128,128,'#fff1a9');
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,1350);
      for(let x=0;x<=1080;x+=3){
        c.lineTo(x,1060+j*62+Math.sin(x/148+j)*57+Math.cos(x/57-j)*17);
      }
      c.lineTo(1080,1350);c.closePath();
      c.fillStyle=[mid,base,dark,base][j];c.fill();
      c.strokeStyle=gold;c.lineWidth=2;c.stroke();
    }
    for(let i=0;i<2;i++){c.strokeStyle=gold;c.lineWidth=i?1:3;c.strokeRect(34+i*10,34+i*10,1012-i*20,1282-i*20);}
    lantern(135,211,1);lantern(266,117,.48);lantern(946,164,.83);lantern(837,93,.4);
    for(let i=0;i<9;i++){
      flower(50+i*31,1210+48*Math.sin(i*2),17+i%3*10);
      flower(1030-i*31,1210+48*Math.cos(i*2),17+i%3*10);
    }
    label('X U Â N   Đ I N H   M Ù I',173,'bold 29px Arial');
    label('Chúc Mừng',325,'italic bold 112px "Times New Roman"','#fff3c7',640);
    label('Năm Mới',457,'italic bold 151px "Times New Roman"',gold);
    line(250,530,407,530);line(673,530,830,530);
    label('2027',553,'bold 75px "Times New Roman"');
    const to=$('#recipient').value.trim();
    const from=$('#sender').value.trim();
    label(to?'Gửi '+to:'Gửi người thân yêu',655,'italic bold 59px "Times New Roman"','#fff3c7');
    let size=48,rows;
    do {
      c.font=size+'px "Times New Roman"';
      rows=wrap($('#message').value);
      if(rows.length*size*1.24<=235 || size<=28) break;
      size-=2;
    }while(true);
    rows.forEach((s,i)=>label(s.trim(),810+(i-(rows.length-1)/2)*size*1.24,c.font,'#fff7df'));
    if(from)label(from,982,'italic bold 48px "Times New Roman"');
    else flower(540,968,23);
    label('T Ế T    V I Ệ T',1280,'bold 26px Arial');
    $('#notice').textContent='';
    $('#manualLink').hidden=true;
  }
  function openStudio(){
    paintCard(); studio.showModal(); studio.scrollTop=0;
  }
  $('#compose').onclick=openStudio;
  $('#fromWish').onclick=()=>{
    $('#message').value=$('#wish').textContent;
    modal.close();openStudio();
  };
  $('#leave').onclick=()=>studio.close();
  studio.oninput=paintCard;
  for(const btn of studio.querySelectorAll('[data-theme]')){
    btn.onclick=()=>{
      studio.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      btn.setAttribute('aria-pressed','true');
      theme=Number(btn.dataset.theme);paintCard();
      if(!reduced.matches) card.animate([{transform:'rotateY(60deg)',opacity:.45},{transform:'none',opacity:1}],320);
    };
  }
  $('#suggest').onclick=()=>{
    const available=wishes.filter(w=>w[1]!==$('#message').value);
    $('#message').value=available[Math.floor(Math.random()*available.length)][1];
    paintCard();
  };
  function download(src){
    const link=document.createElement('a');
    link.download='Thiep-Tet-2027.png';
    link.href=src;
    link.click();
  }
  $('#download').onclick=()=>{
    download(card.toDataURL('image/png'));
    $('#notice').textContent='Thiệp PNG · 1080 × 1350 px';
  };
  const share = $('#shareCard');
  if(navigator.share && navigator.canShare?.({files:[new File([''],'test.png',{type:'image/png'})]})){
    share.hidden=false;
    share.onclick=()=>card.toBlob(async blob=>{
      try{
        if(!blob) throw new Error();
        await navigator.share({files:[new File([blob],'Thiep-Tet-2027.png',{type:'image/png'})]});
      }catch(error){
        if(error.name!=='AbortError') $('#notice').textContent='Bạn có thể tải ảnh PNG rồi gửi từ thư viện ảnh.';
      }
    });
  }
  const local = location.protocol==='file:';
  const fields=['recipient','sender','message'];
  if(local){
    $('#linkCard').textContent='Sao chép liên kết thử trên máy';
    $('#privacy').textContent='Liên kết này chỉ mở trên máy này. Để gửi ngay, hãy dùng ảnh PNG.';
  }
  // Keep the personal text in the fragment, outside the HTTP request.
  $('#linkCard').onclick=async()=>{
    const url=new URL(location.href);
    url.search='';
    const params=new URLSearchParams({thiep:String(theme)});
    for(const name of fields) params.set(name,$('#'+name).value.trim());
    url.hash=params.toString();
    try{
      await navigator.clipboard.writeText(url.href);
      $('#notice').textContent='Đã sao chép liên kết ✓';
    }catch{
      const input=$('#manualLink');
      input.hidden=false;
      input.value=url.href;
      input.select();
      $('#notice').textContent='Sao chép liên kết trong ô phía trên.';
    }
  };
  const received=$('#received');
  const gift=$('#gift');
  function unpack(){
    if(location.hash.length>3500) return;
    const params=new URLSearchParams(location.hash.slice(1));
    const id=params.get('thiep');
    if(!/^[012]$/.test(id) || !fields.every(name=>params.has(name))) return;
    const values=fields.map(name=>params.get(name).slice(0,$('#'+name).maxLength));
    const original=fields.map(name=>$('#'+name).value);
    const originalTheme=theme;
    fields.forEach((name,i)=>$('#'+name).value=values[i]);
    theme=Number(id);
    paintCard();
    gift.src=card.toDataURL();
    gift.alt=['Chúc mừng năm mới 2027',...values.filter(Boolean)].join(' · ');
    fields.forEach((name,i)=>$('#'+name).value=original[i]);
    theme=originalTheme;
    paintCard();
    $('#reply').onclick=()=>{
      received.close();
      $('#recipient').value=values[1];
      $('#sender').value=values[0];
      $('#message').value='Cảm ơn lời chúc đầu năm! Chúc bạn và gia đình một năm thật nhiều sức khỏe và niềm vui.';
      openStudio();
    };
    if(!received.open) received.showModal();
  }
  $('#keep').onclick=()=>download(gift.src);
  $('#closeReceived').onclick=()=>received.close();
  window.addEventListener('hashchange',unpack);
  unpack();
})();
