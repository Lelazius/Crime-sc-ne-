// Énigmes tirées au hasard à chaque partie : [question, réponses acceptées].
const n=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),mix=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),one=a=>mix(a)[0];
const G=[
()=>{const a=n(2,9),d=n(3,7);return [`Suite : ${a}, ${a+d}, ${a+2*d}, ${a+3*d}, … ?`,a+4*d]},
()=>{const a=n(2,5);return [`Suite : ${a}, ${a*2}, ${a*4}, ${a*8}, … ?`,a*16]},
()=>{const k=n(3,9),x=n(4,15),b=n(2,12);return [`Je pense à un nombre. Je le multiplie par ${k}, j’ajoute ${b} et j’obtiens ${x*k+b}. Lequel ?`,x]},
()=>{const w=one(['CLEF','PREUVE','MOBILE','ALIBI','SUSPECT','POISON','INDICE']);return [`Chaque lettre a été avancée d’un rang : ${[...w].map(c=>String.fromCharCode((c.charCodeAt(0)-64)%26+65)).join('')}. Quel est le mot ?`,w.toLowerCase()]},
()=>{const w=one(['TEMOIN','ENQUETE','CADAVRE','SERRURE','MENSONGE','COUPABLE']);return [`Remets à l’endroit ce mot écrit à l’envers, puis compte ses lettres : ${[...w].reverse().join('')}. Combien ?`,w.length]},
()=>{const h=n(14,20),d=n(2,5)*10+5;return [`Un suspect part à ${h} h 30 et marche ${d} minutes. Combien de minutes après ${h} h arrive-t-il ?`,30+d]},
()=>{const k=n(2,6),p=n(3,9);return [`${k} indices identiques valent ${k*p} points. Combien valent ${k+3} indices ?`,(k+3)*p]},
()=>{const c=n(2,8),a=c*2,b=n(1,9);return [`Code à 3 chiffres : le 1er est le double du 3e, le 3e vaut ${Math.min(c,4)}, le 2e vaut ${b}. Quel est le code ?`,`${Math.min(c,4)*2}${b}${Math.min(c,4)}`]},
()=>{const t=n(3,9)*10,d=n(2,8);return [`Un père et sa fille ont ${t} ans à eux deux, et il a ${t-2*d} ans de plus qu’elle. Quel âge a la fille ?`,d]},
()=>{const h=n(1,11);return [`Quel angle, en degrés, forment les aiguilles à ${h} h pile (le plus petit) ?`,Math.min(h,12-h)*30]}];
// Quatre choix : la bonne réponse et trois leurres proches.
function choices(a){
 const out=new Set([String(a)]);
 if(typeof a==='string'&&!/^\d+$/.test(a))for(const w of mix(['clef','preuve','mobile','alibi','suspect','poison','indice']))out.size<4&&out.add(w);
 else while(out.size<4){const v=+a+one([-1,1])*n(1,typeof a==='string'?30:6);if(v>0)out.add(String(v));}
 return mix([...out]);
}
export const makeRiddles=count=>mix(G).slice(0,count).map(g=>{const [q,a]=g();return [q,[String(a)],choices(a)]});
