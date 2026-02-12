<?php

namespace App\Tests\Api;

use ApiPlatform\Symfony\Bundle\Test\ApiTestCase;

class ImpotsLocauxTest extends ApiTestCase
{
    public function testGetSerieTemporelle(): void
    {
        // Test du premier graphique : Série Temporelle
        $response = static::createClient()->request('GET', '/vue_serie_temporelles');

        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        $data = $response->toArray();
        $this->assertArrayHasKey('@context', $data);
        $this->assertStringContainsString('/contexts/VueSerieTemporelle', $data['@context']);
        $this->assertEquals('/vue_serie_temporelles', $data['@id']);
        $this->assertStringContainsString('Collection', $data['@type']); // "hydra:Collection" or "Collection"
    }

    public function testGetRepartitionRegion(): void
    {
        // Test du deuxième graphique : Répartition par Région (Camembert)
        $response = static::createClient()->request('GET', '/vue_repartition_regions');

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
        $response = static::createClient()->request('GET', '/vue_correlations');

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
         }
    }
}
