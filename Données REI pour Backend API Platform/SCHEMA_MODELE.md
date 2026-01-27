# Schéma du Modèle de Données REI

## Vue d'ensemble

Modèle relationnel simplifié pour l'analyse des données fiscales locales (REI 2017-2022).

---

## 1. Entité principale : `impots_locaux`

Table centralisée contenant toutes les données fiscales par commune, type d'impôt et collectivité.

### Schéma de table

```sql
CREATE TABLE impots_locaux (
    -- Clé primaire
    id                  SERIAL PRIMARY KEY,
    
    -- Identification temporelle
    annee               INTEGER NOT NULL CHECK (annee >= 2017),
    
    -- Identification territoriale
    code_departement    CHAR(3) NOT NULL,
    code_commune        CHAR(3) NOT NULL,
    libelle_commune     VARCHAR(50) NOT NULL,
    code_siren_epci     CHAR(9),
    libelle_epci        VARCHAR(80),
    
    -- Type d'impôt
    type_impot          VARCHAR(10) NOT NULL CHECK (type_impot IN (
        'TFPNB',    -- Taxe foncière propriétés non bâties
        'TFPB',     -- Taxe foncière propriétés bâties
        'TH',       -- Taxe d'habitation
        'CFE',      -- Cotisation foncière des entreprises
        'CVAE',     -- Cotisation sur la valeur ajoutée
        'TEOM',     -- Taxe enlèvement ordures ménagères
        'GEMAPI'    -- Gestion milieux aquatiques
    )),
    
    -- Niveau de collectivité bénéficiaire
    collectivite        VARCHAR(20) NOT NULL CHECK (collectivite IN (
        'COMMUNE',
        'EPCI',         -- Établissement public de coopération intercommunale
        'DEPARTEMENT',
        'REGION'
    )),
    
    -- Données fiscales principales
    base_nette          DECIMAL(15, 2) CHECK (base_nette >= 0),
    taux_net            DECIMAL(7, 4) CHECK (taux_net >= 0 AND taux_net <= 100),
    produit_net         DECIMAL(15, 2) CHECK (produit_net >= 0),
    nb_articles         INTEGER CHECK (nb_articles >= 0),
    
    -- Métadonnées
    date_import         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    source_fichier      VARCHAR(100),
    
    -- Contraintes d'unicité
    UNIQUE (annee, code_departement, code_commune, type_impot, collectivite)
);
```

### Index pour optimiser les requêtes

```sql
-- Index composite pour filtrage fréquent
CREATE INDEX idx_territoire_annee 
    ON impots_locaux(code_departement, code_commune, annee);

CREATE INDEX idx_impot_annee 
    ON impots_locaux(type_impot, annee);

CREATE INDEX idx_collectivite 
    ON impots_locaux(collectivite, type_impot);

-- Index pour recherches géographiques
CREATE INDEX idx_epci 
    ON impots_locaux(code_siren_epci) 
    WHERE code_siren_epci IS NOT NULL;

-- Index pour analyses temporelles
CREATE INDEX idx_annee_desc 
    ON impots_locaux(annee DESC);
```

---

## 2. Mapping variables REI → Modèle

### Variables sources (fichier `trace_rei_complet_2017.xlsx`)

| Champ modèle         | Variable REI | Description officielle                          | Position |
|----------------------|--------------|------------------------------------------------|----------|
| `code_departement`   | `DEP`        | DEPARTEMENT                                    | 1-3      |
| `code_commune`       | `COM`        | COMMUNE                                        | 5-7      |
| `libelle_commune`    | `LIBCOM`     | LIBELLE COMMUNE                                | 110-159  |
| `code_siren_epci`    | `SIREPCI`    | NUMERO SIREN DE L'EPCI                        | 15-23    |
| `libelle_epci`       | `Q03`        | LIBELLE DU GROUPEMENT                          | 24-103   |

### Données par impôt et collectivité

#### TFPNB (Foncier Non Bâti)

| Collectivité | Base nette | Taux net | Produit net | Nb articles |
|--------------|------------|----------|-------------|-------------|
| COMMUNE      | `B11`      | `B12`    | `B13`       | `B14`       |
| EPCI (GFP)   | `B31`      | `B32`    | `B33`       | -           |
| DÉPARTEMENT  | `B41`      | `B42`    | `B43`       | -           |

#### TFPB (Foncier Bâti)

| Collectivité | Base nette | Taux net | Produit net | Nb articles |
|--------------|------------|----------|-------------|-------------|
| COMMUNE      | `E11`      | `E12`    | `E13`       | `E14`       |
| EPCI (GFP)   | `E31`      | `E32`    | `E33`       | -           |
| DÉPARTEMENT  | `E41`      | `E42`    | `E43`       | -           |

#### TH (Taxe d'Habitation)

| Collectivité     | Base nette | Taux net | Produit net | Nb articles |
|------------------|------------|----------|-------------|-------------|
| COMMUNE          | `H11`      | `H12`    | `H13`       | `H14`       |
| EPCI             | `H31`      | `H32`    | `H33`       | `H34`       |
| DÉPARTEMENT      | `H41`      | `H42`    | `H43`       | -           |

#### CFE (Cotisation Foncière Entreprises)

| Collectivité | Base nette | Taux net | Produit net | Nb articles |
|--------------|------------|----------|-------------|-------------|
| COMMUNE      | `P11`      | `P12`    | `P13`       | `P14`       |
| EPCI         | `P31`      | `P32`    | `P33`       | `P34`       |

---

## 3. Transformation ETL

### Processus d'extraction et transformation

```
Fichier REI (871 variables)
    ↓
Filtrage (20-30 variables clés)
    ↓
Normalisation (1 ligne par commune × impôt × collectivité)
    ↓
Table impots_locaux (~500k lignes pour REI 2017)
```

