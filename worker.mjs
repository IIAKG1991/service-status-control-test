export function fields(record) {
  function invalid(){throw Error('Некорректные данные')}
  if (!record || typeof record !== 'object' || Array.isArray(record)) invalid();
  return ['name','status','updatedAt','errors'].map(key=>{
    if (!Object.hasOwn(record,key)) return 'Нет данных';
    const value=record[key];
    if(key==='errors' && value===null) return 'Ошибок нет';
    if(typeof value!=='string' || !value.trim()) invalid();
    if(key==='status' && !['ok','warning','error'].includes(value)) invalid();
    if(key==='updatedAt'){
      if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)) invalid();
      const date=new Date(value);
      if(!Number.isFinite(date.getTime()) || date.toISOString().slice(0,19)!==value.slice(0,19)) invalid();
      return value.slice(0,-1).replace('T',' ')+' UTC';
    }
    return value;
  });
}
function client(){
  const button=document.querySelector('button'), panel=document.querySelector('dl'), note=document.querySelector('[role=status]');
  const zone=document.querySelector('select');
  let record;
  function render(){
    const values=fields(record);
    if(zone.value==='local' && Object.hasOwn(record,'updatedAt')){
      values[2]=new Date(record.updatedAt).toLocaleString('ru-RU',{timeZoneName:'short'});
    }
    panel.querySelectorAll('dd').forEach((el,i)=>{el.textContent=values[i]});
  }
  zone.addEventListener('change',()=>{if(!panel.hidden) render()});
  async function refresh(){
    button.disabled=true;panel.hidden=true;note.textContent='Загрузка…';
    try{
      const response=await fetch('/api/status',{cache:'no-store'});
      if(!response.ok) throw Error();
      record=await response.json();render();
      panel.hidden=false;note.textContent='Данные загружены';
    }catch{note.textContent='Ошибка загрузки. Попробуйте обновить данные.'}
    finally{button.disabled=false}
  }
  button.addEventListener('click',refresh);refresh();
}
const page='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Состояние сервиса</title><style>*{box-sizing:border-box}body{font:1rem/1.5 system-ui;color:#172e38;background:#f1f6f5;margin:0}main{max-width:38rem;margin:auto;padding:clamp(1rem,5vw,3rem)}h1{line-height:1.15}dl{background:white;border-left:.3rem solid #216758;padding:1rem 1.5rem}dt{font-weight:bold}dd{margin:0 0 1rem;overflow-wrap:anywhere;white-space:pre-wrap}button{font:inherit;background:#145548;color:white;border:0;border-radius:.4rem;padding:.7rem 1.2rem}button:disabled{opacity:.65}</style><main><h1>Состояние сервиса</h1><label>Часовой пояс <select><option value="utc">UTC</option><option value="local">Местное время</option></select></label><p role="status">Загрузка…</p><dl hidden>'+['Название','Статус','Обновлено','Ошибки'].map(label=>'<dt>'+label+'</dt><dd></dd>').join('')+'</dl><button type="button">Обновить</button></main><script src="/app.js"></script></html>';
export default {fetch(request){
  const path=new URL(request.url).pathname;
  if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
  if(path==='/api/status')return Response.json({name:'Тестовый сервис',status:'ok',updatedAt:new Date().toISOString(),errors:null},{headers:{'cache-control':'no-store'}});
  if(path==='/')return new Response(page,{headers:{'content-type':'text/html;charset=utf-8'}});
  if(path==='/app.js')return new Response(fields.toString()+'\n('+client.toString()+')();',{headers:{'content-type':'text/javascript;charset=utf-8'}});
  return new Response(null,{status:404});
}};
