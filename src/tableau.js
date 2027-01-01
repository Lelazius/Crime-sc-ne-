// Prototype « Le Tableau d’enquête » : métiers, 3 manches, tableau commun.
import {makeRiddles} from './riddles.js';
export const ROLES=[['🔬','Légiste'],['💻','Technicien'],['🗣️','Interrogateur'],['🔍','Fouilleur']];
export const SUSPECTS=['Claire (directrice)','Émile (technicien)','Sarah (sœur)','Nadia (femme de chambre)'];
export const COLS=['Mobile','Moyen','Alibi'];
// Par métier : [manche, action, découverte].
const C=[
[[1,'Dater la mort','Marc est mort entre 21 h 30 et 22 h.'],[1,'Examiner le corps','Un seul coup à la tête, porté par quelqu’un qui est entré dans la chambre.'],[1,'Analyser les tasses','Deux tasses, aucun poison. L’une porte du rouge à lèvres.'],[2,'Examiner le verrou','Une fibre bleue de cordon tire-câble : on peut fermer ce verrou depuis le couloir.'],[2,'Relever les empreintes','La poignée a été essuyée.'],[2,'Dater le rouge à lèvres','La trace a séché avant 21 h 15.'],[3,'Comparer la fibre','La fibre vient d’un cordon de technicien, absent des chariots de ménage.'],[3,'Chercher l’arme','Le coup correspond à un cendrier de la chambre.']],
[[1,'Journal de la serrure','21 h 42 : la 402 est ouverte avec le passe maintenance n° 2.'],[1,'Caméra de la réception','Claire reste à son poste sans interruption de 21 h 28 à 22 h 05.'],[1,'Caméra du parking','Rien d’anormal au parking.'],[2,'GPS du taxi','Sarah monte en taxi à 21 h 34 et ne revient pas.'],[2,'Badges du personnel','Nadia badge au 2e étage à 21 h 05, puis plus rien.'],[2,'Téléphone de Marc','Dernier message reçu de Sarah à 20 h 50 : « Je viens ce soir. »'],[3,'Caméra de service','21 h 54 : une silhouette en veste de travail sort par l’arrière.'],[3,'Passe n° 1 de Nadia','Le passe n° 1 n’a jamais ouvert la 402 ce soir.']],
[[1,'Interroger Claire','« Marc voulait vérifier mes comptes. Je suis restée à la réception ensuite. »'],[1,'Interroger Émile','« Marc m’a licencié ce matin. Je suis parti à 21 h 20. »'],[1,'Interroger Sarah','« Nous nous disputions pour l’héritage. J’ai pris un taxi. »'],[2,'Interroger Nadia','« Il m’accusait de vol. J’étais seule à la lingerie, personne ne m’a vue. »'],[2,'Réinterroger Claire','« Je suis montée à 21 h 10. Il allait bien. »'],[2,'Réinterroger Émile','« Mon trousseau ? Je l’ai rendu. »'],[3,'Interroger le veilleur','« Je n’ai vu Émile quitter l’hôtel par l’entrée à aucun moment. »'],[3,'Interroger la gouvernante','« Nadia n’a jamais eu de cordon ni de passe maintenance. »']],
[[1,'Fouiller le bureau de Marc','Une lettre de licenciement d’Émile et des comptes annotés au nom de Claire.'],[1,'Fouiller la 402','Un testament contesté par Sarah.'],[1,'Fouiller la lingerie','Un avertissement pour vol au nom de Nadia.'],[2,'Registre du matériel','18 h : le passe n° 2 est signé « E.G. » et n’a pas été rendu.'],[2,'Casier de Nadia','Un uniforme et le passe n° 1. Aucun outil.'],[2,'Sac de Claire','Des notes de comptabilité, rien d’autre.'],[3,'Atelier de maintenance','Le cordon tire-câble d’Émile manque à sa place.'],[3,'Local à poubelles','Des journaux et du linge, rien d’utile.']]];
const MAX=4,TIME=24e4;
export class Board{
 constructor(ctx){this.ctx=ctx;}
 async fetch(){const [client,server]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(server);return new Response(null,{status:101,webSocket:client});}
 async webSocketMessage(ws,raw){
  let m;try{m=JSON.parse(raw);}catch{return;}
  const fail=t=>ws.send(JSON.stringify({error:t}));
  let s=await this.ctx.storage.get('s');
  if(m.type==='join'){
   const name=String(m.name||'').trim().slice(0,16),token=String(m.token||'');
   if(token.length<10)return;
   if(!s){if(!m.create)return fail('Salle introuvable.');s={phase:'lobby',round:0,players:[],taken:{},grid:{},log:[],votes:{}};await this.ctx.storage.setAlarm(Date.now()+36e5);}
   let p=s.players.find(p=>p.token===token);
   if(!p){
    if(s.phase!=='lobby'||s.players.length>=MAX)return fail('La partie est complète ou déjà commencée.');
    if(!name||s.players.some(x=>x.name===name))return fail('Choisis un autre pseudo.');
    p={id:crypto.randomUUID().slice(0,8),token,name,roles:[]};s.players.push(p);
   }
   ws.serializeAttachment(p.id);return this.save(s);
  }
  const p=s?.players.find(p=>p.id===ws.deserializeAttachment());
  if(!p)return;
  if(m.type==='start'&&s.phase==='lobby'&&s.players[0].id===p.id){
   ROLES.forEach((_,r)=>s.players[r%s.players.length].roles.push(r));
   await this.round(s,1);
  }else if(m.type==='act'&&s.phase==='play'){
   const r=m.role,i=m.card;
   if(!p.roles.includes(r)||!C[r]?.[i]||C[r][i][0]>s.round||s.taken[r+'-'+i]||this.left(s,r)<1)return;
   s.taken[r+'-'+i]=s.round;
  }else if(m.type==='tell'&&s.taken[m.key]){
   const [r,i]=m.key.split('-').map(Number);
   if(!p.roles.includes(r)||s.log.some(l=>l.key===m.key))return;
   s.log.push({key:m.key,who:`${ROLES[r][0]} ${p.name}`,text:C[r][i][2]});
  }else if(m.type==='chat'){
   const text=String(m.text||'').trim().slice(0,200);if(!text)return;
   s.log=[...s.log,{who:p.name,text}].slice(-80);
  }else if(m.type==='cell'&&['play','vote'].includes(s.phase)&&/^[0-3]-[0-2]$/.test(m.cell)){
   s.grid[m.cell]=((s.grid[m.cell]||0)+1)%3;
  }else if(m.type==='riddle'&&s.phase==='play'&&!s.riddle.done&&!s.riddle.tried.includes(p.id)){
   s.riddle.tried.push(p.id);
   if(m.answer===s.riddle.a)s.riddle.done=true;else fail('Mauvaise réponse. Un coéquipier peut essayer.');
  }else if(m.type==='ready'&&s.phase==='play'){
   if(!s.ready.includes(p.id))s.ready.push(p.id);
   if(s.ready.length===s.players.length)await this.round(s,s.round+1);
  }else if(m.type==='vote'&&s.phase==='vote'&&Number.isInteger(m.suspect)&&SUSPECTS[m.suspect]){
   s.votes[p.id]=m.suspect;
   if(Object.keys(s.votes).length===s.players.length)s.phase='end';
  }else return;
  await this.save(s);
 }
 // 2 actions par métier, plus 1 seule action bonus pour toute l’équipe si l’énigme est résolue.
 left(s,r){
  const used=ROLES.map((_,i)=>Object.entries(s.taken).filter(([k,v])=>v===s.round&&k.startsWith(i+'-')).length);
  return Math.max(0,2-used[r])+(s.riddle.done&&used.every(n=>n<3)?1:0);
 }
 async round(s,n){
  if(n>3){s.phase='vote';s.end=0;await this.ctx.storage.setAlarm(Date.now()+36e5);return;}
  const [q,a,choices]=makeRiddles(1)[0];
  Object.assign(s,{phase:'play',round:n,ready:[],riddle:{q,a:a[0],choices,tried:[],done:false},end:Date.now()+TIME});
  await this.ctx.storage.setAlarm(s.end);
 }
 async alarm(){
  const s=await this.ctx.storage.get('s');if(!s)return;
  if(s.phase==='play'){await this.round(s,s.round+1);return this.save(s);}
  await this.ctx.storage.deleteAll();this.ctx.getWebSockets().forEach(w=>w.close(1000,'Salle fermée'));
 }
 async save(s){
  await this.ctx.storage.put('s',s);
  let verdict=null;
  if(s.phase==='end'){
   const n=[0,0,0,0];Object.values(s.votes).forEach(v=>n[v]++);
   const best=Math.max(...n),pick=n.filter(x=>x===best).length===1?n.indexOf(best):-1;
   verdict={win:pick===1,text:'Émile est le seul à avoir un mobile, le moyen et aucun alibi. Il entre à 21 h 42 avec le passe n° 2, referme le verrou avec son cordon et sort à 21 h 54. Nadia n’avait pas d’alibi, mais aucun moyen.'};
  }
  for(const ws of this.ctx.getWebSockets()){
   const p=s.players.find(p=>p.id===ws.deserializeAttachment());if(!p)continue;
   ws.send(JSON.stringify({phase:s.phase,round:s.round,left:s.end?Math.max(0,s.end-Date.now()):0,host:s.players[0].id===p.id,
    players:s.players.map(x=>({name:x.name,roles:x.roles.map(r=>ROLES[r].join(' ')),ready:s.ready?.includes(x.id),voted:s.votes[x.id]!==undefined})),
    roles:p.roles.map(r=>({r,name:ROLES[r].join(' '),actions:s.phase==='play'?this.left(s,r):0,
     cards:C[r].map((c,i)=>({i,action:c[1],found:s.taken[r+'-'+i]?c[2]:null,round:c[0],told:s.log.some(l=>l.key===r+'-'+i)})).filter(c=>c.found||c.round<=s.round)})),
    riddle:s.riddle&&{q:s.riddle.q,choices:s.riddle.choices,done:s.riddle.done,tried:s.riddle.tried.includes(p.id)},
    suspects:SUSPECTS,cols:COLS,grid:s.grid,log:s.log,ready:s.ready?.includes(p.id),vote:s.votes[p.id],verdict}));
  }
 }
}
