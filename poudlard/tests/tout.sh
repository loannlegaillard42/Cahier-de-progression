#!/bin/bash
# Lance tous les tests du jeu et donne un verdict final. Usage : bash tout.sh [rapide]
# « rapide » saute les tests longs (perf, modes, musique). Un test échoue si son code de sortie n'est pas 0
# ou si sa sortie contient ÉCHEC / pageerror / une ligne « erreurs : » qui n'est pas « aucune ».
cd "$(dirname "$0")"
TESTS=("syntaxe.js" "t-sans-3d.js" "t-calme.js" "t-sauvegarde.js" "t-sauvegarde.js hors-ligne.html" "t-sauvegarde.js app/index.html"
  "t-flux-noel.js" "t-portraits.js" "t-editeur.js" "t-editeur.js hors-ligne.html" "t-editeur.js app/index.html"
  "t-buck.js index.html en-ligne" "t-buck.js hors-ligne.html hors-ligne" "t-buck.js app/index.html pwa" "t-buck-echec.js" "t-pages.js" "t-confettis.js")
[ "$1" != "rapide" ] && TESTS+=("t-musique.js" "t-modes.js" "t-perf.js")
bons=0; rates=()
for t in "${TESTS[@]}"; do
  debut=$(date +%s); sortie=$(timeout 900 node $t 2>&1); code=$?
  if [ $code -ne 0 ] || echo "$sortie" | grep -qE "ÉCHEC|pageerror|erreurs? ?: (console|page)"; then rates+=("$t"); etat="ÉCHEC"; else bons=$((bons+1)); etat="OK"; fi
  echo "[$etat] $t ($(( $(date +%s)-debut )) s)"; echo "$sortie" | sed 's/^/    /' | tail -30
done
echo; echo "=== $bons/${#TESTS[@]} tests réussis"; [ ${#rates[@]} -eq 0 ] || { echo "Échecs : ${rates[*]}"; exit 1; }
