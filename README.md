# TP WEB : FullStack Lab - REI (Données fiscales)

Projet full‑stack basé sur **API Platform** (backend) et **Next.js** (frontend) pour exploiter les données REI (2017/2022) et construire des graphiques.

## Objectifs

- Importer les données REI (Excel) via des fixtures côté API.
- Exposer des endpoints **en lecture seule**.
- Préparer les agrégations côté serveur pour les visualisations.

## Stack

- API Platform 4.x (Symfony + Doctrine + PostgreSQL)
- Next.js (PWA)
- Docker Compose (dev)

## Structure du dépôt

- `api-platform-4.1.0/` : projet API Platform + PWA
- `data/` : fichiers REI (Excel 2017/2022)

## Pré‑requis

- Docker + Docker Compose

## Lancement (dev)

Depuis la racine :

```
cd api-platform-4.1.0
docker compose up --wait
```

## Importation des données REI (fixtures)

Les fichiers Excel REI sont importés via les fixtures Doctrine.

Commande (conteneur PHP) :

```
docker compose run --rm php php -d memory_limit=1G bin/console doctrine:fixtures:load --no-interaction
```

Les données sont disponibles dans la table `impots_locaux`.

## Vérifier le nombre de lignes importées

Commande :
docker compose run --rm php bin/console doctrine:query:sql "SELECT COUNT(*) AS total FROM impots_locaux"

## Vérifier les types d’impôts présents

Commande :
docker compose run --rm php bin/console doctrine:query:sql "SELECT type_impot, COUNT(*) AS total FROM impots_locaux GROUP BY type_impot ORDER BY type_impot"

## Base de données

- Base : `app`
- Table : `impots_locaux`
- Utilisateur : `app`
- Mot de passe : `!ChangeMe!`
- Port : `5432`

## Modèle de données (impots_locaux)

Champs principaux :

- `annee`
- `type_impot` (TFPNB, TFPB, TH, CFE)
- `collectivite` (COMMUNE, EPCI, DEPARTEMENT)
- `base_nette`, `taux_net`, `produit_net`, `nb_articles`
- `code_departement`, `code_commune`, `libelle_commune`
- `code_siren_epci`, `libelle_epci`

## Avancement

### ✅ Fait

- Installation API Platform + Doctrine
- Import REI via fixtures + normalisation des nombres
- Migrations + entité `ImpotsLocaux`

### ⏳ À faire

- Endpoints d’agrégation :
	- Série temporelle par région
	- Corrélation taux ↔ volume par département
	- Répartition par région
- Documentation Swagger détaillée

## Endpoints actuels

- API REST (lecture) fournie par API Platform pour l’entité `ImpotsLocaux`.

## Notes

- Les données sont volumineuses : l’import utilise un batch et un `memory_limit` plus élevé.
- Les agrégations doivent être faites côté serveur (SQL/Doctrine) pour minimiser le volume.

## Branches liées aux issues

- `2-mise-en-place-de-l-api-platform-et-configuration-doctrine`
- `3-importation-des-donnees-rei-via-fixtures`
