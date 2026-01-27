# 📚 Index des Livrables Data Engineer - REI

Guide de navigation pour les documents de modélisation et analyse des données REI 2017-2022.

---

## 🎯 Point d'entrée recommandé

**Nouveau sur le projet ?** Commencez par le [README.md](./README.md)

---

## 📋 Documents disponibles

### 1️⃣ Vue d'ensemble - [README.md](./README.md)

**Pour qui** : Toute l'équipe (découverte projet)

**Contenu** :

- Contexte fichier REI (35 518 communes, anonymisation DGFiP)
- Liste des impôts couverts (TFPNB, TFPB, TH, CFE...)
- Tâches Data Engineer à réaliser
- Vue synthétique des variables disponibles (871 → 12)
- Règles d'anonymisation critiques
- Analyse rapide du fichier trace

**📏 Taille** : 8 Ko | **⏱️ Lecture** : 5-7 min

---

### 2️⃣ Schéma technique - [SCHEMA_MODELE.md](./SCHEMA_MODELE.md)

**Pour qui** : Développeurs backend, DBA, Data Engineers

**Contenu** :

- Structure complète table `impots_locaux` (SQL DDL)
- Mapping détaillé 871 variables REI → 12 colonnes modèle
- Index stratégiques et contraintes d'intégrité
- Requêtes SQL types (agrégations, évolutions, top 10)
- Volumétrie estimée : ~710k lignes, ~144 Mo
- Extensions possibles (schéma en étoile, dimensions)

**📏 Taille** : 11 Ko | **⏱️ Lecture** : 15-20 min

**🔑 Sections clés** :

- §1 : DDL table principale
- §2 : Mapping variables par impôt
- §3 : Processus ETL
- §5 : Exemples de requêtes

---

### 3️⃣ Justifications métier - [JUSTIFICATION_CHOIX.md](./JUSTIFICATION_CHOIX.md)

**Pour qui** : Chef de projet, Product Owner, Équipe complète (validation choix)

**Contenu** :

- Pourquoi table plate vs. normalisation (performance, simplicité)
- Analyse 871 → 12 colonnes : quoi garder, quoi exclure
- Matrice décisionnelle pertinence × volume
- Impact volumétrique : -98,6 % colonnes, -66,2 % taille
- Choix des 4 impôts prioritaires (TFPNB, TFPB, TH, CFE)
- Alignement objectifs pédagogiques FullStack Lab
- Trade-offs acceptés et risques résiduels

**📏 Taille** : 15 Ko | **⏱️ Lecture** : 20-25 min

**🔑 Sections clés** :

- §2 : Variables retenues vs. exclues (tableau comparatif)
- §5 : Impact volumétrique global
- §7 : Matrice décisionnelle exclusions

---

### 4️⃣ Référence colonnes - [DOCUMENT_SYNTHESE_COLONNES.md](./DOCUMENT_SYNTHESE_COLONNES.md)

**Pour qui** : Data Engineers (implémentation ETL), Analystes données

**Contenu** :

- Mapping exhaustif variable REI → colonne modèle (avec positions fichier)
- Variables d'identification (DEP, COM, LIBCOM, SIREPCI...)
- Variables fiscales par impôt × collectivité (B11-B14, E11-E14, H11-H14, P11-P14...)
- Règles de dérivation `type_impot` et `collectivite`
- Liste complète 859 variables exclues avec raisons
- Pseudo-code ETL complet (Python/Pandas)
- Règles de validation et détection anonymisation
- Formules de calcul (produit = base × taux)

**📏 Taille** : 15 Ko | **⏱️ Lecture** : 25-30 min

**🔑 Sections clés** :

- §3 : Mapping fiscal complet (tableaux par impôt)
- §5 : Variables exclues (catégories)
- §7 : Pseudo-code ETL

---

## 🗺️ Parcours de lecture recommandés

### Parcours 1 : Chef de projet / PO (30 min)

```
README.md (vue d'ensemble)
    ↓
JUSTIFICATION_CHOIX.md §1-5 (décisions stratégiques)
    ↓
SCHEMA_MODELE.md §4 (volumétrie)
```

**Objectif** : Valider les choix de modélisation et comprendre les contraintes.

---

### Parcours 2 : Data Engineer (60 min)

```
README.md (contexte)
    ↓
DOCUMENT_SYNTHESE_COLONNES.md §1-4 (mapping détaillé)
    ↓
SCHEMA_MODELE.md §1-3 (structure SQL + ETL)
    ↓
DOCUMENT_SYNTHESE_COLONNES.md §7 (pseudo-code ETL)
```

**Objectif** : Implémenter le script d'import `rei_etl.py`.

---

### Parcours 3 : Développeur frontend (20 min)

