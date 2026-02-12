<?php

namespace App\Service;

use OpenSpout\Reader\XLSX\Reader as XlsxReader;
use Doctrine\DBAL\Connection;

class ExcelImporter
{
    private Connection $connection;
    private const NBSP = "\xc2\xa0";

    public function __construct(Connection $connection)
    {
        $this->connection = $connection;
    }

    /**
     * Importe un fichier REI (.xlsx) dans la table impots_locaux
     */
    public function import(string $filePath, int $annee): void
    {
        $batchSize = 2000;
        $count = 0;
        $rowsBuffer = [];

        $reader = new XlsxReader();
        $reader->open($filePath);

        // ⚡ Désactive le SQL logger pour éviter la surcharge mémoire
        $this->connection->getConfiguration()->setMiddlewares([]);

        $sheetIterator = $reader->getSheetIterator();
        $sheet = $sheetIterator->current();
        $rowIterator = $sheet->getRowIterator();

        // --- CORRECTION : RECHERCHE DYNAMIQUE DU HEADER ---
        $normalizedHeaders = [];
        $headerFound = false;

        foreach ($rowIterator as $row) {
            $cells = $row->toArray();
            $rowString = implode(' ', array_map('strval', $cells));

            // On cherche la ligne qui contient DEPARTEMENT pour identifier le header
            if (stripos($rowString, 'DEPARTEMENT') !== false || stripos($rowString, 'DEP') !== false) {
                $normalizedHeaders = array_map([$this, 'normalizeHeader'], array_map('strval', $cells));
                $headerFound = true;
                break; 
            }
        }

        if (!$headerFound) {
            $reader->close();
            throw new \Exception("Impossible de localiser la ligne d'en-tête pour l'année $annee.");
        }

        // --- REPRISE DE TA LOGIQUE DE MAPPING ---
        $findIndex = function (array $exactCandidates = [], array $containsCandidates = []) use ($normalizedHeaders): ?int {
            foreach ($exactCandidates as $candidate) {
                $needle = $this->normalizeHeader($candidate);
                $idx = array_search($needle, $normalizedHeaders, true);
                if ($idx !== false) return $idx;
            }

            foreach ($containsCandidates as $tokens) {
                $needles = array_map([$this, 'normalizeHeader'], $tokens);
                foreach ($normalizedHeaders as $idx => $header) {
                    $ok = true;
                    foreach ($needles as $needle) {
                        if ($needle === '' || strpos($header, $needle) === false) {
                            $ok = false;
                            break;
                        }
                    }
                    if ($ok) return $idx;
                }
            }
            return null;
        };

        $mapColonnes = [
            'code_departement' => $findIndex(['DEP', 'DEPARTEMENT']),
            'code_commune'     => $findIndex(['COM', 'COMMUNE']),
            'libelle_commune'  => $findIndex(['LIBCOM', 'LIBELLE COMMUNE', 'Libellé commune']),
            'code_siren_epci'  => $findIndex(['SIREPCI', "NUMERO SIREN DE L'EPCI"]),
            'libelle_epci'     => $findIndex(['Q03', 'LIBELLE DU GROUPEMENT', 'Libellé du Groupement']),
            'code_region'      => $findIndex(['REG', 'REGION', 'CODE REGION']),
            'libelle_region'   => $findIndex(['LIBREG', 'LIBELLE REGION', 'LIBELLÉ REGION']),

            // TFPNB
            'TFPNB_COMMUNE'    => [
                'base' => $findIndex(['B11'], [['FNB', 'COMMUNE', 'BASE NETTE']]),
                'taux' => $findIndex(['B12'], [['FNB', 'COMMUNE', 'TAUX NET']]),
                'produit' => $findIndex(['B13'], [['FNB', 'COMMUNE', 'MONTANT']]),
                'nb' => $findIndex(['B14'], [['FNB', 'COMMUNE', "NOMBRE", 'ARTICLES']]),
            ],
            'TFPNB_EPCI'       => [
                'base' => $findIndex(['B31'], [['FNB', 'GFP', 'BASE NETTE']]),
                'taux' => $findIndex(['B32'], [['FNB', 'GFP', 'TAUX']]),
                'produit' => $findIndex(['B33'], [['FNB', 'GFP', 'MONTANT']]),
            ],
            'TFPNB_DEPARTEMENT'=> [
                'base' => $findIndex(['B41'], [['FNB', 'DEPART', 'BASE']]),
                'taux' => $findIndex(['B42'], [['FNB', 'DEPART', 'TAUX']]),
                'produit' => $findIndex(['B43'], [['FNB', 'DEPART', 'MONTANT']]),
            ],

            // TFPB
            'TFPB_COMMUNE'     => [
                'base' => $findIndex(['E11'], [['FB', 'COMMUNE', 'BASE NETTE']]),
                'taux' => $findIndex(['E12'], [['FB', 'COMMUNE', 'TAUX NET']]),
                'produit' => $findIndex(['E13'], [['FB', 'COMMUNE', 'MONTANT']]),
                'nb' => $findIndex(['E14'], [['FB', 'COMMUNE', "NOMBRE", 'ARTICLES']]),
            ],
            'TFPB_EPCI'        => [
                'base' => $findIndex(['E31'], [['FB', 'GFP', 'BASE NETTE']]),
                'taux' => $findIndex(['E32'], [['FB', 'GFP', 'TAUX']]),
                'produit' => $findIndex(['E33'], [['FB', 'GFP', 'MONTANT']]),
            ],
            'TFPB_DEPARTEMENT' => [
                'base' => $findIndex(['E41'], [['FB', 'DEPART', 'BASE']]),
                'taux' => $findIndex(['E42'], [['FB', 'DEPART', 'TAUX']]),
                'produit' => $findIndex(['E43'], [['FB', 'DEPART', 'MONTANT']]),
            ],

            // TH
            'TH_COMMUNE'       => [
                'base' => $findIndex(['H11'], [['TH', 'COMMUNE', 'BASE']]),
                'taux' => $findIndex(['H12'], [['TH', 'COMMUNE', 'TAUX']]),
                'produit' => $findIndex(['H13'], [['TH', 'COMMUNE', 'MONTANT']]),
                'nb' => $findIndex(['H14'], [['TH', 'COMMUNE', "NOMBRE"]]),
            ],
            'TH_EPCI'          => [
                'base' => $findIndex(['H31'], [['TH', 'GFP', 'BASE']]),
                'taux' => $findIndex(['H32'], [['TH', 'GFP', 'TAUX']]),
                'produit' => $findIndex(['H33'], [['TH', 'GFP', 'MONTANT']]),
            ],
            'TH_DEPARTEMENT'   => [
                'base' => $findIndex(['H41'], [['TH', 'DEPART', 'BASE']]),
                'taux' => $findIndex(['H42'], [['TH', 'DEPART', 'TAUX']]),
                'produit' => $findIndex(['H43'], [['TH', 'DEPART', 'MONTANT']]),
            ],

            // CFE
            'CFE_COMMUNE'      => [
                'base' => $findIndex(['P11'], [['CFE', 'COMMUNE', 'BASE']]),
                'taux' => $findIndex(['P12'], [['CFE', 'COMMUNE', 'TAUX']]),
                'produit' => $findIndex(['P13'], [['CFE', 'COMMUNE', 'PRODUIT']]),
                'nb' => $findIndex(['P14'], [['CFE', 'COMMUNE', 'NOMBRE']]),
            ],
            'CFE_EPCI'         => [
                'base' => $findIndex(['P31_1', 'P31'], [['CFE', 'INTERCOMMUNALITE', 'BASE']]),
                'taux' => $findIndex(['P32_1', 'P32'], [['CFE', 'INTERCOMMUNALITE', 'TAUX']]),
                'produit' => $findIndex(['P33_1', 'P33'], [['CFE', 'INTERCOMMUNALITE', 'PRODUIT']]),
                'nb' => $findIndex(['P34_1', 'P34'], [['CFE', 'INTERCOMMUNALITE', 'NOMBRE']]),
            ],
        ];

        $typesImpots = ['TFPNB', 'TFPB', 'TH', 'CFE'];
        $collectivites = ['COMMUNE', 'EPCI', 'DEPARTEMENT'];

        // --- LECTURE DES DONNÉES ---
        foreach ($rowIterator as $row) {
            $data = $row->toArray();
            if (empty(array_filter($data))) continue;

            // Données communes
            $commonData = [
                'code_departement' => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['code_departement'] ?? null)),
                'code_commune'     => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['code_commune'] ?? null)),
                'libelle_commune'  => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['libelle_commune'] ?? null)),
                'code_siren_epci'  => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['code_siren_epci'] ?? null)),
                'libelle_epci'     => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['libelle_epci'] ?? null)),
                'code_region'      => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['code_region'] ?? null)),
                'libelle_region'   => $this->normalizeText($this->getValueAtIndex($data, $mapColonnes['libelle_region'] ?? null)),
            ];

            foreach ($typesImpots as $type) {
                foreach ($collectivites as $collectivite) {
                    $key = "{$type}_{$collectivite}";
                    if (!isset($mapColonnes[$key]) || $mapColonnes[$key]['base'] === null) continue;

                    $cols = $mapColonnes[$key];
                    $rowsBuffer[] = [
                        'annee' => $annee,
                        'type_impot' => $type,
                        'collectivite' => $collectivite,
                        'code_departement' => $commonData['code_departement'],
                        'code_commune' => $commonData['code_commune'],
                        'libelle_commune' => $commonData['libelle_commune'],
                        'code_siren_epci' => $commonData['code_siren_epci'],
                        'libelle_epci' => $commonData['libelle_epci'],
                        'code_region' => $commonData['code_region'],
                        'libelle_region' => $commonData['libelle_region'],
                        'base_nette' => $this->toFloat($this->getValueAtIndex($data, $cols['base'] ?? null)),
                        'taux_net' => $this->toFloat($this->getValueAtIndex($data, $cols['taux'] ?? null)),
                        'produit_net' => $this->toInt($this->getValueAtIndex($data, $cols['produit'] ?? null)),
                        'nb_articles' => isset($cols['nb']) ? $this->toInt($this->getValueAtIndex($data, $cols['nb'] ?? null)) : null,
                    ];

                    if (count($rowsBuffer) >= $batchSize) {
                        $this->flushBatch($rowsBuffer);
                        $count += count($rowsBuffer);
                        $rowsBuffer = [];
                        echo "✔ $count lignes insérées\n";
                    }
                }
            }
        }

        $reader->close();

        if (!empty($rowsBuffer)) {
            $this->flushBatch($rowsBuffer);
            $count += count($rowsBuffer);
        }

        echo "✅ Import terminé : $count lignes insérées pour $annee\n";
    }

    private function flushBatch(array $rows): void
    {
        $columns = array_keys($rows[0]);
        $placeholders = [];
        $values = [];

        foreach ($rows as $row) {
            $placeholders[] = '(' . implode(',', array_fill(0, count($columns), '?')) . ')';
            foreach ($columns as $column) {
                $values[] = $row[$column] ?? null;
            }
        }

        $sql = 'INSERT INTO impots_locaux (' . implode(',', $columns) . ') VALUES ' . implode(',', $placeholders);
        $this->connection->executeStatement($sql, $values);
    }

    private function toFloat(mixed $value): ?float
    {
        $value = $this->normalizeNumber($value);
        return $value === null ? null : (float) $value;
    }

    private function toInt(mixed $value): ?int
    {
        $value = $this->normalizeNumber($value);
        return $value === null ? null : (int) round((float) $value);
    }

    private function normalizeNumber(mixed $value): ?string
    {
        if ($value === null || $value === '') return null;
        $value = trim(str_replace([self::NBSP, ' '], '', (string)$value));
        $value = str_replace(',', '.', $value);
        return is_numeric($value) ? (string) $value : null;
    }

    private function normalizeText(mixed $value): ?string
    {
        if ($value === null) return null;
        $value = (string) $value;
        // Décodage XML
        $value = preg_replace_callback('/_x([0-9A-Fa-f]{4})_/', function ($m) {
            return mb_convert_encoding(pack('H*', $m[1]), 'UTF-8', 'UCS-2BE');
        }, $value);
        $value = trim(str_replace(self::NBSP, ' ', $value));
        return $value === '' ? null : $value;
    }

    private function normalizeHeader(string $value): string
    {
        // Décodage XML dans les headers
        $value = preg_replace_callback('/_x([0-9A-Fa-f]{4})_/', function ($m) {
            return mb_convert_encoding(pack('H*', $m[1]), 'UTF-8', 'UCS-2BE');
        }, $value);
        
        $value = str_replace([self::NBSP, "\t", "\n", "\r"], ' ', $value);
        $value = preg_replace('/\s+/', ' ', trim($value));
        return mb_strtoupper($value, 'UTF-8');
    }

    private function getValueAtIndex(array $data, ?int $index): mixed
    {
        return ($index !== null) ? ($data[$index] ?? null) : null;
    }
}