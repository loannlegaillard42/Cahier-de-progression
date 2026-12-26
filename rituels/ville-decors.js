/* La ville de l'année : la maison de l'élève. Les noms, les prix et les textes, à relire et à changer librement.
   Les dessins et la place que prend chaque chose sont dans ville-maison.js (même nom des deux côtés).

   MAISON_PIECES     les pièces de la maison, et ce qui s'y trouve la première fois : [chose, colonne, rangée]
   MAISON_RAYONS     ce qui s'achète avec des ducats : { id, nom, prix } ; « offert » : l'élève l'a dès le départ, en tant d'exemplaires
                     « txt » se lit dans la boutique, et chez soi quand on regarde l'objet
   BOUTIQUE          le colporteur, et ce qu'il dit
   MAISON_SOUVENIRS  un souvenir par chapitre, gagné en terminant le chapitre (jamais vendu) :
                     « nom » s'affiche sur l'étiquette, « txt » quand on regarde l'objet. Les faits viennent des fiches de cours.
                     Un chapitre sans ligne ici donne un trophée à son nom. */
var MAISON_PIECES = [
  { id: "chambre", nom: "Ma chambre", mur: "platre", sol: "parquet",
    objets: [["lit", 0, 0], ["bougeoir", 2, 0], ["bureau", 4, 0], ["armoire", 8, 0], ["tapis-raye", 5, 3], ["fenetre", 4, 0]] },
  { id: "cabinet", nom: "Mon cabinet de curiosités", mur: "pierre", sol: "dalles",
    objets: [["vitrine", 5, 3], ["socle", 3, 3], ["socle", 8, 3], ["torche", 3, 0], ["torche", 8, 0]] }
];

