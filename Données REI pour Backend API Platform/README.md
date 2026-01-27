# FullStack Lab - REI (Données fiscales)

Ce README résume les tâches Data Engineer pour préparer les données REI (Recensement des Éléments d'Imposition) avant la partie applicative (cours: Dynamic Graphical Data, TP: FullStack Lab).

> 📚 **Navigation** : Consultez l'[INDEX.md](./INDEX.md) pour un guide complet des documents et parcours de lecture recommandés.

## Contexte : Fichier REI

Le fichier REI est un fichier agrégé au niveau communal qui détaille l'ensemble des données de fiscalité directe locale par taxe et par collectivité bénéficiaire (commune, syndicats, intercommunalité, département, région).

**Caractéristiques** :
- Données exclusivement du rôle général (pas d'impositions supplémentaires)
- REI 2017 : 35 518 communes
- Impôts dus au titre de l'année N, avec taux votés au printemps N
- Anonymisé selon les règles du secret statistique DGFiP

## Ressources utiles
- Cours: https://pigne.org/teaching/webdev2/lecture/dynamic-graphical-data
- TP: https://pigne.org/teaching/webdev2/lab/FullStackLab

## Jeux de données disponibles
- `data/rei-2017-fichier-notice-trace/`
- `data/rei-2022-fichier-notice-trace/`

Télécharger une seule fois les fichiers REI, puis garder la copie locale dans `data/` pour tout le groupe.

### Impôts couverts par le fichier REI

**Impôts locaux principaux** :
- **TFPNB** : Taxe foncière sur les propriétés non bâties
- **TFPB** : Taxe foncière sur les propriétés bâties
- **TH** : Taxe d'habitation
- **CFE** : Cotisation foncière des entreprises
- **CVAE** : Cotisation sur la valeur ajoutée des entreprises
- **TEOM** : Taxe d'enlèvement des ordures ménagères
- **IFER** : Impositions forfaitaires sur les entreprises de réseaux
- **Tascom** : Taxe sur les surfaces commerciales
- **Gemapi** : Taxe pour la gestion des milieux aquatiques et prévention des inondations
- **TSE** : Taxe spéciale d'équipement (Île-de-France)
- **Tasarif** : Taxe additionnelle spéciale annuelle (Île-de-France)

**Taxes annexes** : Chambres d'agriculture, CAAA, CCI, Chambres des métiers.

## Tâches Data Engineer (Données & Modélisation)
- Lire la notice officielle pour comprendre les colonnes et les formats.
- Identifier et extraire les colonnes pertinentes (cf. section suivante).
- Concevoir un modèle de données simplifié (pas de jointures complexes) pour charger et servir les visualisations.
- Documenter les choix (pertinence, volume, nettoyage) et livrer un schéma clair.

## Variables disponibles dans le fichier REI (non exhaustif)

Selon la notice officielle, le fichier contient notamment :

**Données d'assiette** :
- Bases d'imposition brutes et nettes (valeur + nombre d'articles)
- Valeurs locatives des locaux et affectation (TH)
- Type d'établissement (CFE)

**Données de taxation** :
- Taux d'imposition votés
- Produits d'imposition
- Exonérations et abattements (valeur + nombre d'articles)
- Dégrèvements sur rôles (valeur + nombre d'articles)
- Droits fixes

**Compensations financières** :
- Allocations compensatrices et dotations de compensation (État)
- DCRTP (Dotation de compensation de la réforme de la taxe professionnelle)
- Reversement/prélèvement FNGir (Fonds national de garantie individuelle des ressources)

**Données administratives** :
- Nombre d'avis d'imposition
- Frais d'assiette, de dégrèvement, d'admission en non-valeurs
- Informations sur la nature des groupements

## Colonnes retenues (proposé)

Pour notre analyse simplifiée, on retient :

- **`annee`** : millésime fiscal du relevé
- **Territoire** : `code_region`, `code_departement`, `code_commune`, `libelle_commune` (identifiant stable + libellé lisible)
- **Type d'impôt** : `type_impot` (valeurs : TFPB, TFPNB, TH, CFE, CVAE, TEOM, etc.)
- **`taux`** : taux d'imposition voté par la collectivité
- **`produit`** : produit d'imposition collecté (€)
- **`base_nette`** : base d'imposition nette (€)
- **`nb_articles`** : nombre d'articles d'imposition (pour contextualiser le volume)

**Justification** :
- Taux + produit permettent de comparer l'effort fiscal et les recettes entre territoires
- Base nette contextualise la richesse imposable
- Type d'impôt permet de segmenter les analyses par fiscalité
- Nombre d'articles indique le volume de contribuables (attention : anonymisation si < 3 ou 11 articles selon impôt)

## Modèle de données simplifié

Une table plate suffit pour les besoins de visualisation initiale.

```sql
Table: rei_taxes
- id (pk, auto)
- annee (int)                    -- Millésime fiscal
- code_region (string)            -- Code INSEE région
- code_departement (string)       -- Code INSEE département
- code_commune (string)           -- Code INSEE commune
- libelle_commune (string)        -- Nom de la commune
- type_impot (string)             -- TFPB | TFPNB | TH | CFE | CVAE | TEOM | ...
- collectivite (string)           -- commune | epci | departement | region
- taux (decimal)                  -- Taux d'imposition voté (%)
- produit (decimal)               -- Produit d'imposition collecté (€)
- base_nette (decimal)            -- Base d'imposition nette (€)
- nb_articles (int)               -- Nombre d'articles d'imposition
```

**Indices suggérés** : `(annee, type_impot)`, `(code_commune, annee)` pour filtrer rapidement par territoire et millésime.

**Contraintes** :
- `annee` : >= 2017
- `type_impot` : liste fermée des impôts REI
- `collectivite` : commune | epci | departement | region
- `taux`, `produit`, `base_nette` : >= 0
- `nb_articles` : peut être NULL si données anonymisées

## Règles d'anonymisation (important !)

Selon la notice, les données sont **anonymisées** conformément au secret statistique DGFiP :


⚠️ **Implication** : certaines lignes auront des valeurs NULL ou 0, notamment pour les petites communes ou les impôts peu répandus.

## 📋 Livrables attendus

### ✅ Documents disponibles

1. **[SCHEMA_MODELE.md](./SCHEMA_MODELE.md)** : Schéma complet du modèle de données
	- Structure de la table `impots_locaux` (12 colonnes)
	- Mapping des 871 variables REI vers le modèle
	- Index et contraintes SQL
	- Requêtes types et exemples
	- Estimation volumétrique : ~710k lignes, ~144 Mo

2. **[JUSTIFICATION_CHOIX.md](./JUSTIFICATION_CHOIX.md)** : Justification détaillée des choix
	- Pourquoi table plate (vs. normalisation)
	- Analyse variables retenues vs. exclues (871 → 12)
	- Réduction volumétrique -98,6 % colonnes, -66 % taille
	- Matrice décisionnelle pertinence/volume
	- Alignement objectifs pédagogiques FullStack Lab

### 🔄 Documents à produire (suite)

3. **Document de synthèse** : colonnes retenues + sources exactes dans `trace_rei_complet_2017.xlsx`
4. **(Optionnel)** Script d'import ETL ou notebook de validation

3. **[DOCUMENT_SYNTHESE_COLONNES.md](./DOCUMENT_SYNTHESE_COLONNES.md)** : Synthèse colonnes retenues et sources
	- Mapping détaillé 871 → 12 colonnes avec positions dans le fichier trace
	- Variables d'identification (territoire, temporalité)
	- Variables fiscales par impôt (TFPNB, TFPB, TH, CFE) et collectivité
	- Liste des 859 variables exclues avec justifications
	- Pseudo-code ETL pour transformation
	- Règles de validation et détection anonymisation

4. **(À produire)** Script d'import ETL (`rei_etl.py`) ou notebook de validation

## 📊 Analyse du fichier trace

**Fichier analysé** : `data/rei-2017-fichier-notice-trace/trace_rei_complet_2017.xlsx`

- **Total variables** : 871 (54 Ko)
- **Répartition** :
  - CFE : 311 variables (36 %)
  - Autres (métadonnées, groupements) : 190 variables (22 %)
  - TH : 138 variables (16 %)
  - TFPB : 106 variables (12 %)
  - TFPNB : 58 variables (7 %)
  - Compensations/dotations : 68 variables (8 %)

**Variables clés identifiées** :

| Type | Collectivité | Base | Taux | Produit | Nb articles |
|------|--------------|------|------|---------|-------------|
| **TFPNB** | Commune | `B11` | `B12` | `B13` | `B14` |
| **TFPNB** | EPCI | `B31` | `B32` | `B33` | - |
| **TFPB** | Commune | `E11` | `E12` | `E13` | `E14` |
| **TFPB** | EPCI | `E31` | `E32` | `E33` | - |
| **TH** | Commune | `H11` | `H12` | `H13` | `H14` |
| **TH** | EPCI | `H31` | `H32` | `H33` | `H34` |
| **CFE** | Commune | `P11` | `P12` | `P13` | `P14` |
| **CFE** | EPCI | `P31` | `P32` | `P33` | `P34` |

**Variables territoriales** :
- `DEP` : Code département
- `COM` : Code commune
- `LIBCOM` : Libellé commune
- `SIREPCI` : SIREN de l'EPCI
- `Q03` : Libellé du groupement
