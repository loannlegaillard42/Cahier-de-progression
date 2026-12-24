# Idées à garder — L'Arène et le mode aventure

Ce fichier n'est pas servi aux élèves : c'est le carnet des idées à ne pas perdre entre deux chantiers.

La ville de l'année (le RPG en pixel art) a sa propre fiche de projet : `VILLE.md`.

---

## Décembre 2026 · retour des 5èmes sur L'Arène

Les élèves adhèrent fortement. Leur demande : **des quêtes**, et **des cadeaux quand on travaille plusieurs jours de suite**.

### La moitié existe déjà — mais dans le mode aventure, pas dans L'Arène

Tout est dans `rituels/reviser.html`, dans la sauvegarde `reviser-aventure-v1` du navigateur de l'élève.

| Mécanique | Dans le code | Ce que ça fait |
|---|---|---|
| Quêtes du jour | `AV_QUETES` | 3 quêtes tirées parmi 8, les mêmes toute la journée, 10 à 20 ducats |
| Ducats | `av.ducats` | la monnaie, dépensée pour le personnage |
| Badges | `AV_BADGES` | chacun débloque un surnom |
| XP | `av.xp` | le compteur d'expérience |
| **Série de jours de suite** | `majSerie()`, `av.serie` | la flamme, le record `serieMax`, le calendrier de la semaine (« aujourd'hui », « manqué ») |

Autrement dit : les 5èmes réclament une chose qui est déjà codée, mais qu'ils ne rencontrent pas, parce qu'elle vit dans le mode aventure en solo et que **L'Arène n'y touche pas**.

### Ce qui manque vraiment : le pont entre la classe et la maison

`rituels/arene.html` **lit** le personnage (`perso`, pour la couleur de peau) et **n'écrit rien**. Jouer une manche en classe :

- ne fait avancer aucune quête,
- ne rapporte aucun ducat,
- ne compte pas comme un jour de la série.

Techniquement, le pont est facile : L'Arène et le mode aventure sont servis depuis la même adresse, donc le téléphone de l'élève partage la même sauvegarde `reviser-aventure-v1`. Rien ne passe par un serveur.

### Trois pistes, de la plus légère à la plus lourde

1. **Compter la manche comme un jour de la série.** À la fin d'une manche, le téléphone de l'élève crédite la journée dans sa sauvegarde. Un cours où l'on joue à L'Arène ne casse plus la flamme de celui qui révise.
2. **Des ducats gagnés en classe.** Un ducat par bonne réponse dans l'arène, plafonné par manche, versés à la fin sur l'écran du téléphone (« +4 ducats pour ton aventure »).
3. **Des quêtes d'arène.** « Entre en lice », « 3 bonnes réponses dans une manche », « reviens d'une mise à terre du premier coup » — affichées au tableau en fin de manche.

### Ce qu'il faudra surveiller

- **La série quotidienne récompense d'abord ceux qui ont un téléphone à eux et du temps tous les soirs.** Aujourd'hui, elle n'ouvre qu'un badge et jamais un contenu : c'est la bonne limite, à ne pas franchir. Un élève qui ne révise pas le week-end ne doit pas perdre un avantage de jeu, encore moins une note.
- **Écrire dans `reviser-aventure-v1` depuis L'Arène est délicat :** la sauvegarde appartient au mode aventure, il faut la relire, n'y ajouter que les champs concernés, et ne jamais l'écraser.
- **Aucune donnée ne sort du navigateur de l'élève**, comme pour le reste du rituel.