var MAISON_RAYONS = {
  meubles: [
    { id: "lit", nom: "Lit de bois", offert: 1 },
    { id: "armoire", nom: "Armoire", offert: 1, fixe: true, txt: "Tes tenues, tes chapeaux et tes compagnons sont rangés ici." },
    { id: "bureau", nom: "Bureau", offert: 1, fixe: true, txt: "Ta table de travail : les cartes à revoir aujourd'hui t'attendent." },
    { id: "bougeoir", nom: "Bougeoir", offert: 1, prix: 15, txt: "On s'éclaire à la bougie. La cire coûte cher : beaucoup utilisent du suif, une graisse animale." },
    { id: "vitrine", nom: "Table d'exposition", offert: 1, prix: 25, txt: "On peut poser de petits objets dessus." },
    { id: "chaise", nom: "Chaise", prix: 10, txt: "Longtemps, la chaise reste rare : on s'assoit sur des bancs ou sur des coffres." },
    { id: "plante", nom: "Fougère", prix: 10, txt: "Au XIXᵉ siècle, les Britanniques se passionnent pour les fougères d'intérieur." },
    { id: "tonneau", nom: "Tonneau", prix: 10, txt: "Les Gaulois fabriquaient déjà des tonneaux. Ils ont peu à peu remplacé les amphores. On peut poser un petit objet dessus." },
    { id: "socle", nom: "Socle de pierre", offert: 2, prix: 10, txt: "Pour mettre un souvenir en valeur." },
    { id: "olivier", nom: "Olivier en pot", prix: 15, txt: "L'olivier, la vigne et le blé : les trois grandes cultures de la Méditerranée antique." },
    { id: "panier", nom: "Panier du compagnon", prix: 15, txt: "Ton compagnon vient s'y coucher." },
    { id: "table", nom: "Grande table", prix: 25, txt: "Au Moyen Âge, on « dresse la table » : des planches sur des tréteaux, rangées après le repas. On peut poser de petits objets dessus." },
    { id: "coffre", nom: "Coffre ferré", prix: 25, txt: "Au Moyen Âge, il sert à la fois d'armoire, de banc et de malle de voyage. On peut poser de petits objets dessus." },
    { id: "commode", nom: "Commode", prix: 30, txt: "Ce meuble à tiroirs apparaît en France à la fin du règne de Louis XIV. On peut poser de petits objets dessus." },
    { id: "luth", nom: "Luth", prix: 30, txt: "Le luth européen descend de l'oud, un instrument du monde arabe." },
    { id: "banquette", nom: "Banquette de velours", prix: 35, txt: "Du velours rouge et de la place pour deux." },
    { id: "bibliotheque", nom: "Bibliothèque", prix: 40, txt: "En Europe, avant l'imprimerie, chaque livre est copié à la main." },
    { id: "longuevue", nom: "Longue-vue sur pied", prix: 40, txt: "En 1609, Galilée tourne une lunette vers le ciel et observe la Lune." },
    { id: "horloge", nom: "Horloge comtoise", prix: 45, txt: "Elle donne la vraie heure." },
    { id: "aquarium", nom: "Aquarium", prix: 50, txt: "Les premiers aquariums publics ouvrent au XIXᵉ siècle." },
    { id: "cheminee", nom: "Cheminée", prix: 60, txt: "Dans un château, elle est souvent la seule source de chaleur de la pièce." },
    { id: "baldaquin", nom: "Lit à baldaquin", prix: 80, txt: "Ses rideaux gardent la chaleur et protègent des regards." }
  ],
  murs: [
    { id: "fenetre", nom: "Fenêtre", offert: 1, prix: 15, txt: "Il fait jour ou nuit, comme dehors." },
    { id: "torche", nom: "Torche", offert: 2, prix: 10, txt: "Elle éclaire la pièce, la nuit." },
    { id: "banniere", nom: "Bannière", prix: 10, txt: "Une bannière permet de se reconnaître de loin, surtout au milieu d'une bataille." },
    { id: "etagere", nom: "Étagère à livres", prix: 15, txt: "Quelques livres, à portée de main." },
    { id: "miroir", nom: "Miroir", prix: 15, txt: "Longtemps, les miroirs de Venise ont été les plus recherchés d'Europe." },
    { id: "guirlande", nom: "Guirlande", prix: 20, txt: "Elle clignote doucement." },
    { id: "tapisserie", nom: "Tapisserie aux mille fleurs", prix: 35, txt: "Vers 1500, on tisse des fonds semés de petites fleurs : les « mille-fleurs »." },
    { id: "vitrail", nom: "Vitrail", prix: 45, txt: "Des morceaux de verre coloré, assemblés avec du plomb." }
  ],
  tapis: [
    { id: "tapis-raye", nom: "Tapis rayé", offert: 1, prix: 10, txt: "Simple et chaud sous les pieds." },
    { id: "tapis-rond", nom: "Tapis rond", prix: 15, txt: "Pour le milieu de la pièce." },
    { id: "tapis-lis", nom: "Tapis bleu et or", prix: 25, txt: "Des fleurs de lis d'or sur fond bleu : les armes des rois de France." },
    { id: "tapis-orient", nom: "Tapis d'Orient", prix: 35, txt: "Des marchands le font venir par la Méditerranée." },
    { id: "tapis-mosaique", nom: "Mosaïque antique", prix: 40, txt: "Les riches maisons romaines ont des sols en mosaïque, faits de petits cubes : les tesselles." }
  ],
  // les murs et les sols : achetés une fois, ils servent dans toutes les pièces
  papiers: [
    { id: "platre", nom: "Plâtre clair", offert: 1 }, { id: "pierre", nom: "Pierre", offert: 1 },
    { id: "brique", nom: "Brique", prix: 20, txt: "On construit en brique là où la bonne pierre manque, comme à Toulouse." }, { id: "lambris", nom: "Lambris de bois", prix: 25, txt: "Des panneaux de bois qui protègent du froid." }, { id: "feuillage", nom: "Feuillage", prix: 25, txt: "Un papier peint dans le goût du XIXᵉ siècle." },
    { id: "damas", nom: "Tenture rouge", prix: 30, txt: "Le damas, un tissu à motifs, doit son nom à la ville de Damas." }, { id: "faience", nom: "Faïence bleue", prix: 30, txt: "Des carreaux bleus et blancs, comme les azulejos du Portugal." }, { id: "etoiles", nom: "Ciel étoilé", prix: 40, txt: "À la Sainte-Chapelle, à Paris, la voûte est peinte en bleu et semée d'étoiles d'or." }
  ],
  sols: [
    { id: "parquet", nom: "Parquet", offert: 1 }, { id: "dalles", nom: "Dalles de pierre", offert: 1 },
    { id: "tomettes", nom: "Tomettes", prix: 20, txt: "De petits carreaux de terre cuite à six côtés, courants en Provence." }, { id: "chevrons", nom: "Parquet à chevrons", prix: 25, txt: "Des lames de bois posées en zigzag." },
    { id: "damier", nom: "Damier de marbre", prix: 30, txt: "Un sol noir et blanc, à la mode dans les palais du XVIIᵉ siècle." }, { id: "mosaique", nom: "Petite mosaïque", prix: 35, txt: "Des centaines de petits cubes de pierre : les tesselles." }
  ]
};

// La boutique : on y paie avec les ducats gagnés en répondant aux questions, jamais avec de l'argent.
var BOUTIQUE = {
  nom: "Le colporteur", qui: "Personnage imaginaire, marchand ambulant : il va de ville en ville, sa marchandise sur le dos",
  perso: { peau: "#C98E62", coiffure: "court", cheveux: "#6B4226", barbe: "courte", tenue: "marchand", chapeau: "toque" },
  accueil: ["Entre ! Ici, on paie en ducats : ils se gagnent en répondant aux questions.", "Regarde tout, touche à tout. Chaque objet a une histoire.", "Te revoilà ! Qu'est-ce qui manque chez toi ?"],
  merci: ["Bon choix ! Prends-en soin.", "Marché conclu !", "Il ira très bien chez toi."],
  pauvre: "Il te manque encore quelques ducats. Une ou deux étapes réussies, et c'est à toi."
};

