# Document de Synthèse - Colonnes Retenues REI

## Métadonnées du document

- **Projet** : FullStack Lab - Analyse REI 2017-2022
- **Source** : `trace_rei_complet_2017.xlsx` (871 variables)
- **Date d'analyse** : 27 janvier 2026
- **Auteur** : Équipe Data Engineer

---

## Vue d'ensemble

Sur les **871 variables** disponibles dans le fichier REI, nous retenons **12 colonnes** pour le modèle `impots_locaux`, soit une **réduction de 98,6 %**.

---

## 1. Variables d'identification (5 colonnes)

### 1.1 Territoire

| Colonne modèle | Variable REI | Titre officiel | Type | Position | Longueur |
|----------------|--------------|----------------|------|----------|----------|
| `code_departement` | `DEP` | DEPARTEMENT | CHAR(3) | 1-3 | 3 |
| `code_commune` | `COM` | COMMUNE | CHAR(3) | 5-7 | 3 |
| `libelle_commune` | `LIBCOM` | LIBELLE COMMUNE | VARCHAR(50) | 110-159 | 50 |
| `code_siren_epci` | `SIREPCI` | NUMERO SIREN DE L'EPCI | CHAR(9) | 15-23 | 9 |
| `libelle_epci` | `Q03` | LIBELLE DU GROUPEMENT | VARCHAR(80) | 24-103 | 80 |

**Notes** :
- `code_departement` + `code_commune` forment l'identifiant unique communal (codes INSEE)
- `SIREPCI` et `Q03` sont optionnels (NULL si commune non rattachée à un EPCI)

### 1.2 Temporalité

| Colonne modèle | Source | Description |
|----------------|--------|-------------|
| `annee` | Nom du fichier REI | Millésime fiscal (2017, 2022, etc.) |

**Note** : Non présent dans `trace_rei_complet_2017.xlsx`, dérivé du nom de fichier lors de l'import.

---

## 2. Variables de classification (2 colonnes)

### 2.1 Type d'impôt

| Colonne modèle | Dérivation | Valeurs possibles |
|----------------|------------|-------------------|
| `type_impot` | Préfixe variable REI | TFPNB, TFPB, TH, CFE |

**Règles de dérivation** :

| Préfixe REI | Type impôt | Exemple variable |
|-------------|------------|------------------|
| `B*` | TFPNB | `B11`, `B12`, `B13`, `B14` |
| `E*` | TFPB | `E11`, `E12`, `E13`, `E14` |
| `H*` | TH | `H11`, `H12`, `H13`, `H14` |
| `P*` | CFE | `P11`, `P12`, `P13`, `P14` |

### 2.2 Niveau de collectivité

| Colonne modèle | Dérivation | Valeurs possibles |
|----------------|------------|-------------------|
| `collectivite` | Suffixe variable REI | COMMUNE, EPCI, DEPARTEMENT |

**Règles de dérivation** :

| Suffixe REI | Collectivité | Exemple variable |
|-------------|--------------|------------------|
| `*1*` | COMMUNE | `B11`, `E12`, `H13` |
| `*3*` | EPCI (GFP) | `B31`, `E32`, `H33` |
| `*4*` | DEPARTEMENT | `B41`, `E42`, `H43` |

**Note** : GFP = Groupement à Fiscalité Propre (EPCI avec fiscalité propre).

---

## 3. Variables fiscales (4 colonnes)

Pour chaque combinaison `(type_impot, collectivite)`, on extrait 4 valeurs :

### 3.1 Mapping complet