### Pseudo-code transformation

```python
for each commune in fichier_REI:
    commune_id = DEP + COM
    
    # TFPNB
    insert_row(
        commune=commune_id,
        type_impot='TFPNB',
        collectivite='COMMUNE',
        base_nette=B11,
        taux_net=B12,
        produit_net=B13,
        nb_articles=B14
    )
    
    insert_row(
        commune=commune_id,
        type_impot='TFPNB',
        collectivite='EPCI',
        base_nette=B31,
        taux_net=B32,
        produit_net=B33
    )
    
    # Répéter pour TFPB (E*), TH (H*), CFE (P*)...
```

---

## 4. Volumétrie estimée

### REI 2017

- **Communes** : 35 518
- **Types d'impôts principaux** : 4 (TFPNB, TFPB, TH, CFE)
- **Collectivités par impôt** : 2 à 3 (commune + EPCI ± département)

**Estimation** : 35 518 × 4 × 2.5 = **~355 000 lignes**

### REI 2017 + 2022

- **2 millésimes** : 2017, 2022
- **Estimation** : 355 000 × 2 = **~710 000 lignes**

### Taille en base

- **Par ligne** : ~200 octets (avec index)
- **Total estimé** : 710 000 × 200 = **~142 Mo**

---

## 5. Requêtes types

### Taux moyen TFPB par département (2017)

```sql
SELECT 
    code_departement,
    AVG(taux_net) AS taux_moyen,
    COUNT(*) AS nb_communes
FROM impots_locaux
WHERE annee = 2017
  AND type_impot = 'TFPB'
  AND collectivite = 'COMMUNE'
GROUP BY code_departement
ORDER BY taux_moyen DESC;
```

### Évolution du produit TH entre 2017 et 2022

```sql
SELECT 
    libelle_commune,
    MAX(CASE WHEN annee = 2017 THEN produit_net END) AS produit_2017,
    MAX(CASE WHEN annee = 2022 THEN produit_net END) AS produit_2022,
    (MAX(CASE WHEN annee = 2022 THEN produit_net END) - 
     MAX(CASE WHEN annee = 2017 THEN produit_net END)) / 
    NULLIF(MAX(CASE WHEN annee = 2017 THEN produit_net END), 0) * 100 AS evolution_pct
FROM impots_locaux
WHERE type_impot = 'TH'
  AND collectivite = 'COMMUNE'
GROUP BY code_departement, code_commune, libelle_commune
HAVING MAX(CASE WHEN annee = 2017 THEN produit_net END) IS NOT NULL
   AND MAX(CASE WHEN annee = 2022 THEN produit_net END) IS NOT NULL
ORDER BY evolution_pct DESC
LIMIT 20;
```

### Top 10 communes par produit CFE

```sql
SELECT 
    libelle_commune,
    code_departement,
    produit_net,
    taux_net,
    nb_articles
FROM impots_locaux
WHERE annee = 2022
  AND type_impot = 'CFE'
  AND collectivite = 'COMMUNE'
ORDER BY produit_net DESC
LIMIT 10;
```

---

## 6. Gestion de l'anonymisation

### Règles appliquées

Les données sont **pré-anonymisées** dans le fichier source REI :

- **NULL ou 0** si nombre d'articles < 3 ou < 11 (selon impôt)
- **NULL ou 0** si dominance > 85 % (un contribuable représente > 85 % du total)

### Implications dans le modèle

```sql
-- Filtrer les données fiables (non anonymisées)
SELECT *
FROM impots_locaux
WHERE nb_articles >= 3  -- Seuil minimum
  AND produit_net > 0;

-- Identifier les communes avec anonymisation
SELECT 
    code_departement,
    libelle_commune,
    type_impot,
    CASE 
        WHEN nb_articles < 3 THEN 'Anonymisé (nb articles < 3)'
        WHEN produit_net = 0 THEN 'Anonymisé (dominance)'
        ELSE 'Visible'
    END AS statut_donnee
FROM impots_locaux
WHERE annee = 2017;
```

---

## 7. Extensions possibles

### Table de dimension : `communes`

Pour éviter la redondance des libellés :

```sql
CREATE TABLE communes (
    code_commune_complet CHAR(6) PRIMARY KEY,  -- DEP + COM
    code_departement     CHAR(3) NOT NULL,
    code_commune         CHAR(3) NOT NULL,
    libelle_commune      VARCHAR(50) NOT NULL,
    population_2017      INTEGER,
    UNIQUE (code_departement, code_commune)
);
```

### Table de dimension : `epci`

```sql
CREATE TABLE epci (
    code_siren      CHAR(9) PRIMARY KEY,
    libelle         VARCHAR(80) NOT NULL,
    option_fiscale  CHAR(3),  -- FPA, FPU, FPZ
    forme_juridique CHAR(3)   -- CA, CU, CC, SAN, Mét
);
```

### Évolution vers schéma en étoile

```
      ┌─────────────┐
      │  communes   │
      └──────┬──────┘
             │
             │
      ┌──────▼──────────┐         ┌──────────┐
      │ impots_locaux   │◄────────┤   epci   │
      │  (fait)         │         └──────────┘
      └──────┬──────────┘
             │
             │
      ┌──────▼──────┐
      │   temps     │
      │ (millésime) │
      └─────────────┘
```

---

## Résumé

- **1 table principale** : `impots_locaux` (modèle plat optimisé pour les requêtes analytiques)
- **871 variables sources** → **12 colonnes cibles** (réduction ~98 %)
- **~710k lignes** pour 2 millésimes (2017 + 2022)
- **~142 Mo** en base (avec index)
- **Index stratégiques** pour filtrage territoire/impôt/année
- **Gestion native** de l'anonymisation (valeurs NULL/0)
