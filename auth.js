// Comptes : pseudo + mot de passe (haché avec PBKDF2, jamais stocké en clair).
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function hash(pass,salt){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256));
}
export async function auth(store,b){
 const no=error=>Response.json({error}),u=await store.get('user');
 if(b.register){
  if(u)return no('Ce pseudo est déjà pris.');
  const salt=crypto.randomUUID();
  await store.put('user',{salt,hash:await hash(b.pass,salt),account:b.account});
  return Response.json({account:b.account,created:true});
 }
 const lock=await store.get('lock')||{n:0,until:0};
 if(Date.now()<lock.until)return no('Trop d’essais. Attends une minute.');
 if(!u||u.hash!==await hash(b.pass,u.salt)){
  lock.n++;if(lock.n>=5){lock.n=0;lock.until=Date.now()+6e4;}
  await store.put('lock',lock);return no('Pseudo ou mot de passe incorrect.');
 }
 await store.put('lock',{n:0,until:0});return Response.json({account:u.account});
}
