<?php

namespace App\Tests\Api;

use ApiPlatform\Symfony\Bundle\Test\ApiTestCase;

class ImpotsLocauxTest extends ApiTestCase
{
    public function testGetSerieTemporelle(): void
    {
        // Test du premier graphique : Série Temporelle
        // OPTIMISATION MEMOIRE : On filtre pour réduire le payload
        $response = static::createClient()->request('GET', '/vue_serie_temporelles?codeRegion=11&page=1');

        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        $data = $response->toArray();
        $this->assertArrayHasKey('@context', $data);
        $this->assertStringContainsString('/contexts/VueSerieTemporelle', $data['@context']);
        $this->assertEquals('/vue_serie_temporelles', $data['@id']);
        $this->assertStringContainsString('Collection', $data['@type']); 
    }

    public function testGetRepartitionRegion(): void
    {
        // Test du deuxième graphique : Répartition par Région (Camembert)
        // OPTIMISATION MEMOIRE : On filtre par année
        $response = static::createClient()->request('GET', '/vue_repartition_regions?annee=2022&page=1');

        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        $data = $response->toArray();
        $this->assertArrayHasKey('@context', $data);
        $this->assertStringContainsString('/contexts/VueRepartitionRegion', $data['@context']);
        $this->assertEquals('/vue_repartition_regions', $data['@id']);
        $this->assertStringContainsString('Collection', $data['@type']);

        // Vérifie la structure d'un item si disponible
        $members = $data['hydra:member'] ?? $data['member'] ?? [];
        if (count($members) > 0) {
            $item = $members[0];
            $this->assertArrayHasKey('libelleRegion', $item);
            $this->assertArrayHasKey('totalProduit', $item);
        }
    }

    public function testGetCorrelation(): void
    {
        // Test du troisième graphique : Corrélation (Nuage de points)
        // CRITIQUE : On filtre par département pour éviter de charger 36 000 communes 
        // et faire exploser la mémoire (Erreur 134MB exhausted).
        // On prend le "13" (Bouches-du-Rhône).
        $response = static::createClient()->request('GET', '/vue_correlations?codeDepartement=13&page=1');

        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        $data = $response->toArray();
        $this->assertArrayHasKey('@context', $data);
        $this->assertStringContainsString('/contexts/VueCorrelation', $data['@context']);
        $this->assertEquals('/vue_correlations', $data['@id']);
        $this->assertStringContainsString('Collection', $data['@type']);

         // Vérifie la structure d'un item si disponible
         $members = $data['hydra:member'] ?? $data['member'] ?? [];
         if (count($members) > 0) {
             $item = $members[0];
             $this->assertArrayHasKey('tauxNet', $item);
             $this->assertArrayHasKey('produitNet', $item);
             // Vérifie que le filtre a marché
             $this->assertArrayHasKey('codeDepartement', $item, 'Le champ codeDepartement est manquant dans la réponse JSON.');
             $this->assertEquals('13', $item['codeDepartement']);
         }
    }

    public function testGetImpotsLocaux(): void
    {
        // Test de l'accès aux données brutes (Table Admin)
        // Note: API Platform pluralise par défaut : impots_locaux -> impots_locauxes
        $response = static::createClient()->request('GET', '/impots_locauxes');

        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');
        
        $data = $response->toArray();
        $this->assertStringContainsString('Collection', $data['@type']);
    }

    public function testGetSerieTemporelleFiltered(): void
    {
        // Test Fonctionnel : Filtre par type d'impôt (TFPB)
        // Vérifie que le filtre SQL fonctionne et ne renvoie QUE du TFPB
        $response = static::createClient()->request('GET', '/vue_serie_temporelles?typeImpot=TFPB');

        $this->assertResponseIsSuccessful();
        $data = $response->toArray();
        
        $members = $data['hydra:member'] ?? $data['member'] ?? [];
        
        // Si on a des résultats, on vérifie qu'ils sont tous de type TFPB
        foreach ($members as $item) {
            $this->assertArrayHasKey('typeImpot', $item, 'Le champ typeImpot est manquant dans la réponse JSON.');
            $this->assertEquals('TFPB', $item['typeImpot'], 'Le filtre a échoué : un impôt autre que TFPB a été renvoyé.');
        }
    }
}
