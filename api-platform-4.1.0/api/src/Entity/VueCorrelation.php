<?php
namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\GetCollection;
use Doctrine\ORM\Mapping as ORM;
use ApiPlatform\Doctrine\Orm\Filter\RangeFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use Symfony\Component\Serializer\Annotation\Groups;


#[ORM\Entity(readOnly: true)]
#[ORM\Table(name: "vue_correlation")]
#[ApiResource(
    operations: [ new GetCollection() ],
        normalizationContext: ['groups' => ['vue:read']],
    paginationEnabled: false
)]
#[ApiFilter(RangeFilter::class, properties: ['tauxNet', 'produitNet'])]
#[ApiFilter(SearchFilter::class, properties: ['typeImpot' => 'exact', 'codeDepartement' => 'exact', 'codeCommune' => 'exact', 'collectivite' => 'exact', 'annee' => 'exact'])]
class VueCorrelation
{
    #[ORM\Id]
    #[ORM\Column(type: "integer")]
    private ?int $id = null;

    #[ORM\Column(type: "string", length: 10)]
    private string $codeDepartement;

    #[ORM\Column(type: "string", length: 20)]
    private string $codeCommune;

    #[ORM\Column(type: "string", length: 100)]
    private string $libelleCommune;

    #[ORM\Column(type: "string", length: 10)]
    private string $typeImpot;

    #[ORM\Column(type: "string", length: 20)]
    private string $collectivite;

    #[ORM\Column(type: "integer")]
    private int $annee;

    #[ORM\Column(type: "float", nullable: true)]
    private ?float $tauxNet = null;

    #[ORM\Column(type: "bigint", nullable: true)]
    private ?int $produitNet = null;

    public function getId(): ?int { return $this->id; }
    public function getCodeDepartement(): string { return $this->codeDepartement; }
    public function getCodeCommune(): string { return $this->codeCommune; }
    public function getLibelleCommune(): string { return $this->libelleCommune; }
    public function getTypeImpot(): string { return $this->typeImpot; }
    public function getCollectivite(): string { return $this->collectivite; }
    public function getAnnee(): int { return $this->annee; }
    public function getTauxNet(): ?float { return $this->tauxNet; }
    public function getProduitNet(): ?int { return $this->produitNet; }
}