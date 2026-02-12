<?php

namespace App\Serializer;

use Symfony\Component\Serializer\Normalizer\NormalizerInterface;
use GraphQL\Error\Error;
use Symfony\Component\DependencyInjection\Attribute\AsSerializerNormalizer;

#[AsSerializerNormalizer(priority: 1000)]
class GraphQLErrorNormalizer implements NormalizerInterface
{
    // Ajout du "?" devant string pour autoriser explicitement null
    public function normalize($object, ?string $format = null, array $context = []): array
    {
        $message = $object->getMessage();

        $friendlyMessage = match (true) {
            str_contains($message, 'Cannot query field "edges"') => "Structure incorrecte : N'utilisez pas 'edges' ou 'node'.",
            str_contains($message, 'Cannot query field') => $this->formatMissingFieldMessage($message),
            str_contains($message, 'Expected value of type') => "Erreur de filtre : La valeur fournie ne correspond pas au type attendu.",
            str_contains($message, 'Syntax Error') => "Erreur de syntaxe : Votre requête est mal formée.",
            default => $message
        };

        return [
            'succes' => false,
            'message' => $friendlyMessage,
            'type' => 'GraphQL_Validation_Error',
            'trace_technique' => $message
        ];
    }

    private function formatMissingFieldMessage(string $message): string
    {
        preg_match('/"([^"]+)"/', $message, $matches);
        $fieldName = $matches[1] ?? 'inconnu';
        return "Le champ '$fieldName' n'existe pas ou n'est pas autorisé pour cette vue.";
    }

    // Ajout du "?" ici aussi
    public function supportsNormalization($data, ?string $format = null, array $context = []): bool
    {
        return $data instanceof Error;
    }

    public function getSupportedTypes(?string $format): array
    {
        return [Error::class => true];
    }
}