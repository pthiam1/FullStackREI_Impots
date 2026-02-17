<?php

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\HttpFoundation\JsonResponse;

class ApiErrorSubscriber implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::REQUEST => ['onKernelRequest', 20],
            KernelEvents::EXCEPTION => ['onKernelException', 999],
        ];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) return;

        $request = $event->getRequest();
        if (!str_contains($request->getPathInfo(), 'vue_')) return;

        $query = $request->query;

        // 1. Validation de l'Année
        if ($query->has('annee') && !is_numeric($query->get('annee'))) {
            $this->stopWithJson($event, 'annee', "L'année indiquée n'est pas valide. Merci de saisir un nombre entier (ex: 2022).");
        }

        // 2. Validation du Type d'Impôt
        $taxesValides = ["TFPB", "TFPNB", "TH", "CFE"];
        if ($query->has('typeImpot') && !in_array($query->get('typeImpot'), $taxesValides)) {
            $this->stopWithJson($event, 'typeImpot', "Le type d'impôt est inconnu. Veuillez choisir parmi : TFPB, TFPNB, TH ou CFE.");
        }

        // 3. Validation du Département
        if ($query->has('codeDepartement') && !preg_match('/^[0-9]{2,3}$|^2[AB]$/', $query->get('codeDepartement'))) {
            $this->stopWithJson($event, 'codeDepartement', "Le code département doit comporter 2 ou 3 chiffres (ex: 76, 974) ou 2A/2B pour la Corse.");
        }

        // 4. Validation du Code Commune (Format standard Insee : 5 caractères ou 3 chiffres)
        if ($query->has('codeCommune') && !preg_match('/^[0-9a-zA-Z]{3,5}$/', $query->get('codeCommune'))) {
            $this->stopWithJson($event, 'codeCommune', "Le code commune est incorrect. Il doit comporter entre 3 et 5 caractères.");
        }

        // 5. Validation de la Collectivité
        $colValides = ["COMMUNE", "SYNDICAT", "INTERCO", "DEPARTEMENT", "REGION"];
        if ($query->has('collectivite') && !in_array(strtoupper($query->get('collectivite')), $colValides)) {
            $this->stopWithJson($event, 'collectivite', "Le type de collectivité n'est pas reconnu (ex: COMMUNE).");
        }

        // 6. Validation des filtres de montants (RangeFilter)
        foreach (['tauxNet', 'produitNet'] as $field) {
            foreach (['gt', 'lt', 'gte', 'lte'] as $operator) {
                $param = $field . '[' . $operator . ']'; // ex: tauxNet[gt]
                if ($query->has($param) && !is_numeric($query->get($param))) {
                    $this->stopWithJson($event, $field, "La valeur du filtre '$field' doit être un nombre.");
                }
            }
        }
    }

    private function stopWithJson(RequestEvent $event, string $field, string $message): void
    {
        $event->setResponse(new JsonResponse([
            'succes' => false,
            'champ_concerne' => $field,
            'message' => $message,
            'statut' => 400
        ], 400));
    }

    public function onKernelException(ExceptionEvent $event): void
    {
        $exception = $event->getThrowable();
        $code = method_exists($exception, 'getStatusCode') ? $exception->getStatusCode() : 500;

        $event->setResponse(new JsonResponse([
            'succes' => false,
            'message' => "Le serveur a rencontré une difficulté technique. Merci de vérifier vos paramètres ou de réessayer plus tard.",
            'erreur_technique' => $exception->getMessage(),
            'statut' => $code
        ], $code));
    }
}