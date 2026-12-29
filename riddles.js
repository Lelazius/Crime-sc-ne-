// Énigmes de logique, avec noms et valeurs tirés au hasard. Chacune rend [question, bonne réponse, choix].
const n=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),mix=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const names=()=>mix(['Alex','Bianca','Cyril','Dora','Enzo','Fanny','Gaël','Hana']);
const nums=a=>[a,...mix([-3,-2,-1,1,2,3,4].map(d=>a+d).filter(v=>v>0)).slice(0,3)];
const num=(q,a)=>[q,a,nums(a)],L=i=>String.fromCharCode(65+i);
const G=[
()=>{const [a,b,c]=names();return [`${a} est plus grand que ${b}. ${c} est plus petit que ${b}. Qui est le plus petit ?`,c,[a,b,c,'Impossible à savoir']]},
()=>{const [a,b,c]=names();return [`Un seul dit vrai. ${a} : « ${b} ment. » ${b} : « ${c} ment. » ${c} : « ${a} et ${b} mentent. » Qui dit vrai ?`,b,[a,b,c,'Personne']]},
()=>{const [r,v,b]=mix(['rouge','verte','bleue','noire']);return [`Une clé est dans un des 3 coffres et un seul écriteau est vrai. Coffre ${r} : « Elle est ici. » Coffre ${v} : « Elle n’est pas ici. » Coffre ${b} : « Elle n’est pas dans le ${r.replace(/e$/,'')}. » Où est la clé ?`.replace('dans le ','dans le coffre '),'Coffre '+v,['Coffre '+r,'Coffre '+v,'Coffre '+b,'Impossible à savoir']]},
()=>{const [w,x,y,z]=names();return [`${x} arrive avant ${y}. ${z} arrive après ${y}. ${w} arrive avant ${x}. Qui arrive en deuxième ?`,x,[w,x,y,z]]},
()=>{const J=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'],d=n(0,6);return [`Avant-hier, c’était ${J[d]}. Quel jour sera-t-on demain ?`,J[(d+3)%7],[0,1,2,3].map(i=>J[(d+1+i)%7])]},
()=>{const [a,b,c]=names();return [`La mère de ${c} a trois enfants : ${a}, ${b} et… qui ?`,c,[a,c,'La mère','Impossible à savoir']]},
()=>{const s=n(0,8),p=n(2,3),l=i=>L(s+i*p);return [`Quelle lettre suit : ${l(0)}, ${l(1)}, ${l(2)}, ${l(3)} ?`,l(4),[l(4),L(s+4*p-1),L(s+4*p+1),L(s+4*p+2)]]},
()=>{const k=n(0,5);return num(`Quel nombre suit : ${[1,2,3,4].map(i=>i*i+k).join(', ')} ?`,25+k)},
()=>{const k=n(3,7);return num(`Des gants de ${k} couleurs sont mélangés dans le noir. Combien en prendre au minimum pour être sûr d’en avoir deux de la même couleur ?`,k+1)},
()=>{const k=n(4,9);return num(`${k} serruriers taillent ${k} clés en ${k} minutes. Combien de minutes pour que 100 serruriers taillent 100 clés ?`,k)},
()=>{const D=['nord','est','sud','ouest'],t=[0,0,0].map(()=>n(0,1)?1:3),end=t.reduce((a,b)=>a+b,0)%4;return [`Tu regardes le nord. Tu tournes ${t.map(v=>v===1?'à droite':'à gauche').join(', puis ')}. Vers où regardes-tu ?`,D[end],D]},
()=>{const a=n(1,4),c=a+n(1,5-a>0?5-a:1),b=a+c,x=`${a}${b}${c}`;return [`Code à 3 chiffres : le premier est ${a}, le dernier vaut ${c-a} de plus, celui du milieu est la somme des deux autres.`,x,[x,`${a}${b+1}${c}`,`${c}${b}${a}`,`${a}${b}${c+1}`]]}];
const make=g=>{const [q,a,c]=g();return [q,[String(a)],mix(c.map(String))]};
export const makeRiddles=count=>mix(G).slice(0,count).map(make);
export function newRiddle(old){let r;do r=make(mix(G)[0]);while(r[0]===old);return r;}
