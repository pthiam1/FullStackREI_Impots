# TP WEB : FullStack Lab - REI (Données fiscales)

Ce dépôt contient l’API (API Platform) + la PWA, et les fichiers REI.
Objectif : importer les données REI puis exposer des vues agrégées pour les graphiques.

## Prérequis

- Docker + Docker Compose
- Ports libres : 80/443 (API), 3000 (PWA), 5432 (Postgres)

## Structure attendue

```
./api-platform-4.1.0
./data/rei-2017-fichier-notice-trace/REI_COMPLET_2017.xlsx
./data/rei-2022-fichier-notice-trace/REI_2022.xlsx
./data/vues.sql
```

## Démarrage rapide (API)

1. Aller dans le dossier API Platform :

```
cd api-platform-4.1.0
```

2. Démarrer la base :

```
docker compose up -d database
```

3. Appliquer les migrations :

```
docker compose run --rm --entrypoint php php bin/console doctrine:migrations:migrate -n
```

4. Importer les données REI (fixtures) :

```
docker compose run --rm --entrypoint php php -d memory_limit=2G bin/console doctrine:fixtures:load --no-interaction --append
```

5. Créer les vues SQL pour les graphiques :

```
docker compose exec -T database psql -U app -d app < ../data/vues.sql
```

6. Démarrer le serveur API :

```
docker compose up -d php
```

Docs Swagger :

- https://localhost/docs
- (fallback) http://localhost/docs

## Important : montage des données

Dans [api-platform-4.1.0/compose.override.yaml](api-platform-4.1.0/compose.override.yaml), le montage doit être :

```
  - ../data:/data/rei:ro
```

Cela garde `/data` **écrivable** pour Caddy (TLS) et monte les REI dans `/data/rei`.

Les chemins utilisés par les fixtures sont dans :

- [api-platform-4.1.0/api/src/DataFixtures/ImpotsLocauxFixtures.php](api-platform-4.1.0/api/src/DataFixtures/ImpotsLocauxFixtures.php)

## Vérifications rapides

Compter les lignes importées :

```
docker compose run --rm --entrypoint php php bin/console doctrine:query:sql "SELECT COUNT(*) AS total FROM impots_locaux"
```

Compter par année :

```
docker compose run --rm --entrypoint php php bin/console doctrine:query:sql "SELECT annee, COUNT(*) FROM impots_locaux GROUP BY annee"
```

## Endpoints des graphiques (API)

### 1) Série temporelle



Exemple :

```
curl -k -H "accept: application/ld+json" \
"https://localhost/vue_serie_temporelles?annee=2022&type_impot=TFPB"
```

### 2) Corrélation (nuage de points)

=

Exemple :

```
curl -k -H "accept: application/ld+json" \
"https://localhost/vue_correlations?collectivite=COMMUNE&codeDepartement=76&annee=2017&typeImpot=TFPB"
```



Exemple :

```
curl -k -H "accept: application/ld+json" \
"https://localhost/vue_repartition_regions?annee=2022&typeImpot=TFPB"
```

## Vues SQL (agrégations serveur)

Le fichier [data/vues.sql](data/vues.sql) crée :

- `vue_serie_temporelle`
- `vue_correlation`
- `vue_repartition_region`

Si les vues sont vides, vérifier :

1) Les données sont bien importées
2) Les vues sont **des vues** (pas des tables)

Suppression + recréation si besoin :

```
docker compose exec -T database psql -U app -d app -c "DROP VIEW IF EXISTS vue_serie_temporelle, vue_correlation, vue_repartition_region;"
docker compose exec -T database psql -U app -d app < ../data/vues.sql
```

## Dépannage

### /docs ne répond pas

- Vérifier que `/data` n’est pas en lecture seule.
- Le montage doit être `/data/rei` (voir plus haut).
- Redémarrer le service PHP :

```
docker compose restart php
```

### Codes département bizarres (`_x0035_9`)

Les codes Excel sont normalisés à l’import. Relancer l’import après toute modification de mapping.

## Commandes utiles (API)

- Migrations :
```
docker compose run --rm --entrypoint php php bin/console doctrine:migrations:migrate -n
```

- Import data :
```
docker compose run --rm --entrypoint php php -d memory_limit=2G bin/console doctrine:fixtures:load --no-interaction --append
```

- Docs :
```
https://localhost/docs
```


curl -k -i -X GET "https://localhost/vue_correlations?annee=MAUVAISE_VALEUR" -H "accept: application/ld+json"

graphql
{
  vueCorrelations(annee: 2021, typeImpot: "TFPB", codeDepartement: "76") {
    id
    libelleCommune
    tauxNet
    produitNet
  }
}

{
  # Erreur 1 : On envoie une chaîne "TEST" au lieu d'un entier
  # Erreur 2 : On demande un champ 'typeImpots' (avec un S) qui n'existe pas
  vueSerieTemporelles(annee: "TEST") {
    id
    annee
    typeImpots 
  }
}