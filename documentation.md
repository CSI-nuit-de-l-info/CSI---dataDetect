# Data Detective — Peut-on faire confiance à ce résultat ?

Défi annexe **BGH Experts & Conseils** · Projet national **Horizon 2046**
Thème : qualité des données, contrôle de cohérence et traçabilité des décisions.

---

## 1. Présentation

Le passeport de visite d'Horizon 2046 affiche un compteur : **« Exploration du musée — X visitées · Y restantes »**.
**Data Detective** ajoute à côté de ce compteur un bouton **« Vérifier ce résultat »**. Il permet au visiteur de :

1. **Comprendre** d'où vient le chiffre (données sources et règle de calcul) ;
2. **Rejouer une anomalie** (un doublon) et comparer le résultat avant et après correction ;
3. **Décider** d'accepter la correction ou de laisser l'anomalie à vérifier, puis **retrouver** son choix et son motif.

Un seul résultat est contrôlé (le compteur d'expositions visitées) avec un seul contrôle (la détection de doublons), conformément à l'énoncé.

## 2. Correspondance avec les éléments attendus

| Élément attendu | Réalisation dans l'application |
|---|---|
| Consulter les données sources ou la règle de calcul | Section **Origine du résultat** : liste des expositions comptées (titre + identifiant) et règle « chaque exposition du catalogue est comptée une seule fois ». |
| Rejouer un cas d'incohérence et comparer | Bouton **Rejouer un doublon** : duplique une entrée dans une copie simulée du journal, met en évidence l'entrée dupliquée et affiche **Résultat initial simulé** (entrées comptées) face à **Résultat estimé après correction** (expositions distinctes). |
| Accepter ou laisser à vérifier, avec motif consultable | Formulaire **Votre décision** + **Motif de la décision** ; chaque décision est enregistrée et affichée dans le **Journal des décisions**. |
| Intégration au projet national | Composant intégré dans `LegacyPassport.jsx`, alimenté par le catalogue et les visites réelles du passeport. |

## 3. Règle de calcul et exemple

**Règle :** le nombre d'expositions visitées est le nombre d'identifiants **distincts** présents dans `passport.visited` et connus du catalogue.

```
Résultat initial simulé       = nombre d'entrées du journal
Résultat estimé après correction = nombre d'identifiants distincts
```

**Exemple** (visites réelles : `pluton`, `ligo`, `transformer`, `mrna`) :

| Étape | Journal | Calcul | Résultat |
|---|---|---|---|
| Réel | pluton, ligo, transformer, mrna | 4 identifiants distincts | **4** |
| Simulation du doublon | pluton, ligo, transformer, mrna, **pluton** | 5 entrées | **5** (initial simulé) |
| Après correction | idem | 4 identifiants distincts | **4** (estimé) |

L'écart de 1 s'explique par l'entrée dupliquée `pluton`. Le compteur réel du passeport n'est **jamais modifié** : le doublon n'existe que dans la simulation.

## 4. Traçabilité des décisions

Chaque décision enregistrée contient :

```json
{
  "id": "uuid",
  "date": "2026-12-04T00:50:41.000Z",
  "choice": "Accepter la correction | Laisser à vérifier",
  "reason": "Motif saisi par l'utilisateur",
  "duplicateTitle": "Cap sur Pluton",
  "before": 5,
  "after": 4
}
```

- Stockage : `localStorage`, clé `horizon2046-data-detective-decisions`.
- Les décisions survivent au rechargement de la page et s'affichent par ordre antichronologique.
- Le motif est obligatoire (le bouton **Enregistrer la décision** reste désactivé tant qu'un choix et un motif ne sont pas renseignés).

## 5. Architecture

```
Django (backend)           GET /api/exhibits/  → catalogue (14 expositions : id, title…)
        │
React (frontend)           LegacyPassport.jsx  → exhibits + passport.visited
        │
DataDetective.jsx          → calcule, simule, enregistre
        │
localStorage               → journal des décisions
```

- **Aucune nouvelle API** n'est nécessaire : le composant réutilise les données déjà chargées par le passeport.
- Le contrôle est calculé côté client à partir des mêmes listes que le compteur.
- Le composant ne dépend d'aucune bibliothèque externe (React uniquement).

### Fichiers principaux

| Fichier | Rôle |
|---|---|
| `src/DataDetective.jsx` | Composant du contrôle (props : `exhibits`, `visited`). |
| `src/DataDetective.css` | Styles, basés sur les variables du thème d'Horizon 2046 (`--surface`, `--line`, `--accent`…) : compatible thème clair et sombre. |
| `src/App.jsx` | Page de démonstration autonome (visites de test). |
| `backend/` | API Django du projet national (catalogue). |

## 6. Intégration dans le projet national

1. Copier `DataDetective.jsx` et `DataDetective.css` dans `frontend/src/passport/`.
2. Dans `LegacyPassport.jsx`, importer le composant :

   ```jsx
   import DataDetective from "./DataDetective.jsx";
   ```

3. L'insérer juste après le bloc `<dl className="legacy-index">` (section *Exploration du musée*) :

   ```jsx
   {catalogueReady && (
     <DataDetective exhibits={exhibits} visited={passport.visited} />
   )}
   ```

Aucune liste de visites n'est écrite en dur : lorsque le visiteur ouvre une nouvelle exposition, elle apparaît automatiquement dans **Origine du résultat**.

## 7. Installation et lancement

### Prérequis
Node.js (LTS), Python 3.11+, Git.

### Backend (Django)

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
cd backend
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

### Frontend (React + Vite)

```powershell
npm.cmd ci
npm.cmd run dev
```

Ouvrir l'adresse affichée par Vite (par défaut `http://localhost:5173/`). Les requêtes `/api` sont redirigées vers Django (`127.0.0.1:8000`).

### Vérification de la compilation

```powershell
npm.cmd run build
```

## 8. Scénario de démonstration pour le jury

1. Ouvrir **Catalogue** et visiter plusieurs expositions.
2. Aller dans **Passeport** (`/?view=passport`).
3. Cliquer sur **Vérifier ce résultat** → les expositions comptées s'affichent avec leurs identifiants.
4. Cliquer sur **Rejouer un doublon** → l'entrée dupliquée est signalée, les deux résultats sont comparés (ex. 5 → 4).
5. Choisir **Accepter la correction** ou **Laisser à vérifier**, saisir un motif, puis **Enregistrer la décision**.
6. Recharger la page, rouvrir la vérification : la décision et son motif figurent dans le **Journal des décisions**.

## 9. Accessibilité et ergonomie

- Bouton d'ouverture avec `aria-expanded` / `aria-controls`.
- Champs de formulaire associés à leurs libellés ; message de statut via `role="status"`.
- Focus visible, cibles tactiles d'au moins 44 px.
- Mise en page responsive (comparaison en une colonne sur petit écran).
- Couleurs issues des variables du thème, pour un contraste cohérent en mode clair et sombre.

## 10. Limites et pistes d'amélioration

- Les décisions sont stockées **dans le navigateur** : elles ne sont pas partagées entre appareils ni entre utilisateurs.
- Le doublon est **simulé** : le contrôle ne détecte pas encore de vrais doublons dans un journal de visites externe.
- Pistes : enregistrement des décisions côté Django (modèle + endpoint), export du journal, détection d'autres anomalies (identifiant inconnu du catalogue, donnée manquante), assistance par IA pour proposer une explication de l'anomalie (facultatif).

## 11. Critères d'évaluation du défi

| Critère du jury | Où le voir |
|---|---|
| Intégration au projet national | Composant dans le passeport, alimenté par `exhibits` et `passport.visited`. |
| Clarté de la preuve | Origine du résultat + entrée dupliquée mise en évidence. |
| Justesse de l'effet montré | Comparaison entrées comptées / expositions distinctes. |
| Décision utilisateur et traçabilité | Choix, motif, date, valeurs avant/après dans le Journal des décisions. |

---

*Technologies : React, Vite, Django, localStorage. IA : non utilisée (facultative selon l'énoncé).*
