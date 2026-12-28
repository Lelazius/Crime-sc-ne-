export const CLUES=[
['Journal de la serrure','21 h 42 : la 402 est ouverte avec le passe maintenance n° 2.'],
['Registre du matériel','18 h : passe n° 2 et clé de l’ascenseur de service, même trousseau, signés « E.G. ». Jamais rendus.'],
['Caméra de la réception','Claire est à son poste de 21 h 28 à 22 h 05 sans interruption.'],
['GPS du taxi','Sarah monte à 21 h 34. Le taxi ne revient pas à l’hôtel.'],
['Tasse disparue','La seconde tasse de la 402 est à la réception, avec le rouge à lèvres de Claire.'],
['Serrure analysée','Fibre bleue de cordon tire-câble ciré sur le verrou. Une boucle glissée sous la porte permet de le fermer depuis le couloir.'],
['Caméra de service','21 h 54 : une silhouette en veste de travail quitte l’hôtel par l’arrière.']];
export const SUSPECTS={
claire:{name:'Claire Morel',role:'Directrice adjointe. Marc avait découvert des écarts dans ses comptes.',alibi:'Je n’ai pas quitté la réception de toute la soirée.',need:4,confront:'D’accord. Je suis montée à 21 h 10 le supplier. Il était bien vivant quand je suis redescendue.'},
emile:{name:'Émile Garnier',role:'Technicien. Marc venait de le licencier.',alibi:'Je suis parti à 21 h 20. Mon trousseau ? Rendu en partant.',need:1,confront:'J’ai dû oublier de le rendre. N’importe qui a pu le prendre.'},
sarah:{name:'Sarah Delcourt',role:'Sœur de la victime, en conflit pour un héritage.',alibi:'Je ne suis jamais montée le voir ce soir.',need:3,confront:'Je suis montée à 21 h 15, après lui avoir écrit « je viens ce soir ». Puis j’ai pris mon taxi.'}};
const PROOFS=[0,1,5,6];
export function score(vote){
 if(!vote)return 0;
 return (vote.suspect==='emile'?500:0)+vote.proofs.filter(i=>PROOFS.includes(i)).length*250;
}
// En coopération, l’équipe accuse à la majorité ; une égalité ne désigne personne.
export function results(s){
 const list=s.players.map(p=>({name:p.name,vote:s.votes[p.id],points:score(s.votes[p.id])+(s.mode==='versus'?p.shared*50:0)}));
 let team=null;
 if(s.mode==='coop'){
  const n={};Object.values(s.votes).forEach(v=>n[v.suspect]=(n[v.suspect]||0)+1);
  const top=Object.entries(n).sort((a,b)=>b[1]-a[1]);
  const pick=top[0]&&top[0][1]>(top[1]?.[1]||0)?top[0][0]:null;
  team={correct:pick==='emile',points:Math.round(list.reduce((a,p)=>a+p.points,0)/list.length)};
 }
 return {team,list:list.sort((a,b)=>b.points-a.points)};
}