| Type impôt | Collectivité | `base_nette` | `taux_net` | `produit_net` | `nb_articles` |
|------------|--------------|--------------|------------|---------------|---------------|
| **TFPNB** | COMMUNE | `B11` | `B12` | `B13` | `B14` |
| **TFPNB** | EPCI | `B31` | `B32` | `B33` | NULL* |
| **TFPNB** | DEPARTEMENT | `B41` | `B42` | `B43` | NULL* |
| **TFPB** | COMMUNE | `E11` | `E12` | `E13` | `E14` |
| **TFPB** | EPCI | `E31` | `E32` | `E33` | NULL* |
| **TFPB** | DEPARTEMENT | `E41` | `E42` | `E43` | NULL* |
| **TH** | COMMUNE | `H11` | `H12` | `H13` | `H14` |
| **TH** | EPCI | `H31` | `H32` | `H33` | `H34` |
| **TH** | DEPARTEMENT | `H41` | `H42` | `H43` | NULL* |
| **CFE** | COMMUNE | `P11` | `P12` | `P13` | `P14` |
| **CFE** | EPCI | `P31` | `P32` | `P33` | `P34` |

**\* Note** : Le nombre d'articles (`nb_articles`) n'est pas toujours disponible pour les collectivités supra-communales (EPCI, département). Valeur NULL dans le modèle.

### 3.2 Détail des colonnes fiscales

#### Base nette

| Colonne modèle | Description | Type | Unité |
|----------------|-------------|------|-------|
| `base_nette` | Base d'imposition nette (après exonérations et abattements) | DECIMAL(15,2) | Euros |

**Exemples de variables sources** :
- `B11` : *FNB - COMMUNE / BASE NETTE*
- `E11` : *FB - COMMUNE / BASE NETTE*
- `H11` : *TH - COMMUNE / BASE NETTE*
- `P11` : *CFE - COMMUNE / BASES*

