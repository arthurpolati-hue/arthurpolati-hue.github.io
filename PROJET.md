# ARD Coaching — fiche projet

> Rangée **dans `site/`, donc dans git** : elle part en ligne avec le code et ne peut plus se perdre.
> Le détail de chaque écran est commenté **dans le code** ; ici, seulement ce qui ne s'en déduit pas.
> Dernière mise à jour : 17/09/2026.

## 1. À quoi ça sert, et pour qui

Arthur Polati, coach sportif indépendant (ARD Coaching), et ses clients.

- **Le coach** (`coach.html`) : son espace d'organisation — ses clients, leurs programmes, les séances
  reçues, les résultats, son business (prospects, offres, chiffre d'affaires, tâches, ventes), le bilan
  de chaque personne et la veille scientifique.
- **Les coachés** (`s.html?c=<id>`) : chacun reçoit **un lien**. Il y voit sa séance du jour, note ce
  qu'il a fait (répétitions, charge, RPE), et **l'envoie au coach**. Il suit aussi ses résultats
  (poids, mensurations) s'il le souhaite.
- **Les prospects** (`index.html`) : formulaire public « bilan offert », qui crée un prospect.

## 2. Accès

| Quoi | Où |
|---|---|
| Dépôt | `arthurpolati-hue/arthurpolati-hue.github.io` (GitHub Pages, branche `main`) |
| Site | https://arthurpolati-hue.github.io |
| Espace coach | `/coach.html` — connexion Firebase (email + mot de passe) |
| Règles Firestore | https://console.firebase.google.com/project/ard-coaching/firestore/databases/-default-/rules |
| Copie des règles | `site/firestore.rules` — **identique aux règles en ligne depuis le 20/11/2026** |
| Publier les règles | Firebase CLI (`/opt/homebrew/bin/firebase`, compte connecté le 20/11/2026) depuis `Coaching VSCODE/firebase/` (hors du dépôt) : `cp ../site/firestore.rules . && firebase deploy --only firestore:rules`. Avant, relire les règles en ligne (API firebaserules, `releases/cloud.firestore`) et comparer |
| GitHub CLI | `/opt/homebrew/bin/gh` (hors PATH). Build Pages bloqué : `gh api -X POST repos/arthurpolati-hue/arthurpolati-hue.github.io/pages/builds` |

Projet Firebase `ard-coaching`, plan gratuit (Spark) : **pas de Storage, pas de notifications push,
pas de fonctions serveur**. Tout ce qui existe tient dans ces limites.

## 3. Sécurité, en une phrase

**Le coach est protégé par mot de passe ; le client n'est jamais connecté** : il s'identifie par
l'identifiant unique contenu dans son lien. Les règles Firestore ne peuvent donc pas l'authentifier,
mais elles exigent que l'identifiant corresponde à un client existant, et lui interdisent tout le
reste (lister, supprimer, relire les photos).

**Données de santé** (poids, mensurations, photos, notes de bilan) : jamais enregistrées sans une
**case cochée** par la personne. Accord révocable à tout moment, et le coach est alerté pour effacer.

## 4. Données Firestore

| Collection | Contenu | Qui écrit |
|---|---|---|
| `clients/{id}` | nom, téléphone, objectif, `cycleStart`, `actif`, offre, tarif, `partenaire` | coach |
| `programs/{id}` | le programme, par jour de la semaine | coach |
| `sessions/{id}_{date}` | séance envoyée : séries (reps, charge, RPE), remarques | client et coach |
| `alimentation/{id}_{date}` | journal alimentaire du jour, repas par repas (valeurs recopiées) | client et coach |
| `aliments/coach` | aliments et recettes du coach, communs à tous les clients | coach (lu par les liens) |
| `measures/{id}` | poids et mensurations (historique dans un seul document) + index des photos | client et coach |
| `photos/{id}_{date}`, `photos/avatar-{id}` | photos de suivi et photo de fiche, en base64 | client (écrit), coach (lit) |
| `rdv/{id}`, `reprises/{id}` | rendez-vous proposés/choisis, demandes de reprise | client et coach |
| `consentements/{id}` | accords RGPD (suivi, santé), dates | client et coach |
| `bilans/{id}` | le bilan d'entretien, rempli par le coach | coach |
| `prospects/{id}` | formulaire du site et contacts manuels, étapes et dates | site (création) et coach |
| `ventes/{id}`, `taches/{id}` | ventes à l'unité, liste de tâches | coach |

## 5. Règles de travail (à respecter)

1. **Ne jamais pousser en ligne sans un « go » explicite d'Arthur.**
2. **Règles Firestore** : publiées par Claude avec la Firebase CLI (la console plante sur le Mac
   d'Arthur), **après** avoir comparé avec les règles en ligne. Connexion expirée : `firebase login
   --no-localhost` dans le terminal d'Arthur, il valide sur son téléphone et colle ici l'adresse
   `localhost:9005/...` affichée, que Claude ouvre avec `curl` sur le Mac.
3. **Pas de vert** dans l'interface : direction artistique bleue.
4. **Aucun chiffre inventé** dans les synthèses scientifiques : lire le résumé complet de l'étude,
   donner les conditions et les limites, signaler les désaccords entre études.
5. **Rien d'obligatoire** côté client pour le poids, les mensurations et les photos.
6. **Le client ne voit jamais l'analyse brute** : ce qui lui est montré est factuel et positif.
7. **Tester dans `demo/`** (données fictives, hors git) avant de proposer une mise en ligne.

## 6. Pièges déjà rencontrés (ne pas les refaire)

- **Dates** : toujours `isoLocal()`. `toISOString()` renvoie l'heure UTC et décale les séances d'un jour.
- **Retirer des balises HTML** avec `<[^>]+>` coupe le texte après un « p < 0,05 » : ne retirer que
  les vraies balises.
- **Fichiers calendrier (.ics)** : le point-virgule doit être échappé `\\;`, sinon le rendez-vous est cassé.
- **Photos** : compressées côté navigateur, 184 Ko au pire. Ne pas augmenter la taille sans refaire
  le calcul (limite Firestore : 1 Mio par document).
- **Quotas de lecture** : ne jamais lire toute une collection sans `limit` (l'alerte d'inactivité lit
  150 séances au maximum).
- **Cycle de 4 semaines** : il démarre le jour où le suivi commence. Une valeur par défaut « il y a
  27 jours » faisait croire à un client tout juste arrivé que son cycle se terminait.
- **Source scientifique : PubMed, plus Europe PMC** (22/09/2026). Europe PMC a cessé d'envoyer
  l'en-tête `Access-Control-Allow-Origin` et répond 403 au preflight OPTIONS : tout navigateur
  bloque la lecture, le flux affichait « Impossible de joindre Europe PMC » alors que l'API
  répondait très bien en ligne de commande. **Leçon : une API sans CORS est inutilisable depuis
  une page web, même si `curl` fonctionne.** Le NCBI (E-utilities) renvoie `Access-Control-Allow-Origin: *`.
  Tout passe par `pubmed.js` (esearch → esummary + efetch) ; les requêtes sont en syntaxe PubMed
  (`"expression"[ti]`, `meta-analysis[pt]`), limite d'usage 3 requêtes/seconde sans clé, d'où le cache 12 h.
- **Mots-clés ambigus dans le lexique** : « crunch » traduisait « hyperpressif » et ramenait des
  articles sur le fait de croquer (pneumomédiastin, incisives). Préférer des expressions entières
  (`"abdominal crunch"`, `"curl-up"`), surtout en mode OU.
- **Couleurs des graphiques** : trio validé pour les daltoniens — `#3E8EFF` progression,
  `#B8862F` stagnation, `#B34B4B` régression. Ne pas les changer sans revalider.

## 7. Facturation (17/09/2026)

- `reglages/facturation` : identité de l'émetteur (nom, statut « Entrepreneur individuel »,
  adresse, SIREN, mentions). **Jamais dans le code** : le dépôt est public.
- `factures/{id}` : l'identité de l'émetteur et du client est **recopiée** dans la facture, qui
  doit rester fidèle à ce qui a été émis.
- Numérotation **séquentielle sans trou** par année (`F2026-0001`), calculée à partir du plus grand
  numéro déjà émis ; `prochainNumero` sert seulement de point de départ.
- Mentions obligatoires appliquées (service-public.gouv.fr, lu le 17/09/2026) : identité, SIREN,
  adresse du client, numéro, dates, désignation, total, mention TVA, règlement, pénalités.
  Franchise en base : « TVA non applicable, art. 293 B du CGI » (seuils services 2026 : 37 500 €,
  majoré 41 250 €). L'indemnité de 40 € ne vise que les clients professionnels : elle n'est pas mise.
- **Deux façons de facturer** : « Préparer les factures » (abonnements du mois, clients engagés,
  ventes du mois reprises) et « **+ Facture à la main** » (client de la liste ou personne hors
  fichier, lignes éditables avec quantité, raccourcis offres/prestations, ligne libre).
- **Remise en ligne séparée et négative** : la facture montre le tarif plein puis la remise
  (`ligneRemise`). Nom réglable (`reglages.nomPartenaire`, ex. « Intensity57 »).
  ⚠️ `construireFacture` doit garder les lignes négatives : un filtre `total >= 0` les supprimait.
- PDF fabriqué dans le navigateur avec jsPDF, chargé **à la demande** depuis jsDelivr, aux couleurs
  d'ARD (logo `icons/icon-192.png`, bleu de la marque, fond blanc pour rester imprimable).
- ⚠️ **jsPDF n'a que les polices de base (WinAnsi)** : le signe moins « − » (U+2212) de la ligne de
  remise sortait en guillemet (« Parrainage (" 10 %) »), et l'espace fine insécable des milliers
  aurait cassé tout montant à quatre chiffres. Tout le texte dessiné passe par `pourPdf()` dans
  `telechargerFacturePdf()` — **seul endroit à maintenir** si d'autres caractères typographiques
  apparaissent. Le défaut ne se voit pas à l'écran : l'interface HTML, elle, affiche « − » très bien.
- Facturation électronique : réception obligatoire au 01/09/2026, émission au 01/09/2027 pour les
  micro-entreprises ; les ventes aux particuliers relèvent du **e-reporting**, pas de la facture
  électronique. À reprendre avant septembre 2027.

**Bilan — temps consacré (19/09/2026)** : trois questions dans « Santé & contraintes » (séances par
semaine, dont avec le coach, durée) et un résumé calculé sous la section, repris dans le texte copié.
La trame peut marquer une section avec `resume: 'temps'` pour recevoir cet encart.

**Planning de la semaine (24/09/2026)** — dans l'onglet Entraînement, la bande des jours est
devenue un planning : durée, exercices, séries et groupes par jour.
- **Intervertir deux jours** : glisser-déposer (ordinateur) **ou** appui sur le premier jour puis
  sur le second. ⚠️ Les deux modes sont nécessaires : le glisser-déposer HTML5 ne fonctionne pas
  sur iPhone. L'échange porte sur tout le contenu du jour (`{echauffement, exercises}`).
- `intervertirJours()` appelle `saveCurrentDayToMemory()` **avant** de permuter (sinon la saisie en
  cours à l'écran est perdue), marque les deux jours dans `dirtyDays`, active la barre
  d'enregistrement et recharge le jour affiché. Rien n'est écrit en base sans validation.
- **Avertissement d'espacement** : deux jours qui se suivent et partagent un groupe musculaire sont
  signalés (`conflitsPlanning`), sans être interdits — alterner haut et bas du corps est un choix.
- Sur téléphone, la grille passe à 4 colonnes et les groupes sont masqués dans les cases (trop
  étroites) ; l'encadré d'avertissement les nomme.

**Remarque par exercice (29/09/2026)** — le client a une case « Remarque sur cet exercice » sous
chaque exercice, en plus des « Remarques générales » de fin de séance. Enregistrée dans
`results[].remarque`, reprise dans le brouillon local (la saisie survit à une coupure en salle).
- Elle **ne compte pas** dans la barre de progression ni dans `hasInput()` : comme le RPE, elle est
  facultative et ne doit pas faire croire qu'un exercice est fait.
- Côté coach : encadré bleu 💬 sous l'exercice dans le détail de séance, et compteur dans la ligne
  d'historique (« 💬 2 sur un exercice »).
- Aucune règle Firestore à changer : c'est un champ de plus dans le document `sessions` déjà écrit
  par le client.

**Messages types aux prospects (29/09/2026)** — bouton « 💬 Message » sur chaque fiche prospect
(onglet Business). Les modèles sont dans `messages.js` : bilan offert, relance, confirmation de
rendez-vous, après le bilan.
- Étiquettes `{prenom} {nom} {format} {objectif} {ville}` remplies par `remplirMessage()`. Une
  étiquette sans valeur disparaît **avec l'espace qui la précède** : jamais de « {prenom} » envoyé
  en clair ni de trou dans la phrase.
- ⚠️ Le nettoyage des espaces ne vise **que la virgule et le point** : en français « ! », « ? »,
  « : » et « ; » gardent une espace avant, et la première version envoyait « Salut Léo! ».
- Trois sorties : **Copier**, **WhatsApp** (`wa.me`, 0… converti en 33…) et **SMS** (`sms:?&body=`).
  Les deux dernières n'apparaissent que si le prospect a un téléphone.
- Les retouches faites dans la zone de texte ne valent que pour cet envoi. Changer de modèle
  après avoir retouché demande confirmation (`dataset.genere` garde le texte d'origine).
- ⚠️ Hauteur de la zone calculée sur le **nombre de lignes**, pas sur `scrollHeight` : la mesure
  vaut 0 tant que la mise en page n'est pas faite, et la zone restait minuscule.

**Type de séance par jour (10/11/2026)** — un menu **« Type de séance »** au-dessus de
l'échauffement : Musculation, Circuit training, Tabata, Cardio, Course à pied, ou **Mixte**.
Choisir un type l'applique à **tous les blocs du jour** et adapte les champs ; « Mixte » rend le
choix bloc par bloc (c'est le seul cas où le sélecteur par bloc s'affiche).
- Enregistré dans `programs/{id}[jour].type`, **seulement** s'il sort de la musculation.
- Un jour sans type enregistré est **déduit de ses blocs** : tous pareils → ce type, mélangés →
  « Mixte ». Les anciens programmes s'affichent donc correctement sans migration.
- ⚠️ Changer de type **ne détruit rien** : les champs de musculation (charge, répétitions, RPE)
  restent enregistrés et réapparaissent si on revient en arrière. Vérifié.

**Formats de séance — `formats.js` (10/11/2026)** — une **seule table** décrit chaque format et
pilote les trois côtés : les champs du coach, le calcul de la durée, et **ce que le client note**.
Onze formats : musculation, gainage, circuit, Tabata, intervalles, EMOM, AMRAP, pour le temps,
cardio, course, mobilité (plus « mixte » côté jour).
- Le **score** est le point clé : un AMRAP se note en tours, un « pour le temps » en minutes, un
  EMOM en minutes tenues, une course en distance + temps. Sans ça le client écrit n'importe quoi.
- `defauts` pré-remplit les valeurs de référence (Tabata 8 × 20s/10s, AMRAP 12min…), **seulement
  sur les champs vides** : on n'écrase jamais ce qui a été saisi.
- Ajouter un format = une entrée dans la table. Aucun `if` à écrire dans `coach.html` ou `s.html`.
- Repères issus d'une recherche (articles de coaching, pas des études) : Tabata 8 × 20/10,
  intervalles 30/30 et 40/20, EMOM 10 à 20 min, AMRAP sans repos prescrit. Ce sont des valeurs de
  départ, pas des prescriptions.
- **Chronomètre côté client (10/11/2026)** : `phasesDuBloc()` découpe le bloc en phases
  (effort / récup, tour par tour) et `s.html` les déroule en plein écran — vibration à chaque
  changement, pause, fond bleu sur les récups, `wakeLock` pour que l'écran ne s'éteigne pas.
  ⚠️ Comme le chrono de repos, il retient l'**heure de fin** et recalcule : un compteur qui
  décrémente prend des minutes de retard dès qu'iOS gèle la page.
  ⚠️ Une ligne sans temps (« 5 calories au bike ») donne une phase **manuelle** : le chrono
  attend « C'est fait → » au lieu d'imposer une durée inventée. Le total affiché devient « ≈ ».
- **Temps lu sur chaque ligne** (`tempsDeLaLigne`) : un circuit mélange « 5 calories au bike » et
  « 20s de corde » — chaque ligne qui annonce un temps compte le sien, les autres retombent sur
  l'effort commun du bloc. Sans ça la durée était inventée (45 s par poste par défaut).
  ⚠️ Le repérage est **plus strict** que `parseRestSeconds` : frontière de mot après l'unité,
  sinon « 10 squats » était lu comme 10 secondes.
- ⚠️ `analyse.js` **importe puis ré-exporte** `estAuTemps`/`dureeBloc`/`postesDe` : un simple
  `export … from` ne crée pas de variable locale, et les fonctions du fichier plantaient.

**Circuit à plusieurs exercices (10/11/2026)** — un circuit enchaîne plusieurs exercices par tour :
le champ **« Exercices enchaînés (un par ligne) »** (`postes`, une chaîne, une ligne par exercice)
s'ajoute aux blocs circuit et Tabata. `postesDe()` la découpe, `dureeBloc()` la compte :
tours × (postes × effort + récups). Le client voit la liste numérotée « Dans l'ordre, à chaque tour ».
- La durée estimée se **rafraîchit sur place** à la frappe (`[data-duree]`, `[data-postes-info]`) :
  redessiner la carte ferait perdre le curseur en pleine saisie.
- ⚠️ **Piège rencontré** : `'… n\\'a …'` dans un littéral de gabarit casse tout le module — page
  noire, interface vide. Préférer les guillemets doubles pour un texte contenant une apostrophe.
  Le filet anti-page-noire a fait son travail, mais le test n'avait rien vu tant que je n'avais pas
  chargé la page sans harnais : **toujours vérifier la page nue après un changement d'affichage.**

**Blocs au temps — Tabata, circuit, cardio, course (10/11/2026)** — chaque exercice porte un `type` :
`muscu` (défaut), `tabata`, `circuit`, `cardio`, `course`. Les blocs au temps réutilisent `series` pour les
**tours** et `repos` pour la récupération, et ajoutent `travail` (durée d'effort).
- `type` et `travail` ne sont écrits dans Firestore **que** pour les blocs au temps : les
  programmes existants gardent exactement la même forme.
- ⚠️ `dureeJour()` compte ces blocs au chronomètre (`dureeBloc` = tours × effort + récups), pas en
  séries, et `apercuSemaine()` les **exclut du volume** : 8 tours de Tabata ne sont pas 8 séries.
- Côté client : ni charge ni répétitions, un bouton « J'ai fait ce bloc » et, si besoin, le nombre
  de tours tenus. La remarque par exercice y est aussi.
- ⚠️ Le champ « groupe musculaire » disparaît pour ces blocs : tout code qui lit `[data-groupe]`
  doit tolérer son absence (`majChampGroupe` le fait déjà, l'écouteur a dû être protégé).

**Facturation — factures émises ailleurs (10/11/2026)** — un site statique **ne peut pas** lire un
dossier de l'ordinateur (pas de serveur, et le navigateur l'interdit). Les factures faites hors du
site se **déclarent** donc : numéro, date, client, montant.
- `numeroSuivant()` lit les chiffres de fin des numéros libres (« 37 », « FA-37 ») des factures
  marquées `externe`, pour l'année en cours : après une 37 déclarée, la suivante est `F2026-0038`.
- Un numéro déjà enregistré est refusé ; ces lignes n'ont ni PDF ni copie.

**Abonnement qui démarre plus tard (22/10/2026)** — Arthur crée la fiche et le programme avant le
vrai début du suivi, parfois un mois à l'avance.
- La conversion d'un prospect demande une **date de début** (`offreDepuis` **et** `cycleStart`), au
  lieu de forcer la date du jour. Modifiable ensuite sur la fiche.
- ⚠️ `caMensuel()` comptait **tout client actif ayant une offre**, sans regarder la date : un
  abonnement qui démarrait le mois suivant gonflait déjà le CA du mois. Il est maintenant exclu
  (`aDemarrerPlusTard`), et le **dernier point de la courbe 12 mois applique la même règle** —
  sans ça, la courbe et le chiffre affiché au-dessus ne concordaient plus.
- Ces clients ne disparaissent pas pour autant : la carte Chiffre d'affaires liste les
  « abonnements pas encore démarrés », et la fiche affiche « Démarre le JJ/MM ».

**Séances en présentiel — décompte (08/10/2026)** — en tête de sa séance, le client répond
« Séance avec ton coach ? » (Oui / Non). La réponse part dans `sessions.avecCoach`.
- **Défaut : Non.** La plupart des séances se font seul, et une réponse « oui » posée par défaut
  retirerait une séance du forfait sans que personne ne s'en aperçoive. Si la séance a déjà été
  envoyée, la réponse enregistrée est restaurée (c'est normal de la revoir cochée).
- Fiche client : champ **« Séances en présentiel incluses / mois »** (`clients.seancesPresentiel`,
  vide = pas de décompte). Le bandeau de statistiques affiche alors « N présentiel restant
  (x/quota ce mois) ».
- Le décompte est **mensuel** et se remet à zéro au changement de mois, comme la facturation.
- Aucune règle Firestore à changer : `avecCoach` est un champ de plus dans `sessions`, déjà
  écrit par le client.

**Parrainage (30/09/2026)** — `parrainage.js` : −10 % pour le client sur sa prochaine mensualité,
−10 % pour la personne qu'il parraine sur son premier mois.
- **Le lien** est `index.html?p=<clientId>` : pas de code à gérer, l'identifiant du client suffit.
  Le formulaire public affiche « Parrainé par … » (nom lu en REST sur `clients/{id}`, dont la
  lecture publique était déjà autorisée) et ajoute `parrainId` / `parrainNom` au prospect.
- **Côté client** : une carte sous la séance (lien + Copier + Partager) et un pop-up montré **une
  seule fois**, jamais par-dessus le mode d'emploi. `navigator.share` sur téléphone, repli sur la
  copie ailleurs. Aucune écriture en base depuis `s.html` : c'est le formulaire qui crée le prospect.
- ⚠️ **Règle Firestore modifiée** : `prospectDuSite()` refusait tout champ non listé. `parrainId` et
  `parrainNom` sont ajoutés au `hasOnly`, et **facultatifs** (`hasAny` avant de contrôler le type) —
  les liens sans parrainage doivent continuer à passer.
- **La remise du parrain n'est jamais automatique** : elle est due quand le filleul devient client,
  et Arthur l'applique sur la facture suivante (bouton « − Parrainage (10 %) » de la facture à la
  main, qui pose une `ligneRemise` négative). Rien ne modifie un tarif tout seul.
- Côté coach : la fiche prospect affiche « 🎁 parrainé par … ».

**Recherche — classement (22/09/2026)** : les recherches libres demandent à PubMed un tri par
pertinence, puis les articles sont reclassés sur les mots réellement tapés (titre prioritaire) ;
ceux dont le titre ne contient aucun mot cherché sont écartés. Une **comparaison « A vs B »** lance
une recherche **par côté** puis entrelace : en une seule requête OU, le sujet le plus étudié occupait
toute la liste. ⚠️ Limite du NCBI : 3 requêtes/seconde et par IP — `esummary` et `efetch` sont
appelés **à la suite**, avec pauses et un réessai ; en parallèle, la connexion était coupée.

**Actualités — recherche libre (22/09/2026)** : barre de recherche dans l'onglet Actualités.
`traduction.js` (copie enrichie du lexique du site de veille d'un ami) traduit le français en
requête PubMed ; une comparaison (« A vs B », « A ou B ») bascule en **OU**, sinon la recherche
est vide. Sujets épinglables en localStorage, études cliniques écartées par défaut (case pour les
réafficher), élargissement titres → résumés sous 5 résultats.
⚠️ Le site de veille de l'ami (`~/Desktop/Veille Prepa Physique`) utilise encore Europe PMC :
il est cassé par la même panne et attend le même basculement.

**Programme en cycle (16/11/2026)** — en plus du programme par jour de la semaine, un client peut
être programmé **« par cycle »** : Séance 1 → Séance 2 → Séance 3 → Séance 1… (nommables : Upper 1,
Lower 1…), **sans lien avec les jours de la semaine**. Le client voit toujours la séance qui suit la
dernière qu'il a envoyée, le jour où il s'entraîne : un jour sans entraînement ne fait rien sauter.
Boutons « Par jour de la semaine / Par cycle » en tête de l'onglet Entraînement.
- Stockage : `programs/{id}.cycle = { longueur, noms, repere }`. Les N premières cases (`lundi`,
  `mardi`…) servent de Séance 1 … N : **aucune migration**, un programme sans `cycle` reste une semaine.
- La séance envoyée porte `sessions.seanceCle` (« mardi » = Séance 2) et `sessions.seance` (« Upper 1 »,
  repris dans l'historique du coach). **La suite se calcule sur ces envois** (`seanceCycle()` dans
  `commun.js`, seule implémentation, importée par `coach.html`, `s.html` et `analyse.js`).
- Le client ne peut pas lister ses séances (règles) : `s.html` relit les jours un par un, par tranches
  de 14 jours (8 semaines au plus), et s'arrête dès qu'il trouve une séance du cycle.
- « Prochaine séance du client » (coach) écrit `repere = { cle, at }` : seules les séances envoyées
  après `at` (`completedAt`) comptent ensuite. Utile pour démarrer ailleurs qu'à la Séance 1 ou recaler.
- Une case vide est **sautée** (pas de jour de repos dans le cycle). Réduire le cycle ne supprime rien :
  les cases au-delà sont gardées de côté et signalées. Intervertir deux séances déplace aussi leur nom.
- Côté client : aujourd'hui (et hier, en rattrapage, sauf si aujourd'hui est déjà envoyé) affichent la
  séance suivante ; un jour passé affiche la séance faite ; un jour à venir annonce la prochaine.
- **Séance oubliée (20/11/2026)** : une séance faite mais pas envoyée bloquait le client dessus (l'app
  la reproposait sans fin, seul le coach pouvait recaler). Sous le titre de la séance, « Pas la bonne
  séance ? » laisse le client choisir celle qu'il fait vraiment (`choixCycle` dans `s.html`, en
  mémoire jusqu'à l'envoi) ; le `seanceCle` envoyé est le choix, la suite repart de là. Le brouillon
  local est propre à chaque séance (`ard:draft:{session}:{clé}`), sinon deux séances qui partagent un
  exercice se repassaient leurs saisies.
- Vue d'ensemble : chiffres **par tour de cycle** (on ne sait pas combien de séances tombent dans une
  semaine) ; l'alerte « même groupe » compare les séances qui se suivent, la dernière avec la première.
- Aucune règle Firestore à changer : `seanceCle` est un champ de plus dans `sessions`.
- La première version (même jour, quelques heures) calculait le cycle sur le calendrier (`cycle.debut`) :
  ce champ est désormais ignoré.

**Alimentation — étape 1 (20/11/2026)** — journal alimentaire côté client, suivi côté coach.
- **Activé client par client** : `clients.nutrition = { actif, affichage, kcal, p, g, l }`, réglé dans
  l'onglet « Alimentation » de la fiche. Sans `actif`, l'onglet n'apparaît pas sur son lien.
  `affichage` : `complet` (kcal + macros), `proteines` (kcal + protéines) ou `journal` (aucun chiffre).
- **Accord séparé** (`consentements.alimentation` / `alimentationRetire` / `alimentationTraite`), demandé à
  la première ouverture de l'onglet. Au retrait, la fiche coach affiche « Effacer son journal »
  (promis dans `confidentialite.html`). Export et suppression du client incluent `alimentation`.
- **Base d'aliments** : `ciqual.json`, table Ciqual 2020 de l'ANSES (Licence Ouverte), 3 092 aliments,
  232 Ko, généré par `outils/ciqual2json.py` depuis l'Excel officiel. Recherche locale : aucune lecture
  Firestore, aucune requête vers un tiers. Plus `aliments/coach` (en premier, badge « Arthur »).
- ⚠️ **Énergie manquante dans Ciqual** pour ~800 aliments (lentille corail, chou-fleur…) : l'ANSES ne la
  donne pas quand un composant manque. Elle est **recalculée** avec les coefficients du règlement UE
  1169/2011 (P 4, G 4, L 9, fibres 2, alcool 7, polyols 2,4, acides organiques 3) et marquée
  `kcalCalculee` ; le client voit la mention. 94 aliments sans protéines/glucides/lipides sont écartés.
  « traces » et « < x » comptent pour 0.
- **Une ligne du journal recopie ses valeurs pour 100 g** : le journal ne bouge pas si la base change.
  Les aliments du coach sont rangés pour 100 g ; une portion (« 1 bol = 350 g ») n'est qu'un raccourci.
- Journal modifiable sur 7 jours, consultable sur 30. Dépasser un objectif ne colore rien et n'affiche
  aucun message (règle 6). Côté coach : 7 jours par 7 jours (lecture par ID), moyenne sur les jours notés.
- ⚠️ **Open Food Facts (étape 2)** : l'API produit par code-barres renvoie bien
  `Access-Control-Allow-Origin: *` (testé le 20/11/2026) ; **leur recherche par nom
  (search.openfoodfacts.org) ne le renvoie pas** → inutilisable depuis la page, d'où Ciqual pour la recherche.
- ⚠️ **Règles en ligne en retard (découvert le 20/11/2026)** : la console était restée à la version du
  17/09 ; l'ajout `parrainId`/`parrainNom` d'octobre n'avait jamais été publié, donc **les demandes de
  bilan venues d'un lien de parrainage étaient refusées** entre le 05/10 et le 20/11. Corrigé par le
  déploiement CLI du 20/11. Leçon : après chaque changement de règles, relire celles en ligne.
- `alimentation-client.js` et `alimentation-coach.js` n'importent pas Firebase : les pages leur passent
  leurs fonctions, ce qui garde la démo isolée. `demo/build.sh` copie ces fichiers et `ciqual.json`.
- Dans coach.html, `input[type=number]` n'a pas de style global (fond blanc) : champs texte + `inputmode`.

**Alimentation — étape 2 (20/11/2026)** — scan de code-barres et calcul des besoins.
- **Scan** (`alimentation-client.js`) : `BarcodeDetector` natif si présent (Chrome Android), sinon
  **ZXing** (`@zxing/library@0.21.3`, jsDelivr, **SRI sha384**), chargé à l'ouverture du scan seulement.
  Safari iOS n'a pas `BarcodeDetector`. Champ « tape les chiffres » toujours présent (caméra refusée).
- ⚠️ Le `BarcodeDetector` de Chrome sans affichage ne répond jamais : chaque appel natif est borné
  (1,5 s) et après deux silences on bascule sur ZXing. Un test ne peut donc valider que ZXing.
- Produit : API produit Open Food Facts (`/api/v2/product/{code}.json`), valeurs pour 100 g, énergie en
  kJ convertie si les kcal manquent, `serving_quantity` devient la portion. Mis en cache sur le téléphone
  (`ard:off:{code}`). Absent ou sans calories → saisie à la main, nom pré-rempli. Ligne `src: 'off'`.
  Les codes « bidon » existent souvent dans OFF (2000000000008 = un pecorino) : pour tester un produit
  absent, 7777777777770 répondait « product not found » le 20/11/2026.
- Confidentialité : seul le numéro part chez OFF ; image lue sur le téléphone. Page mise à jour (OFF et
  jsDelivr ajoutés aux prestataires).
- **Calcul des besoins** (fiche coach, « Calculer à partir de son profil », `besoins()` dans
  `alimentation.js`) : Mifflin-St Jeor × activité × (1 + ajustement) ; protéines en g/kg, lipides en %
  des calories, glucides = le reste. Références lues en entier (résumés PubMed, 20/11/2026) :
  Mifflin 1990 (PMID 2305711, 498 adultes 19–78 ans, R² 0,71), Morton 2018 (PMID 28698222, 49 essais,
  ~1,6 g/kg/j au-delà duquel pas de gain de masse maigre), ISSN Jäger 2017 (PMID 28642676, 1,4–2,0 g/kg/j ;
  2,3–3,1 en restriction chez des entraînés). **Ajustement (−15 % perte, +10 % masse) et lipides 30 % :
  des réglages, pas des références** — l'écran le dit. Multiplicateurs d'activité : usuels, approximatifs.
- Profil gardé dans `clients.nutrition.profil` ; dernière pesée (`measures.entries`) proposée.
  « Reporter dans les objectifs » remplit les champs, le coach enregistre lui-même.

**Envoi automatique d'une séance oubliée (29/11/2026)** — 30 min après la **dernière saisie**
(`DELAI_MS`, `envoi-auto.js`), une séance remplie mais non validée devient une vraie séance.
- Pas de serveur : pendant la saisie, copie prête à envoyer sur le téléphone (`ard:attente:{id}_{date}`)
  et en ligne (`brouillons/{id}_{date}`, au plus toutes les 15 s et dès que la page est masquée).
- Envoi par la page client (ouverture, retour au premier plan, minuterie d'une minute), sinon par
  `coach.html` à son ouverture. Page client fermée et coach fermé : la séance attend.
- N'écrase jamais une séance envoyée après la dernière saisie. `completedAt` = dernière saisie,
  `envoiAuto: true` (l'historique coach l'indique). La validation manuelle efface le brouillon.
- `brouillons` est inclus dans l'export, la sauvegarde et la suppression d'un client. Le client peut
  effacer son brouillon (règle Firestore). Dit au client sous le bouton et dans `confidentialite.html`.

## 8. La suite

- Suggestion de charge à partir du RPE, quand il y aura assez de clients.
- Suppression automatique des données d'un client en pause depuis plus de 3 ans.
