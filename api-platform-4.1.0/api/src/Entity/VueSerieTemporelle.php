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
    // On définit le groupe de lecture pour limiter les champs dans le JSON
    normalizationContext: ['groups' => ['vue:read']],
    paginationEnabled: false
)]
// Filtre pour gérer l'année de début et l'année de fin
#[ApiFilter(RangeFilter::class, properties: ['annee'])]
// Filtre pour choisir le type d'impôt (TFPB, TH, etc.)
#[ApiFilter(SearchFilter::class, properties: ['typeImpot' => 'exact'])]
class VueSerieTemporelle
{
    #[ORM\Id]
    #[ORM\Column(type: "integer")]
    #[Groups(['vue:read'])]
    private ?int $id = null;

    #[ORM\Column(type: "string", length: 10)]
    #[Groups(['vue:read'])] // Identifiant de la région pour le front
    private string $codeRegion;

    #[ORM\Column(type: "string", length: 100)]
    // Masqué : Inutile car géré par getRegionName() côté React
    private string $libelleRegion;

    #[ORM\Column(type: "integer")]
    #[Groups(['vue:read'])] // Point de donnée sur l'axe X
    private int $annee;

    #[ORM\Column(type: "string", length: 10)]
    // Masqué : Redondant car l'utilisateur sait déjà quel impôt il a filtré
    private string $typeImpot;

    #[ORM\Column(type: "float")]
    #[Groups(['vue:read'])] // Point de donnée sur l'axe Y
    private float $tauxMoyen;

    // =====================
    // Getters seulement (Entité en lecture seule)
    // =====================
    public function getId(): ?int { return $this->id; }
    public function getCodeRegion(): string { return $this->codeRegion; }
    public function getLibelleRegion(): string { return $this->libelleRegion; }
    public function getAnnee(): int { return $this->annee; }
    #[Groups(['vue:read'])]
    public function getTypeImpot(): string { return $this->typeImpot; }
    public function getTauxMoyen(): float { return $this->tauxMoyen; }
}