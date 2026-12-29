// Mode « coupable parmi nous » : le coupable est l’un des joueurs.
const T=[['Veste',['rouge','verte','noire']],['Chaussures',['bottes','baskets','mocassins']],['Objet',['parapluie','briquet','montre']]];
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const say=([a,v])=>`${T[a][0]} : le coupable n’avait PAS « ${T[a][1][v]} ».`;
export function deal(s){
 const all=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)all.push([a,b,c]);
 const combos=mix(all).slice(0,s.players.length);
 s.players.forEach((p,i)=>{p.traits=combos[i];p.hand=[];});
 const bad=mix(s.players)[0];s.culprit=bad.id;s.board=[];
 const clues=mix(T.flatMap((_,a)=>[0,1,2].filter(v=>v!==bad.traits[a]).map(v=>[a,v])));
 clues.forEach((c,i)=>s.players[i%s.players.length].hand.push({c,used:false}));
}
export function announce(s,p,i,fake){
 const h=p.hand[i];if(!h||h.used)return false;
 h.used=true;
 // Seul le coupable peut déformer un indice : il « élimine » alors sa propre caractéristique.
 const c=fake&&p.id===s.culprit?[h.c[0],p.traits[h.c[0]]]:h.c;
 s.board.push(`${p.name} annonce — ${say(c)}`);return true;
}
export function verdict(s){
 const n={};Object.values(s.votes).forEach(v=>n[v.suspect]=(n[v.suspect]||0)+1);
 const caught=(n[s.culprit]||0)*2>s.players.length-1;
 const bad=s.players.find(p=>p.id===s.culprit);
 return {caught,name:bad.name,list:s.players.map(p=>({id:p.id,name:p.name,points:p.id===s.culprit?(caught?0:1000):(s.votes[p.id]?.suspect===s.culprit?600:0)}))};
}
export function view(s,p){
 return {role:p.id===s.culprit?'coupable':'enquêteur',
  cards:s.players.map(x=>({id:x.id,name:x.name,avatar:x.avatar,xp:x.xp||0,look:x.look,traits:x.traits.map((v,a)=>`${T[a][0]} : ${T[a][1][v]}`)})),
  me:p.id,hand:p.hand.map((h,i)=>({i,text:say(h.c),used:h.used})),board:s.board,
  results:s.phase==='end'?verdict(s):null};
}