**Format REI** : Nombre entier (milliers d'euros), longueur 6 caractères.

#### Taux net

| Colonne modèle | Description | Type | Unité |
|----------------|-------------|------|-------|
| `taux_net` | Taux d'imposition voté par la collectivité | DECIMAL(7,4) | Pourcentage (%) |

**Exemples de variables sources** :
- `B12` : *FNB - COMMUNE / TAUX NET*
- `E12` : *FB - COMMUNE / TAUX NET*
- `H12` : *TH - COMMUNE / TAUX NET*
- `P12` : *CFE - COMMUNE /TAUX NET*

**Format REI** : Décimal 5 caractères (ex: 35.50 = 35,50 %).

#### Produit net

| Colonne modèle | Description | Type | Unité |
|----------------|-------------|------|-------|
| `produit_net` | Produit d'imposition collecté (= base × taux) | DECIMAL(15,2) | Euros |

**Exemples de variables sources** :
- `B13` : *FNB - COMMUNE / MONTANT NET*
- `E13` : *FB - COMMUNE / MONTANT NET*
- `H13` : *TH - COMMUNE / MONTANT NET*
- `P13` : *CFE - COMMUNE / PRODUIT NET*

**Format REI** : Nombre entier (milliers d'euros), longueur 6 caractères.

#### Nombre d'articles

| Colonne modèle | Description | Type | Unité |
|----------------|-------------|------|-------|
| `nb_articles` | Nombre d'articles d'imposition (contribuables) | INTEGER | Nombre |

**Exemples de variables sources** :
- `B14` : *FNB - COMMUNE / NOMBRE D'ARTICLES*
- `E14` : *FB - COMMUNE / NOMBRE D'ARTICLES*
- `H14` : *TH - COMMUNE / NOMBRE D ARTICLES AYANT UNE BASE NETTE*
- `P14` : *CFE - COMMUNE / NOMBRE ARTICLES COMPORTANT UNE BASE TAXABLE DE CFE*

**Format REI** : Nombre entier, longueur 5 caractères.

**⚠️ Règle d'anonymisation** :
- Valeur = 0 si nb articles < 3 (TFPNB, TFPB) ou < 11 (CFE)
- Valeur = 0 si un article représente > 85 % du total communal

---

## 4. Tableau récapitulatif : 871 → 12 colonnes

| # | Colonne modèle | Variable(s) REI | Titre officiel (exemple) | Type SQL | Obligatoire |
|---|----------------|-----------------|--------------------------|----------|-------------|
| 1 | `id` | - | Clé primaire auto | SERIAL | ✅ |
| 2 | `annee` | Nom fichier | Millésime fiscal | INTEGER | ✅ |
| 3 | `code_departement` | `DEP` | DEPARTEMENT | CHAR(3) | ✅ |
| 4 | `code_commune` | `COM` | COMMUNE | CHAR(3) | ✅ |
| 5 | `libelle_commune` | `LIBCOM` | LIBELLE COMMUNE | VARCHAR(50) | ✅ |
| 6 | `code_siren_epci` | `SIREPCI` | NUMERO SIREN DE L'EPCI | CHAR(9) | ❌ |
| 7 | `libelle_epci` | `Q03` | LIBELLE DU GROUPEMENT | VARCHAR(80) | ❌ |
| 8 | `type_impot` | Dérivé (`B*`, `E*`, `H*`, `P*`) | - | VARCHAR(10) | ✅ |
| 9 | `collectivite` | Dérivé (`*1*`, `*3*`, `*4*`) | - | VARCHAR(20) | ✅ |
| 10 | `base_nette` | `B11`, `E11`, `H11`, `P11`... | BASE NETTE | DECIMAL(15,2) | ❌ |
| 11 | `taux_net` | `B12`, `E12`, `H12`, `P12`... | TAUX NET | DECIMAL(7,4) | ❌ |
| 12 | `produit_net` | `B13`, `E13`, `H13`, `P13`... | MONTANT/PRODUIT NET | DECIMAL(15,2) | ❌ |
| 13 | `nb_articles` | `B14`, `E14`, `H14`, `P14`... | NOMBRE D'ARTICLES | INTEGER | ❌ |

**Légende** :
- ✅ Obligatoire (NOT NULL)
- ❌ Optionnel (NULL autorisé)

---

## 5. Variables REI EXCLUES (859 colonnes)

### 5.1 Catégories exclues

| Catégorie | Nb variables | Exemples | Raison exclusion |
|-----------|--------------|----------|------------------|
| **Exonérations détaillées** | ~200 | `G61`, `F91`, `AGBI` | Granularité excessive pour dashboards |
| **Compensations financières** | ~70 | `WD01MGL`, `DCRTP`, `PFSRIF` | Hors scope fiscalité locale directe |
| **Données techniques** | ~100 | `B00`, `Z08`, frais d'assiette | Non requis pour visualisations |
| **Types établissements CFE** | ~150 | CFE par secteur (commerce, industrie...) | Agrégation suffisante |
| **Taxes secondaires** | ~50 | TAFNB, THLV, taxes Chambres | Impact budgétaire < 5 % |
| **Autres** | ~289 | Métadonnées, options EPCI, etc. | Contexte non prioritaire |

### 5.2 Exemples de variables exclues

#### Exonérations TFPB (exemples)

| Variable | Titre | Raison exclusion |
|----------|-------|------------------|
| `G61` | FB - BASE DES LOCAUX D'HABITATION EXONEREE POUR 2 ANS / COMMUNE | Détail exonérations → phase 2 |
| `F91` | FB - BASES EXONEREES ENTREPRISES NOUVELLES ET HOTELS EN ZRR / COMMUNE | Niche (ZRR = zones de revitalisation rurale) |
| `G93_3G` | FB - BASES INTERCOMMUNALITE EXONEREES : ZONES FRANCHES URBAINES | Périmètre limité (ZFU) |

#### Compensations État (exemples)

| Variable | Titre | Raison exclusion |
|----------|-------|------------------|
| `WD01MGL` | Dotation TH-ECF département quote part MGL | Flux État ↔ collectivité, non comparable territoires |
| `PFSRIF` | Prélèvement pour le FSRIF (communes d Ile-de-France) | Spécifique Île-de-France |
| `REVGIRDEPMGL` | Versement GIR département - quote part MGL | Mécanisme péréquation complexe |

#### Population (exclu malgré pertinence)

| Variable | Titre | Raison exclusion |
|----------|-------|------------------|
| `Z08` | POPULATION TOTALE (MUNICIPALE ET COMPTEE A PART) | Disponible via API INSEE (source de référence) |

**Note** : La population peut être ajoutée en jointure externe (table `communes` avec données INSEE) pour normaliser par habitant.

---

## 6. Formules de calcul

### 6.1 Formule REI officielle

```
Produit net = Base nette × Taux net / 100
```

**Vérification ETL** : valider que `produit_net ≈ base_nette × taux_net / 100` (tolérance ±1 € pour arrondis).

### 6.2 Taux moyen (communes multi-séries)

Lorsqu'une commune est subdivisée en plusieurs séries-rôles (ex: quartiers avec taux différents), le fichier REI restitue le **taux moyen pondéré** :

```
Taux moyen = Σ(produit_série_i) / Σ(base_série_i) × 100
```

**⚠️ Implication** : ~2 % des communes ont des taux moyens (approximation). Documenter cette limite dans les métadonnées.

---

## 7. Transformation ETL - Pseudo-code

```python
import pandas as pd

def transform_rei_to_model(fichier_rei_csv, annee):
    """
    Transforme le fichier REI (format large 871 colonnes)
    en format normalisé (12 colonnes).
    """
    df_rei = pd.read_csv(fichier_rei_csv, dtype=str)
    
    rows = []
    
    for idx, row in df_rei.iterrows():
        # Identification commune
        code_dept = row['DEP'].strip()
        code_com = row['COM'].strip()
        libelle_com = row['LIBCOM'].strip()
        siren_epci = row['SIREPCI'].strip() if pd.notna(row['SIREPCI']) else None
        libelle_epci = row['Q03'].strip() if pd.notna(row['Q03']) else None
        
        # Mapping impôts × collectivités
        impots = [
            ('TFPNB', 'COMMUNE', 'B11', 'B12', 'B13', 'B14'),
            ('TFPNB', 'EPCI', 'B31', 'B32', 'B33', None),
            ('TFPNB', 'DEPARTEMENT', 'B41', 'B42', 'B43', None),
            ('TFPB', 'COMMUNE', 'E11', 'E12', 'E13', 'E14'),
            ('TFPB', 'EPCI', 'E31', 'E32', 'E33', None),
            ('TFPB', 'DEPARTEMENT', 'E41', 'E42', 'E43', None),
            ('TH', 'COMMUNE', 'H11', 'H12', 'H13', 'H14'),
            ('TH', 'EPCI', 'H31', 'H32', 'H33', 'H34'),
            ('TH', 'DEPARTEMENT', 'H41', 'H42', 'H43', None),
            ('CFE', 'COMMUNE', 'P11', 'P12', 'P13', 'P14'),
            ('CFE', 'EPCI', 'P31', 'P32', 'P33', 'P34'),
        ]
        
        for type_impot, collectivite, var_base, var_taux, var_produit, var_nb in impots:
            # Extraire valeurs (convertir en numérique, NULL si vide/0)
            base_nette = float(row[var_base]) if pd.notna(row[var_base]) and row[var_base] != '0' else None
            taux_net = float(row[var_taux]) / 100 if pd.notna(row[var_taux]) and row[var_taux] != '0' else None  # Diviser par 100 pour décimal
            produit_net = float(row[var_produit]) if pd.notna(row[var_produit]) and row[var_produit] != '0' else None
            nb_articles = int(row[var_nb]) if var_nb and pd.notna(row[var_nb]) and row[var_nb] != '0' else None
            
            # Ignorer ligne si toutes valeurs NULL (pas de taxation)
            if all(v is None for v in [base_nette, taux_net, produit_net]):
                continue
            
            rows.append({
                'annee': annee,
                'code_departement': code_dept,
                'code_commune': code_com,
                'libelle_commune': libelle_com,
                'code_siren_epci': siren_epci,
                'libelle_epci': libelle_epci,
                'type_impot': type_impot,
                'collectivite': collectivite,
                'base_nette': base_nette,
                'taux_net': taux_net,
                'produit_net': produit_net,
                'nb_articles': nb_articles
            })
    
    return pd.DataFrame(rows)

# Utilisation
df_2017 = transform_rei_to_model('REI_2017.csv', 2017)
df_2022 = transform_rei_to_model('REI_2022.csv', 2022)

# Concaténer et charger en base
df_final = pd.concat([df_2017, df_2022])
df_final.to_sql('impots_locaux', engine, if_exists='append', index=False)
```

---

## 8. Validation des données

### 8.1 Contrôles de cohérence

| Règle | Formule | Action si échec |
|-------|---------|-----------------|
| Produit ≈ Base × Taux | `ABS(produit - base × taux/100) < 1` | ⚠️ Log warning (arrondis possibles) |
| Taux ∈ [0, 100] | `0 <= taux <= 100` | ❌ Rejeter ligne |
| Base >= 0 | `base >= 0` | ❌ Rejeter ligne |
| Produit >= 0 | `produit >= 0` | ❌ Rejeter ligne |

### 8.2 Détection anonymisation

| Indicateur | Condition | Interprétation |
|------------|-----------|----------------|
| Anonymisé (nb articles) | `nb_articles == 0` | < 3 ou < 11 articles selon impôt |
| Anonymisé (dominance) | `produit == 0 AND base > 0` | Un contribuable > 85 % total |
| Données fiables | `nb_articles >= 3 AND produit > 0` | Pas d'anonymisation |

---

## 9. Statistiques fichier trace

### 9.1 Volumétrie source

- **Fichier** : `trace_rei_complet_2017.xlsx`
- **Taille** : 54 Ko
- **Lignes** : 872 (1 en-tête + 871 variables)
- **Colonnes** : 7 (RANG, NOM DE VARIABLE, LONGUEUR, TITRE, FORMAT, POSITION DE DEBUT, POSITION DE FIN)

### 9.2 Top 10 variables par longueur

| Variable | Titre | Longueur |
|----------|-------|----------|
| `Q03` | LIBELLE DU GROUPEMENT | 80 |
| `LIBCOM` | LIBELLE COMMUNE | 50 |
| `SIREPCI` | NUMERO SIREN DE L'EPCI | 9 |
| `B11` | FNB - COMMUNE / BASE NETTE | 6 |
| `E13` | FB - COMMUNE / MONTANT NET | 6 |
| ... | ... | ... |

**Total largeur fichier REI** : ~6 000 caractères/ligne (format texte fixe).

---

## Conclusion

### Résumé exécutif

- **871 variables sources** → **12 colonnes modèle** (-98,6 %)
- **~6 000 octets/ligne** → **~202 octets/ligne** (-96,6 %)
- **4 impôts majeurs** : TFPNB, TFPB, TH, CFE (couvrent ~90 % recettes fiscales locales)
- **3 niveaux collectivités** : Commune, EPCI, Département
- **Mapping clair** : 1 variable REI → 1 colonne modèle (sauf dérivations `type_impot`, `collectivite`)

### Prochaines étapes

1. ✅ Valider ce mapping avec l'équipe (responsable Data Engineer)
2. 🔄 Coder le script ETL complet (`rei_etl.py`)
3. 🔄 Tester sur échantillon 1000 lignes REI 2017
4. 🔄 Charger en base PostgreSQL et valider requêtes (cf. `SCHEMA_MODELE.md` §5)
5. 🔄 Répéter pour REI 2022 et consolider
