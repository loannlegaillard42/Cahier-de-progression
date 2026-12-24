/* La ville de l'année : ceux qui l'habitent. Ce fichier se relit et se corrige comme une fiche de cours.
   - Chaque chapitre a son hôte, devant son bâtiment. Il accueille l'élève, puis pose lui-même les questions à l'intérieur.
   - Ce qu'il dit vient du cours (cours.js) : rien de plus. Il ne parle pas d'événements postérieurs à sa mort.
   - « Personnage imaginaire » est écrit sous le nom de ceux qui n'ont pas existé (géographie, et l'islam : on ne met en scène
     ni Mahomet, ni ses compagnons).
     nom, qui : le nom, et la ligne en dessous ; perso : son apparence (les pièces de l'avatar de Réviser)
     bonjour : les premières phrases, une par écran ; faits : une anecdote à chaque nouvelle visite ; merci : le chapitre est fini
   Un chapitre sans hôte ici est gardé par Hérodote (histoire) ou Ératosthène (géographie). */
var VILLE_HOTES = {
  // ---------- 5e ----------
  "5e-h1-c1": [
    { nom: "Justinien", qui: "Empereur d'Orient, de 527 à 565",
      perso: { peau: "#EDB98A", coiffure: "court", cheveux: "#2A1C14", barbe: "", tenue: "byzantin", chapeau: "couronne" },
      bonjour: ["Je suis Justinien, empereur romain d'Orient. Mon palais est ici, à Constantinople.", "Je veux rendre à l'Empire romain sa puissance d'autrefois. Entre à Sainte-Sophie : j'ai des questions pour toi."],
      faits: ["J'ai fait rassembler les lois des anciens empereurs dans un code. Il porte mon nom.", "À Ravenne, une mosaïque me montre entouré de soldats, de prêtres et de fonctionnaires.", "J'ai agrandi l'Empire par des conquêtes, pour rétablir la puissance de l'ancien Empire romain."],
      merci: "Sainte-Sophie a retrouvé ses couleurs. Grâce à toi, on se souvient de mon empire." },
    { nom: "Charlemagne", qui: "Roi des Francs, empereur de 800 à 814",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#B4612A", barbe: "courte", tenue: "tunique", couleur: "#B03A2E", chapeau: "couronne" },
      bonjour: ["Je suis Charlemagne, roi des Francs. Le 25 décembre 800, à Rome, le pape m'a couronné empereur.", "Justinien a son empire, j'ai le mien. À toi de les comparer !"],
      faits: ["Je gouverne depuis Aix-la-Chapelle, avec des comtes. Mes missi dominici les surveillent.", "J'ai créé des écoles pour former des religieux et des fonctionnaires.", "J'ai fait des conquêtes en Germanie, en Italie et en Espagne."],
      merci: "Tu sais désormais ce qui rapproche nos deux empires, et ce qui les sépare." }
  ],
  "5e-h1-c2": [
    { nom: "Un savant de Bagdad", qui: "Personnage imaginaire, au temps des Abbassides",
      perso: { peau: "#C98E62", coiffure: "court", cheveux: "#B9B9B9", barbe: "longue", tenue: "savant", chapeau: "turban" },
      bonjour: ["Bienvenue ! Je suis savant à Bagdad, la ville que les Abbassides ont fondée en 762.", "Avant eux, les Omeyyades gouvernaient d'ici, à Damas. Entre : je te raconte la naissance de l'islam et de son empire."],
      faits: ["Selon la tradition musulmane, Mahomet part pour Médine en 622. C'est l'Hégire, l'an 1 du calendrier musulman.", "À Damas, musulmans, juifs et chrétiens vivent ensemble. Juifs et chrétiens ont le statut de dhimmis.", "L'empire s'est divisé entre plusieurs califats : Bagdad, Cordoue, Le Caire."],
      merci: "Marchandises, savoirs et hommes circulent. Le tien aussi, maintenant : merci !" }
  ],
  "5e-h2-c3": [
    { nom: "Fulbert de Chartres", qui: "Évêque, vers 960-1028",
      perso: { peau: "#EDB98A", coiffure: "rase", cheveux: "#B9B9B9", barbe: "", tenue: "toge", chapeau: "" },
      bonjour: ["Je suis Fulbert, évêque de Chartres. On m'a demandé ce que se doivent un seigneur et son vassal.", "En 1020, j'ai répondu au duc d'Aquitaine. Et toi, que répondrais-tu ? Entre dans le château."],
      faits: ["Le vassal doit à son seigneur « le conseil et l'aide ». Je l'ai écrit au duc d'Aquitaine.", "L'évêque Adalbéron de Laon voit trois ordres : ceux qui prient, ceux qui combattent et ceux qui travaillent."],
      merci: "Le château est réveillé. Tu ferais un bon conseiller !" }
  ],
  "5e-h2-c4": [
    { nom: "Étienne Boileau", qui: "Prévôt de Paris, vers 1200-1270",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#6B4226", barbe: "courte", tenue: "marchand", chapeau: "toque" },
      bonjour: ["Je suis Étienne Boileau, prévôt de Paris. Le roi Louis IX m'a confié la justice, la police et les impôts de la ville.", "Marchands, artisans, étudiants : tout ce monde me donne bien du travail. Entre, j'ai besoin de toi !"],
      faits: ["Vers 1268, j'ai rassemblé par écrit les règlements de tous les métiers parisiens : c'est le Livre des métiers.", "Avant moi, Philippe Auguste a fait entourer Paris d'une grande enceinte et construire le Louvre.", "En 1163, l'évêque Maurice de Sully a lancé un immense chantier dans l'île de la Cité : une cathédrale."],
      merci: "La ville s'est réveillée : on entend de nouveau les marchands !" }
  ],
  "5e-h2-c5": [
    { nom: "Jeanne d'Arc", qui: "Vers 1412-1431",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#2A1C14", barbe: "", tenue: "chevalier", chapeau: "" },
      bonjour: ["Je suis Jeanne d'Arc. C'est la guerre de Cent Ans, et Charles VII ne contrôle qu'une partie du royaume.", "Ici, à Reims, on sacre les rois. Ils n'ont pas toujours été puissants : entre, je te montre."],
      faits: ["J'ai redonné courage aux troupes du roi. En 1429, Charles VII a été sacré ici, à Reims.", "En 987, Hugues Capet ne possédait qu'un petit domaine, en Île-de-France et dans l'Orléanais.", "En 1214, Philippe Auguste a remporté la victoire de Bouvines."],
      merci: "Reims brille comme un jour de sacre. Merci !" }
  ],
  "5e-h3-c6": [
    { nom: "Soliman le Magnifique", qui: "Sultan ottoman, de 1520 à 1566",
      perso: { peau: "#C98E62", coiffure: "court", cheveux: "#2A1C14", barbe: "courte", tenue: "savant", chapeau: "turban" },
      bonjour: ["Je suis Soliman, sultan de l'Empire ottoman. Mon empire s'étend de la Hongrie à l'Égypte.", "Charles Quint est mon grand rival. Monte à bord : tu verras comment notre monde s'agrandit."],
      faits: ["En 1453, Mehmed II a pris Constantinople. Devenue Istanbul, c'est notre capitale.", "En 1529, mes armées ont assiégé Vienne, sans parvenir à la prendre.", "François Iᵉʳ, le roi de France, s'est allié avec moi contre Charles Quint."],
      merci: "La caravelle peut reprendre la mer. Merci à toi !" },
    { nom: "Charles Quint", qui: "Empereur, 1500-1558",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#B4612A", barbe: "courte", tenue: "humaniste", chapeau: "beret" },
      bonjour: ["Je suis Charles Quint. J'ai hérité de l'Espagne en 1516, et l'on m'a élu empereur en 1519.", "On dit que « le soleil ne se couche jamais » sur mon empire. Sais-tu pourquoi ?"],
      faits: ["Mon empire est réparti entre l'Europe et l'Amérique.", "Le 12 octobre 1492, Christophe Colomb a débarqué sur une île des Caraïbes. Il se croyait arrivé aux Indes.", "En 1552, Las Casas a écrit pour dénoncer la violence des conquérants en Amérique."],
      merci: "Tu connais maintenant mon empire aussi bien que moi." }
  ],
  "5e-h3-c7": [
    { nom: "Laurent de Médicis", qui: "« Le Magnifique », 1449-1492",
      perso: { peau: "#EDB98A", coiffure: "long", cheveux: "#2A1C14", barbe: "", tenue: "marchand", chapeau: "" },
      bonjour: ["Je suis Laurent de Médicis. Ma famille est une riche famille de banquiers de Florence.", "Je protège les artistes et les gens de lettres. Entre sous le dôme : on y parle d'idées nouvelles."],
      faits: ["On me surnomme « le Magnifique ». Je suis un grand mécène : je protège les artistes.", "J'ai fait tracer de nouvelles rues et construire des bâtiments pour embellir Florence.", "Vers 1450, à Mayence, Gutenberg a mis au point l'imprimerie à caractères mobiles."],
      merci: "Florence a retrouvé toute sa beauté. Un vrai travail d'artiste !" }
  ],
  "5e-h3-c8": [
    { nom: "François Iᵉʳ", qui: "Roi de France, de 1515 à 1547",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#6B4226", barbe: "courte", tenue: "byzantin", chapeau: "beret" },
      bonjour: ["Je suis François Iᵉʳ. Je suis devenu roi de France à 20 ans.", "C'est moi qui ai fait construire Chambord. Entre : on va parler du pouvoir des rois."],
      faits: ["En 1539, j'ai imposé le français dans les actes de justice.", "En 1525, à Pavie, Charles Quint m'a fait prisonnier.", "J'ai fait venir Léonard de Vinci en France. Il s'est installé au Clos Lucé, près d'Amboise."],
      merci: "Chambord est réveillé. Tu mérites une fête à la cour !" }
  ],
  "5e-g1-c1": [
    { nom: "Une habitante de New Delhi", qui: "Personnage imaginaire",
      perso: { peau: "#99623F", coiffure: "tresses", cheveux: "#2A1C14", barbe: "", tenue: "tunique", couleur: "#D68910", chapeau: "" },
      bonjour: ["Bienvenue à New Delhi, la capitale de l'Inde ! Depuis 2023, mon pays est le plus peuplé du monde.", "Ma ville grandit très vite. Entre : je te montre pourquoi, et ce que ça change."],
      faits: ["Nous sommes plus de 1,4 milliard. 40 % des Indiens ont moins de 25 ans.", "Beaucoup d'habitants quittent la campagne pour la ville : c'est l'exode rural.", "En 1950, une Indienne avait 5,7 enfants en moyenne. Aujourd'hui, c'est 2."],
      merci: "Tu comprends mieux ma ville, maintenant. Reviens quand tu veux !" }
  ],
  "5e-g1-c2": [
    { nom: "Un habitant du Caire", qui: "Personnage imaginaire",
      perso: { peau: "#C98E62", coiffure: "boucles", cheveux: "#2A1C14", barbe: "courte", tenue: "tunique", couleur: "#2E7D5B", chapeau: "" },
      bonjour: ["Bienvenue ! J'habite au Caire, la capitale de l'Égypte. Riches et pauvres y vivent côte à côte.", "C'est vrai dans une ville, et c'est vrai dans le monde entier. Entre, on va comparer."],
      faits: ["Au bord du Nil, des tours et des hôtels de luxe. Au sud-est, la Cité des Morts, un ancien cimetière où vivent des familles pauvres.", "20 % des habitants de la planète possèdent 94,5 % de la richesse (Oxfam, 2014).", "En 2015, l'ONU a fixé 17 objectifs de développement durable. Le premier : éliminer la pauvreté."],
      merci: "Tu sais lire les inégalités, à toutes les échelles. Merci !" }
  ],

  // ---------- 2de ----------
  "2de-h0-intro": [
    { nom: "Fernand Braudel", qui: "Historien, 1902-1985",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#B9B9B9", barbe: "", tenue: "redingote", chapeau: "" },
      bonjour: ["Je suis Fernand Braudel, historien. J'ai consacré ma thèse à la Méditerranée.", "Pour étudier le passé, on le découpe en périodes. Mais où couper ? Monte dans la tour, on en discute."],
      faits: ["Je distingue trois temps en histoire : court, moyen et long.", "Pour moi, l'événement n'est que l'écume à la surface d'un océan de temps long.", "En 476, Odoacre dépose Romulus Augustule. Depuis le XIXᵉ siècle, ce geste sert de borne à la fin de l'Antiquité."],
      merci: "La tour du temps a repris sa course." }
  ],
  "2de-h1-c1": [
    { nom: "Périclès", qui: "Homme politique athénien, vers 495-429 av. J.-C.",
      perso: { peau: "#EDB98A", coiffure: "boucles", cheveux: "#6B4226", barbe: "courte", tenue: "toge", chapeau: "" },
      bonjour: ["Je suis Périclès. Les Athéniens m'ont élu stratège de nombreuses fois.", "C'est moi qui ai fait construire le Parthénon. Entre, et parlons de ce que la Méditerranée antique nous a laissé."],
      faits: ["J'ai créé des indemnités : grâce à elles, les citoyens pauvres peuvent participer à la vie civique.", "Le Parthénon a été financé en partie par le trésor de la ligue de Délos."],
      merci: "Le Parthénon domine de nouveau la cité." }
  ],
  "2de-h1-c2": [
    { nom: "Al-Idrisi", qui: "Géographe, vers 1100-1165",
      perso: { peau: "#C98E62", coiffure: "court", cheveux: "#2A1C14", barbe: "longue", tenue: "savant", chapeau: "turban" },
      bonjour: ["Je suis Al-Idrisi, géographe. J'ai été formé à Cordoue, et je travaille à Palerme, pour le roi normand Roger II.", "Un savant musulman à la cour d'un roi chrétien : cette mer sépare, mais elle relie aussi. Embarque !"],
      faits: ["Pour Roger II, j'ai réalisé un grand livre de géographie et une carte du monde connu.", "Trois civilisations bordent cette mer : l'Empire byzantin, le monde musulman et l'Occident chrétien.", "En 1146, à Vézelay, Bernard de Clairvaux a prêché la deuxième croisade."],
      merci: "Ma carte est complète, grâce à toi." }
  ],
  "2de-h2-c3": [
    { nom: "Bartolomé de Las Casas", qui: "Religieux dominicain, 1484-1566",
      perso: { peau: "#EDB98A", coiffure: "rase", cheveux: "#B9B9B9", barbe: "", tenue: "moine", chapeau: "" },
      bonjour: ["Je suis Bartolomé de Las Casas. J'ai d'abord été colon : des Indiens travaillaient pour moi.", "Devenu religieux, j'ai dénoncé les violences des conquistadors. Monte à bord : voici comment tout a commencé."],
      faits: ["En 1550-1551, à Valladolid, j'ai défendu la liberté des Amérindiens contre Sepúlveda.", "En 1552, j'ai publié la Très brève relation de la destruction des Indes.", "Le 12 octobre 1492, Colomb a débarqué à Guanahani, où il a rencontré les Taïnos."],
      merci: "Tu ne l'oublieras pas, et c'est l'essentiel. Merci." }
  ],
  "2de-h2-c4": [
    { nom: "Érasme", qui: "Humaniste, vers 1466-1536",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#B9B9B9", barbe: "", tenue: "humaniste", chapeau: "beret" },
      bonjour: ["Je suis Érasme. On me surnomme le « prince des humanistes ».", "Je lis les textes anciens en latin et en grec. Entre sous le dôme : les idées bougent, et l'Église aussi."],
      faits: ["En 1516, j'ai publié une nouvelle traduction du Nouveau Testament, faite à partir du grec.", "Dans l'Éloge de la Folie, je fais parler la Folie pour critiquer le haut clergé.", "Vers 1455, Gutenberg a achevé à Mayence l'impression d'une Bible."],
      merci: "Voilà un esprit bien fait ! Le dôme s'est rallumé." }
  ],
  "2de-h3-c5": [
    { nom: "Louis XIV", qui: "Roi de France, de 1643 à 1715",
      perso: { peau: "#F7D7BC", coiffure: "long", cheveux: "#2A1C14", barbe: "", tenue: "byzantin", chapeau: "couronne" },
      bonjour: ["Je suis Louis XIV. Devenu roi enfant, j'ai connu la révolte de la Fronde.", "En 1682, j'ai fait de Versailles le siège de la cour. Entre : c'est d'ici que l'on gouverne le royaume."],
      faits: ["Colbert m'aide à gouverner. Il applique le mercantilisme : faire entrer le plus d'or et d'argent possible.", "Sur mes frontières, Vauban a édifié une « ceinture de fer » de places fortes.", "En 1685, par l'édit de Fontainebleau, j'ai révoqué l'édit de Nantes de mon grand-père."],
      merci: "Versailles brille de nouveau. Le soleil s'est levé !" }
  ],
  "2de-h3-c6": [
    { nom: "Voltaire", qui: "Écrivain et philosophe, 1694-1778",
      perso: { peau: "#F7D7BC", coiffure: "long", cheveux: "#B9B9B9", barbe: "", tenue: "redingote", chapeau: "" },
      bonjour: ["Je suis Voltaire. J'ai vécu en exil en Angleterre, de 1726 à 1728.", "J'y ai admiré la liberté d'expression et le régime parlementaire. Entre à Westminster : tu verras d'où cela vient."],
      faits: ["Dans mes Lettres philosophiques, je célèbre l'Angleterre et je critique l'absolutisme français.", "En 1689, Guillaume III est devenu roi après avoir accepté le Bill of Rights.", "Charles Iᵉʳ a gouverné sans Parlement de 1629 à 1640. Il a été décapité en 1649."],
      merci: "Westminster est réveillé. Écrivons-le partout !" }
  ],
  "2de-g1-c12": [
    { nom: "Une scientifique en Amazonie", qui: "Personnage imaginaire",
      perso: { peau: "#99623F", coiffure: "chignon", cheveux: "#2A1C14", barbe: "", tenue: "explorateur", chapeau: "" },
      bonjour: ["Bienvenue en Amazonie ! J'étudie cette forêt, et ce que les sociétés en font.", "Bois, or, hydrocarbures, terres agricoles : ses ressources sont convoitées. Entre, et ouvre l'œil."],
      faits: ["Environ 20 % de la forêt a disparu en 50 ans.", "Le mercure de l'orpaillage contamine les poissons, puis les riverains.", "Un aléa devient un risque quand il touche une société vulnérable."],
      merci: "La forêt a retrouvé ses couleurs. Si c'était toujours aussi simple !" }
  ],
  "2de-g1-c3": [
    { nom: "Un garde de parc national", qui: "Personnage imaginaire",
      perso: { peau: "#EDB98A", coiffure: "court", cheveux: "#6B4226", barbe: "courte", tenue: "explorateur", chapeau: "explorateur" },
      bonjour: ["Bienvenue ! Je travaille dans un parc national. La France a des milieux très variés, en métropole et outre-mer.", "On les exploite, on les visite, on les protège. Entre : tout est une question d'équilibre."],
      faits: ["Protéger ne veut pas dire interdire : il existe plusieurs statuts, et plusieurs acteurs.", "Risque = aléa + enjeux vulnérables. En métropole, on craint surtout les inondations, les sécheresses et l'érosion côtière.", "Avec l'outre-mer, la France possède la 2ᵉ ZEE du monde."],
      merci: "Du littoral à la montagne, tout est réveillé. Merci !" }
  ],

  // ---------- 1re ----------
  "1re-h1-c1": [
    { nom: "Olympe de Gouges", qui: "Femme de lettres, 1748-1793",
      perso: { peau: "#F7D7BC", coiffure: "chignon", cheveux: "#B9B9B9", barbe: "", tenue: "tunique", couleur: "#7D3C98", chapeau: "" },
      bonjour: ["Je suis Olympe de Gouges, femme de lettres. Je me suis engagée dans la Révolution.", "On a proclamé les droits de l'homme. Et ceux de la femme ? Entre dans la Bastille, on en parle."],
      faits: ["En 1791, j'ai publié la Déclaration des droits de la femme et de la citoyenne.", "En juin 1791, la fuite du roi a été arrêtée à Varennes. On l'a soupçonné de trahison.", "Le 10 août 1792, Louis XVI a été détrôné."],
      merci: "On se souviendra de nous. Merci, citoyenne, citoyen !" }
  ],
  "1re-h1-c2": [
    { nom: "Eugène Delacroix", qui: "Peintre romantique, 1798-1863",
      perso: { peau: "#EDB98A", coiffure: "long", cheveux: "#2A1C14", barbe: "", tenue: "redingote", chapeau: "" },
      bonjour: ["Je suis Eugène Delacroix, peintre romantique.", "De Vienne à Paris, l'Europe hésite entre l'ordre ancien et la révolution. Entre : je l'ai vue de près."],
      faits: ["J'ai peint Le 28 juillet 1830. La Liberté guidant le peuple.", "En 1824, j'ai peint les Scènes des massacres de Scio.", "En juillet 1830, une révolution a renversé Charles X en trois jours."],
      merci: "Quelles couleurs ! Je n'aurais pas fait mieux." }
  ],
  "1re-h2-c3": [
    { nom: "Victor Hugo", qui: "Poète et romancier, 1802-1885",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#B9B9B9", barbe: "courte", tenue: "redingote", chapeau: "" },
      bonjour: ["Je suis Victor Hugo, poète et romancier. Je me suis opposé au coup d'État du 2 décembre 1851.", "Proscrit, j'ai vécu en exil. Entre à l'Hôtel de Ville : tu sauras comment on en est arrivé là."],
      faits: ["En 1853, j'ai publié Les Châtiments contre « Napoléon le Petit ».", "J'ai refusé l'amnistie de 1859. Je ne suis rentré en France qu'en 1870.", "Le 10 décembre 1848, Louis-Napoléon Bonaparte a été élu président, avec environ 74 % des voix."],
      merci: "L'Hôtel de Ville est réveillé. La mémoire aussi." }
  ],
  "1re-g1-c12": [
    { nom: "Jean Gottmann", qui: "Géographe, 1915-1994",
      perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#6B4226", barbe: "", tenue: "redingote", chapeau: "" },
      bonjour: ["Je suis Jean Gottmann, géographe. J'ai longtemps travaillé aux États-Unis.", "De Boston à Washington, j'ai décrit une étendue presque continue de villes. Entre à Manhattan, tu verras."],
      faits: ["En 1961, j'ai donné un nom à cet ensemble de villes : « Megalopolis ».", "Commandement, activités, habitants : tout se concentre dans les plus grandes villes. C'est la métropolisation."],
      merci: "La métropole a rallumé ses fenêtres. Merci !" }
  ],
  "1re-g1-qs": [
    { nom: "Jean-François Gravier", qui: "Géographe, 1915-2005",
      perso: { peau: "#EDB98A", coiffure: "court", cheveux: "#B9B9B9", barbe: "", tenue: "redingote", chapeau: "" },
      bonjour: ["Je suis Jean-François Gravier, géographe. En 1947, j'ai publié Paris et le désert français.", "J'y dénonçais la domination de la capitale. Entre : les choses ont-elles changé ?"],
      faits: ["J'ai écrit que l'agglomération parisienne se comporte « comme un groupe monopoleur dévorant la substance nationale ».", "Les lois Defferre, en 1982, ont donné plus de pouvoirs aux collectivités."],
      merci: "Paris est réveillé… et le reste du pays aussi !" }
  ]
};

