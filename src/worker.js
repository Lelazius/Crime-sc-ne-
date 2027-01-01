import {Board} from './tableau.js';
export {Board};
import {auth} from './auth.js';
import {makeRiddles,newRiddle} from './riddles.js';
import {deal,announce,verdict,view} from './traitor.js';
const MAX={solo:1,coop:4,traitor:6},MIN={solo:1,coop:2,traitor:3};
import {CASES,results,clean} from './game.js';
export default {async fetch(req,env){
 const t=new URL(req.url);
 if(t.pathname==='/tableau-ws'){
  const code=t.searchParams.get('code')||'';
  if(!/^[A-Z]{5}$/.test(code)||req.headers.get('Upgrade')!=='websocket')return new Response('Requête invalide',{status:400});
  return env.BOARDS.get(env.BOARDS.idFromName(code)).fetch(req);
 }
 if(new URL(req.url).pathname==='/auth'&&req.method==='POST'){
  const b=await req.json().catch(()=>({})),name=String(b.name||''),pass=String(b.pass||''),account=String(b.account||'');
  if(!/^[\p{L}\d_-]{3,16}$/u.test(name))return Response.json({error:'Pseudo : 3 à 16 lettres ou chiffres.'});
  if(pass.length<8||pass.length>100||account.length<20||account.length>50)return Response.json({error:'Mot de passe : 8 caractères minimum.'});
  const r=await env.ROOMS.get(env.ROOMS.idFromName('_U_'+name.toLowerCase())).fetch('https://u/auth',{method:'POST',body:JSON.stringify({register:!!b.register,pass,account})});
  const d=await r.json();
  if(d.created)await env.ROOMS.get(env.ROOMS.idFromName('_P_'+account)).fetch('https://p/add',{method:'POST',body:JSON.stringify({xp:0,name})});
  return Response.json(d);
 }
 if(new URL(req.url).pathname==='/profile'&&req.method==='POST'){
  const b=await req.json().catch(()=>({})),id=String(b.account||'');
  if(id.length<20||id.length>50)return new Response('Compte invalide',{status:400});
  return env.ROOMS.get(env.ROOMS.idFromName('_P_'+id)).fetch('https://p/profile',{method:'POST',body:JSON.stringify({avatar:b.avatar,look:b.look})});
 }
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
  if(u.pathname==='/auth')return auth(this.ctx.storage,await req.json());
  if(u.pathname==='/profile'||u.pathname==='/add'){
   const b=await req.json(),x=await this.ctx.storage.get('profile')||{xp:0,avatar:0};
   if(u.pathname==='/add'){x.xp+=b.xp;if(b.name)x.name=b.name;if(b.title){x.done=x.done||{};x.done[b.title]=x.done[b.title]||b.solved;}}
   else if(Number.isInteger(b.avatar)&&b.avatar>=0&&b.avatar<12&&x.xp>=[0,500,1200,2200,3500,5000,7000,10000,14000,19000,26000,35000][b.avatar])x.avatar=b.avatar;
   if(Array.isArray(b.look)&&b.look.length===13&&b.look.every(v=>Number.isInteger(v)&&v>=0&&v<6))x.look=b.look;
   await this.ctx.storage.put('profile',x);return Response.json(x);
  }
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
 async profile(account,path,body){
  return (await this.env.ROOMS.get(this.env.ROOMS.idFromName('_P_'+account)).fetch('https://p'+path,{method:'POST',body:JSON.stringify(body)})).json();
 }
 async save(s){
  if(s.phase==='end'&&!s.paid){
   s.paid=true;
   const list=s.mode==='traitor'?verdict(s).list:results(s).list;
   for(const p of s.players){const l=list.find(x=>x.id===p.id||x.name===p.name);if(p.account&&l)await this.profile(p.account,'/add',{xp:s.mode==='solo'?Math.round(l.points/2):l.points,title:s.mode==='traitor'?null:CASES[s.c||0].title,solved:s.votes[p.id]?.suspect===CASES[s.c||0].culprit});}
  }
 await this.ctx.storage.put('s',s);this.broadcast(s);await this.publish(s);}
 async publish(s){
  if(!s.open||s.mode==='solo')return;
  const visible=s.phase==='lobby'&&s.players.length>0&&s.players.length<MAX[s.mode];
  await this.env.ROOMS.get(this.env.ROOMS.idFromName('_LOBBY')).fetch('https://lobby/publish',{method:'POST',body:JSON.stringify(
   {code:s.code,visible,host:s.players[0]?.name,n:s.players.length,max:MAX[s.mode],title:s.mode==='traitor'?'Coupable parmi nous':CASES[s.c||0].title})});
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
  const fail=(t,more)=>ws.send(JSON.stringify({error:t,...more}));
  let s=await this.load();
  if(m.type==='join'){
   const name=String(m.name||'').trim().slice(0,16),token=String(m.token||'');
   if(token.length<10)return;
   if(!s){if(!m.create)return fail('Salle introuvable.');s={phase:'lobby',open:!!m.open,code:this.ctx.getTags(ws)[0],mode:Object.hasOwn(MAX,m.mode)?m.mode:'coop',players:[],shared:[],asked:[],chat:[],votes:{}};await this.ctx.storage.setAlarm(Date.now()+864e5);}
   let p=s.players.find(p=>p.token===token);
   if(!p){
    if(s.phase!=='lobby')return fail('La partie a déjà commencé.');
    if(s.players.length>=MAX[s.mode])return fail('La salle est complète.');
    if(!name)return fail('Choisis un pseudo.');
    while(s.players.some(x=>x.name===name))return fail('Ce pseudo est déjà pris dans la salle.');
    const account=String(m.account||'').slice(0,50);
    p={id:crypto.randomUUID().slice(0,8),token,name,clues:[],shared:0,account:account.length>=20?account:null,avatar:0};
    if(p.account){const x=await this.profile(p.account,'/profile',{});p.avatar=x.avatar;p.xp=x.xp;p.look=x.look;p.done=x.done||{};}s.players.push(p);
   }
   ws.serializeAttachment(p.id);return this.save(s);
  }
  const p=s?.players.find(p=>p.id===ws.deserializeAttachment());
  if(!p)return;
  const host=s.players[0].id===p.id,playing=s.phase==='play'&&Date.now()<s.end;
  const k=CASES[s.c||0];
  if(m.type==='case'&&host&&s.phase==='lobby'&&CASES[m.n]){s.c=m.n;}
  else if(m.type==='start'&&host&&s.phase==='lobby'){
   if(s.players.length<MIN[s.mode])return fail('Pas assez de joueurs.');
   if(s.mode==='traitor'){deal(s);s.phase='play';s.end=Date.now()+36e4;await this.ctx.storage.setAlarm(s.end);return this.save(s);}
   const order=k.clues.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]);
   order.forEach(([,c],i)=>s.players[i%s.players.length].clues.push(c));
   s.riddles=makeRiddles(k.clues.length);s.phase='play';s.end=Date.now()+(k.minutes+5)*6e4;await this.ctx.storage.setAlarm(s.end);
  }else if(!playing)return;
  else if(s.mode==='traitor'&&m.type!=='chat'){
   if(m.type==='share'){if(!announce(s,p,m.clue,!!m.fake))return;}
   else if(m.type==='vote'&&!s.votes[p.id]&&m.suspect!==p.id&&s.players.some(x=>x.id===m.suspect)){
    s.votes[p.id]={suspect:m.suspect};if(Object.keys(s.votes).length===s.players.length)s.phase='end';
   }else return;
  }
  else if(m.type==='solve'&&p.clues.includes(m.clue)){
   if(p.solved?.includes(m.clue))return;
   if(Date.now()<(p.wait||0))return fail('wait',{clue:m.clue,wait:p.wait-Date.now()});
   if(s.riddles[m.clue][1].some(a=>clean(a)===clean(m.answer))){p.solved=[...(p.solved||[]),m.clue];if(s.mode==='solo'&&!s.shared.includes(m.clue))s.shared.push(m.clue);}
   else{p.err=(p.err||0)+1;p.wait=Date.now()+15e3;s.riddles[m.clue]=newRiddle(s.riddles[m.clue][0]);await this.save(s);return fail('wrong',{clue:m.clue,wait:15e3});}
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
   if(k.weapons&&(!k.weapons.includes(m.weapon)||!k.rooms.includes(m.room)))return fail('Choisis aussi l’arme et le lieu.');
   s.votes[p.id]={suspect:m.suspect,proofs:pr,weapon:m.weapon,room:m.room};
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
   const clue=i=>({i,title:k.clues[i][0],time:s.shared.includes(i)||p.solved?.includes(i)||s.phase==='end'?k.clues[i][2]:null,text:s.shared.includes(i)||p.solved?.includes(i)||s.phase==='end'?k.clues[i][1]:null,q:s.riddles?.[i]?.[0],choices:s.riddles?.[i]?.[2]||[],shared:s.shared.includes(i)});
   const base={phase:s.phase,mode:s.mode,min:MIN[s.mode],max:MAX[s.mode],host:s.players[0].id===p.id,left:s.end?Math.max(0,s.end-Date.now()):0,
    players:s.players.map(x=>({name:x.name,avatar:x.avatar,xp:x.xp||0,look:x.look,voted:!!s.votes[x.id]})),voted:!!s.votes[p.id],chat:s.chat};
   if(s.mode==='traitor'&&s.phase!=='lobby'){ws.send(JSON.stringify({...base,...view(s,p)}));continue;}
   ws.send(JSON.stringify({...base,
    phase:s.phase,c:s.c||0,cases:CASES.map((x,i)=>({i,title:x.title,level:x.level,done:p.done?.[x.title]})),title:k.title,intro:k.intro,death:k.death,weapons:k.weapons||null,where:k.w,story:k.s,thread:k.f,rooms:k.rooms,need:k.need,total:k.clues.length,
    solution:s.phase==='end'?{text:k.solution||`Arme : ${k.crime[0]}. Lieu : ${k.crime[1]}. Les alibis vérifiés écartent les autres suspects.`,id:k.culprit,name:k.suspects[k.culprit].name}:null,mode:s.mode,host:s.players[0].id===p.id,left:s.end?Math.max(0,s.end-Date.now()):0,
    clues:[...new Set([...p.clues,...s.shared])].map(clue),voted:!!s.votes[p.id],chat:s.chat,
    suspects:Object.entries(k.suspects).map(([id,x])=>({id,name:x.name,role:x.role,
     alibi:s.asked.includes(id)?x.alibi:null,confront:s.asked.includes(id+':c')?x.confront:null,canConfront:s.shared.includes(x.need)})),
    results:s.phase==='end'?results(s):null}));
  }
 }
}
