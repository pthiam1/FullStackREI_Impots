<?php

namespace App\Tests\Api;

use ApiPlatform\Symfony\Bundle\Test\ApiTestCase;

class ImpotsLocauxTest extends ApiTestCase
{
    public function testGetCollection(): void
    {
        // Le client fait une requête GET sur l'endpoint de la vue SQL
        $response = static::createClient()->request('GET', '/vue_serie_temporelles');

        // On vérifie que le code de retour est 200 (OK)
        $this->assertResponseIsSuccessful();

        // On vérifie que le header Content-Type est bien du JSON-LD
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');

        // On vérifie qu'on reçoit bien une collection (hydra:member)
        $this->assertJsonContains([
            '@context' => '/contexts/VueSerieTemporelle',
            '@id' => '/vue_serie_temporelles',
            '@type' => 'hydra:Collection',
        ]);

        // On vérifie qu'il y a au moins un résultat (puisque tu as importé les données)
        $this->assertCount(1, $response->toArray()['hydra:member']);
    }

    public function testGetImpotsLocaux(): void
    {
        // Test de l'entité principale
        static::createClient()->request('GET', '/impots_locaux');
        $this->assertResponseIsSuccessful();
        $this->assertResponseHeaderSame('content-type', 'application/ld+json; charset=utf-8');
    }
}
