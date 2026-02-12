<?php

namespace App\Tests\Api;

use ApiPlatform\Symfony\Bundle\Test\ApiTestCase;

class ImpotsLocauxEdgeCaseTest extends ApiTestCase
{
    public function testGetInvalidYear(): void
    {
        // Cas limite : Année hors bornes (ex: 1800)
        $response = static::createClient()->request('GET', '/impots_locauxes?annee=1800');

        $this->assertResponseIsSuccessful();
        
        $data = $response->toArray();
        
        // Supporte les deux formats (Hydra standard ou simplifié)
        $members = $data['hydra:member'] ?? $data['member'] ?? null;

        $this->assertNotNull($members, 'Collection member key (hydra:member or member) not found. Keys: ' . implode(', ', array_keys($data)));
        $this->assertCount(0, $members);
    }

    public function testSecurityWriteAccess(): void
    {
        $client = static::createClient();

        // Tentative de POST (Création)
        $client->request('POST', '/impots_locauxes', ['json' => [
            'annee' => 2025,
            'typeImpot' => 'HACK'
        ]]);
        $this->assertResponseStatusCodeSame(405); 

        // Tentative de DELETE
        $client->request('DELETE', '/impots_locauxes/999999');
        $this->assertResponseStatusCodeSame(405);
    }

    public function testInvalidDataType(): void
    {
        static::createClient()->request('GET', '/impots_locauxes?annee=not_a_number');
        $this->assertResponseIsSuccessful();
    }

    public function testPaginationLimitHigh(): void
    {
        // Performance : Demander 1 million d'items par page
        $response = static::createClient()->request('GET', '/impots_locauxes?itemsPerPage=1000000');
        
        $this->assertResponseIsSuccessful();
        $data = $response->toArray();
        
        // Vérification sécurisée
        $members = $data['hydra:member'] ?? [];
        $this->assertLessThanOrEqual(100, count($members));
    }
}
