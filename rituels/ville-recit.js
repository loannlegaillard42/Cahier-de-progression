/* La ville de l'année : l'histoire qui accompagne l'élève. Ce fichier se relit et se corrige comme une fiche de cours.
   PROPOSITION À RELIRE : l'intrigue et les phrases peuvent toutes être remplacées, sans toucher au reste.

   La même idée dans les trois villes : la mémoire de la ville s'est effacée. Un grand livre a perdu ses pages, une par quartier.
   En révisant, l'élève les fait revenir. À la fin de l'année, il découvre qui les effaçait.

   Trois règles, vérifiées par un essai :
   - Un personnage historique ne raconte jamais l'intrigue : il ne dit que des choses vraies (Hérodote parle de son enquête, avec
     ses propres mots, dans la traduction de Larcher, 1850). L'intrigue est racontée par un guide imaginaire, et c'est écrit sous son nom.
   - Rien de plus de 150 signes, ni de plus de trois phrases-écrans à la suite.
   - Aucune mise en scène de Mahomet, ni de ses compagnons.

   Pour chaque classe :
     livre      son titre ; objet : comment on l'appelle sur les boutons ; page, pages : le nom d'une page (« page », « une ») ; son dessin est dans ville-ambiances.js
     guide      le personnage imaginaire qui raconte
     debut      la première visite ; « h » devant une phrase : c'est Hérodote qui la dit
     quartiers  la clé : histoire ou geo, et le numéro du thème (0 : l'introduction)
                  question  ce que demande la page du quartier
                  apport    ce que dit le guide quand tous les chapitres du quartier sont finis
                  vie       ce que dit un habitant revenu dans la rue
     indices    l'enquête avance d'un indice à chaque quartier terminé, dans l'ordre où l'élève les termine
     presque    quand il ne reste qu'un quartier
     fin        quand tout est fini ; ou en juin et en juillet, quand tout ce que le professeur a ouvert est fini
   VILLE_TRACES : la phrase qui s'écrit dans le livre quand un chapitre est fini. Elle vient de l'essentiel du cours (cours.js). */
