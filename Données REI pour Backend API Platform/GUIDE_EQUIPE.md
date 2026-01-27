# Guide Équipe — Données REI (plateforme API)

Document unique pour l’équipe (Data + Dev) afin d’intégrer les données REI via l’API de la plateforme.

## 1. Contexte rapide
- Fichier REI 2017 (trace) : 871 variables, 35 518 communes, anonymisé DGFiP.
- Impôts principaux : TFPNB, TFPB, TH, CFE (phase 1). Autres (CVAE, TEOM, Gemapi…) en phase 2.
- Objectif : modèle plat prêt pour exposition API et dataviz.

## 2. Modèle cible (table plate `impots_locaux`)
```
id (pk)
annee INT >=2017
code_departement CHAR(3)
code_commune CHAR(3)
libelle_commune VARCHAR(50)
code_siren_epci CHAR(9) NULL
libelle_epci VARCHAR(80) NULL
type_impot VARCHAR(10)  -- TFPNB|TFPB|TH|CFE
collectivite VARCHAR(20) -- COMMUNE|EPCI|DEPARTEMENT
base_nette DECIMAL(15,2) NULL
taux_net DECIMAL(7,4) NULL
produit_net DECIMAL(15,2) NULL
nb_articles INT NULL
UNIQUE (annee, code_departement, code_commune, type_impot, collectivite)
```
Index utiles : `(code_departement, code_commune, annee)`, `(type_impot, annee)`, `(collectivite, type_impot)`.

## 3. Mapping REI → modèle (variables clés)
- Territoire : `DEP`, `COM`, `LIBCOM`, `SIREPCI`, `Q03`.
- TFPNB : Commune `B11/B12/B13/B14`, EPCI `B31/B32/B33`, Département `B41/B42/B43`.
- TFPB : Commune `E11/E12/E13/E14`, EPCI `E31/E32/E33`, Département `E41/E42/E43`.
- TH : Commune `H11/H12/H13/H14`, EPCI `H31/H32/H33/H34`, Département `H41/H42/H43`.
- CFE : Commune `P11/P12/P13/P14`, EPCI `P31/P32/P33/P34`.

## 4. Règles d’anonymisation (source DGFiP)
- Données occultées si nb_articles < 3 ou < 11 (selon impôt).
- Données occultées si un article > 85 % du total communal.
- Attendu : valeurs NULL/0 sur petites communes ou impôts rares. Filtrer dans les requêtes API si nécessaire (`nb_articles >= 3 AND produit_net > 0`).

## 5. Volumétrie attendue
- 1 millésime : ~355k lignes (~72 Mo).
- 2 millésimes (2017 + 2022) : ~710k lignes (~144 Mo avec index).
- 10 millésimes : ~3,9 M lignes (~720 Mo). Compatible serveur standard.

## 6. ETL (résumé opérationnel)
1) Charger REI brut (CSV/texte fixe) avec `DEP`, `COM`, `LIBCOM`, `SIREPCI`, `Q03`, blocs B/E/H/P.
2) Pour chaque commune, générer lignes (type_impot, collectivite) en appliquant le mapping §3.
3) Convertir taux en décimal : `taux_net = valeur / 100`.
4) Mettre NULL si valeur = 0 ou vide (anonymisation) pour `base_nette`, `produit_net`, `nb_articles`.
5) Valider : `produit_net ≈ base_nette * taux_net` (tolérance ±1 €), `taux_net ∈ [0,100]`, montants >= 0.

## 7. Exposition via plateforme API (contrat REST proposé)
- `GET /api/impots` : filtres `annee`, `type_impot`, `collectivite`, `code_departement`, `code_commune`. Pagination.
- `GET /api/impots/{dept}/{commune}` : détails multi-impôts pour une commune, avec option `annee`.
- `GET /api/impots/stats/aggregations` : agrégations groupées (ex: par département, par impôt) avec paramètres `group_by`, `annee`.
- Réponses JSON normalisées :
```json
{
  "annee": 2017,
  "code_departement": "076",
  "code_commune": "001",
  "libelle_commune": "Rouen",
  "type_impot": "TFPB",
  "collectivite": "COMMUNE",
  "base_nette": 1234567.89,
  "taux_net": 0.3250,
  "produit_net": 401111.00,
  "nb_articles": 15234
}
```
- Tri par défaut : `annee DESC`, puis `libelle_commune ASC`.
- Headers recommandés : `Cache-Control: public, max-age=300` pour endpoints agrégés.

## 8. Requêtes utiles (SQL)
- Taux moyen TFPB par département (2017) :
```sql
SELECT code_departement, AVG(taux_net) AS taux_moyen, COUNT(*) AS nb_communes
FROM impots_locaux
WHERE annee = 2017 AND type_impot = 'TFPB' AND collectivite = 'COMMUNE'
GROUP BY code_departement
ORDER BY taux_moyen DESC;
```
- Évolution produit TH 2017→2022 :
```sql
SELECT libelle_commune,
       MAX(CASE WHEN annee = 2017 THEN produit_net END) AS produit_2017,
       MAX(CASE WHEN annee = 2022 THEN produit_net END) AS produit_2022
FROM impots_locaux
WHERE type_impot = 'TH' AND collectivite = 'COMMUNE'
GROUP BY code_departement, code_commune, libelle_commune;
```
- Filtrer données fiables (anti-anonymisation) :
```sql
SELECT * FROM impots_locaux
WHERE nb_articles >= 3 AND produit_net > 0;
```

## 9. Tests minimum (API + data)
- Vérifier qu’un appel `GET /api/impots?annee=2017&type_impot=TFPB` renvoie > 30k lignes paginées.
- Vérifier cohérence : `produit_net` non NULL => `base_nette` et `taux_net` non NULL.
- Vérifier qu’une commune anonyme renvoie `nb_articles = null` ou `0` et peut être filtrée côté client.

## 10. Ce qu’il reste à faire (phase 2)
- Implémenter script ETL `rei_etl.py` + notebook de validation.
- Créer `create_tables.sql` pour provisionner la table.
- Ajouter endpoints agrégations dans l’API (caching conseillé).
- Intégrer contrôles d’anonymisation dans les filtres API.

## 11. Références internes
- Fichier trace : `data/rei-2017-fichier-notice-trace/trace_rei_complet_2017.xlsx`
- Livrables détaillés : `README.md`, `SCHEMA_MODELE.md`, `JUSTIFICATION_CHOIX.md`, `DOCUMENT_SYNTHESE_COLONNES.md`, `INDEX.md`, `RESUME_EXECUTIF.txt`
