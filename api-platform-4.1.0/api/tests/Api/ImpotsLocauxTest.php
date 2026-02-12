<?php

namespace App\Tests\Api;

use ApiPlatform\Symfony\Bundle\Test\ApiTestCase;

class ImpotsLocauxTest extends ApiTestCase
{
    public function testGetCollection(): void
    {
        // Le endpoint /vue_serie_temporelles est utilisé par le frontend
        $response = static::createClient()->request('GET', '/vue_serie_temporelles');

        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        // On récupère les données sous forme de tableau
        $data = $response->toArray();

        // On utilise des assertions standards pour éviter les conflits de version PHPUnit/API Platform
        $this->assertArrayHasKey('@context', $data);
        $this->assertStringContainsString('/contexts/VueSerieTemporelle', $data['@context']);
        $this->assertEquals('/vue_serie_temporelles', $data['@id']);
        $this->assertEquals('hydra:Collection', $data['@type']);

        // Vérification optionnelle du contenu
        // if (isset($data['hydra:member'])) {
        //     $this->assertIsArray($data['hydra:member']);
        // }
    }

    public function testGetItem(): void
    {
        $client = static::createClient();
        $response = $client->request('GET', '/vue_serie_temporelles');
        $data = $response->toArray();

        // Vérification de sécurité avant d'accéder à l'index 0
        if (isset($data['hydra:member']) && is_array($data['hydra:member']) && count($data['hydra:member']) > 0) {
            $iri = $data['hydra:member'][0]['@id'];
            
            // On teste le GET sur cet item
            $client->request('GET', $iri);
            
            $this->assertResponseIsSuccessful();
            $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');
        } else {
            $this->markTestSkipped('Aucune donnée disponible dans vue_serie_temporelles pour le test unitaire.');
        }
    }
}
