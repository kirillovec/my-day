const $parts = 4;
async function __boot(){
  const texts = await Promise.all(Array.from({length:$parts}, (_,i)=>fetch('./app.chunk'+i+'.js?v=11').then(r=>{if(!r.ok)throw new Error('chunk '+i);return r.text()})));
  let code = texts.join('');
  const cloudUrl = new URL('./cloud.js', import.meta.url).href;
  code = code.replace(/from\s+["']\.\/cloud\.js["']/, 'from "'+cloudUrl+'"');
  const blob = new Blob([code], {type:'text/javascript'});
  const url = URL.createObjectURL(blob);
  await import(url);
}
__boot().catch(e=>{console.error('My Day boot failed', e); const el=document.getElementById('liveDate'); if(el) el.innerHTML='<strong>ошибка загрузки</strong>';});
