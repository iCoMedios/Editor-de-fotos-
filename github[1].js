/* Guardado personal en GitHub. La credencial vive solo en esta pestaña. */
(function(root){
  'use strict';
  class GitHubPublisher {
    constructor(){this.token='';this.target=null}
    async request(path,options={}){
      const res=await fetch('https://api.github.com'+path,{...options,headers:{'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','Authorization':'Bearer '+this.token,...(options.headers||{})},cache:'no-store'});
      if(!res.ok){let reason='';try{reason=(await res.json()).message||''}catch{}
        const messages={401:'La clave no es válida o ha caducado.',403:'GitHub rechazó el acceso. Revisa el permiso Contents: Read and write y, si corresponde, la aprobación de la organización.',404:'No se encontró el repositorio, la rama o el permiso de acceso.',409:'El archivo cambió mientras guardabas. Vuelve a pulsar Guardar y publicar.',422:'GitHub no aceptó el cambio. Revisa la rama y las reglas del repositorio.'};
        const error=new Error((messages[res.status]||'No se pudo completar la petición a GitHub.')+(reason?' '+reason:''));error.status=res.status;throw error
      }
      return res.json();
    }
    async connect(token,owner,repo){
      this.disconnect();if(!token.trim()||!/^[-\w]+$/.test(owner)||!/^[-.\w]+$/.test(repo))throw new Error('Completa la clave, la cuenta y el repositorio.');
      this.token=token.trim();
      try{const info=await this.request('/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo));if(info.archived)throw new Error('El repositorio está archivado.');this.target={owner:info.owner.login,repo:info.name,branch:info.default_branch};return {...this.target}}catch(error){this.disconnect();throw error}
    }
    disconnect(){this.token='';this.target=null}
    async publish(html){
      if(!this.target||!this.token)throw new Error('Primero conecta GitHub.');
      if(new Blob([html]).size>20*1024*1024)throw new Error('La selección supera 20 MB. Reduce la cantidad de fotos para publicar.');
      const t=this.target,path='/repos/'+encodeURIComponent(t.owner)+'/'+encodeURIComponent(t.repo)+'/contents/pantalla.html';let sha;
      try{const current=await this.request(path+'?ref='+encodeURIComponent(t.branch));sha=current.sha}catch(error){if(error.status!==404)throw error}
      const content=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('No se pudo preparar el archivo.'));reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(new Blob([html],{type:'text/html;charset=utf-8'}))});
      return this.request(path,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'Actualizar fotos de la pantalla Estambul',content,branch:t.branch,...(sha?{sha}:{})})});
    }
  }
  root.GitHubPublisher=GitHubPublisher;
})(typeof window!=='undefined'?window:globalThis);