// Les passants : des habitants imaginaires, à l'époque de la classe. Ils font réviser ce qu'on a déjà vu.
var VILLE_PASSANTS = {
  "5e": [
    { nom: "Une marchande", perso: { peau: "#C98E62", coiffure: "tresses", cheveux: "#6B4226", barbe: "", tenue: "marchand", chapeau: "" } },
    { nom: "Un paysan", perso: { peau: "#EDB98A", coiffure: "court", cheveux: "#B4612A", barbe: "courte", tenue: "paysan", chapeau: "paille" } },
    { nom: "Une pèlerine", perso: { peau: "#F7D7BC", coiffure: "long", cheveux: "#E3C27D", barbe: "", tenue: "pelerin", chapeau: "pelerin" } },
    { nom: "Un moine", perso: { peau: "#99623F", coiffure: "rase", cheveux: "#2A1C14", barbe: "", tenue: "moine", chapeau: "capuche" } }
  ],
  "2nde": [
    { nom: "Une marchande", perso: { peau: "#C98E62", coiffure: "chignon", cheveux: "#2A1C14", barbe: "", tenue: "marchand", chapeau: "" } },
    { nom: "Un étudiant", perso: { peau: "#99623F", coiffure: "court", cheveux: "#2A1C14", barbe: "", tenue: "humaniste", chapeau: "beret" } },
    { nom: "Une voyageuse", perso: { peau: "#F7D7BC", coiffure: "tresses", cheveux: "#B4612A", barbe: "", tenue: "explorateur", chapeau: "explorateur" } }
  ],
  "1ere": [
    { nom: "Une ouvrière", perso: { peau: "#EDB98A", coiffure: "chignon", cheveux: "#6B4226", barbe: "", tenue: "paysan", chapeau: "" } },
    { nom: "Un garde national", perso: { peau: "#F7D7BC", coiffure: "court", cheveux: "#2A1C14", barbe: "courte", tenue: "sansculotte", chapeau: "bicorne" } },
    { nom: "Un bourgeois", perso: { peau: "#C98E62", coiffure: "court", cheveux: "#B9B9B9", barbe: "courte", tenue: "redingote", chapeau: "hautforme" } }
  ]
};
var VILLE_PAROLES = {
  accueil: ["Te voilà enfin ! Je suis Hérodote. J'ai raconté l'histoire pour que l'on n'oublie pas.",
    "Mais cette ville s'est endormie. Ses bâtiments ont perdu leurs couleurs, et la mémoire avec.",
    "Entre, réponds aux questions : à chaque étape réussie, un bâtiment se réveille un peu plus."],
  question: ["Tiens, toi qui étudies… J'ai un trou de mémoire !", "Une question, si tu as un instant ?", "On m'a dit que tu connaissais ton cours. Voyons ça !"],
  // quand ils n'ont pas de question à poser : comment marche la ville
  bavardage: ["Chaque bâtiment se réveille quand on réussit ses étapes. Tu nous aides ?", "Pour relire ton cours, touche le panneau devant la porte du bâtiment.", "Les questions ratées reviennent à la fontaine, sur la place.", "Reviens me voir quand tu auras réussi une étape : j'aurai une question pour toi."]
};
