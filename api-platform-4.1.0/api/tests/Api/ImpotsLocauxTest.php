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

        // On utilise des assertions standards
        $this->assertArrayHasKey('@context', $data);
        $this->assertStringContainsString('/contexts/VueSerieTemporelle', $data['@context']);
        $this->assertEquals('/vue_serie_temporelles', $data['@id']);
        
        // Accepte "hydra:Collection" OU "Collection" (si compacté via @context)
        $this->assertStringContainsString('Collection', $data['@type']);

        // Vérification optionnelle du contenu (member ou hydra:member)
        // $members = $data['hydra:member'] ?? $data['member'] ?? [];
        // if (count($members) > 0) {
        //     $this->assertIsArray($members);
        // }
    }

    public function testGetItem(): void
    {
        $client = static::createClient();
        $response = $client->request('GET', '/vue_serie_temporelles');
        $data = $response->toArray();
        
        // Supporte les deux formats (Compacté ou verbeux)
        $members = $data['hydra:member'] ?? $data['member'] ?? [];

        // Vérification de sécurité avant d'accéder à l'index 0
        if (is_array($members) && count($members) > 0) {
            $iri = $members[0]['@id'];
            
            // On teste le GET sur cet item
            $client->request('GET', $iri);
            
            $this->assertResponseIsSuccessful();
            $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');
        } else {
            $this->markTestSkipped('Aucune donnée disponible dans vue_serie_temporelle pour le test unitaire.');
        }
    }
}
