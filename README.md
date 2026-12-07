# Carapace

Application web (PWA, hors ligne) du programme de musculation « carapace » :
séances A/B/C semaine par semaine avec les charges calculées, journal de
charges, répétitions et notes, et suivi des séries effectives par muscle.

En ligne : https://vvv-rou.github.io/carapace/

## Changer le programme

Tout le programme est dans `programme.json` : exercices, séances, prescriptions
semaine par semaine, coefficients de séries effectives et maxis par défaut.
Commit + push sur `main` : l'appli se met à jour à la prochaine ouverture.

Les identifiants d'exercices (`kelso`, `dips`…) servent de clés au journal :
renommer `nom` est sans risque, changer l'identifiant fait repartir
l'historique de cet exercice à zéro.

## Où sont les notes

Sur le téléphone (localStorage), jamais sur GitHub. Réglages → « Exporter mes
notes » crée une sauvegarde JSON, « Importer » la restaure.

## Tester en local

```sh
python3 -m http.server 8000     # puis http://localhost:8000
```

## Installer sur l'iPhone

Safari → l'adresse ci-dessus → Partager → « Sur l'écran d'accueil ».

## Fichiers

- `index.html` — l'application entière (page unique)
- `programme.json` — le programme
- `sw.js` — service worker : cache pour le hors ligne
- `manifest.webmanifest`, `icones/` — installation PWA (`outils/icones.py` régénère les icônes)
- `.github/workflows/pages.yml` — déploiement GitHub Pages
