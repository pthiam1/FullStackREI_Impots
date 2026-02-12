<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\GetCollection;
use Doctrine\ORM\Mapping as ORM;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(readOnly: true)]
#[ORM\Table(name: "vue_repartition_region")]
#[ApiResource(
    operations: [ new GetCollection() ],
    // On limite l'envoi aux données de calcul et d'affichage du graphique
    normalizationContext: ['groups' => ['vue:read']],
    paginationEnabled: false
)]
// On garde les filtres exacts pour le nettoyage de l'interface Swagger
#[ApiFilter(SearchFilter::class, properties: [
    'typeImpot' => 'exact', 
    'annee' => 'exact'
])]
class VueRepartitionRegion
{
    #[ORM\Id]
    #[ORM\Column(type: "integer")]
    #[Groups(['vue:read'])]
    private ?int $id = null;

    #[ORM\Column(type: "string", length: 10)]
    // Masqué : Le libellé suffit pour la légende du graphique
    private string $codeRegion;

    #[ORM\Column(type: "string", length: 100)]
    #[Groups(['vue:read'])] // Requis pour la légende et les labels du camembert
    private string $libelleRegion;

    #[ORM\Column(type: "integer")]
    // Masqué : Redondant (déjà filtré)
    private int $annee;

    #[ORM\Column(type: "string", length: 10)]
    // Masqué : Redondant
    private string $typeImpot;

    #[ORM\Column(type: "bigint")]
    #[Groups(['vue:read'])] // Requis pour le calcul des parts (%) et le total central
    private int $totalProduit;

    // =====================
    // Getters
    // =====================
    public function getId(): ?int { return $this->id; }
    public function getCodeRegion(): string { return $this->codeRegion; }
    public function getLibelleRegion(): string { return $this->libelleRegion; }
    public function getAnnee(): int { return $this->annee; }
    public function getTypeImpot(): string { return $this->typeImpot; }
    public function getTotalProduit(): int { return $this->totalProduit; }
}