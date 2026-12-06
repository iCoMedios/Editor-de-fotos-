(async function(){
  'use strict';
  const config=window.ESTAMBUL||{},list=(config.fotos||[]).filter(p=>p.archivo),viewport=document.querySelector('.viewport');
  const layers=[document.getElementById('layer-a'),document.getElementById('layer-b')];
  new ResizeObserver(()=>Estudio.resize(viewport)).observe(viewport);Estudio.resize(viewport);
  if(config.montaje==='unido'){document.getElementById('background').src='assets/unido.png';document.getElementById('frames').hidden=true}
  const seconds=Math.max(1,Number(config.segundos)||8);let start=0,active=0;
  function fallback(i){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" fill="#104260"/><text x="160" y="160" text-anchor="middle" font-family="Arial" font-size="24" fill="white">Foto ${i+1}</text></svg>`;return 'data:image/svg+xml;base64,'+btoa(svg)}
  function load(src,i){return new Promise(resolve=>{const im=new Image();let done=false;const timer=setTimeout(()=>finish(fallback(i)),12000);function finish(result){if(done)return;done=true;clearTimeout(timer);resolve(result)}im.onload=()=>finish(src);im.onerror=()=>{console.warn('No se pudo cargar:',src);finish(fallback(i))};im.src=Estudio.source(src)})}
  async function prepare(index){const selected=Estudio.group(list,index);if(!selected.length)return Array.from({length:4},(_,i)=>({photo:{archivo:'Sin fotos'},src:fallback(i)}));return Promise.all(selected.map(async(photo,i)=>({photo,src:await load(photo.archivo,i)})))}
  function draw(layer,items){layer.replaceChildren();items.forEach(({photo,src},i)=>{const box=Estudio.cell(photo,src);Estudio.position(box,i);layer.append(box)})}
  draw(layers[0],await prepare(start));
  // Con cuatro fotos o menos se conservan sus posiciones, sin cambios innecesarios.
  if(list.length<=4)return;
  start=Estudio.nextStart(start,list.length);let upcoming=prepare(start),busy=false;
  setInterval(async()=>{if(busy)return;busy=true;try{const items=await upcoming,next=1-active;draw(layers[next],items);layers[next].classList.add('active');layers[active].classList.remove('active');active=next;start=Estudio.nextStart(start,list.length);upcoming=prepare(start)}finally{busy=false}},seconds*1000);
})();
