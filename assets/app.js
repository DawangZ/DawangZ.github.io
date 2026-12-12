'use strict';
document.documentElement.classList.add('js');
const lang=document.documentElement.lang.startsWith('zh')?'zh':'en';
const message=(en,zh)=>lang==='zh'?zh:en;
document.querySelectorAll('[data-copy]').forEach(button=>{
  button.hidden=false;
  button.addEventListener('click',async()=>{
    const source=document.getElementById(button.dataset.copy);
    const status=document.getElementById(button.dataset.status);
    if(!source||!status)return;
    const text=source.textContent.trim();
    try{
      if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      status.textContent=message('Copied.','已复制。');
    }catch{
      const selection=window.getSelection();
      const range=document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();selection.addRange(range);
      status.textContent=message('Copy is unavailable. Select the text above and copy it manually.','无法自动复制。请选中上方文本并手动复制。');
    }
  });
});
const form=document.querySelector('[data-publication-filter]');
if(form){
  const input=form.querySelector('input');
  const select=form.querySelector('select');
  const rows=[...document.querySelectorAll('[data-publication]')];
  const count=document.querySelector('[data-result-count]');
  const empty=document.querySelector('[data-empty]');
  const note=document.querySelector('[data-filter-note]');
  const syncLanguage=()=>{
    document.querySelectorAll('[data-language-link]').forEach(a=>{
      const url=new URL(a.href);
      url.search=location.search;url.hash=location.hash;a.href=url.href;
    });
  };
  const apply=(write=true)=>{
    const needle=input.value.trim().toLocaleLowerCase();
    const topic=select.value;
    let visible=0;
    rows.forEach(row=>{
      const found=(!needle||row.dataset.search.includes(needle))&&(!topic||row.dataset.topics.split(' ').includes(topic));
      row.hidden=!found;if(found)visible++;
    });
    document.querySelectorAll('[data-status-group]').forEach(group=>{group.hidden=![...group.querySelectorAll('[data-publication]')].some(row=>!row.hidden);});
    count.textContent=message(visible+' of '+rows.length+' publications',visible+' / '+rows.length+' 项成果');
    empty.hidden=visible!==0;
    if(write){
      const url=new URL(location.href);url.search='';
      if(needle)url.searchParams.set('q',input.value.trim());
      if(topic)url.searchParams.set('topic',topic);
      history[write==='push'?'pushState':'replaceState'](null,'',url);
    }
    syncLanguage();
  };
  const read=()=>{
    const params=new URLSearchParams(location.search);
    input.value=params.get('q')||'';
    const topic=params.get('topic')||'';
    if(topic&&![...select.options].some(o=>o.value===topic)){
      select.value='';note.textContent=message('Unknown research area. Showing all areas.','未找到该研究方向，已显示全部方向。');
    }else{select.value=topic;note.textContent='';}
    apply(false);
  };
  form.addEventListener('submit',event=>{event.preventDefault();apply('push');});
  input.addEventListener('input',()=>apply());
  select.addEventListener('change',()=>apply('push'));
  form.querySelector('[data-reset]').addEventListener('click',()=>{
    input.value='';select.value='';note.textContent='';apply('push');input.focus();
  });
  window.addEventListener('popstate',read);read();
}

// Uniform linear array with half-wavelength spacing. Angles are measured from broadside.
function drawPattern(canvas, steering) {
  const ctx = canvas.getContext('2d');
  const rad = Math.PI / 180;
  const radius = 218;
  const cx = 270;
  const cy = 263;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 540, 310);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = canvas.clientWidth < 380 ? '19px Georgia, serif' : '15px Georgia, serif';
  ctx.strokeStyle = '#46716f';
  ctx.lineWidth = 0.8;
  for (let ring = 1; ring <= 4; ring++) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * ring / 4, Math.PI, 2 * Math.PI);
    ctx.stroke();
  }
  for (let deg = -90; deg <= 90; deg += 15) {
    const x = Math.sin(deg * rad);
    const y = -Math.cos(deg * rad);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + x * radius, cy + y * radius);
    ctx.stroke();
    if (deg % 30 === 0) {
      ctx.fillStyle = '#d2e6df';
      ctx.fillText(deg + '°', cx + x * 244, cy + y * 241);
    }
  }
  ctx.fillStyle = '#bfd4cd';
  ctx.font = canvas.clientWidth < 380 ? '17px Georgia, serif' : '14px Georgia, serif';
  for (let ring = 1; ring <= 4; ring++) {
    ctx.fillText((ring - 4) * 10 + (ring === 4 ? ' dB' : ''), cx - radius * ring / 4, cy + 19);
  }

  const target = Math.sin(steering * rad);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  for (let i = -900; i <= 900; i++) {
    const theta = i * rad / 10;
    const phase = Math.PI * (Math.sin(theta) - target) / 2;
    const amplitude = Math.abs(phase) < 1e-10 ? 1 : Math.abs(Math.sin(16 * phase) / (16 * Math.sin(phase)));
    const r = radius * Math.max(0, 1 + 20 * Math.log10(amplitude) / 40);
    ctx.lineTo(cx + r * Math.sin(theta), cy - r * Math.cos(theta));
  }
  ctx.lineTo(cx, cy);
  const fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  fill.addColorStop(0, '#54bfb52b');
  fill.addColorStop(1, '#9ef3cbda');
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#9cf4d6';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  const tipX = cx + radius * target;
  const tipY = cy - radius * Math.cos(steering * rad);
  ctx.strokeStyle = '#ffc982';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tipX, tipY, 4.5, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffc982';
  ctx.fill();
}

const beam = document.querySelector('.beam');
if (beam) {
  const slider = beam.querySelector('input');
  const output = beam.querySelector('output');
  const canvas = beam.querySelector('canvas');
  function updatePattern() {
    const angle = slider.valueAsNumber;
    output.value = (angle > 0 ? '+' : '') + angle + '°';
    slider.setAttribute('aria-valuetext', output.value);
    drawPattern(canvas, angle);
  }
  slider.addEventListener('input', updatePattern);
  beam.hidden = false;
  updatePattern();
  if ('ResizeObserver' in window) new ResizeObserver(updatePattern).observe(canvas);
}
