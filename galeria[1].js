/* Compartido entre la pantalla y el editor. Sin bibliotecas externas. */
(function(root){
  'use strict';
  const centers=[[1550,172,-6],[1966.5,172,6],[2358.5,172,-6],[2774.5,172,6]];
  function normalize(p){return {archivo:String(p.archivo||''),ajuste:p.ajuste==='recortar'?'recortar':'completa',x:Math.max(0,Math.min(100,Number(p.x??50))),y:Math.max(0,Math.min(100,Number(p.y??50))),zoom:Math.max(1,Math.min(3,Number(p.zoom)||1))}}
  function group(list,start){if(!list.length)return [];return Array.from({length:4},(_,i)=>normalize(list[(start+i)%list.length]))}
  function nextStart(start,length){return length?(start+4)%length:0}
  function source(path){return /^(blob:|data:|https?:)/.test(path)?path:path.split('/').map(encodeURIComponent).join('/')}
  function cell(photo,src){const p=normalize(photo),box=document.createElement('div');box.className='cell'+(p.ajuste==='recortar'?' crop':'');const blur=document.createElement('img');blur.className='blur';blur.src=source(src);blur.alt='';const front=document.createElement('img');front.className='front';front.src=source(src);front.alt=p.archivo.split('/').pop();if(p.ajuste==='recortar'){front.style.objectPosition=`${p.x}% ${p.y}%`;front.style.transform=`scale(${p.zoom})`;front.style.transformOrigin=`${p.x}% ${p.y}%`}box.append(blur,front);return box}
  function position(box,i){const [x,y,angle]=centers[i];box.style.left=(x-160)+'px';box.style.top=(y-160)+'px';box.style.transform=`rotate(${angle}deg)`}
  function resize(viewport){const s=viewport.querySelector('.stage');s.style.transform=`scale(${viewport.clientWidth/3041},${viewport.clientHeight/361})`}
  root.Estudio={centers,normalize,group,nextStart,source,cell,position,resize};
})(typeof window!=='undefined'?window:globalThis);
