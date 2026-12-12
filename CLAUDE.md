# Cahier de progression — consignes pour Claude

## Qui et pour quoi
- Dépôt d'un professeur d'histoire-géographie (collège et lycée).
- Documents pédagogiques : privilégier les visuels (cartes, graphiques, tableaux, frises), peu de texte, conformes aux programmes officiels. Demander le niveau et le thème s'ils ne sont pas précisés.
- Réponses en français, simples, sans jargon technique inutile.

## Règles de travail (toujours)
- **Ne rien publier sans accord explicite** : pas de commit, pas de push, pas de mise à jour de l'artifact tant que l'utilisateur ne l'a pas demandé dans la conversation en cours.
- **Montrer avant de valider** : pour un changement visuel, envoyer des captures et attendre l'accord.
- **Sauvegarder avant une grosse modification** : archive du dossier concerné et `git diff` des modifications en attente.
- **Ne jamais supprimer les modifications en attente** de l'utilisateur.
- **Ne toucher qu'à ce qui est demandé** (« ne modifie aucune autre créature ni aucun décor », etc.).
- Quand l'utilisateur demande une analyse ou une explication, ne modifier aucun fichier.
- Musiques, images ou modèles sous droits (Harry Potter…) : ne pas les mettre dans une version publique.

## Contenu du dépôt
- `index.html`, `manifest.json`, `sw.js`, `icon-*.png` (racine) : application « Cahier de progression » (servie par GitHub Pages depuis `main`).
- `rituels/` : questions de rituels de début de cours.
- `poudlard/` : jeu de quêtes « Les Reliques des Fondateurs » pour deux classes de 6e. **Voir `poudlard/CLAUDE.md`.**

## Branche de travail
- `claude/awesome-gauss-we0vuv` (le jeu Poudlard n'est pas encore sur `main`).