var VILLE_RECIT = {
  "5e": {
    livre: "Le manuscrit de la ville", objet: "le livre", page: "page", pages: "pages",
    guide: { nom: "Le copiste", qui: "Personnage imaginaire, moine copiste",
      perso: { peau: "#F7D7BC", coiffure: "rase", cheveux: "#B4612A", barbe: "courte", tenue: "moine", chapeau: "" } },
    debut: ["Te voilà ! Je suis copiste. Ce grand livre garde la mémoire de la ville.",
      "Une nuit, l'encre s'est effacée. Chaque quartier a perdu sa page, et la ville s'est endormie.",
      { h: "Je suis Hérodote. J'ai enquêté pour « préserver de l'oubli les actions des hommes ». À toi de mener l'enquête !" }],
    quartiers: {
      "histoire 1": { question: "Que se passe-t-il quand des mondes voisins se rencontrent ?",
        apport: "Constantinople, Aix-la-Chapelle, Bagdad : une seule page pour trois mondes voisins.",
        vie: "Les marchands sont revenus. On entend plusieurs langues dans la rue !" },
      "histoire 2": { question: "Qui commande, et qui travaille ?",
        apport: "Un château, une ville, un roi : trois pouvoirs sur la même page.",
        vie: "Le moulin tourne de nouveau. Il était temps : plus de farine, plus de pain !" },
      "histoire 3": { question: "Jusqu'où le monde s'agrandit-il ?",
        apport: "Des navires, des livres, des rois : le monde de cette page est immense.",
        vie: "Un navire est rentré au port. Tout le monde veut entendre le voyage !" },
      "geo 1": { question: "Combien sommes-nous, et vivons-nous tous aussi bien ?",
        apport: "Cette page parle de ton temps, pas du mien. C'est toi qui me l'apprends !",
        vie: "Ma rue se remplit. Il faut trouver de la place pour tout le monde." },
      "geo 2": { question: "Y aura-t-il assez d'eau, d'énergie et de nourriture pour tous ?",
        apport: "L'eau, l'énergie, la nourriture : voilà une page qui parle de partage.",
        vie: "La fontaine coule. Je ne laisse plus une goutte se perdre !" },
      "geo 3": { question: "Comment nous protéger, et protéger la planète ?",
        apport: "Savoir, c'est déjà se préparer. Cette page servira à ceux qui viendront.",
        vie: "On a réparé la digue, et chacun sait quoi faire. Je dors mieux !" }
    },
    indices: ["L'encre revient là où tu as répondu ! Personne n'a donc volé les mots.",
      "J'ai comparé les pages : les plus pâles sont celles que personne n'ouvre.",
      "La page que tu m'as expliquée est la plus foncée de toutes. Étrange, non ?",
      "Une page lue une seule fois pâlit. Relue quelques jours plus tard, elle tient."],
    presque: "Je crois savoir qui efface l'encre. Encore une page, et je te le dirai !",
    fin: ["Toute l'année, tu as cherché qui effaçait l'encre. Le voleur, c'était l'oubli.",
      "Et le remède, c'était toi : une page qu'on relit ne s'efface pas.",
      { h: "J'ai écrit pour « préserver de l'oubli les actions des hommes ». Tu viens de faire comme moi." }]
  },

  "2nde": {
    livre: "Le grand livre de la ville", objet: "le livre", page: "page", pages: "pages",
    guide: { nom: "L'apprentie", qui: "Personnage imaginaire, apprentie dans une imprimerie",
      perso: { peau: "#C98E62", coiffure: "tresses", cheveux: "#2A1C14", barbe: "", tenue: "tunique", couleur: "#2E7D5B", chapeau: "" } },
    debut: ["Bienvenue ! Je suis apprentie à l'imprimerie. On nous a commandé le grand livre de la ville.",
      "Mais ses pages sortent blanches. La ville ne sait plus se raconter, et elle s'endort.",
      { h: "Je suis Hérodote. En grec, « historia » veut dire enquête. Interroge, compare : à toi de mener celle-ci !" }],
    quartiers: {
      "histoire 0": { question: "Dans quel ordre ranger les pages du passé ?",
        apport: "Les pages sont enfin dans l'ordre ! Mais ranger, c'est déjà choisir.",
        vie: "La grande horloge s'est remise en marche. Je ne suis plus jamais en retard !" },
      "histoire 1": { question: "Que nous a laissé la Méditerranée d'autrefois ?",
        apport: "Des cités, un empire, trois civilisations : cette page a plusieurs auteurs.",
        vie: "Les barques rentrent au port. On y entend toutes les langues." },
      "histoire 2": { question: "Qui découvre qui ?",
        apport: "J'allais imprimer « découverte ». Ceux qui vivaient déjà là-bas liraient autre chose.",
        vie: "Un navire se prépare. Moi, j'écoute ceux qui ont vu l'autre rive." },
      "histoire 3": { question: "Qui gouverne, et jusqu'où ?",
        apport: "Un roi, un Parlement : deux façons d'écrire la même page.",
        vie: "On discute des impôts jusque sur la place. C'est bon signe !" },
      "histoire 4": { question: "Que changent les idées nouvelles ?",
        apport: "Des idées nouvelles, une société qui craque : l'encre de cette page est encore fraîche.",
        vie: "On lit à voix haute au coin de la rue. J'y retourne ce soir !" },
      "geo 1": { question: "Que faisons-nous des milieux où nous vivons ?",
        apport: "La forêt, le fleuve, le littoral : cette page parle de lieux fragiles.",
        vie: "Les oiseaux sont revenus. Je les compte chaque matin." },
      "geo 2": { question: "Pourquoi les populations n'évoluent-elles pas partout au même rythme ?",
        apport: "Derrière chaque nombre de cette page, il y a des gens.",
        vie: "Trois naissances cette semaine dans ma rue !" },
      "geo 3": { question: "Qui se déplace, et pourquoi ?",
        apport: "Impossible de tenir cette page en place : tout le monde y voyage !",
        vie: "Je pars, je reviens, je repars : la route est rouverte." },
      "geo 4": { question: "Comment un espace se transforme-t-il ?",
        apport: "Un espace qui change vite : à peine imprimée, cette page est déjà à compléter.",
        vie: "On construit au bout de la rue. Tout change si vite !" }
    },
    indices: ["Les mots reviennent quand tu réponds. Mais il reste des trous dans les lignes…",
      "J'ai trouvé ! Dans chaque trou, il manque quelqu'un : une voix qu'on n'a pas notée.",
      "Quand un seul témoin raconte, la page pâlit. À deux, elle tient mieux.",
      "Et si deux témoins se contredisent ? Il faut chercher pourquoi. C'est là que ça devient passionnant.",
      "Qui parle ? Quand ? À qui ? Depuis que je note tout cela, l'encre sèche mieux.",
      "Même ceux qui n'ont rien écrit laissent des traces : un objet, une carte, un registre."],
    presque: "Encore une page, et je pourrai te dire pourquoi le livre sortait blanc.",
    fin: ["Voici pourquoi les pages sortaient blanches : on n'y avait écrit qu'une seule voix.",
      "Avec plusieurs témoins, et un lecteur qui vérifie, l'encre tient. Ce lecteur, c'est toi.",
      { h: "« Si je suis obligé de rapporter ce qu'on dit, je ne dois pas du moins croire tout aveuglément. »" }]
  },

  "1ere": {
    livre: "Le journal de la ville", objet: "le journal", page: "une", pages: "unes",
    guide: { nom: "La crieuse", qui: "Personnage imaginaire, elle vend les journaux dans la rue",
      perso: { peau: "#EDB98A", coiffure: "chignon", cheveux: "#B4612A", barbe: "", tenue: "tunique", couleur: "#B03A2E", chapeau: "beret" } },
    debut: ["Demandez le journal ! Enfin… ce qu'il en reste : toutes ses unes sont blanches.",
      "Sans nouvelles, plus personne ne débat. Les quartiers se sont endormis l'un après l'autre.",
      { h: "Je suis Hérodote. J'ai enquêté pour « préserver de l'oubli les actions des hommes ». À toi de mener l'enquête !" }],
    quartiers: {
      "histoire 1": { question: "Qui a le pouvoir : le roi ou la nation ?",
        apport: "« La nation prend la parole » : quelle une ! Les rois ont voulu tourner la page.",
        vie: "Il y a des cocardes à toutes les fenêtres. Tu as vu ?" },
      "histoire 2": { question: "Voter, est-ce que cela suffit ?",
        apport: "« Tous les hommes votent ! » Trois ans plus tard, un coup d'État. Il fallait raconter les deux.",
        vie: "On fait la queue devant l'urne. Et ça discute !" },
      "histoire 3": { question: "Comment la République s'installe-t-elle ?",
        apport: "La République d'un côté, l'empire colonial de l'autre : cette une a deux colonnes.",
        vie: "L'école a rouvert. On entend les récitations depuis la rue." },
      "histoire 4": { question: "Comment l'Europe a-t-elle basculé dans la guerre ?",
        apport: "Celle-là, je ne l'ai pas criée. Je l'ai lue tout bas.",
        vie: "On a déposé des fleurs au monument. On n'oublie pas." },
      "geo 1": { question: "Pourquoi tout se concentre-t-il dans les grandes villes ?",
        apport: "Les métropoles en première page ! Et en dernière, ceux qui vivent loin d'elles.",
        vie: "Les bureaux s'allument un par un. Quel spectacle !" },
      "geo 2": { question: "Qui produit, et où ?",
        apport: "Cette une fait le tour du monde, comme les marchandises qu'elle décrit.",
        vie: "L'atelier a repris. Écoute les machines !" },
      "geo 3": { question: "À quoi servent les campagnes d'aujourd'hui ?",
        apport: "On me demandait des nouvelles des campagnes. En voilà une pleine page !",
        vie: "Le marché est revenu, avec des nouvelles des fermes." },
      "geo 4": { question: "Comment la Chine réorganise-t-elle son espace ?",
        apport: "Une seule page pour un pays immense : j'ai dû choisir mes mots !",
        vie: "Les grues tournent au bout de la rue. Demain, tout sera différent." }
    },
    indices: ["Les mots sont revenus, et les gens se parlent de nouveau. Drôle de hasard…",
      "Quand mon journal est blanc, chacun croit la première rumeur venue.",
      "On m'a demandé d'où je tenais mes nouvelles. Bonne question ! Je note mes sources, maintenant.",
      "Deux journaux, deux récits du même jour. Je lis les deux avant de crier.",
      "Une ville où l'on débat ne dort pas. Écoute la place : quel bruit !"],
    presque: "Encore une seule une, et je te dirai qui effaçait mon journal.",
    fin: ["Qui effaçait mon journal ? Personne. On avait cessé de le lire.",
      "Une ville qui n'apprend plus laisse les autres décider pour elle. Toi, tu sais : à toi la parole !",
      { h: "« Si je suis obligé de rapporter ce qu'on dit, je ne dois pas du moins croire tout aveuglément. »" }]
  }
};

