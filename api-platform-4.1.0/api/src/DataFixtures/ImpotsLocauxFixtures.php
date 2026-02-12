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
            ['path' => '/data/rei/rei-2017-fichier-notice-trace/REI_COMPLET_2017.xlsx', 'annee' => 2017],
            ['path' => '/data/rei/rei-2018-fichier-notice-trace/REI_COMPLET_2018.xlsx', 'annee' => 2018],
            ['path' => '/data/rei/rei-2019-fichier-notice-trace/REI_COMPLET_2019.xlsx', 'annee' => 2019],
            ['path' => '/data/rei/rei-2020-fichier-notice-trace/REI_COMPLET_2020.xlsx', 'annee' => 2020],
            ['path' => '/data/rei/rei-2021-fichier-notice-trace/REI_2021.xlsx', 'annee' => 2021],
            ['path' => '/data/rei/rei-2022-fichier-notice-trace/REI_2022.xlsx', 'annee' => 2022],
        ];

        foreach ($files as $file) {
            $this->importer->import($file['path'], $file['annee']);
        }
    }
}