```
README.md (contexte)
    ↓
SCHEMA_MODELE.md §1 (structure table)
    ↓
SCHEMA_MODELE.md §5 (requêtes exemples)
```

**Objectif** : Comprendre la structure des données pour créer les dashboards.

---

### Parcours 4 : Analyste données / Dataviz (40 min)

```
README.md (vue d'ensemble)
    ↓
JUSTIFICATION_CHOIX.md §3-4 (impôts retenus, exclusions)
    ↓
SCHEMA_MODELE.md §5 (requêtes agrégations, évolutions)
    ↓
DOCUMENT_SYNTHESE_COLONNES.md §8 (validation, anonymisation)
```

**Objectif** : Identifier les analyses possibles et limitations (anonymisation).

---

## 📊 Synthèse comparative

| Document                      | Taille | Lecture   | Public cible         | Type                     |
| ----------------------------- | ------ | --------- | -------------------- | ------------------------ |
| README.md                     | 8 Ko   | 5-7 min   | Tous                 | Vue d'ensemble           |
| SCHEMA_MODELE.md              | 11 Ko  | 15-20 min | Tech (backend, DBA)  | Spécification technique |
| JUSTIFICATION_CHOIX.md        | 15 Ko  | 20-25 min | Chef projet, équipe | Business case            |
| DOCUMENT_SYNTHESE_COLONNES.md | 15 Ko  | 25-30 min | Data Engineer        | Référence ETL          |

**Total** : 49 Ko | **Lecture complète** : ~75 min

---

## 🔗 Liens externes utiles

- **Cours** : [Dynamic Graphical Data](https://pigne.org/teaching/webdev2/lecture/dynamic-graphical-data)
- **TP** : [FullStack Lab](https://pigne.org/teaching/webdev2/lab/FullStackLab)
- **Notice REI 2017** : `data/rei-2017-fichier-notice-trace/` (PDF officiel DGFiP)
- **Fichier trace** : `data/rei-2017-fichier-notice-trace/trace_rei_complet_2017.xlsx`

---

## ✅ Checklist livrables

### Phase 1 : Modélisation (complétée ✅)

- [X] README.md : Vue d'ensemble projet
- [X] SCHEMA_MODELE.md : Schéma technique complet
- [X] JUSTIFICATION_CHOIX.md : Business case et décisions
- [X] DOCUMENT_SYNTHESE_COLONNES.md : Référence mapping

### Phase 2 : Implémentation (à faire 🔄)

- [ ] Script ETL `rei_etl.py` (transformation 871 → 12 colonnes)
- [ ] Notebook validation `rei_validation.ipynb` (échantillon 1000 lignes)
- [ ] Schéma SQL DDL `create_tables.sql` (pour PostgreSQL/MySQL)
- [ ] Tests unitaires transformation (vérification formules)

### Phase 3 : Chargement (à faire 🔄)

- [ ] Import REI 2017 en base (35 518 communes → ~355k lignes)
- [ ] Import REI 2022 en base (estimation ~355k lignes)
- [ ] Validation requêtes (cf. SCHEMA_MODELE.md §5)
- [ ] Mesure performance (temps requêtes, taille index)

### Phase 4 : Documentation finale (à faire 🔄)

- [ ] README_TECHNIQUE.md : procédure d'installation base + import
- [ ] MIGRATION_GUIDE.md : passage modèle plat → étoile (si nécessaire)
- [ ] DATA_DICTIONARY.md : dictionnaire données pour frontend

---

## 🆘 FAQ rapide

### Combien de lignes attendues en base ?

**~710 000 lignes** pour 2 millésimes (2017 + 2022).

**Calcul** : 35 518 communes × 2 ans × 4 impôts × 2,5 collectivités/impôt ≈ 710k

### Quelle taille en base de données ?

**~144 Mo** (avec index), soit ~202 octets/ligne.

Scalabilité : 10 millésimes = **~720 Mo** (gérable serveur standard).

### Pourquoi seulement 4 impôts (TFPNB, TFPB, TH, CFE) ?

Couvrent **~90 % des recettes fiscales locales**. Autres impôts (CVAE, TEOM, Gemapi) = phase 2 si besoin.

### Que faire des données anonymisées (NULL/0) ?

**Filtrer** dans les requêtes : `WHERE nb_articles >= 3 AND produit_net > 0`

Représentent ~10 % des lignes (petites communes, impôts peu répandus).

### Comment gérer les fusions de communes entre 2017 et 2022 ?

**Phase 1** : conserver codes/libellés tels quels (incohérences possibles).

**Phase 2** : table `communes` avec historique fusions (si nécessaire).

### Quel SGBD recommandé ?

**PostgreSQL** (excellent pour analytics, bon support DECIMAL, index performants).

Alternatives : MySQL 8+, SQLite (dev local).
