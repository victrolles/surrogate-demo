# Surrogate Demo

Laboratoire interactif pour explorer un pendule amorti. La démo reprend le démarrage groupé et le flux WebSocket de RL Demo, ainsi que le solveur et les modèles de Pendulum Surrogate.

## Démarrage local

Prérequis utilisés pour la démo sous Windows : Python 3.13 et Node.js 24.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm ci
npm run dev
```

Ouvre [Surrogate Demo](http://127.0.0.1:5174). La commande démarre Vite sur le port 5174 et FastAPI sur le port 8001. Ctrl+C arrête les deux serveurs. Le lanceur utilise l’environnement `.venv` du projet. La variable `SURROGATE_PYTHON` peut indiquer un autre interpréteur disposant des dépendances.

```powershell
npm run test:api
npm run build
```

## Trois modes

| Mode | Réglages | Affichage |
| --- | --- | --- |
| Simulation physique | Curseurs pour la durée, L, m, b et θ₀ | θ(t), ω(t) et pendule animé |
| Inférence IA | Curseurs pour la durée, L, m, b et θ₀. Modèle et hyperparamètres | Trajectoire prédite et pendule animé |
| Comparaison | Modèle et curseurs communs aux deux trajectoires | Courbes et pendules superposés, IA en bleu et physique en orange pointillé. Erreurs moyennes absolues cumulées |

Dans les trois modes, la vitesse initiale est fixée à 0 rad/s et le curseur d’amortissement b va de 0 à 0,3 kg/s. La durée maximale est de 20 s et l’angle initial va de −3π/4 à +3π/4.

## Architecture

- **React et Vite** affichent les séries et l’animation en SVG à partir des mêmes échantillons. Vite transmet les requêtes HTTP et WebSocket sous `/api` à FastAPI.
- **FastAPI** expose `GET /health`, `GET /models` et `WS /trajectory`. Le premier message du client contient le mode et les paramètres du scénario. Le serveur envoie `started`, les `frame` indexées, puis `finished`. Le client peut envoyer `{"type":"stop"}` pour terminer par `stopped`. Les erreurs sont renvoyées sous la forme `{"type":"error","message":"..."}`.
- **SciPy** résout l’équation de référence avant le flux. Le solveur conserve le terme d’amortissement du code d’entraînement, −(b/m)L²ω. **PyTorch** prédit chaque nouvel état à partir de [L, m, b, θ, ω] et réinjecte la prédiction au pas suivant.
- En Comparaison, la référence utilise le pas d’entraînement du checkpoint. L’image initiale est partagée, à t = 0. Les erreurs commencent au premier pas et utilisent les angles bruts, en radians. Le flux est cadencé au temps simulé.

## Checkpoints

Les quatre modèles sont entraînés à 30 Hz et sont disponibles en Inférence IA et en Comparaison.

| Modèle | Paramètres | Trajectoires d’entraînement | Couches cachées | Neurones par couche | Checkpoint |
| --- | ---: | ---: | ---: | ---: | --- |
| MLP 0,5K | 514 | 162 | 1 | 64 | `7vv6mwx6` |
| MLP 4,7K | 4 674 | 162 | 2 | 64 | `nqqzs945` |
| MLP 4,2M | 4 206 594 | 2 058 | 5 | 1 024 | `cdijx6t2` |
| MLP 4,2M + perte physique | 4 206 594 | 2 058 | 5 | 1 024 | `ozg9rais` |

Les poids Small proviennent de `pendulum-surrogate/runs/`.

Le checkpoint `cdijx6t2` remplace `1b60v1v0`. Les fichiers transférés `model_2469600.pth` (renommé `model.pth` pour le catalogue) et `metrics.json` sont conservés dans `models/cdijx6t2/`. Son architecture est 5 → 1 024 → 1 024 → 1 024 → 1 024 → 1 024 → 2, soit `(5 + 1) × 1 024 + 4 × (1 024 + 1) × 1 024 + (1 024 + 1) × 2 = 4 206 594` paramètres, biais inclus. Il a été entraîné pendant 1 000 époques avec un taux d’apprentissage de 0,0001, selon son `metrics.json`. Le run référence la même archive `pendulum_dataset_2469600_551c828d324f472b9f3bde887ff5aeaf.npz` et la même empreinte SHA-256 que le modèle remplacé ; sa couverture et ses 2 058 trajectoires d’entraînement sont donc conservées. Les 2 058 trajectoires de validation inédites sont exclues de ce nombre.

Le checkpoint `ozg9rais` est ajouté à côté de `cdijx6t2`. Il conserve la même architecture, le même dataset (SHA-256 identique), les 1 000 époques, le taux d’apprentissage de 0,0001 et les tailles de batch (8 192 pour l’entraînement, 65 536 pour l’évaluation). Sa différence est l’objectif `MSE + 0,1 × perte physique` : `physics_aware_loss=true` et `physics_loss_weight=0.1`. La perte physique pénalise les résidus des équations du pendule discrétisées par la règle des trapèzes, avec le même amortissement que le simulateur. Elle intervient à l’entraînement ; l’inférence utilise le même réseau ReLU que le modèle standard. Les poids et le rapport proviennent de `pendulum-surrogate/saved_runs/ozg9rais/` ; le rapport est conservé sous `models/ozg9rais/metrics.json`. Le libellé anglais est « MLP 4.2M + physics loss ».

Pour ajouter un modèle compatible, crée `models/<identifiant>/` avec un `model.pth` contenant le `state_dict` de `PendulumModel` et un `model.json` basé sur l’un des exemples fournis. Indique la largeur, le nombre de couches et la fréquence réellement utilisés à l’entraînement. Recharge ensuite la page pour actualiser la liste.

## Couverture du dataset

Le badge s’applique aux cinq paramètres physiques du scénario sélectionné. Les préréglages « Bon accord » et « Forte divergence » dans Inférence IA et Comparaison chargent deux scénarios de 10 s évalués avec les deux checkpoints Small.

Pour documenter un checkpoint, ajoute `training_coverage` à son `model.json`. Indique `method` et les `ranges` pour `l`, `m`, `b`, `theta0` et `omega0`, en reprenant la configuration qui a réellement servi à générer son dataset.

- `fixed_sampling` décrit le produit cartésien des listes. Le badge distingue les combinaisons de la grille, les valeurs intermédiaires et celles hors bornes.
- `random_sampling` accepte une valeur fixe ou une paire de bornes inclusives par paramètre. Le badge indique si le scénario respecte les plages de tirage.
- Si ces métadonnées sont absentes, le badge affiche « Couverture inconnue ».

Le badge décrit le scénario initial. La précision se mesure sur les trajectoires.

## Déploiement

Le [guide de déploiement](docs/deployment.md) détaille le démarrage de FastAPI sur une tour Windows, la route Cloudflare et la configuration du frontend Vite sur Vercel.
