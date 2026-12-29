export const CASES=[{
title:'Le silence du 402',level:'Facile',minutes:10,culprit:'emile',proofs:[0,1,5,6],need:2,
intro:'Marc Delcourt, directeur de l’hôtel Varenne, est mort dans la 402, verrou fermé de l’intérieur. Entre 21 h 30 et 22 h.',
rooms:['CHAMBRE 402','SERVICE','RÉSERVE','RÉCEPTION / RUE','ARRIÈRE'],
solution:'Avec le passe de son trousseau, Émile entre à 21 h 42. Il referme le verrou depuis le couloir avec son cordon tire-câble, puis sort par l’arrière à 21 h 54. Claire et Sarah ont menti sur leur visite, faite avant le meurtre.',
clues:[
['Journal de la serrure','21 h 42 : la 402 est ouverte avec le passe maintenance n° 2.'],
['Registre du matériel','18 h : passe n° 2 et clé de l’ascenseur de service, même trousseau, signés « E.G. ». Jamais rendus.'],
['Caméra de la réception','Claire est à son poste de 21 h 28 à 22 h 05 sans interruption.'],
['GPS du taxi','Sarah monte à 21 h 34. Le taxi ne revient pas à l’hôtel.'],
['Tasse disparue','La seconde tasse de la 402 est à la réception, avec le rouge à lèvres de Claire.'],
['Serrure analysée','Fibre bleue de cordon tire-câble ciré sur le verrou. Une boucle glissée sous la porte permet de le fermer depuis le couloir.'],
['Caméra de service','21 h 54 : une silhouette en veste de travail quitte l’hôtel par l’arrière.']],
suspects:{
claire:{name:'Claire Morel',role:'Directrice adjointe. Marc avait découvert des écarts dans ses comptes.',alibi:'Je n’ai pas quitté la réception de toute la soirée.',need:4,confront:'D’accord. Je suis montée à 21 h 10 le supplier. Il était bien vivant quand je suis redescendue.'},
emile:{name:'Émile Garnier',role:'Technicien. Marc venait de le licencier.',alibi:'Je suis parti à 21 h 20. Mon trousseau ? Rendu en partant.',need:1,confront:'J’ai dû oublier de le rendre. N’importe qui a pu le prendre.'},
sarah:{name:'Sarah Delcourt',role:'Sœur de la victime, en conflit pour un héritage.',alibi:'Je ne suis jamais montée le voir ce soir.',need:3,confront:'Je suis montée à 21 h 15, après lui avoir écrit « je viens ce soir ». Puis j’ai pris mon taxi.'}}},{
title:'La dernière enchère',level:'Expert',minutes:15,culprit:'hugo',proofs:[1,3,4,5],need:3,
intro:'Soir de gala à la maison de ventes Lanz. À 22 h 40, le commissaire-priseur Victor Lanz est retrouvé empoisonné dans son bureau.',
rooms:['BUREAU DE VICTOR','COULOIR','ATELIER','SALLE DES VENTES','COUR'],
solution:'Hugo avait peint la copie vendue ce soir et Victor allait la faire expertiser. À 21 h 20, il dépose au bureau un glaçon empoisonné moulé dans son atelier, puis part à 21 h 40. Victor, qui prend toujours un glaçon, se sert plus tard. Le poison agit quand Hugo est déjà loin.',
clues:[
['Analyse toxicologique','La bouteille est saine. Le poison était dans le verre, avalé entre 22 h 10 et 22 h 30.'],
['Le verre','Le whisky est dilué. Victor le prenait toujours avec un seul glaçon, tiré du bac de son bureau.'],
['Badge de sortie','Hugo quitte le bâtiment à 21 h 40 et ne revient pas.'],
['Caméra de 21 h 20','Hugo entre dans le bureau vide avec un petit sac isotherme.'],
['Congélateur de l’atelier','Un moule à glaçons avec une case vide, à côté d’un réactif de restauration très toxique.'],
['Contre-expertise','Le tableau vendu ce soir est une copie, avec un vernis récent de l’atelier.'],
['Agenda de Victor','« Lundi, expert. D’ici là, ne rien dire à H. »'],
['Caméra de 22 h','Hélène entre en criant et ressort à 22 h 05. Elle n’approche pas du bar.'],
['Contrat','Nadia devient seule propriétaire si Victor meurt. Elle lui a écrit : « Après ce soir, tout change. »'],
['Journal des rondes','Aucun passage enregistré entre 22 h et 22 h 30. Mégots frais dans la cour.']],
suspects:{
helene:{name:'Hélène Lanz',role:'Ex-épouse et collectionneuse.',alibi:'Je n’ai pas vu Victor ce soir.',need:7,confront:'Nous nous sommes disputés au sujet de la pension. Il ne buvait rien quand je suis partie.'},
nadia:{name:'Nadia Ferrand',role:'Associée de Victor.',alibi:'Nos rapports étaient excellents.',need:8,confront:'Il voulait dissoudre la société. Je comptais l’annoncer après le gala.'},
hugo:{name:'Hugo Bellec',role:'Restaurateur de tableaux.',alibi:'Je suis parti à 21 h 40, bien avant sa mort.',need:3,confront:'Ce sac ? Des pigments à garder au frais. Je passais seulement le saluer.'},
paul:{name:'Paul Renard',role:'Agent de sécurité.',alibi:'À 22 h 15, je faisais ma ronde. Tout était calme.',need:9,confront:'J’étais dehors à fumer. Je n’ai rien vu du tout.'}}}];
CASES.push(...[{"title": "La nuit du phare", "level": "Normal", "minutes": 10, "culprit": "yann", "proofs": [1, 5, 6], "need": 2, "intro": "Le gardien Loïc Kermarec est retrouvé mort au pied de l’escalier du phare d’Armor, sur son îlot.", "rooms": ["LANTERNE", "ESCALIER", "CALE", "STATION RADIO", "PORT"], "solution": "Yann accoste à l’échelle côté mer, pousse Loïc qui allait dénoncer sa contrebande, puis repart avant la marée basse.", "clues": [["La montre brisée", "La montre de Loïc s’est arrêtée à 23 h 10."], ["Registre du port", "Le canot de Yann sort à 22 h 40 et rentre à 23 h 35."], ["Bande radio", "Lise parle en direct depuis la station de 22 h 50 à 23 h 30."], ["Le bar du port", "Trois témoins voient Marc au comptoir jusqu’à minuit."], ["Billet froissé", "« Lise, je ne céderai pas. » Il date de la semaine dernière."], ["Algues fraîches", "Des traces d’algues montent depuis l’échelle côté mer, accessible seulement en bateau."], ["Gant goudronné", "Un gant de batelier est coincé dans la rampe de l’escalier."]], "suspects": {"yann": {"name": "Yann Le Goff", "role": "Batelier.", "alibi": "Mon canot n’a pas bougé ce soir.", "need": 1, "confront": "J’ai relevé des casiers. Je ne suis pas allé au phare."}, "lise": {"name": "Lise Kermarec", "role": "Sœur du gardien.", "alibi": "Je ne me disputais jamais avec lui.", "need": 4, "confront": "Nous voulions tous deux la maison. C’est vrai."}, "marc": {"name": "Marc Riou", "role": "Ancien gardien remplacé par Loïc.", "alibi": "J’étais chez moi.", "need": 3, "confront": "J’étais au bar. Je ne voulais pas avouer que j’avais bu."}}}, {"title": "Minuit au musée", "level": "Difficile", "minutes": 15, "culprit": "clara", "proofs": [1, 4, 6], "need": 3, "intro": "Le chef de la sécurité est retrouvé mort près d’une vitrine vide. L’alarme n’a jamais sonné.", "rooms": ["SALLE DES JOYAUX", "GALERIE", "VESTIAIRE", "POSTE DE GARDE", "TOIT"], "solution": "Clara coupe l’alarme avec son code de guide, est surprise devant la vitrine, puis cache le diamant dans son audioguide.", "clues": [["Verrière brisée", "Les éclats sont tombés vers l’extérieur : la vitre a été cassée de l’intérieur."], ["Journal de l’alarme", "23 h 47 : alarme coupée avec le code des guides."], ["Caméra du hall", "Hugo Masson quitte le musée à 23 h 15 et ne revient pas."], ["Ticket de taxi", "Le directeur est à l’aéroport à 23 h 50."], ["Audioguide n° 7", "Son boîtier a été rouvert. Il est rangé dans le casier de Clara."], ["Lettre de menace", "Le directeur avait reçu des menaces de Hugo."], ["Fibre de velours", "Le velours de la vitrine est retrouvé dans la manche de l’uniforme de guide."]], "suspects": {"clara": {"name": "Clara Vidal", "role": "Guide du musée.", "alibi": "Je suis partie à 22 h.", "need": 1, "confront": "N’importe quel guide connaît ce code."}, "hugom": {"name": "Hugo Masson", "role": "Restaurateur renvoyé.", "alibi": "Je n’ai jamais menacé personne.", "need": 5, "confront": "Une lettre écrite sous la colère, rien de plus."}, "directeur": {"name": "Étienne Roux", "role": "Directeur, endetté.", "alibi": "J’étais au musée jusqu’à minuit.", "need": 3, "confront": "J’ai menti : je prenais un vol pour voir mes créanciers."}}}]);
export const clean=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/,/g,'.').replace(/\s|€|°/g,'').replace(/[h:]00$|h$/,'').replace('h','');
export function score(vote,k,errors=0){
 if(!vote)return 0;
 const step=k.need===2?250:200,good=vote.proofs.filter(i=>k.proofs.includes(i)).length;
 const base=(vote.suspect===k.culprit?1000-k.need*step:-200)+good*step;
 return Math.max(0,base-(vote.proofs.length-good)*150-errors*50);
}
// En coopération, l’équipe accuse à la majorité ; une égalité ne désigne personne.
export function results(s){
 const k=CASES[s.c||0];
 const list=s.players.map(p=>({name:p.name,vote:s.votes[p.id],errors:p.err||0,wrong:(s.votes[p.id]?.proofs||[]).filter(i=>!k.proofs.includes(i)).length,points:score(s.votes[p.id],k,p.err||0)+(s.mode==='versus'?p.shared*50:0)}));
 let team=null;
 if(s.mode==='coop'){
  const n={};Object.values(s.votes).forEach(v=>n[v.suspect]=(n[v.suspect]||0)+1);
  const top=Object.entries(n).sort((a,b)=>b[1]-a[1]);
  const pick=top[0]&&top[0][1]>(top[1]?.[1]||0)?top[0][0]:null;
  team={correct:pick===k.culprit,points:Math.round(list.reduce((a,p)=>a+p.points,0)/list.length)};
 }
 return {team,list:list.sort((a,b)=>b.points-a.points)};
}
