import {CASES,results,RIDDLES,clean} from './game.js';
export default {fetch(req,env){
 const u=new URL(req.url),code=u.searchParams.get('code')||'';
 if(u.pathname==='/rooms')return env.ROOMS.get(env.ROOMS.idFromName('_LOBBY')).fetch(req);
 if(u.pathname!=='/ws')return env.ASSETS.fetch(req);
 if(!/^[A-Z]{5}$/.test(code)||req.headers.get('Upgrade')!=='websocket')return new Response('Requête invalide',{status:400});
 return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
}};
export class Room{
 constructor(ctx,env){this.ctx=ctx;this.env=env;}
 async fetch(req){
  const u=new URL(req.url);
  if(u.pathname!=='/ws'){ // Annuaire des parties ouvertes.
   const list=await this.ctx.storage.get('list')||{};
   if(u.pathname==='/publish'&&req.method==='POST'){
    const r=await req.json();
    if(r.visible)list[r.code]={...r,at:Date.now()};else delete list[r.code];
    await this.ctx.storage.put('list',list);
   }
   return Response.json(Object.values(list).filter(r=>Date.now()-r.at<18e5).slice(-20));
  }
  const [client,server]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(server,[u.searchParams.get('code')]);
  return new Response(null,{status:101,webSocket:client});
 }
 async load(){return await this.ctx.storage.get('s');}
 async save(s){await this.ctx.storage.put('s',s);this.broadcast(s);await this.publish(s);}
 async publish(s){
  if(!s.open)return;
  const visible=s.phase==='lobby'&&s.players.length>0&&s.players.length<6;
  await this.env.ROOMS.get(this.env.ROOMS.idFromName('_LOBBY')).fetch('https://lobby/publish',{method:'POST',body:JSON.stringify(
   {code:s.code,visible,host:s.players[0]?.name,n:s.players.length,title:CASES[s.c||0].title})});
 }
 // Dans une partie ouverte, un joueur qui quitte la salle d’attente libère sa place.
 async webSocketClose(ws){
  const s=await this.load();
  if(!s?.open||s.phase!=='lobby')return;
  const id=ws.deserializeAttachment();
  if(this.ctx.getWebSockets().some(x=>x!==ws&&x.deserializeAttachment()===id))return;
  s.players=s.players.filter(p=>p.id!==id);await this.save(s);
 }
 async webSocketMessage(ws,raw){
  let m;try{m=JSON.parse(raw);}catch{return;}
  const fail=t=>ws.send(JSON.stringify({error:t}));
  let s=await this.load();
  if(m.type==='join'){
   const name=String(m.name||'').trim().slice(0,16),token=String(m.token||'');
   if(token.length<10)return;
   if(!s){if(!m.create)return fail('Salle introuvable.');s={phase:'lobby',open:!!m.open,code:this.ctx.getTags(ws)[0],mode:m.mode==='versus'?'versus':'coop',players:[],shared:[],asked:[],chat:[],votes:{}};await this.ctx.storage.setAlarm(Date.now()+864e5);}
   let p=s.players.find(p=>p.token===token);
   if(!p){
    if(s.phase!=='lobby')return fail('La partie a déjà commencé.');
    if(s.players.length>=6)return fail('La salle est complète.');
    if(!name)return fail('Choisis un pseudo.');
    p={id:crypto.randomUUID().slice(0,8),token,name,clues:[],shared:0};s.players.push(p);
   }
   ws.serializeAttachment(p.id);return this.save(s);
  }
  const p=s?.players.find(p=>p.id===ws.deserializeAttachment());
  if(!p)return;
  const host=s.players[0].id===p.id,playing=s.phase==='play'&&Date.now()<s.end;
  const k=CASES[s.c||0];
  if(m.type==='case'&&host&&s.phase==='lobby'&&CASES[m.n]){s.c=m.n;}
  else if(m.type==='start'&&host&&s.phase==='lobby'){
   if(s.players.length<2)return fail('Il faut au moins 2 joueurs.');
   const order=k.clues.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]);
   order.forEach(([,c],i)=>s.players[i%s.players.length].clues.push(c));
   s.phase='play';s.end=Date.now()+(k.minutes+5)*6e4;await this.ctx.storage.setAlarm(s.end);
  }else if(!playing)return;
  else if(m.type==='solve'&&p.clues.includes(m.clue)){
   if(p.solved?.includes(m.clue))return;
   if(Date.now()<(p.wait||0))return fail('Patiente quelques secondes avant de réessayer.');
   if(RIDDLES[m.clue][1].includes(clean(m.answer)))p.solved=[...(p.solved||[]),m.clue];
   else{p.err=(p.err||0)+1;p.wait=Date.now()+2e4;await this.save(s);return fail('Mauvaise réponse : −50 XP. Nouvel essai dans 20 secondes.');}
  }
  else if(m.type==='share'&&p.solved?.includes(m.clue)&&!s.shared.includes(m.clue)){s.shared.push(m.clue);p.shared++;}
  else if(m.type==='ask'&&Object.hasOwn(k.suspects,m.who)){
   const x=k.suspects[m.who],key=m.who+(m.confront?':c':'');
   if(s.asked.includes(key)||(m.confront&&!s.shared.includes(x.need)))return;
   s.asked.push(key);
  }else if(m.type==='chat'){
   const t=String(m.text||'').trim().slice(0,200);if(!t)return;
   s.chat=[...s.chat,[p.name,t]].slice(-40);
  }else if(m.type==='vote'&&!s.votes[p.id]){
   const pr=[...new Set(m.proofs)].filter(i=>p.solved?.includes(i)||s.shared.includes(i));
   if(!Object.hasOwn(k.suspects,m.suspect)||pr.length!==k.need)return fail('Choisis un suspect et le bon nombre de preuves.');
   s.votes[p.id]={suspect:m.suspect,proofs:pr};
   if(Object.keys(s.votes).length===s.players.length)s.phase='end';
  }else return;
  await this.save(s);
 }
 async alarm(){
  const s=await this.load();if(!s)return;
  if(s.phase==='play'){s.phase='end';await this.save(s);await this.ctx.storage.setAlarm(Date.now()+36e5);}
  else{await this.ctx.storage.deleteAll();this.ctx.getWebSockets().forEach(w=>w.close(1000,'Salle fermée'));}
 }
 broadcast(s){
  const k=CASES[s.c||0];
  for(const ws of this.ctx.getWebSockets()){
   const p=s.players.find(p=>p.id===ws.deserializeAttachment());if(!p)continue;
   const clue=i=>({i,title:k.clues[i][0],text:s.shared.includes(i)||p.solved?.includes(i)||s.phase==='end'?k.clues[i][1]:null,q:RIDDLES[i][0],shared:s.shared.includes(i)});
   ws.send(JSON.stringify({
    phase:s.phase,c:s.c||0,cases:CASES.map(x=>x.title+' ('+x.level+')'),title:k.title,intro:k.intro,rooms:k.rooms,need:k.need,total:k.clues.length,
    solution:s.phase==='end'?{text:k.solution,id:k.culprit,name:k.suspects[k.culprit].name}:null,mode:s.mode,host:s.players[0].id===p.id,left:s.end?Math.max(0,s.end-Date.now()):0,
    players:s.players.map(x=>({name:x.name,voted:!!s.votes[x.id]})),
    clues:[...new Set([...p.clues,...s.shared])].map(clue),voted:!!s.votes[p.id],chat:s.chat,
    suspects:Object.entries(k.suspects).map(([id,x])=>({id,name:x.name,role:x.role,
     alibi:s.asked.includes(id)?x.alibi:null,confront:s.asked.includes(id+':c')?x.confront:null,canConfront:s.shared.includes(x.need)})),
    results:s.phase==='end'?results(s):null}));
  }
 }
}