var MAISON_SOUVENIRS = {
  // ----- 5e -----
  "5e-h1-c1": { id: "couronne", nom: "La couronne impériale", txt: "Le 25 décembre 800, à Rome, le pape couronne Charlemagne empereur." },
  "5e-h1-c2": { id: "lampe", nom: "La lampe de Bagdad", txt: "En 762, les Abbassides fondent Bagdad, leur nouvelle capitale." },
  "5e-h2-c3": { id: "armure", nom: "L'armure du chevalier", txt: "Les seigneurs sont des chevaliers : ils combattent, et s'entraînent dans des tournois." },
  "5e-h2-c4": { id: "notredame", nom: "La maquette de Notre-Dame", txt: "Le chantier de la cathédrale de Paris commence en 1163, à l'initiative de l'évêque Maurice de Sully." },
  "5e-h2-c5": { id: "ecu", nom: "L'écu aux fleurs de lis", txt: "En 1214, Philippe Auguste gagne la bataille de Bouvines : l'autorité du roi est renforcée." },
  "5e-h3-c6": { id: "caravelle", nom: "La maquette de caravelle", txt: "En 1492, Christophe Colomb atteint l'Amérique." },
  "5e-h3-c7": { id: "presse", nom: "La presse de Gutenberg", txt: "Vers 1450, à Mayence, Gutenberg met au point l'imprimerie à caractères mobiles." },
  "5e-h3-c8": { id: "chambord", nom: "La maquette de Chambord", txt: "François Iᵉʳ, roi mécène, fait construire ce château à partir de 1519." },
  "5e-g1-c1": { id: "globe", nom: "Le globe aux 8 milliards", txt: "En 2022, la population mondiale atteint 8 milliards d'humains. Elle était de 2,5 milliards en 1950." },
  "5e-g1-c2": { id: "balance", nom: "La balance des richesses", txt: "En 2015, l'ONU adopte 17 objectifs de développement durable. Le premier : éliminer la pauvreté." },
  // ----- 2de -----
  "2de-h0-intro": { id: "tablette", nom: "La tablette de Sumer", txt: "Vers 3300 av. J.-C., l'écriture naît en Mésopotamie : c'est le début de l'Antiquité." },
  "2de-h1-c1": { id: "amphore", nom: "L'amphore grecque", txt: "Entre 800 et 500 av. J.-C., les Grecs fondent des colonies tout autour de la Méditerranée." },
  "2de-h1-c2": { id: "galere", nom: "La galère de Venise", txt: "Venise bâtit sa puissance sur le commerce et sur ses comptoirs, dans les ports de la Méditerranée." },
  "2de-h2-c3": { id: "planisphere", nom: "La carte du premier tour du monde", txt: "1519-1522 : l'expédition de Magellan et d'Elcano fait le premier tour du monde." },
  "2de-h2-c4": { id: "david", nom: "Le buste du David", txt: "Michel-Ange sculpte le David à Florence entre 1501 et 1504. Il symbolise la liberté de la cité." },
  "2de-h3-c5": { id: "soleil", nom: "Le soleil de Louis XIV", txt: "En 1682, le « roi-soleil » installe la cour à Versailles." },
  "2de-h3-c6": { id: "billofrights", nom: "Le Bill of Rights", txt: "En 1689, l'Angleterre devient une monarchie parlementaire." },
  "2de-g1-c12": { id: "toucan", nom: "Le toucan d'Amazonie", txt: "La forêt encore intacte est un puits de carbone et une immense réserve de biodiversité." },
  "2de-g1-c3": { id: "phare", nom: "Le phare du littoral", txt: "À Soulac-sur-Mer, l'immeuble du Signal est évacué en 2014 : la dune a reculé jusqu'à son pied." },
  // ----- 1re -----
  "1re-h1-c1": { id: "bastille", nom: "La maquette de la Bastille", txt: "Les Parisiens prennent la Bastille le 14 juillet 1789." },
  "1re-h1-c2": { id: "encrier", nom: "L'encrier du congrès de Vienne", txt: "En 1815, le congrès de Vienne redessine les frontières de l'Europe sans consulter les peuples." },
  "1re-h2-c3": { id: "urne", nom: "L'urne de 1848", txt: "En 1848, la Deuxième République instaure le suffrage universel masculin." },
  "1re-g1-c12": { id: "gratteciel", nom: "Le gratte-ciel de Manhattan", txt: "Manhattan concentre le commandement : New York est une métropole mondiale." },
  "1re-g1-qs": { id: "tgv", nom: "Le TGV miniature", txt: "Depuis 2017, la ligne à grande vitesse met Bordeaux à 2 h 04 de Paris." }
};
