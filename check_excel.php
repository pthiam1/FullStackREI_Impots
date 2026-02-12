<?php
require 'vendor/autoload.php';

use OpenSpout\Reader\XLSX\Reader;

/**
 * Normalise les headers (XML decode + Majuscules + Sans accents)
 */
function normalizeHeader(string $value): string {
    $value = preg_replace_callback('/_x([0-9A-Fa-f]{4})_/', function($matches) {
        return mb_convert_encoding(pack('H*', $matches[1]), 'UTF-8', 'UCS-2BE');
    }, $value);

    $value = trim(str_replace(["\xc2\xa0", "\t", "\n", "\r"], ' ', $value));
    $value = preg_replace('/\s+/', ' ', $value);
    $value = mb_strtoupper($value, 'UTF-8');

    $search  = ['Á','À','Â','Ä','Ã','Å','Æ','É','È','Ê','Ë','Í','Ì','Î','Ï','Ó','Ò','Ô','Ö','Õ','Ú','Ù','Û','Ü','Ñ','Ç'];
    $replace = ['A','A','A','A','A','A','AE','E','E','E','E','I','I','I','I','O','O','O','O','O','U','U','U','U','N','C'];

    return str_replace($search, $replace, $value);
}

$columnsToCheck = [
    'code_departement' => ['DEP', 'DEPARTEMENT'],
    'code_commune'     => ['COM', 'COMMUNE'],
    'libelle_commune'  => ['LIBCOM', 'LIBELLE COMMUNE', 'NOMCOM', 'NOM COMMUNE', 'LIBELLE DE LA COMMUNE', 'LIBELLE_COMMUNE'],
    'code_siren_epci'  => ['SIREPCI', 'NUMERO SIREN DE L\'EPCI', 'EPCI'],
    'libelle_epci'     => ['Q03', 'LIBELLE DU GROUPEMENT', 'LIBELLE_DU_GROUPEMENT'],
    'code_region'      => ['REG', 'REGION', 'CODE REGION', 'CODREG'],
    'libelle_region'   => ['LIBREG', 'LIBELLE REGION', 'NOM REGION'],
];

$files = [
    ['path' => __DIR__ . '/data/rei-2017-fichier-notice-trace/REI_COMPLET_2017.xlsx', 'annee' => 2017],
    ['path' => __DIR__ . '/data/rei-2019-fichier-notice-trace/REI_COMPLET_2019.xlsx', 'annee' => 2019],
    ['path' => __DIR__ . '/data/rei-2020-fichier-notice-trace/REI_COMPLET_2020.xlsx', 'annee' => 2020],
    ['path' => __DIR__ . '/data/rei-2021-fichier-notice-trace/REI_2021.xlsx', 'annee' => 2021],
    ['path' => __DIR__ . '/data/rei-2022-fichier-notice-trace/REI_2022.xlsx', 'annee' => 2022],
];

foreach ($files as $fileInfo) {
    $filePath = $fileInfo['path'];
    echo "\n" . str_repeat("=", 80) . "\n";
    echo "📊 FICHIER {$fileInfo['annee']} : " . basename($filePath) . "\n";
    echo str_repeat("=", 80) . "\n";

    if (!file_exists($filePath)) {
        echo "❌ Erreur : Fichier introuvable.\n";
        continue;
    }

    $reader = new Reader();
    $reader->open($filePath);

    $columnMapping = [];
    $headerProcessed = false;
    $dataCount = 0;

    foreach ($reader->getSheetIterator() as $sheet) {
        foreach ($sheet->getRowIterator() as $row) {
            $cells = $row->toArray();

            // 1. Détection et Mapping des Headers
            if (!$headerProcessed) {
                $rowString = implode(' ', array_map('strval', $cells));
                if (stripos($rowString, 'DEPARTEMENT') === false && stripos($rowString, 'DEP') === false) {
                    continue; 
                }

                $normalizedHeaders = array_map('normalizeHeader', array_map('strval', $cells));
                
                foreach ($columnsToCheck as $key => $candidates) {
                    foreach ($candidates as $candidate) {
                        $idx = array_search(normalizeHeader($candidate), $normalizedHeaders, true);
                        if ($idx !== false) {
                            $columnMapping[$key] = $idx;
                            break;
                        }
                    }
                }
                $headerProcessed = true;
                echo "✅ Headers détectés. Lecture des 5 premières lignes :\n\n";
                continue; // On passe à la ligne suivante pour les données
            }

            // 2. Affichage des données (5 premières lignes)
            if ($dataCount < 5) {
                $dataCount++;
                echo "📍 Ligne #$dataCount :\n";
                foreach ($columnMapping as $colName => $index) {
                    $value = $cells[$index] ?? 'N/A';
                    echo "   - " . str_pad($colName, 18) . ": $value\n";
                }
                echo "--------------------------------------------------\n";
            } else {
                break; // On a nos 5 lignes, on quitte la boucle du fichier
            }
        }
        break; // On ne traite que la première feuille
    }
    $reader->close();
}