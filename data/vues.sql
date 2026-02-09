-- ======================================================
-- Fichier : vues.sql
-- Objectif : Création des vues pour API Platform
-- ======================================================

-- =========================================
-- 1️⃣ Vue : Série temporelle par région
-- =========================================
DROP VIEW IF EXISTS vue_serie_temporelle CASCADE;
DROP VIEW IF EXISTS vue_correlation CASCADE;
DROP VIEW IF EXISTS vue_repartition_region CASCADE;

CREATE OR REPLACE VIEW vue_serie_temporelle AS
SELECT
    row_number() OVER () AS id,       -- clé primaire pour Doctrine
    code_region,
    libelle_region,
    annee,
    type_impot,
    AVG(taux_net) AS taux_moyen
FROM impots_locaux
GROUP BY code_region, libelle_region, annee, type_impot;

-- =========================================
-- 2️⃣ Vue : Nuage de points (corrélation taux ↔ volume)
-- =========================================
CREATE OR REPLACE VIEW vue_correlation AS
SELECT
    row_number() OVER () AS id,
    code_departement,
    code_commune,
    libelle_commune,
    annee,
    type_impot,
    collectivite,
    taux_net,
    produit_net
FROM impots_locaux
WHERE collectivite = 'COMMUNE';

-- =========================================
-- 3️⃣ Vue : Répartition par région (diagramme circulaire)
-- =========================================

CREATE OR REPLACE VIEW vue_repartition_region AS
SELECT
    row_number() OVER () AS id,
    code_region,
    libelle_region,
    annee,
    type_impot,
    SUM(produit_net) AS total_produit
FROM impots_locaux
WHERE collectivite = 'COMMUNE'
GROUP BY code_region, libelle_region, annee, type_impot;