// Ce qui s'écrit dans le livre quand un chapitre est fini : une phrase, tirée de l'essentiel du cours.
var VILLE_TRACES = {
  "5e-h1-c1": "En 800, le pape couronne Charlemagne empereur. À l'est, l'Empire romain continue : c'est Byzance.",
  "5e-h1-c2": "Après l'Hégire, en 622, un vaste empire se construit. On le gouverne de Damas, puis de Bagdad.",
  "5e-h2-c3": "Le seigneur possède les terres et rend la justice. Les paysans lui doivent des corvées et des taxes.",
  "5e-h2-c4": "Grâce au commerce, les villes grandissent. Leurs habitants gagnent des libertés.",
  "5e-h2-c5": "En 987, le roi n'a qu'un petit domaine. À la fin du XVᵉ siècle, il dirige un État solide.",
  "5e-h3-c6": "Des navires relient les continents. Charles Quint et Soliman se disputent la Méditerranée.",
  "5e-h3-c7": "Les humanistes relisent l'Antiquité, l'imprimerie diffuse les idées, et les chrétiens se divisent.",
  "5e-h3-c8": "De François Iᵉʳ à Louis XIV, le roi renforce son pouvoir. Même absolu, ce pouvoir a des limites.",
  "5e-g1-c1": "Nous étions 2,5 milliards en 1950, et 8 milliards en 2022. L'Inde est le pays le plus peuplé.",
  "5e-g1-c2": "La richesse est très mal répartie : entre les pays, et jusque dans une même ville.",
  "2de-h0-intro": "Découper le passé en périodes aide à le penser. Mais ces bornes sont des choix, faits après coup.",
  "2de-h1-c1": "Athènes est une démocratie, mais étroite. Rome unifie la Méditerranée par le droit, le latin et les routes.",
  "2de-h1-c2": "Trois civilisations bordent la Méditerranée. Elles s'affrontent, et elles échangent.",
  "2de-h2-c3": "1492 relie les continents. Pour les Amérindiens, c'est la conquête, et une population qui s'effondre.",
  "2de-h2-c4": "L'humanisme et l'imprimerie renouvellent les idées. Les réformes divisent les chrétiens.",
  "2de-h3-c5": "Impôts, armée, intendants : le roi de France renforce l'État. Mais son autorité reste limitée.",
  "2de-h3-c6": "En 1689, le roi d'Angleterre accepte le Bill of Rights : il ne gouverne plus sans le Parlement.",
  "2de-g1-c12": "L'Amazonie est riche, convoitée et menacée : environ 20 % de la forêt a disparu en 50 ans.",
  "2de-g1-c3": "En France, on exploite les milieux et on les protège. Protéger ne veut pas dire interdire.",
  "1re-h1-c1": "En 1789, la souveraineté passe du roi à la nation. Bonaparte la confisque, mais garde l'égalité devant la loi.",
  "1re-h1-c2": "En 1815, les rois reviennent. Malgré la censure, les idées libérales et nationales circulent.",
  "1re-h2-c3": "En 1848, tous les hommes de plus de 21 ans votent. En 1851, le président élu renverse la République.",
  "1re-g1-c12": "Les activités et le commandement se concentrent dans les métropoles, et les inégalités s'y creusent.",
  "1re-g1-qs": "Paris domine la France. Les métropoles régionales s'affirment, mais pas toutes au même rythme."
};

// L'anecdote écrite dessous est la première de l'hôte du chapitre (ville-habitants.js) ; ici, le rang d'une autre, quand la première répète la phrase.
var VILLE_ANECDOTES = { "5e-h1-c2": 2, "2de-g1-c12": 1, "2de-g1-c3": 2 };

// Hérodote, sur la place. Sources : Histoires, I, prologue, et VII, 152 (trad. Larcher, 1850) ; « historia » : enquête, en grec.
var VILLE_HERODOTE = ["J'ai enquêté pour « préserver de l'oubli les actions des hommes ».",
  "« Si je suis obligé de rapporter ce qu'on dit, je ne dois pas du moins croire tout aveuglément. »",
  "En grec, « historia » veut dire enquête. C'est de là que vient le mot histoire."];
