<?php
namespace App\Service;

use PhpOffice\PhpSpreadsheet\IOFactory;
use App\Entity\ImpotsLocaux;
use Doctrine\ORM\EntityManagerInterface;

class ExcelImporter
{
    private EntityManagerInterface $em;

    private const NBSP = "\xc2\xa0";

    public function __construct(EntityManagerInterface $em)
    {
        $this->em = $em;
    }

    /**
     * Importe un fichier REI (.xlsx) dans la table impots_locaux
     * uniquement avec les colonnes ciblées
     */
    public function import(string $filePath, int $annee): void
    {
        $spreadsheet = IOFactory::load($filePath);
        $sheet = $spreadsheet->getActiveSheet();

        $batchSize = 500;
        $count = 0;

        // Map des colonnes ciblées dans l'ordre du XLSX
        $mapColonnes = [
            'code_departement' => 0, // DEP
            'code_commune'     => 1, // COM
            'libelle_commune'  => 2, // LIBCOM
            'code_siren_epci'  => 3, // SIREPCI
            'libelle_epci'     => 4, // Q03
            // TFPNB
            'TFPNB_COMMUNE'    => ['base' => 5, 'taux' => 6, 'produit' => 7, 'nb' => 8],
            'TFPNB_EPCI'       => ['base' => 9, 'taux' => 10, 'produit' => 11],
            'TFPNB_DEPARTEMENT'=> ['base' => 12, 'taux' => 13, 'produit' => 14],
            // TFPB
            'TFPB_COMMUNE'     => ['base' => 15, 'taux' => 16, 'produit' => 17, 'nb' => 18],
            'TFPB_EPCI'        => ['base' => 19, 'taux' => 20, 'produit' => 21],
            'TFPB_DEPARTEMENT' => ['base' => 22, 'taux' => 23, 'produit' => 24],
            // TH
            'TH_COMMUNE'       => ['base' => 25, 'taux' => 26, 'produit' => 27, 'nb' => 28],
            'TH_EPCI'          => ['base' => 29, 'taux' => 30, 'produit' => 31, 'nb' => 32],
            'TH_DEPARTEMENT'   => ['base' => 33, 'taux' => 34, 'produit' => 35],
            // CFE
            'CFE_COMMUNE'      => ['base' => 36, 'taux' => 37, 'produit' => 38, 'nb' => 39],
            'CFE_EPCI'         => ['base' => 40, 'taux' => 41, 'produit' => 42, 'nb' => 43],
        ];

        foreach ($sheet->getRowIterator(2) as $row) { // ligne 1 = header
            $cells = $row->getCellIterator();
            $cells->setIterateOnlyExistingCells(true);

            $data = [];
            foreach ($cells as $cell) {
                $data[] = $cell->getValue();
            }

            $commonData = [
                'code_departement' => $data[$mapColonnes['code_departement']] ?? null,
                'code_commune'     => $data[$mapColonnes['code_commune']] ?? null,
                'libelle_commune'  => $data[$mapColonnes['libelle_commune']] ?? null,
                'code_siren_epci'  => $data[$mapColonnes['code_siren_epci']] ?? null,
                'libelle_epci'     => $data[$mapColonnes['libelle_epci']] ?? null,
            ];

            $typesImpots = ['TFPNB', 'TFPB', 'TH', 'CFE'];
            $collectivites = ['COMMUNE', 'EPCI', 'DEPARTEMENT'];

            foreach ($typesImpots as $type) {
                foreach ($collectivites as $collectivite) {
                    $key = "{$type}_{$collectivite}";
                    if (!isset($mapColonnes[$key])) continue;

                    $impot = new ImpotsLocaux();
                    $impot->setAnnee($annee);
                    $impot->setTypeImpot($type);
                    $impot->setCollectivite($collectivite);

                    $impot->setCodeDepartement($commonData['code_departement']);
                    $impot->setCodeCommune($commonData['code_commune']);
                    $impot->setLibelleCommune($commonData['libelle_commune']);
                    $impot->setCodeSirenEpci($commonData['code_siren_epci']);
                    $impot->setLibelleEpci($commonData['libelle_epci']);

                    $cols = $mapColonnes[$key];
                    $impot->setBaseNette($this->toFloat($data[$cols['base']] ?? null));
                    $impot->setTauxNet($this->toFloat($data[$cols['taux']] ?? null));
                    $impot->setProduitNet($this->toInt($data[$cols['produit']] ?? null));

                    if (isset($cols['nb'])) {
                        $impot->setNbArticles($this->toInt($data[$cols['nb']] ?? null));
                    }

                    $this->em->persist($impot);
                    $count++;

                    if ($count % $batchSize === 0) {
                        $this->em->flush();
                        $this->em->clear();
                    }
                }
            }
        }

        $this->em->flush();
        $this->em->clear();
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
        if ($value === null) {
            return null;
        }

        if (is_string($value)) {
            $value = trim(str_replace([self::NBSP, ' '], '', $value));
            if ($value === '') {
                return null;
            }
            $value = str_replace(',', '.', $value);
        }

        if (!is_numeric($value)) {
            return null;
        }

        return (string) $value;
    }
}
