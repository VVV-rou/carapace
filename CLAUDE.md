# ValProg — notes pour Claude

Appli web personnelle de Val (dépôt `VVV-rou/carapace`, en ligne sur
https://vvv-rou.github.io/carapace/). Elle sert à suivre son programme de
musculation « carapace », son volume par muscle, son sommeil, son poids, ses
repas, ses pas et ses mensurations. Ce fichier résume comment elle est
construite, pour reprendre le travail dans une nouvelle discussion.

## Règles de travail avec Val

- Tout en français. Val l'utilise presque uniquement sur **iPhone 12** (390 × 844,
  Safari, ajoutée à l'écran d'accueil) : tester d'abord dans ce format.
- Demander son accord avant toute modification de ses outils ou comptes ; ne
  jamais rien supprimer (s'il le demande, le lui rappeler et le laisser faire).
- Tempos notés en code court dans l'ordre du mouvement depuis la mise en place
  (ex. `3-0-X-0`, tractions `1-0-1-0`).
- Le doc de référence du programme est le Claude Doc « Programme haut du corps
  « carapace » — cycle 2027 ». Garder l'appli et le doc cohérents.
- Ses cours AB Formation (MorphoPro, MusclePro…) sont sur son Mac dans
  `Desktop/02_COACHING/RESSOURCE SPORT/AB FORMATION` : s'y référer pour les
  choix d'entraînement.
- **Aucune donnée personnelle dans le dépôt** (il est public) : taille, date de
  naissance, mesures, poids restent sur le téléphone.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Toute l'appli : HTML, CSS et JS dans un seul fichier, sans dépendance |
| `programme.json` | Le programme (exercices, séances, progressions, coefficients, repas) |
| `sw.js` | Service worker : réseau d'abord avec cache en secours (hors ligne) |
| `manifest.webmanifest`, `icones/` | Installation sur l'écran d'accueil (`outils/icones.py` régénère les icônes) |
| `.github/workflows/pages.yml` | Déploiement GitHub Pages à chaque push sur `main` ; remplace `__VERSION__` par le commit |

## Données sur le téléphone (localStorage)

Les clés gardent le préfixe `carapace.` (ancien nom) : **ne pas les renommer**,
Val perdrait ses données.

| Clé | Contenu |
| --- | --- |
| `carapace.journal` | `{ seances: { "S3-B": { note, ex: { kelso: { note, sets:[{kg, reps, done}] } } } } }` |
| `carapace.reglages` | maxis modifiés, `debut`, `baseLit`, `metroVol`, `nutrition` (`taille`, `naissance`, `facteur`, `kcal` par repas) |
| `carapace.recup` | `{ jours: { "2027-01-06": { coucher, lever, note, poids, pas } }, mensu: { "2026-12-08": { cou, epaules, poitrine, brasG, brasD, taille, hanches, cuisseG, cuisseD } } }` |
| `carapace.repas` | `{ jours: { "2027-01-06": { pdj, midi, gouter, diner } } }` (booléens) |
| `carapace.programme` | Copie de `programme.json` pour le hors ligne |

Réglages → Exporter / Importer : un JSON `{ app:"valprog", journal, reglages, recup, repas }`
(l'import accepte aussi `app:"carapace"`).

## programme.json

- `debut` (lundi de la S1, 2026-12-14), `semaines` (13), `maxis` par défaut.
  Cycle déc. 2026 : S1-S2 reprise, S3 semaine du 10 km de Barcelone (haut du
  corps lundi et mercredi seulement), S4-S12 complètes, S13 allégée.
- `facteurs` : multiplicateur du nombre de séries par semaine pour les exercices
  à séries fixes (0,7 en S1-S3, 0,6 en S13) ; le rest-pause est plafonné au
  nombre de séries.
- `notesSemaines` : texte affiché dans le bandeau de la semaine.
- Priorités (déc. 2026) : épaules, biceps, triceps, trapèzes à 15-20 séries
  effectives ; pecs et grand dorsal 12-15 ; jambes en entretien (front squat 1×,
  soulevé de terre une semaine sur deux en alternance avec extensions
  lombaires, curl ischio), non comptées dans le volume.
- Fourchettes (14 déc. 2026, choix de Val) : identiques tous les jours pour un
  même exercice. 6-10 : skull crushers, dips, tractions, rowing unilatéral,
  Kelso, curls (supination en A et B, marteau en C) ; 8-12 : tirage devant,
  presse-écarté, élévations frontales, oiseau ; 12-15 : élévations latérales.
- Front squat (A) et soulevé de terre (B, une semaine sur deux) : prescription
  `{ emom:true, base, pct:70, semaines:[bool…] }`, EMOM 9 min à une seule charge.
  Formats dans `emomFormats` : (2-3-5)×3, (1-2-3)×3, singles. Val ajoute 1 kg par
  séance et change de format quand l'EMOM n'est plus tenu.
- `muscles` : id, nom, `cible` [min, max] de séries effectives par semaine.
- `exercices[id]` : `nom`, `consigne`, `muscles` (coefficient 1 = principal,
  0,5 = secondaire), `tempo` (`"force"` ou objet ordonné `{descente, bas, montee, haut}`,
  `"explosive"` = X ; l'ordre des clés = l'ordre du mouvement).
- `prescriptions` : par semaine. Soit `{ base, semaines:[{ s, r, pct, compte?, note? }] }`
  (charges calculées), soit `{ series:[…par semaine], r, effort }` (presse-écarté,
  volume ajusté aux dips pour 13-15 séries de pecs). `null` = pas d'exercice cette semaine.
- `seances` : A lundi, B mercredi, C vendredi. Chaque `bloc` a `repos`
  (après le tour), `entre` optionnel (`"enchaîné"` ou `"30 s à 1 min"`) et des
  `exercices` : `{ ex, presc }` ou `{ ex, s, r, effort, restPause? }`.
- Ordre voulu par Val dans chaque séance : force (jambes), puis tri-set bras
  dans l'ordre triceps → tirage devant → biceps, puis supersets poussée/tirage
  (dips + rowing, tractions + presse, dips + tractions, dips + Kelso), Kelso
  (+ curl ischio en C), et le tri-set d'épaules à la fin. Supersets voulus
  partout où c'est possible (déc. 2026).
- Les identifiants d'exercices sont les clés du journal : renommer `nom`
  est sans risque, changer un identifiant fait repartir l'historique à zéro.

## Logique de l'appli

**Onglet Séance**
- Ouvre la semaine du cycle selon la date, et la séance du jour : lundi et
  mardi → A, mercredi et jeudi → B, du vendredi au dimanche → C.
- « Semaine N » est cliquable : grille de S1 à S10 avec les séances commencées.
- Charges : `round(max × pct)` au kilo. Dips : `% × (poids du corps + lest max) −
  poids du corps`, arrondi à 0,5 kg. Le poids du corps = dernière pesée (Suivi),
  sinon la valeur des réglages.
- Le nombre de séries vient uniquement du programme (pas de bouton « + série »).
  La dernière ligne d'un exercice en rest-pause est notée « RP » (reps du type `12+5`).
- Chaque série a une **case à cocher** pour la valider (plus de métronome, retiré
  à la demande de Val en déc. 2026) ; cocher remplit charge et reps grisées si
  elles sont vides.
- Pas de consigne ni d'explication sous les exercices. Bulles : format
  (« 2 × 6-10 »), RIR, et tempo en code court dans une bulle orange (« X-0-2-0 »,
  sans le mot « tempo »). Pas de bulle rest-pause : la ligne de la série porte
  « RP » à la place de son numéro.
- Encadré « Note précédente » : la note laissée sur l'exercice la dernière fois
  qu'il a été fait (rien si pas de note). Les charges et reps de cette séance
  sont en grisé dans les cases, série par série (`refSet`) ; valider une série
  reprend la charge grisée.
- Titres des séances (choix de Val) : A Front squat, B Deadlift, C Muscu.
- EMOM : `navigator.audioSession.type = "ambient"` pour que les bips se
  mélangent à la musique (Spotify) au lieu de la couper ; ils se taisent en
  mode silencieux.
- EMOM (`renderEmom`) : menu du format, stocké dans le journal (`format`) ; il
  vaut pour cette séance et les suivantes (`emomFormat`). Une ligne : charge
  (grisé = dernière charge, sinon 70 % du max) et bouton ▶ qui lance le minuteur
  EMOM 9 min (`startEmom`, même panneau que le métronome : décompte 3 s, bip à
  chaque minute, 3 bips avant la suivante, minute + reps à faire, temps restant) ;
  « EMOM tenu » coche la ligne. Pas de repos affiché sur ces blocs (`repos: null`).

**Onglet Volume** — séries effectives par muscle pour la semaine : prévues
(trait), faites (barre), cible (bande). Une série compte quand elle est cochée ;
une série en rest-pause compte double ; les exercices sans muscle (front squat,
soulevé de terre, extensions lombaires, curl ischio) ne comptent pas.

**Onglet Suivi** — en haut ce qu'il faut renseigner pour le jour choisi, en
bas les graphiques. Les champs montrent les valeurs enregistrées pour ce jour,
vides sinon.
- Matin : coucher, lever, note 1-5 (3 = normal), poids à jeun.
- Soir : repas cochés (kcal par repas réglables, Val a mis ses vraies valeurs dans Réglages), pas du jour.
- Mensurations : page à part ; le bouton passe en orange « À faire » 28 jours
  après la dernière prise.
- Sommeil : dette = moyenne du temps au lit des 14 dernières nuits − base
  (8 h 30 réglable) ; graphique par semaine, note au réveil dans la colonne.
- Poids : graphique par semaine avec la moyenne. Chiffre principal (déc. 2026,
  choix de Val) : tendance en kg/sem = pente de la droite des moindres carrés
  sur les 14 jours finissant au dernier jour affiché (`tendancePoids`, au moins
  5 pesées étalées sur 7 jours), en vert dans l'objectif +0,25 à +0,4 kg/sem
  (`OBJ_POIDS`), en orange sinon ; la droite est tracée en vert sur le graphique.
  Au-delà de +0,5 kg/sem (`ALERTE_POIDS`) : encadré d'alerte avec le nombre de
  jours de suite.
  Remplace l'ancien écart avec la pesée d'il y a 7 jours (`poidsDelta7` reste
  dans le code mais n'est plus affiché).
- Calories : pas de bilan chiffré (choix de Val, déc. 2026). Carte du jour :
  « Journée validée ✓ » en vert si tous les repas sont cochés, « En cours » en
  neutre pour aujourd'hui, « Journée incomplète » en orange (jamais « déficit »)
  pour un jour passé avec un repas manqué. Puis 7 pastilles (vert / orange /
  vide si rien de renseigné). C'est la tendance du poids qui sert à ajuster.
  Le maintien (Mifflin × multiplicateur) reste calculé mais n'est plus affiché.
- Pas : graphique par semaine.

**Onglet Réglages** — maxis, début du cycle, volume des bips de l'EMOM, base de
sommeil, taille, date de naissance, multiplicateur, kcal par repas,
export / import.

## Bug iOS connu (déc. 2026)

Après un passage dans d'autres applis avec le clavier ouvert, taper dans une
case renvoyait en bas de page et la barre du bas restait figée au milieu
(résolu en relançant l'appli). Parade dans `recaler()` : fermeture du clavier
quand l'appli passe en arrière-plan, recalcul de la mise en page au retour, à
chaque sortie de champ et à la fermeture du clavier (`visualViewport`). Non
reproductible hors iPhone : demander à Val si ça revient.

## Publier une modification

1. Modifier `index.html` ou `programme.json`, vérifier la syntaxe du JS
   (extraire le `<script>` et `node --check`).
2. Tester en local (`python3 -m http.server 8765`) avec Playwright et le
   profil `iPhone 12`, locale `fr-FR`, sans erreur de page ni débordement horizontal.
3. Commit, push sur `main`. Vérifier le run GitHub Actions : il échoue parfois
   sur un souci passager de GitHub (artefact introuvable) ; relancer le run suffit.
4. Le service worker sert la nouvelle version à la réouverture de l'appli.
