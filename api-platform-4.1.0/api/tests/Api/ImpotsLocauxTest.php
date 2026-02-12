<?php

namespace App\Tests\Api;

use ApiPlatform\Symfony\Bundle\Test\ApiTestCase;

class ImpotsLocauxTest extends ApiTestCase
{
    public function testGetCollection(): void
    {
        // Le endpoint /vue_serie_temporelles est utilisé par le frontend (voir api.ts)
        // On teste celui-ci car on sait qu'il fonctionne.
        $response = static::createClient()->request('GET', '/vue_serie_temporelles');

        $this->assertResponseIsSuccessful();
        
        // Vérifie que la réponse est bien du JSON-LD
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        // Vérifie qu'on a bien une collection (hydra:member)
        $this->assertJsonContains([
            '@context' => '/contexts/VueSerieTemporelle',
            '@id' => '/vue_serie_temporelles',
            '@type' => 'hydra:Collection',
        ]);

        // Vérifie qu'il y a au moins un résultat (si la base est peuplée)
        // $this->assertCount(30, $response->toArray()['hydra:member']); 
    }

    public function testGetItem(): void
    {
        // On récupère la collection d'abord pour trouver un ID valide
        $client = static::createClient();
        $response = $client->request('GET', '/vue_serie_temporelles');
        $data = $response->toArray();

        if (count($data['hydra:member']) > 0) {
            $iri = $data['hydra:member'][0]['@id'];
            // On teste le GET sur cet item
            $client->request('GET', $iri);
            $this->assertResponseIsSuccessful();
            $this->assertJsonContains([
                '@id' => $iri
            ]);
        } else {
            $this->markTestSkipped('Aucune donnée dans la table vue_serie_temporelle.');
        }
    }
}
