<?php
namespace App\DataFixtures;

use App\Service\ExcelImporter;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;

class ImpotsLocauxFixtures extends Fixture
{
    private ExcelImporter $importer;

    public function __construct(ExcelImporter $importer)
    {
        $this->importer = $importer;
    }

    public function load(ObjectManager $manager): void
    {
        $files = [
            ['path' => '/data/rei-2017-fichier-notice-trace/trace_rei_complet_2017.xlsx', 'annee' => 2017],
            ['path' => '/data/rei-2022-fichier-notice-trace/TRACE_REI_2022.xlsx', 'annee' => 2022],
        ];

        foreach ($files as $file) {
            $this->importer->import($file['path'], $file['annee']);
        }
    }
}
