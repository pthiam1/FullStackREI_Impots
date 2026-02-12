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
#[ORM\Table(name: "vue_serie_temporelle")]
#[ApiResource(
    operations: [
        new GetCollection()
    ],
        normalizationContext: ['groups' => ['vue:read']],
    paginationEnabled: false
)]
#[ApiFilter(RangeFilter::class, properties: ['annee'])]
#[ApiFilter(SearchFilter::class, properties: ['typeImpot' => 'exact'])]
class VueSerieTemporelle
{
    #[ORM\Id]
    #[ORM\Column(type: "integer")]
    #[Groups(['vue:read'])]
    private ?int $id = null;

    #[ORM\Column(type: "string", length: 10)]
    #[Groups(['vue:read'])]
    private string $codeRegion;

    #[ORM\Column(type: "string", length: 100)]
    private string $libelleRegion;

    #[ORM\Column(type: "integer")]
    #[Groups(['vue:read'])]
    private int $annee;

    #[ORM\Column(type: "string", length: 10)]
    #[Groups(['vue:read'])]
    private string $typeImpot;

    #[ORM\Column(type: "float")]
    #[Groups(['vue:read'])]
    private float $tauxMoyen;

    // =====================
    // Getters seulement
    // =====================
    public function getId(): ?int { return $this->id; }
    public function getCodeRegion(): string { return $this->codeRegion; }
    public function getLibelleRegion(): string { return $this->libelleRegion; }
    public function getAnnee(): int { return $this->annee; }
    #[Groups(['vue:read'])]
    public function getTypeImpot(): string { return $this->typeImpot; }
    public function getTauxMoyen(): float { return $this->tauxMoyen; }
}
